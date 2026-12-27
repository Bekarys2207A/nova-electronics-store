import CartItem from "./CartItem.jsx";

export default function CartList({ items, onQuantity, onRemove }) {
  return (
    <div className="cart-items">
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
          onQuantity={onQuantity}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
