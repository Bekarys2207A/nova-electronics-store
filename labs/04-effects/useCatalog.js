import { useMemo } from "react";
import useDebounce from "../../src/hooks/useDebounce.js";
import useFetch from "../../src/hooks/useFetch.js";
import { PRODUCTS_API_URL } from "../../src/services/api.js";
import { readCatalogResponse } from "./catalog.js";

export function useCatalog({
  ready = true,
  category = "all",
  searchQuery = "",
  sortBy = "popular",
  page = 1,
  favoritesOnly = false,
  favoriteIds = [],
}) {
  const q = useDebounce(searchQuery, 500);
  const isSearchPending = q !== searchQuery;
  const params = new URLSearchParams({ q, category, page, sort: sortBy });
  if (favoritesOnly) {
    params.set("favorites", "1");
    for (const id of favoriteIds) params.append("favorite", id);
  }
  const query = params.toString();
  // Ждём восстановления избранного и окончания ввода. При смене URL
  // useFetch отменяет старый запрос, включая переход на null при вводе.
  const url = ready && !isSearchPending ? `${PRODUCTS_API_URL}?${query}` : null;
  const { data, loading, error, refetch } = useFetch(url);
  const catalog = useMemo(
    () => readCatalogResponse(data, query),
    [data, query],
  );
  const busy = !url || loading;
  return {
    products: catalog?.products ?? [],
    total: catalog?.total ?? 0,
    totalPages: catalog?.totalPages ?? 1,
    effectivePage: catalog?.effectivePage ?? 1,
    loading: busy,
    error:
      error ||
      (!busy && !catalog ? "Сервис вернул некорректный каталог." : null),
    retry: refetch,
    isSearchPending,
  };
}
