import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Container } from "../../components/ui.jsx";
import Spotlight from "../../components/home/Spotlight.jsx";
import DeskSet from "../../components/home/DeskSet.jsx";
import ProductList from "../../components/product/ProductList.jsx";
import { categories } from "../../components/product/ProductFilters.jsx";
import { categoryIcons } from "../../components/product/CategoryFilter.jsx";
import Loader from "../../components/common/Loader.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import useProducts from "../../hooks/useProducts.js";
import "./home.css";

const collections = [
  { label: "Выбор NOVA", matches: (product) => product.featured },
  { label: "Новинки", matches: (product) => product.badge === "Новинка" },
  {
    label: "Со скидкой",
    matches: (product) => product.oldPrice > product.price,
  },
];

function Departments() {
  return (
    <nav className="departments" aria-label="Категории магазина">
      {categories.slice(1).map((name) => {
        const Icon = categoryIcons[name];
        return (
          <Link
            key={name}
            to={`/products?category=${encodeURIComponent(name)}`}
          >
            <Icon size={23} strokeWidth={1.7} aria-hidden="true" />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

function Collections({ products }) {
  const [active, setActive] = useState(collections[0]);
  const selection = products.filter(active.matches);
  return (
    <section className="collections" aria-label="Подборки товаров">
      <div className="collection-bar">
        <div role="group" aria-label="Выбор подборки">
          {collections.map((collection) => (
            <button
              key={collection.label}
              aria-pressed={active === collection}
              onClick={() => setActive(collection)}
            >
              {collection.label}
            </button>
          ))}
        </div>
        <Link className="text-link" to="/products">
          Весь каталог <ArrowUpRight size={18} />
        </Link>
      </div>
      <ProductList
        products={(selection.length ? selection : products).slice(0, 4)}
        from="/"
      />
    </section>
  );
}

export default function HomePage() {
  const { products, loading, error, refetch } = useProducts();
  if (loading)
    return (
      <Container className="page-section">
        <Loader message="Загрузка товаров" skeletonCount={4} />
      </Container>
    );
  if (error)
    return (
      <Container className="page-section">
        <ErrorMessage message={error} onRetry={refetch} />
      </Container>
    );
  if (!products.length) return <EmptyState title="Товары скоро появятся" />;
  return (
    <Container className="shop-home">
      <Spotlight products={products} />
      <Departments />
      <Collections products={products} />
      <DeskSet products={products} />
    </Container>
  );
}
