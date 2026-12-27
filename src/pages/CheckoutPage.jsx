import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { Container, formatPrice } from "../components/ui.jsx";
import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Select from "../components/common/Select.jsx";
import Card from "../components/common/Card.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import { useAuth, useCart, useToast } from "../state/StoreProviders.jsx";
import { useOrders } from "../state/OrdersProvider.jsx";

const CITIES = ["Алматы", "Астана", "Шымкент", "Караганда", "Другой город"];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, totalCount, totalPrice, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    recipient: user?.name || "",
    city: "Алматы",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submissionLock = useRef(false);

  function changeField(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "", form: "" }));
  }

  function submitOrder(event) {
    event.preventDefault();
    if (submissionLock.current) return;
    const nextErrors = {};
    if (values.recipient.trim().length < 2)
      nextErrors.recipient = "Введите имя получателя: не менее 2 символов.";
    if (!CITIES.includes(values.city))
      nextErrors.city = "Выберите город из списка.";
    if (values.address.trim().length < 5)
      nextErrors.address = "Укажите улицу и дом: не менее 5 символов.";
    if (!cartItems.length) nextErrors.form = "Ваша корзина пуста.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    submissionLock.current = true;
    setSubmitting(true);
    try {
      // Имя получателя и адрес нужны только для демонстрации формы.
      // В заказ сохраняем состав, сумму и владельца, без адреса доставки.
      const order = addOrder(cartItems);
      clearCart();
      notify(`Демо-заказ ${order.number} создан`);
      navigate("/profile/orders", {
        replace: true,
        state: { orderNumber: order.number },
      });
    } catch (error) {
      setErrors({
        form: error.message || "Не удалось создать заказ. Попробуйте ещё раз.",
      });
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <Container>
        <span className="page-kicker">Последний шаг</span>
        <h1 className="page-heading">Оформление заказа</h1>
        {!cartItems.length ? (
          <EmptyState
            icon={ShoppingBag}
            className="panel"
            title="Сначала выбери товары"
            message="Добавь понравившиеся модели в корзину, затем возвращайся к оформлению."
          >
            <Link to="/products" className="button button--primary">
              Открыть каталог
            </Link>
          </EmptyState>
        ) : (
          <div className="checkout-layout">
            <form
              className="panel stack-form"
              onSubmit={submitOrder}
              noValidate
            >
              <h2>Кому доставить?</h2>
              <label htmlFor="checkout-recipient">Получатель</label>
              <Input
                id="checkout-recipient"
                name="recipient"
                value={values.recipient}
                onChangeEvent={changeField}
                autoComplete="name"
                maxLength={60}
                placeholder="Имя и фамилия"
                aria-invalid={Boolean(errors.recipient)}
                aria-describedby={
                  errors.recipient ? "recipient-error" : undefined
                }
                required
              />
              {errors.recipient && (
                <p id="recipient-error" className="form-error" role="alert">
                  {errors.recipient}
                </p>
              )}
              <label htmlFor="checkout-city">Город</label>
              <Select
                id="checkout-city"
                name="city"
                value={values.city}
                onChange={changeField}
                autoComplete="address-level2"
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "city-error" : undefined}
              >
                {CITIES.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </Select>
              {errors.city && (
                <p id="city-error" className="form-error" role="alert">
                  {errors.city}
                </p>
              )}
              <label htmlFor="checkout-address">Адрес доставки</label>
              <Input
                id="checkout-address"
                name="address"
                value={values.address}
                onChangeEvent={changeField}
                autoComplete="street-address"
                maxLength={240}
                placeholder="Улица, дом, квартира"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? "address-error" : "checkout-note"
                }
                required
              />
              {errors.address && (
                <p id="address-error" className="form-error" role="alert">
                  {errors.address}
                </p>
              )}
              <p id="checkout-note" className="demo-note">
                Можно указать вымышленные данные. Адрес не сохраняется и никуда
                не отправляется. Оплата и доставка не выполняются.
              </p>
              {errors.form && (
                <p className="form-error" role="alert">
                  {errors.form}
                </p>
              )}
              <Button
                text={submitting ? "Создаём заказ…" : "Создать демо-заказ"}
                type="submit"
                isDisabled={submitting}
              />
              <Link to="/cart" className="text-link">
                ← Вернуться в корзину
              </Link>
            </form>
            <Card
              as="aside"
              className="panel cart-summary"
              aria-label="Состав заказа"
              title={`Твой заказ · ${totalCount}`}
            >
              {cartItems.map((item) => (
                <div key={item.id}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div>
                <span>Доставка</span>
                <span className="positive">Бесплатно</span>
              </div>
              <div className="cart-total">
                <strong>Итого</strong>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <p className="demo-note">
                После оформления демо-заказ появится в разделе «Мои заказы».
              </p>
            </Card>
          </div>
        )}
      </Container>
    </section>
  );
}
