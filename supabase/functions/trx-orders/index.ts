import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Json = Record<string, unknown>;
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const text = (value: unknown, max = 500) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const phonePattern = /^\+[1-9][0-9]{7,14}$/;

const encJwt = new TextEncoder();

let cachedJwtSecret: string | null = null;
async function getJwtSecret() {
  if (cachedJwtSecret) return cachedJwtSecret;
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY") ?? "";
  if (!url || !service) throw new Error("JWT_SECRET_NOT_CONFIGURED");
  const response = await fetch(url + "/rest/v1/rpc/trx_get_jwt_secret", {
    method: "POST",
    headers: { apikey: service, Authorization: "Bearer " + service, "Content-Type": "application/json" },
    body: "{}",
  });
  const secret = await response.json().catch(() => null);
  if (!response.ok || typeof secret !== "string" || new TextEncoder().encode(secret).length < 32) throw new Error("JWT_SECRET_NOT_CONFIGURED");
  cachedJwtSecret = secret;
  return secret;
}

function decJwt(value: string) {
  const base = value.replaceAll("-", "+").replaceAll("_", "/");
  return Uint8Array.from(atob(base.padEnd(Math.ceil(base.length / 4) * 4, "=")), c => c.charCodeAt(0));
}
async function getCustomerId(req: Request): Promise<string | null> {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  if (!auth.startsWith("Bearer ")) throw new Error("UNAUTHORIZED");
  const secret = await getJwtSecret();
  const parts = auth.slice(7).split(".");
  if (parts.length !== 3) throw new Error("UNAUTHORIZED");
  try {
    const header = JSON.parse(new TextDecoder().decode(decJwt(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(decJwt(parts[1])));
    if (header.alg !== "HS256" || claims.iss !== "trx-custom-auth" || claims.aud !== "trx-store" ||
        typeof claims.sub !== "string" || !Number.isInteger(claims.exp) || claims.exp <= Math.floor(Date.now()/1000)) throw new Error();
    const key = await crypto.subtle.importKey("raw", encJwt.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
    if (!await crypto.subtle.verify("HMAC", key, decJwt(parts[2]), encJwt.encode(parts[0]+"."+parts[1]))) throw new Error();
    return claims.sub;
  } catch { throw new Error("UNAUTHORIZED"); }
}

const paymentMethods = new Set(["cash", "online_banking", "ewallet", "qr"]);

function mapRpcError(message: string, code?: string) {
  if (message.includes("PRODUCT_NOT_FOUND") || code === "P0002")
    return { status: 404, error: "PRODUCT_NOT_FOUND" };
  if (message.includes("PRODUCT_NOT_AVAILABLE"))
    return { status: 409, error: "PRODUCT_NOT_AVAILABLE" };
  if (message.includes("IDEMPOTENCY_CONFLICT"))
    return { status: 409, error: "IDEMPOTENCY_CONFLICT" };
  if (message.includes("INVALID_PRODUCT_PRICE"))
    return { status: 422, error: "INVALID_PRODUCT_PRICE" };
  if (message.includes("INVALID_ITEMS") || message.includes("DUPLICATE_PRODUCT_ID"))
    return { status: 400, error: "INVALID_ITEMS" };
  if (message.includes("INVALID_IDEMPOTENCY_KEY"))
    return { status: 400, error: "INVALID_IDEMPOTENCY_KEY" };
  if (code === "22023" || message.includes("INVALID_REQUEST"))
    return { status: 400, error: "INVALID_REQUEST" };
  return { status: 500, error: "ORDER_CREATION_FAILED" };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  let customerId: string | null;
  try { customerId = await getCustomerId(req); }
  catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return json({ error: message === "JWT_SECRET_NOT_CONFIGURED" ? "SERVER_CONFIGURATION_ERROR" : "UNAUTHORIZED" }, message === "JWT_SECRET_NOT_CONFIGURED" ? 500 : 401);
  }
  const idempotencyKey = text(req.headers.get("x-idempotency-key"), 128);
  if (!idempotencyKey) return json({ error: "IDEMPOTENCY_KEY_REQUIRED" }, 400);

  let body: Json;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return json({ error: "INVALID_JSON" }, 400);
  }

  const customer = (body.customer && typeof body.customer === "object" ? body.customer : {}) as Json;
  const shipping = (body.shipping && typeof body.shipping === "object" ? body.shipping : {}) as Json;
  const customerName = text(customer.name, 120);
  const customerPhone = text(customer.phone, 20);
  const shippingName = text(shipping.name, 120) || customerName;
  const shippingPhone = text(shipping.phone, 20) || customerPhone;
  const address = text(shipping.address, 500);
  const city = text(shipping.city, 160);
  const shippingMethod = text(shipping.method ?? body.shipping_method ?? body.deliverySpeed, 20).toLowerCase();
  const paymentMethod = text(body.payment_method, 40).toLowerCase();
  const notes = text(shipping.notes ?? body.notes, 500) || null;

  if (!customerName || !phonePattern.test(customerPhone) ||
      !shippingName || !phonePattern.test(shippingPhone) ||
      !address || !city ||
      !["standard", "express"].includes(shippingMethod) ||
      !paymentMethods.has(paymentMethod)) {
    return json({ error: "INVALID_REQUEST" }, 400);
  }

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) {
    return json({ error: "INVALID_ITEMS" }, 400);
  }

  const items = body.items.map((raw) => {
    const item = raw && typeof raw === "object" ? raw as Json : {};
    const productId = text(item.product_id ?? item.variantId ?? item.productId, 80);
    const quantity = item.quantity;
    return { product_id: productId, quantity };
  });

  if (items.some((item) =>
    !item.product_id || !Number.isInteger(item.quantity) ||
    Number(item.quantity) < 1 || Number(item.quantity) > 99
  )) return json({ error: "INVALID_ITEMS" }, 400);

  const ids = items.map((item) => item.product_id);
  if (new Set(ids).size !== ids.length) return json({ error: "INVALID_ITEMS", message: "Duplicate product variants are not allowed." }, 400);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "SERVER_CONFIGURATION_ERROR" }, 500);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const p_order = {
    customer_id: customerId,
    customer_name: customerName,
    customer_phone: customerPhone,
    shipping_name: shippingName,
    shipping_phone: shippingPhone,
    shipping_address: `${address}, ${city}`,
    shipping_method: shippingMethod,
    payment_method: paymentMethod,
    notes,
  };

  const { data, error } = await admin.rpc("trx_create_order", {
    p_order,
    p_items: items,
    p_idempotency_key: idempotencyKey,
  });

  if (error) {
    console.error("trx-orders RPC error", { code: error.code, message: error.message });
    const mapped = mapRpcError(error.message ?? "", error.code);
    return json({ error: mapped.error }, mapped.status);
  }

  const result = data as { order?: Json; items?: unknown[]; replayed?: boolean };
  if (!result?.order) return json({ error: "ORDER_CREATION_FAILED" }, 500);

  const order = result.order;
  return json({
    success: true,
    message: "Order created successfully",
    order: {
      id: order.id,
      order_number: order.order_number,
      status: order.status,
      payment_status: order.payment_status,
      payment_method: order.payment_method,
      shipping_method: order.shipping_method,
      subtotal: order.subtotal,
      shipping_cost: order.shipping_cost,
      discount_amount: order.discount_amount,
      total_amount: order.total_amount,
      currency: "MYR",
      created_at: order.created_at,
    },
    items: result.items ?? [],
    replayed: result.replayed === true,
  }, result.replayed ? 200 : 201);
});
