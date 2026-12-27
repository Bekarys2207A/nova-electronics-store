import { sanitizeCatalogProduct } from "../../src/lib/products.js";
import { PAGE_SIZE, selectCatalog } from "../../src/lib/catalog.js";

function readProducts(items) {
  if (!Array.isArray(items)) return null;
  const products = new Map();
  for (const item of items) {
    const product = sanitizeCatalogProduct(item);
    if (product) products.set(String(product.id), product);
  }
  if (items.length && !products.size) return null;
  return [...products.values()];
}

// И локальный сервер, и статическая версия используют одни правила отбора.
export function catalogPage(items, params) {
  const products = readProducts(items);
  if (!products) return null;
  return selectCatalog(products, {
    category: params.get("category") ?? "all",
    searchQuery: params.get("q") ?? "",
    sortBy: params.get("sort") ?? "popular",
    page: params.get("page"),
    favoritesOnly: params.get("favorites") === "1",
    favoriteIds: params.getAll("favorite"),
  });
}

// На статическом хостинге products.json возвращается целиком.
export function readCatalogResponse(data, query) {
  if (Array.isArray(data)) return catalogPage(data, new URLSearchParams(query));
  const products = readProducts(data?.products);
  if (!products) return null;
  const { total, totalPages, effectivePage } = data;
  if (
    !Number.isSafeInteger(total) ||
    total < 0 ||
    totalPages !== Math.max(1, Math.ceil(total / PAGE_SIZE)) ||
    !Number.isInteger(effectivePage) ||
    effectivePage < 1 ||
    effectivePage > totalPages ||
    products.length !==
      Math.min(PAGE_SIZE, total - (effectivePage - 1) * PAGE_SIZE)
  )
    return null;
  return { products, total, totalPages, effectivePage };
}
