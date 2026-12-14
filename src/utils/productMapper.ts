import { MappedProduct, ProductVariant, RawProductItem } from '../types/store';

/**
 * Mengelompokkan & memetakan raw JSON dari API ke skema yang diminta:
 * - Product_Information
 * - Product_Status
 * - Product_Link
 * - Product_Labels
 * - Variants[]
 */
export function mapRawProductsToSchema(rawItems: RawProductItem[]): MappedProduct[] {
  if (!Array.isArray(rawItems)) return [];

  const groupedMap = new Map<string, MappedProduct>();

  rawItems.forEach((raw) => {
    const groupKey = String(raw.item_group_id || raw.id || '');
    if (!groupKey) return;

    const variantEntry: ProductVariant = {
      id: String(raw.id || ''),
      color: raw.color || 'Default',
      size: raw.size || 'Standard',
      price: Number(raw.price) || 0,
      sale_price:
        raw.sale_price !== null && raw.sale_price !== undefined && raw.sale_price !== ''
          ? Number(raw.sale_price)
          : null,
      sale_price_effective_date: raw.sale_price_effective_date || null,
      image_link: raw.image_link || '',
      additional_image_link: Array.isArray(raw.additional_image_link)
        ? raw.additional_image_link
        : []
    };

    const existing = groupedMap.get(groupKey);
    if (!existing) {
      groupedMap.set(groupKey, {
        Product_Information: {
          item_group_id: groupKey,
          title: raw.title || 'Untitled Product',
          description: raw.description || 'No description available.',
          brand: raw.brand || 'Unbranded',
          product_type: raw.product_type || 'General',
          google_product_category: raw.google_product_category || null,
          fb_product_category: raw.fb_product_category || null
        },
        Product_Status: {
          availability: raw.availability || 'in stock',
          condition: raw.condition || 'new',
          quantity_to_sell_on_facebook: raw.quantity_to_sell_on_facebook ?? 0
        },
        Product_Link: {
          link: raw.link || ''
        },
        Product_Labels: {
          custom_label_0: raw.custom_label_0 || null,
          custom_label_1: raw.custom_label_1 || null,
          custom_label_2: raw.custom_label_2 || null,
          custom_label_3: raw.custom_label_3 || null,
          custom_label_4: raw.custom_label_4 || null
        },
        Variants: [variantEntry]
      });
    } else {
      existing.Variants.push(variantEntry);
    }
  });

  return Array.from(groupedMap.values());
}

export function extractShortCategory(productType: string): string {
  if (!productType) return 'General';
  const parts = productType.split('>').map((s) => s.trim());
  return parts[parts.length - 1] || 'General';
}

export function resolveColorHex(colorName: string): string {
  const normalized = (colorName || '').toLowerCase();
  const palette: Record<string, string> = {
    white: '#F5F5F7',
    black: '#1C1C1E',
    silver: '#D1D1D6',
    grey: '#8E8E93',
    gray: '#8E8E93',
    space: '#48484A',
    midnight: '#191923',
    starlight: '#F0ECE1',
    gold: '#D4AF37',
    rose: '#E0BFB8',
    pink: '#FF2D55',
    red: '#FF3B30',
    blue: '#007AFF',
    navy: '#1D3557',
    green: '#34C759',
    yellow: '#FFCC00',
    orange: '#FF9500',
    purple: '#AF52DE',
    titanium: '#8A8A8E',
    brown: '#8E6240',
    tan: '#C19A6B'
  };
  for (const [key, hex] of Object.entries(palette)) {
    if (normalized.includes(key)) return hex;
  }
  return '#636366';
}

export function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
