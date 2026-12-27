import { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Code2,
  ShoppingBag,
  Zap,
} from "lucide-react";
import baseProducts from "../../src/data/products.json";
import { createDemoProducts, filterAndSortProducts } from "./catalog.js";
import Search from "./Search.jsx";
import Counter from "./Counter.jsx";
import { ProductList, MemoProductList } from "./ProductList.jsx";
import ProductStats, { UnoptimizedProductStats } from "./ProductStats.jsx";

// Данные создаются один раз вне рендера — ссылки на объекты стабильны.
const datasets = {
  [baseProducts.length]: baseProducts,
  1000: createDemoProducts(baseProducts, 1000),
};
const categories = [
  ...new Set(baseProducts.map((product) => product.category)),
];

function useCatalogState() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [counter, setCounter] = useState(0);
  const [cart, setCart] = useState({ count: 0, lastName: "" });
  return {
    query,
    setQuery,
    category,
    setCategory,
    sort,
    setSort,
    counter,
    setCounter,
    cart,
    setCart,
  };
}

function UnoptimizedCatalog({ products }) {
  const state = useCatalogState();
  console.log("[NOVA lab9] parent render", "before");
  console.log("[NOVA lab9] filter", "before");
  const visibleProducts = filterAndSortProducts(
    products,
    state.query,
    state.category,
    state.sort,
  );
  // Новая функция при каждом рендере, даже если менялся только Counter.
  const onAdd = (product) =>
    state.setCart((previous) => ({
      count: previous.count + 1,
      lastName: product.name,
    }));
  return (
    <Experiment
      state={state}
      products={visibleProducts}
      onAdd={onAdd}
      mode="before"
    />
  );
}

function OptimizedCatalog({ products }) {
  const state = useCatalogState();
  const { query, category, sort, setCart } = state;
  console.log("[NOVA lab9] parent render", "after");
  const visibleProducts = useMemo(() => {
    console.log("[NOVA lab9] filter", "after");
    return filterAndSortProducts(products, query, category, sort);
  }, [products, query, category, sort]);
  const onAdd = useCallback(
    (product) => {
      // Функциональное обновление читает актуальное значение без cart в deps.
      setCart((previous) => ({
        count: previous.count + 1,
        lastName: product.name,
      }));
    },
    [setCart],
  );
  return (
    <Experiment
      state={state}
      products={visibleProducts}
      onAdd={onAdd}
      mode="after"
    />
  );
}

function Experiment({ state, products, onAdd, mode }) {
  const optimized = mode === "after";
  const Stats = optimized ? ProductStats : UnoptimizedProductStats;
  const List = optimized ? MemoProductList : ProductList;
  return (
    <>
      <Stats products={products} />
      <div className="perf-workspace">
        <section className="perf-catalog" aria-labelledby="catalog-title">
          <div className="perf-section-heading">
            <div>
              <span className="perf-label">ТЕХНИКА ДЛЯ ТВОИХ ИДЕЙ</span>
              <h2 id="catalog-title">
                Каталог товаров<span> / {products.length}</span>
              </h2>
            </div>
            <span className="perf-live">
              <i />
              {optimized ? "Оптимизация включена" : "Базовая версия"}
            </span>
          </div>
          <Search
            query={state.query}
            onQueryChange={state.setQuery}
            category={state.category}
            onCategoryChange={state.setCategory}
            sort={state.sort}
            onSortChange={state.setSort}
            categories={categories}
          />
          <List products={products} onAdd={onAdd} mode={mode} />
        </section>
        <aside className="perf-sidebar">
          <Counter value={state.counter} onChange={state.setCounter} />
          <section className="perf-cart" aria-labelledby="cart-title">
            <div>
              <ShoppingBag size={20} />
              <h2 id="cart-title">Учебная корзина</h2>
            </div>
            <p>
              <strong data-testid="cart-count">{state.cart.count}</strong>{" "}
              добавлено товаров
            </p>
            <span role="status">
              {state.cart.lastName
                ? `Добавлен: ${state.cart.lastName}`
                : "Добавь любой товар из каталога"}
            </span>
            <small>Отдельная от корзины магазина.</small>
          </section>
          <section className="perf-observe">
            <Code2 size={21} />
            <h2>Посмотри под капот</h2>
            <ol>
              <li>Открой инструменты разработчика → Console.</li>
              <li>Очисти сообщения и нажми «+» у счётчика.</li>
              <li>
                {optimized
                  ? "Родитель обновится, но логи карточек и вычислений не появятся."
                  : "Карточки и вычисления снова выполнятся — это видно в логах."}
              </li>
            </ol>
            <p>
              Поиск меняет данные — пересчёт в этом случае нужен в обоих
              режимах.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}

export default function App() {
  const [mode, setMode] = useState("after");
  const [size, setSize] = useState(baseProducts.length);
  const Catalog = mode === "after" ? OptimizedCatalog : UnoptimizedCatalog;
  return (
    <div className="perf-app">
      <header className="perf-header">
        <a className="perf-logo" href="/" aria-label="NOVA — главная">
          NOVA<span>®</span>
        </a>
        <span className="perf-header-tag">FRONTEND LAB / 09</span>
        <a className="perf-back" href="/">
          <ArrowLeft size={15} /> В магазин
        </a>
      </header>
      <main className="perf-main">
        <section className="perf-hero">
          <div>
            <span className="perf-label">
              <Zap size={14} /> ЛАБОРАТОРНАЯ №9
            </span>
            <h1>
              Тот же каталог.
              <br />
              <span>Меньше лишней работы.</span>
            </h1>
            <p>
              Сравни, как React обновляет интерфейс до и после оптимизации. Один
              дизайн, одни данные — разное количество вычислений.
            </p>
          </div>
          <div className="perf-hero-note">
            <span>МЕНЯЕМ ПОДХОД, НЕ РЕЗУЛЬТАТ</span>
            <div>
              <Check size={18} /> React.memo
            </div>
            <div>
              <Check size={18} /> useMemo
            </div>
            <div>
              <Check size={18} /> useCallback
            </div>
            <ArrowUpRight className="perf-hero-arrow" size={46} />
          </div>
        </section>
        <section className="perf-controls" aria-label="Условия сравнения">
          <div
            className="perf-modes"
            role="group"
            aria-label="Режим оптимизации"
          >
            <button
              type="button"
              aria-pressed={mode === "before"}
              onClick={() => setMode("before")}
            >
              До оптимизации
            </button>
            <button
              type="button"
              aria-pressed={mode === "after"}
              onClick={() => setMode("after")}
            >
              <Zap size={15} />
              После оптимизации
            </button>
          </div>
          <div className="perf-size">
            <label htmlFor="performance-size">Размер каталога</label>
            <select
              id="performance-size"
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
            >
              <option value={baseProducts.length}>
                {baseProducts.length} товаров
              </option>
              <option value={1000}>1000 товаров · тест</option>
            </select>
          </div>
        </section>
        <p className="perf-reset-note">
          При смене режима или размера начинается новый опыт: фильтры, счётчик и
          учебная корзина сбрасываются. Все товары отображаются без пагинации.
        </p>
        {size > baseProducts.length && (
          <p className="perf-notice">
            Для теста добавлено {size - baseProducts.length} сгенерированных
            вариантов. В магазине {baseProducts.length} реальных моделей.
          </p>
        )}
        <Catalog key={`${mode}-${size}`} products={datasets[size]} />
      </main>
      <footer className="perf-footer">
        <span>NOVA · Учебный проект</span>
        <span>React Performance Optimization · 09</span>
      </footer>
    </div>
  );
}
