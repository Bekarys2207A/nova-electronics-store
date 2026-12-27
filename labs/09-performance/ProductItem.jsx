import { memo } from "react";
import { Plus, Star } from "lucide-react";

export function ProductItem({ product, onAdd, mode }) {
  console.log("ProductItem render", mode, product.id);
  return (
    <article className="perf-product" data-product-id={product.id}>
      <div className="perf-product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width="220"
          height="160"
        />
        <span className="perf-rating">
          <Star size={12} fill="currentColor" />
          {product.rating ? product.rating.toFixed(1) : "—"}
        </span>
      </div>
      <div className="perf-product-body">
        <p>{product.category}</p>
        <h3>{product.name}</h3>
        <strong>{product.price.toLocaleString("ru-RU")} ₸</strong>
        <button
          type="button"
          onClick={() => onAdd(product)}
          aria-label={`Добавить в корзину: ${product.name}`}
        >
          <Plus size={16} /> Добавить в корзину
        </button>
      </div>
    </article>
  );
}

// По умолчанию React сравнивает props поверхностно: product и onAdd
// должны сохранять ссылки, иначе memo не сможет пропустить рендер.
export const MemoProductItem = memo(ProductItem);
