import products from "../../src/data/products.json";
import { selectCatalog } from "../../src/lib/catalog";
/** №3: моментальная фильтрация без HTTP-запросов, debounce и эффектов. */
export function useCatalog(options) {
  return {
    ...selectCatalog(products, options),
    loading: false,
    error: null,
    isSearchPending: false,
    retry: () => {},
  };
}
