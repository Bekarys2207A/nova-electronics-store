import { useMemo } from "react";
import { sanitizeCatalogProduct } from "../lib/products.js";
import { PRODUCTS_API_URL } from "../services/api.js";
import useFetch from "./useFetch.js";

const EMPTY_PRODUCTS = [];

export default function useProducts() {
  const { data, loading, error, refetch } = useFetch(PRODUCTS_API_URL);
  const products = useMemo(() => {
    if (!Array.isArray(data)) return EMPTY_PRODUCTS;
    const valid = data.map(sanitizeCatalogProduct).filter(Boolean);
    return [
      ...new Map(
        valid.map((product) => [String(product.id), product]),
      ).values(),
    ];
  }, [data]);
  const invalid =
    !loading &&
    !error &&
    (!Array.isArray(data) || (data.length > 0 && !products.length));
  return {
    products,
    loading,
    error: invalid ? "Сервис вернул некорректный каталог." : error,
    refetch,
  };
}
