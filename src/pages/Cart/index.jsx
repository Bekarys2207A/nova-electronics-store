import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Container, formatPrice } from "../../components/ui.jsx";
import { useCart } from "../../context/CartContext.jsx";

import CartList from "../../components/cart/CartList.jsx";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

export default function CartPage() {
  const [confirmClear, setConfirmClear] = useState(false);
  const {
    cartItems,
    totalCount,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  return (
    <section className="page-section">
      <Container>
        <span className="page-kicker">Твой выбор</span>
        <h1 className="page-heading">
          Корзина <span className="muted">· {totalCount}</span>
        </h1>
        {cartItems.length ? (
          <div className="cart-page-layout">
            <div className="panel">
              <CartList
                items={cartItems}
                onQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
              <div className="page-actions">
                <Link to="/products" className="text-link">
                  ← Продолжить покупки
                </Link>
                <button
                  type="button"
                  className="clear-cart"
                  onClick={() => setConfirmClear(true)}
                >
                  Очистить корзину
                </button>
              </div>
            </div>
            <Card
              as="aside"
              className="panel cart-summary"
              aria-label="Итог заказа"
              title="Твой заказ"
            >
              <div>
                <span>Товары ({totalCount})</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div>
                <span>Доставка</span>
                <span className="positive">Бесплатно</span>
              </div>
              <div className="cart-total">
                <strong>Итого</strong>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <Link to="/checkout" className="button button--primary">
                Перейти к оформлению
                <ArrowRight size={17} />
              </Link>
              <p className="demo-note">
                Демонстрационный заказ. Оплата не списывается.
              </p>
            </Card>
          </div>
        ) : (
          <EmptyState
            icon={ShoppingBag}
            className="panel"
            title="Корзина пока пуста"
            message="Найди технику для работы, творчества и любимой музыки."
          >
            <Link to="/products" className="button button--primary">
              В каталог
            </Link>
          </EmptyState>
        )}
        <Modal
          isOpen={confirmClear}
          onClose={() => setConfirmClear(false)}
          title="Очистить корзину?"
        >
          <p>Все товары из корзины будут удалены.</p>
          <div className="page-actions">
            <Button variant="secondary" onClick={() => setConfirmClear(false)}>
              Отмена
            </Button>
            <Button
              onClick={() => {
                clearCart();
                setConfirmClear(false);
              }}
            >
              Очистить
            </Button>
          </div>
        </Modal>
      </Container>
    </section>
  );
}
