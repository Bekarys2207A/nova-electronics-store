import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, ShoppingBag } from "lucide-react";
import { Badge, QuantitySelector, RatingStars } from "../ui.jsx";
import { formatPrice } from "../../utils/helpers.js";
import Button from "../common/Button.jsx";

export default memo(function ProductCard({
  product,
  from,
  favorite,
  onFavorite,
  onAdd,
}) {
  const [quantity, setQuantity] = useState(1);
  const { name: title, description, image: imageUrl, price } = product;
  return (
    <article className="product-card">
      <div className="product-visual">
        <div className="product-badge">
          {product.badge && (
            <Badge
              label={product.badge}
              colorScheme={
                product.badge.includes("%")
                  ? "red"
                  : product.badge === "Хит"
                    ? "yellow"
                    : "green"
              }
            />
          )}
        </div>
        <button
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          aria-label={`${favorite ? "Убрать из избранного" : "В избранное"}: ${title}`}
          aria-pressed={favorite}
          onClick={() => onFavorite(product.id)}
        >
          <Heart size={18} fill={favorite ? "currentColor" : "none"} />
        </button>
        <Link
          className="product-image-button"
          aria-label={`Подробнее: ${title}`}
          to={`/products/${product.id}`}
          state={{ from }}
        >
          <img src={imageUrl} alt={title} loading="lazy" />
        </Link>
        <span className="quick-view">
          Подробнее о товаре <ArrowUpRight size={12} />
        </span>
      </div>
      <div className="product-info">
        <div className="product-category">
          {product.category}
          <span
            className="color-dot"
            style={{ background: product.hex || "#7c8799" }}
            title={product.color}
          />
        </div>
        <h3>
          <Link to={`/products/${product.id}`} state={{ from }}>
            {title}
          </Link>
        </h3>
        <p className="product-description">
          {product.specs?.slice(0, 2).join(" · ") || description}
        </p>
        <RatingStars score={product.rating} reviewsCount={product.reviews} />
        <div className="product-price">
          <strong>{formatPrice(price)}</strong>
          {product.oldPrice > price && (
            <del>{formatPrice(product.oldPrice)}</del>
          )}
        </div>
        <div className="product-actions">
          <QuantitySelector
            quantity={quantity}
            onChange={setQuantity}
            compact
            label={`Количество ${title}`}
          />
          <Button
            variant="secondary"
            disabled={!product.inStock}
            onClick={() => {
              onAdd(product, quantity);
            }}
          >
            {product.inStock ? "В корзину" : "Нет в наличии"}
            <ShoppingBag size={15} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
});
