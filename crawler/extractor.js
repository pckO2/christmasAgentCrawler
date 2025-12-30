import * as cheerio from "cheerio";

function extractJsonLd($) {
  const block = $('script[type="application/ld+json"]').first();
  if (!block.length) return {};
  try {
    return JSON.parse(block.html());
  } catch {
    return {};
  }
}

export function extractProductData(html, url) {
  const $ = cheerio.load(html);
  const data = extractJsonLd($);

  let offers = data.offers;
  if (Array.isArray(offers)) offers = offers[0];

  return {
    sku: data.sku || null,
    name: data.name || null,
    brand: typeof data.brand === "object" ? data.brand?.name : data.brand,
    description: data.description || null,
    image: data.image || null,
    category: data.category || null,
    price: offers?.price || null,
    availability: offers?.availability || null,
    url
  };
}
