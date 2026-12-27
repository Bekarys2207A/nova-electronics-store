import { sanitizeProduct } from "./cart.js";

// Полные данные нужны витрине. В корзине оставляем только снимок товара.
export function sanitizeCatalogProduct(row) {
  const product = sanitizeProduct(row);
  if (!product) return null;
  const text = (value) => (typeof value === "string" ? value.trim() : "");
  const link = (value) => (/^https:\/\//i.test(text(value)) ? text(value) : "");
  const gallery = Array.isArray(row.gallery) ? row.gallery.map(text) : [];
  return {
    ...product,
    gallery: [...new Set([product.image, ...gallery].filter(Boolean))],
    model: text(row.model),
    sku: text(row.sku),
    hex: /^#[a-f\d]{6}$/i.test(row.hex) ? row.hex : "",
    featured: row.featured === true,
    source: text(row.source),
    sourceUrl: link(row.sourceUrl),
    makerUrl: link(row.makerUrl),
    checkedAt: text(row.checkedAt),
    listedAt: text(row.listedAt),
  };
}
