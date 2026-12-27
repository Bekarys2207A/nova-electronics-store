import { memo } from "react";
import { SearchX } from "lucide-react";
import { ProductItem, MemoProductItem } from "./ProductItem.jsx";

export function ProductList({ products, onAdd, mode }) {
  console.log("[NOVA lab9] ProductList render", mode);
  const Item = mode === "after" ? MemoProductItem : ProductItem;
  if (!products.length) {
    return (
      <div className="perf-empty" role="status">
        <SearchX size={30} />
        <h3>Ничего не нашлось</h3>
        <p>Попробуй другое название или выбери все категории.</p>
      </div>
    );
  }
  return (
    <div className="perf-grid" aria-label="Товары">
      {products.map((product) => (
        <Item key={product.id} product={product} onAdd={onAdd} mode={mode} />
      ))}
    </div>
  );
}

// При неизменном массиве пропускается также повторный обход 1000 товаров.
export const MemoProductList = memo(ProductList);
