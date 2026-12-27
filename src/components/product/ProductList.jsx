import { memo, useCallback } from "react";
import { useCart } from "../../context/CartContext.jsx";
import { useFavorites, useToast } from "../../state/StoreProviders.jsx";
import ProductCard from "./ProductCard.jsx";

export default memo(function ProductList({ products, from }) {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { notify } = useToast();
  const handleAdd = useCallback(
    (product, quantity) => {
      addToCart(product, quantity);
      notify(`${product.name} добавлен в корзину`);
    },
    [addToCart, notify],
  );
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          from={from}
          favorite={isFavorite(product.id)}
          onFavorite={toggleFavorite}
          onAdd={handleAdd}
        />
      ))}
    </div>
  );
});
