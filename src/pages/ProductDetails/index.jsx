import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { Container } from "../../components/ui.jsx";
import ProductDetails from "../../components/product/ProductDetails.jsx";
import Loader from "../../components/common/Loader.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import useProducts from "../../hooks/useProducts.js";
import { safeReturnPath } from "../../lib/navigation.js";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { products, loading, error, refetch } = useProducts();
  const product = products.find((item) => String(item.id) === id);
  const title =
    product?.name ||
    (loading ? "Товар" : error ? "Товар недоступен" : "Товар не найден");
  useEffect(() => {
    document.title = `${title} | NOVA`;
  }, [title]);
  const previous = safeReturnPath(state?.from, "/products");
  const returnTo =
    /^\/(?:products|catalog|favorites)(?:[?#]|$)/.test(previous) ||
    previous === "/"
      ? previous
      : "/products";
  return (
    <section className="page-section">
      <Container>
        <button
          type="button"
          className="text-link"
          onClick={() => navigate(returnTo)}
        >
          <ArrowLeft size={16} aria-hidden="true" /> Назад
        </button>
        {loading ? (
          <Loader message="Загрузка товара…" />
        ) : error ? (
          <ErrorMessage
            heading="h1"
            title="Товар пока недоступен"
            message={error}
            onRetry={refetch}
          />
        ) : product ? (
          <ProductDetails key={product.id} product={product} />
        ) : (
          <EmptyState
            heading="h1"
            title="Товар не найден"
            message="Выбери другую модель в каталоге."
            icon={PackageSearch}
            className="panel"
          >
            <Link className="button button--primary" to="/products">
              Открыть каталог
            </Link>
          </EmptyState>
        )}
      </Container>
    </section>
  );
}
