import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart } from "lucide-react";
import { QuantitySelector, RatingStars } from "../ui.jsx";
import ProductGallery from "./ProductGallery.jsx";
import Button from "../common/Button.jsx";
import { formatPrice } from "../../utils/helpers.js";
import { useCart } from "../../context/CartContext.jsx";
import { useFavorites, useToast } from "../../state/StoreProviders.jsx";

export default function ProductDetails({ product }) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { notify } = useToast();
  return (
    <div className="product-detail product-page panel">
      <ProductGallery product={product} />
      <div>
        <span className="page-kicker">
          {product.category} · {product.color}
        </span>
        <h1 className="page-heading">{product.name}</h1>
        {product.model && (
          <div className="model-id">
            Модель {product.model} · Артикул {product.sku}
          </div>
        )}
        <RatingStars score={product.rating} reviewsCount={product.reviews} />
        <p>{product.description}</p>
        <ul className="spec-list">
          {product.specs.map((spec) => (
            <li key={spec}>
              <Check size={15} />
              {spec}
            </li>
          ))}
        </ul>
        <p className={product.inStock ? "positive" : "muted"}>
          {product.inStock ? "В наличии" : "Скоро вернётся"}
        </p>
        <div className="product-page-price">
          <strong className="detail-price">{formatPrice(product.price)}</strong>
          {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
        </div>
        <div className="detail-actions">
          <QuantitySelector
            quantity={quantity}
            onChange={setQuantity}
            label={`Количество ${product.name}`}
          />
          <Button
            disabled={!product.inStock}
            onClick={() => {
              addToCart(product, quantity);
              notify(`${product.name} добавлен в корзину`);
            }}
          >
            {product.inStock ? "Добавить в корзину" : "Нет в наличии"}
          </Button>
        </div>
        <button
          type="button"
          className={`text-link ${isFavorite(product.id) ? "favorite-text" : ""}`}
          aria-pressed={isFavorite(product.id)}
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart
            size={17}
            fill={isFavorite(product.id) ? "currentColor" : "none"}
          />
          {isFavorite(product.id)
            ? "Убрать из избранного"
            : "Сохранить в избранное"}
        </button>
        <div className="page-actions">
          <Link to="/cart" className="text-link">
            Перейти в корзину →
          </Link>
        </div>
        {product.sourceUrl && (
          <small className="demo-note product-sources">
            Цена и наличие на{" "}
            <time dateTime={product.checkedAt}>
              {product.checkedAt.split("-").reverse().join(".")}
            </time>
            <span> · </span>
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={product.sourceUrl}
            >
              {product.source} ↗
            </a>
            {product.makerUrl && (
              <>
                {" "}
                ·{" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={product.makerUrl}
                >
                  Серия у производителя ↗
                </a>
              </>
            )}
          </small>
        )}
      </div>
    </div>
  );
}
