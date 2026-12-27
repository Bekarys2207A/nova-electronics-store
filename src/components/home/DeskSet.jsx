import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { formatPrice } from "../../utils/helpers.js";
import { MAX_QUANTITY } from "../../lib/cart.js";
import Button from "../common/Button.jsx";

const DESK_MODELS = ["xiaomi-a27qi", "ajazz-ak820", "logitech-m190"];

export default function DeskSet({ products }) {
  const { cartItems, addToCart } = useCart();
  const navigate = useNavigate();
  const [ids, setIds] = useState(DESK_MODELS);
  const choices = DESK_MODELS.map((id) =>
    products.find((item) => item.id === id),
  ).filter((item) => item?.inStock);
  if (choices.length < 2) return null;
  const chosen = choices.filter((item) => ids.includes(item.id));
  const total = chosen.reduce((sum, item) => sum + item.price, 0);
  const full = cartItems.find(
    (item) =>
      item.quantity >= MAX_QUANTITY &&
      chosen.some((product) => item.id === product.id),
  );

  function toggle(id) {
    setIds((selected) =>
      selected.includes(id)
        ? selected.filter((key) => key !== id)
        : [...selected, id],
    );
  }
  function addSet() {
    chosen.forEach((product) => addToCart(product, 1));
    navigate("/cart");
  }

  return (
    <section className="desk-set" aria-labelledby="desk-title">
      <div className="desk-scene" aria-hidden="true">
        {choices.map((item) => (
          <img
            key={item.id}
            className={item.id}
            src={item.image}
            loading="lazy"
            alt=""
            data-selected={ids.includes(item.id)}
          />
        ))}
      </div>
      <div className="desk-options">
        <h2 id="desk-title">Собери рабочее место</h2>
        <p>Оставь нужные устройства. Сумма изменится сразу.</p>
        {choices.map((item) => (
          <label key={item.id}>
            <input
              type="checkbox"
              checked={ids.includes(item.id)}
              onChange={() => toggle(item.id)}
              aria-label={item.name}
            />
            <span>
              <Check size={14} />
            </span>
            {item.name}
            <strong>{formatPrice(item.price)}</strong>
          </label>
        ))}
        <div className="desk-total">
          <output aria-label="Сумма комплекта">{formatPrice(total)}</output>
          <Button disabled={!chosen.length || Boolean(full)} onClick={addSet}>
            <ShoppingBag size={17} /> Добавить в корзину
          </Button>
        </div>
        {full && (
          <p role="alert">
            В{" "}
            <Link className="text-link" to="/cart">
              корзине
            </Link>{" "}
            уже {MAX_QUANTITY} шт. {full.name}. Убери модель из комплекта или
            уменьши количество в корзине.
          </p>
        )}
      </div>
    </section>
  );
}
