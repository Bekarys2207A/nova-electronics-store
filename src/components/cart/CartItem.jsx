import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { QuantitySelector } from "../ui.jsx";
import { formatPrice } from "../../utils/helpers.js";

export default function CartItem({ item, onQuantity, onRemove }) {
  return (
    <article className="cart-item">
      <Link to={`/products/${item.id}`} aria-label={`Открыть ${item.name}`}>
        <img src={item.image} alt="" />
      </Link>
      <div>
        <h2>
          <Link to={`/products/${item.id}`}>{item.name}</Link>
        </h2>
        <p>{formatPrice(item.price)} за шт.</p>
        <QuantitySelector
          quantity={item.quantity}
          onChange={(quantity) => onQuantity(item.id, quantity)}
          compact
          label={`Количество ${item.name}`}
        />
      </div>
      <button
        type="button"
        className="icon-button remove-item"
        aria-label={`Удалить ${item.name}`}
        onClick={() => onRemove(item.id)}
      >
        <Trash2 size={17} aria-hidden="true" />
      </button>
      <strong>{formatPrice(item.price * item.quantity)}</strong>
    </article>
  );
}
