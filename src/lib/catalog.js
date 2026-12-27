export const PAGE_SIZE = 8;
export const ALL_CATEGORIES = "all";

/**
 * Обработка каталога вынесена из React, чтобы её можно было отдельно проверить.
 * API учебного проекта — статический JSON, поэтому фильтрация выполняется здесь.
 */
export function selectCatalog(
  products,
  {
    category = ALL_CATEGORIES,
    searchQuery = "",
    brand = "",
    minPrice = "",
    maxPrice = "",
    sortBy = "popular",
    page = 1,
    pageSize = PAGE_SIZE,
    favoritesOnly = false,
    favoriteIds = [],
  } = {},
) {
  const query = searchQuery.trim().toLocaleLowerCase("ru");
  const favorites = new Set(favoriteIds.map(String));
  const isAll = [ALL_CATEGORIES, "Все", "Все товары", ""].includes(category);
  const filtered = products.filter((product) => {
    const searchableText =
      `${product.name} ${product.model ?? ""} ${product.brand ?? ""} ${product.sku ?? ""} ${product.description ?? ""} ${product.category ?? ""}`.toLocaleLowerCase(
        "ru",
      );
    return (
      (isAll || product.category === category) &&
      (!brand || product.brand === brand) &&
      (minPrice === "" || product.price >= Number(minPrice)) &&
      (maxPrice === "" || product.price <= Number(maxPrice)) &&
      (!query || searchableText.includes(query)) &&
      (!favoritesOnly || favorites.has(String(product.id)))
    );
  });

  // sort() меняет массив; filtered — новый массив, исходные товары не затронуты.
  if (sortBy === "recommended")
    filtered.sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
    );
  else if (sortBy === "price-asc") filtered.sort((a, b) => a.price - b.price);
  else if (sortBy === "price-desc") filtered.sort((a, b) => b.price - a.price);
  else if (sortBy === "rating")
    filtered.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  else if (sortBy === "newest")
    filtered.sort(
      (a, b) =>
        (b.listedAt || "").localeCompare(a.listedAt || "") ||
        Number(b.badge === "Новинка") - Number(a.badge === "Новинка"),
    );
  else filtered.sort((a, b) => b.reviews - a.reviews || b.rating - a.rating);

  const safePageSize =
    Number.isInteger(pageSize) && pageSize > 0 ? pageSize : PAGE_SIZE;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const requestedPage = Number.isFinite(Number(page))
    ? Math.floor(Number(page))
    : 1;
  const effectivePage = Math.min(totalPages, Math.max(1, requestedPage));
  return {
    products: filtered.slice(
      (effectivePage - 1) * safePageSize,
      effectivePage * safePageSize,
    ),
    total,
    totalPages,
    effectivePage,
  };
}
