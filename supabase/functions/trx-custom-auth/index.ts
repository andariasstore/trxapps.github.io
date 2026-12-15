import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
const phonePattern = /^\+[1-9][0-9]{7,14}$/;
const encoder = new TextEncoder();
const ITERATIONS = 310_000;

// Best-effort per-isolate throttling. It is intentionally not represented as
// durable/distributed rate limiting because the agreed schema has no limiter table.
const attempts = new Map<string, { count: number; resetAt: number }>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 8;
}
function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
async function derive(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    key,
    256,
  );
  return new Uint8Array(bits);
}
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt);
  return `pbkdf2-sha256$${ITERATIONS}$${bytesToBase64(salt)}$${bytesToBase64(hash)}`;
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, rounds, saltText, hashText] = stored.split("$");
  if (algorithm !== "pbkdf2-sha256" || Number(rounds) !== ITERATIONS || !saltText || !hashText) return false;
  const expected = base64ToBytes(hashText);
  const actual = await derive(password, base64ToBytes(saltText));
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i];
  return difference === 0;
}
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  const path = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  if (path !== "register" && path !== "login") return json({ error: "NOT_FOUND" }, 404);

  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(`${path}:${forwarded}`)) return json({ error: "RATE_LIMITED" }, 429);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return json({ error: "INVALID_REQUEST" }, 400);
  }

  const phone = clean(body.phone, 20);
  const password = typeof body.password === "string" ? body.password : "";
  if (!phonePattern.test(phone) || password.length < 12 || password.length > 128) {
    return json({ error: "INVALID_REQUEST", message: "Use an E.164 phone number and a password of 12–128 characters." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "SERVER_CONFIGURATION_ERROR" }, 500);
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (path === "register") {
    const name = clean(body.name, 120);
    const email = clean(body.email, 254).toLowerCase() || null;
    if (!name || (body.email && (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
      return json({ error: "INVALID_REQUEST" }, 400);
    }

    const passwordHash = await hashPassword(password);
    const { data, error } = await admin.from("trx_customers").insert({
      name, phone, email, password_hash: passwordHash,
    }).select("id,name,phone,email,created_at").single();

    if (error) {
      if (error.code === "23505") {
        const message = error.message.toLowerCase().includes("email")
          ? "EMAIL_ALREADY_REGISTERED"
          : "PHONE_ALREADY_REGISTERED";
        return json({ error: message }, 409);
      }
      console.error("trx-custom-auth register error", error);
      return json({ error: "AUTH_OPERATION_FAILED" }, 500);
    }
    return json({
      success: true,
      customer: data,
      authentication: { persistent: false, token_issued: false, session_created: false },
    }, 201);
  }

  const { data: customer, error } = await admin
    .from("trx_customers")
    .select("id,name,phone,email,password_hash")
    .eq("phone", phone)
    .maybeSingle();

  if (error) {
    console.error("trx-custom-auth login lookup error", error);
    return json({ error: "AUTH_OPERATION_FAILED" }, 500);
  }
  const valid = customer ? await verifyPassword(password, customer.password_hash) : false;
  if (!valid) return json({ error: "INVALID_CREDENTIALS" }, 401);

  const { password_hash: _passwordHash, ...profile } = customer;
  return json({
    success: true,
    customer: profile,
    authentication: { persistent: false, token_issued: false, session_created: false },
  });
});
