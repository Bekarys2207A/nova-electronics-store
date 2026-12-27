import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, SearchX } from "lucide-react";
import { Container, Pagination, SectionHeader } from "../../components/ui.jsx";
import Button from "../../components/common/Button.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import Loader from "../../components/common/Loader.jsx";
import ProductFilters, {
  categories,
  sorts,
} from "../../components/product/ProductFilters.jsx";
import ProductList from "../../components/product/ProductList.jsx";
import { useCatalog } from "../../hooks/useCatalog.js";
import { useFavorites } from "../../state/StoreProviders.jsx";

export default function ProductsPage({ favoritesOnly = false }) {
  const [params, setParams] = useSearchParams();
  const searchRef = useRef(null);
  // Router can commit navigation after the next control event. Compose edits
  // against the most recent submitted URL, then resync on browser navigation.
  const pendingParams = useRef(params);
  useLayoutEffect(() => {
    pendingParams.current = params;
  }, [params]);
  const { favoriteIds } = useFavorites();
  const category = categories.slice(1).includes(params.get("category"))
    ? params.get("category")
    : "all";
  const search = params.get("q") ?? "";
  const sort = sorts.includes(params.get("sort"))
    ? params.get("sort")
    : "recommended";
  const priceParam = (key) =>
    /^\d{1,9}$/.test(params.get(key)) ? params.get(key) : "";
  const brand = params.get("brand") || "";
  const minPrice = priceParam("min");
  const maxPrice = priceParam("max");
  const rawPage = Number(params.get("page") ?? 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const {
    products,
    brands,
    total,
    totalPages,
    effectivePage,
    loading,
    error,
    retry,
    isSearchPending,
    debouncedSearch,
  } = useCatalog({
    category,
    brand,
    minPrice,
    maxPrice,
    searchQuery: search,
    sortBy: sort,
    page,
    favoritesOnly,
    favoriteIds,
  });
  const base = favoritesOnly ? "/favorites" : "/products";
  const appliedParams = new URLSearchParams(params);
  if (debouncedSearch) appliedParams.set("q", debouncedSearch);
  else appliedParams.delete("q");
  const from = appliedParams.size ? `${base}?${appliedParams}` : base;

  function updateQuery(patch, replace = false) {
    const next = new URLSearchParams(pendingParams.current);
    for (const [key, value] of Object.entries(patch)) {
      if (
        value == null ||
        value === "" ||
        (key === "page" && value === 1) ||
        (key === "sort" && value === "recommended")
      )
        next.delete(key);
      else next.set(key, String(value));
    }
    pendingParams.current = next;
    setParams(next, { replace });
  }
  useEffect(() => {
    if (
      loading ||
      error ||
      isSearchPending ||
      page === effectivePage ||
      pendingParams.current !== params
    )
      return;
    const next = new URLSearchParams(params);
    if (effectivePage === 1) next.delete("page");
    else next.set("page", String(effectivePage));
    pendingParams.current = next;
    setParams(next, { replace: true });
  }, [loading, error, isSearchPending, page, effectivePage, params, setParams]);

  function resetFilters() {
    searchRef.current?.focus();
    const next = new URLSearchParams();
    pendingParams.current = next;
    setParams(next, { replace: true });
  }

  const hasFilters =
    category !== "all" ||
    Boolean(search || brand || minPrice || maxPrice) ||
    sort !== "recommended";
  return (
    <Container className="catalog-page">
      <h1 className="sr-only">
        {favoritesOnly ? "Избранные товары" : "Каталог NOVA"}
      </h1>
      <section className="catalog-section" aria-labelledby="catalog-title">
        <SectionHeader
          id="catalog-title"
          title={favoritesOnly ? "Избранное" : "Каталог техники"}
        />
        <ProductFilters
          category={category}
          search={search}
          brands={brands}
          brand={brand}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onFilter={(patch) => updateQuery({ ...patch, page: null }, true)}
          onReset={hasFilters && total ? resetFilters : null}
          sort={sort}
          total={total}
          loading={loading}
          pending={isSearchPending}
          searchRef={searchRef}
          onSearch={(q) => updateQuery({ q, page: null }, true)}
          onCategory={(value) =>
            updateQuery({
              category: value === "Все товары" ? null : value,
              page: null,
            })
          }
          onSort={(value) => updateQuery({ sort: value, page: null })}
        />
        {error ? (
          <ErrorMessage
            title="Каталог пока недоступен"
            message={error}
            onRetry={retry}
          />
        ) : loading ? (
          <Loader message="Загрузка товаров" skeletonCount={8} />
        ) : products.length ? (
          <>
            <ProductList products={products} from={from} />
            <Pagination
              currentPage={effectivePage}
              totalPages={totalPages}
              onChange={(value) => {
                updateQuery({ page: value });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        ) : isSearchPending ? (
          <Loader message="Ищем товары…" />
        ) : (
          <EmptyState
            icon={favoritesOnly && !hasFilters ? Heart : SearchX}
            title={
              favoritesOnly && !hasFilters
                ? "В избранном пока пусто"
                : "Товары не найдены"
            }
            message={
              favoritesOnly && !hasFilters
                ? "Нажми на сердечко у товара, чтобы сохранить его здесь."
                : "Попробуй изменить запрос, категорию, бренд или цену."
            }
          >
            {hasFilters ? (
              <Button onClick={resetFilters}>Сбросить фильтры</Button>
            ) : favoritesOnly ? (
              <Link className="button button--primary" to="/products">
                В каталог
              </Link>
            ) : null}
          </EmptyState>
        )}
      </section>
    </Container>
  );
}
