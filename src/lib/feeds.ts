// Business ke "live" products: Business.feed_url se fetch hote hain (har 5 min mein refresh).
// Shopify (/products.json), WooCommerce (/wp-json/wc/store/v1/products) aur simple JSON array, teeno chalte hain.
export type ProductItem = { name: string; price?: string; image?: string; url?: string };

const first = (...v: any[]) => v.find((x) => x !== undefined && x !== null && x !== "");
// Galat bane URLs ko theek karta hai: ".../storage/https://site.com/x.png" -> "https://site.com/x.png", aur "//" collapse.
const clean = (u: string) => {
  const i = u.lastIndexOf("http");
  if (i > 0) u = u.slice(i);
  return u.replace(/([^:])\/{2,}/g, "$1/");
};
const abs = (u: any, base: string) => { try { return u ? new URL(clean(String(u)), base).toString() : undefined; } catch { return undefined; } };

function normalise(o: any, base: string): ProductItem | null {
  const name = first(o?.name, o?.title);
  if (!name) return null;

  const img0 = o.images?.[0] ?? o.image;
  const image = first(typeof img0 === "string" ? img0 : img0?.src ?? img0?.url, o.thumbnail, o.image_url, o.featured_image);

  let price: string | undefined;
  if (o.prices?.price !== undefined) {              // WooCommerce store API (minor units)
    const m = Number(o.prices.currency_minor_unit ?? 2);
    price = `${o.prices.currency_prefix ?? o.prices.currency_symbol ?? ""}${(Number(o.prices.price) / 10 ** m).toLocaleString()}${o.prices.currency_suffix ?? ""}`;
  } else {
    const p = first(o.price, o.variants?.[0]?.price);
    price = p !== undefined ? String(p) : undefined;
  }

  const url = first(o.permalink, o.url, o.link, o.handle ? `/products/${o.handle}` : undefined);
  return { name: String(name), price, image: abs(image, base), url: abs(url, base) };
}

export async function fetchFeed(feedUrl: string, limit = 4): Promise<ProductItem[]> {
  try {
    const res = await fetch(feedUrl, { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const j = await res.json();
    const list = Array.isArray(j) ? j : j.products ?? j.items ?? j.data ?? j.results ?? [];
    return (list as any[]).map((o) => normalise(o, feedUrl)).filter(Boolean).slice(0, limit) as ProductItem[];
  } catch {
    return [];
  }
}
