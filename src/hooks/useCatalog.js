import { useMemo } from "react";
import { selectCatalog } from "../lib/catalog.js";
import useDebounce from "./useDebounce.js";
import useProducts from "./useProducts.js";

export function useCatalog({
  category,
  brand,
  minPrice,
  maxPrice,
  searchQuery,
  sortBy,
  page,
  favoritesOnly,
  favoriteIds,
}) {
  const debouncedSearch = useDebounce(searchQuery, 500);
  const { products, loading, error, refetch } = useProducts();
  // Фильтры работают по уже загруженному списку, без повторного HTTP-запроса.
  const catalog = useMemo(
    () =>
      selectCatalog(products, {
        category,
        brand,
        minPrice,
        maxPrice,
        searchQuery: debouncedSearch,
        sortBy,
        page,
        favoritesOnly,
        favoriteIds,
      }),
    [
      products,
      category,
      brand,
      minPrice,
      maxPrice,
      debouncedSearch,
      sortBy,
      page,
      favoritesOnly,
      favoriteIds,
    ],
  );
  const brands = useMemo(
    () =>
      [...new Set(products.map((p) => p.brand).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [products],
  );
  return {
    ...catalog,
    brands,
    debouncedSearch,
    loading,
    error,
    retry: refetch,
    isSearchPending: searchQuery !== debouncedSearch,
  };
}
