import { startTransition } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { LogOut, Package, Settings, UserRound } from "lucide-react";
import { Container, formatPrice } from "../../components/ui.jsx";
import Select from "../../components/common/Select.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import { useAuth, useTheme } from "../../state/StoreProviders.jsx";
import { useOrders } from "../../state/OrdersProvider.jsx";

export default function ProfileLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <section className="page-section">
      <Container>
        <span className="page-kicker">Твоё пространство</span>
        <h1 className="page-heading">Личный кабинет</h1>
        <div className="account-layout">
          <aside className="panel account-sidebar">
            <div className="account-user">
              <img
                src={user?.avatarUrl || "/images/avatar.svg"}
                alt=""
                width={56}
                height={56}
              />
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
            <nav className="account-nav" aria-label="Разделы личного кабинета">
              <NavLink to="/profile" end>
                <UserRound size={18} />
                Обзор
              </NavLink>
              <NavLink to="/profile/orders">
                <Package size={18} />
                Мои заказы
              </NavLink>
              <NavLink to="/profile/settings">
                <Settings size={18} />
                Настройки
              </NavLink>
            </nav>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                startTransition(() => {
                  logout();
                  navigate("/", { replace: true });
                });
              }}
            >
              <LogOut size={17} />
              Выйти из профиля
            </button>
          </aside>
          <div className="account-content">
            <Outlet />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function ProfileOverview() {
  const { user, remembered } = useAuth();
  const { orders } = useOrders();
  return (
    <section className="panel">
      <span className="page-kicker">Всегда на связи</span>
      <h2>Привет, {user?.name}!</h2>
      <p>Здесь собраны твои демо-заказы и настройки оформления.</p>
      <dl className="profile-details">
        <div>
          <dt>Имя</dt>
          <dd>{user?.name}</dd>
        </div>
        <div>
          <dt>Электронная почта</dt>
          <dd>{user?.email}</dd>
        </div>
        <div>
          <dt>Заказов в этой сессии</dt>
          <dd>{orders.length}</dd>
        </div>
      </dl>
      <div className="page-actions">
        <Link to="/products" className="button button--primary">
          Найти что-то новое
        </Link>
        <Link to="/profile/orders" className="text-link">
          Мои заказы →
        </Link>
      </div>
      <p className="demo-note">
        {remembered
          ? "Демо-заказы сохраняются в этой вкладке до выхода из профиля или закрытия вкладки."
          : "Вход без запоминания. Демо-заказы исчезнут при выходе или обновлении страницы."}
      </p>
    </section>
  );
}

export function OrdersPage() {
  const { orders } = useOrders();
  const location = useLocation();
  const confirmedOrder = orders.find(
    (order) => order.number === location.state?.orderNumber,
  );
  return (
    <section>
      <h2>Мои заказы</h2>
      <p className="page-intro">Здесь собраны демо-заказы из этой вкладки.</p>
      {confirmedOrder && (
        <p className="success-note" role="status">
          Заказ {confirmedOrder.number} создан. Спасибо за выбор NOVA! Оплата не
          списана.
        </p>
      )}
      {orders.length ? (
        <div className="order-list">
          {orders.map((order) => (
            <article className="panel order-card" key={order.id}>
              <div className="order-meta">
                <div>
                  <h3>{order.number}</h3>
                  <time dateTime={order.createdAt}>
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "long",
                      timeStyle: "short",
                    }).format(new Date(order.createdAt))}
                  </time>
                </div>
                <span className="badge badge--green">Демо-заказ</span>
              </div>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <Link to={`/products/${item.id}`}>{item.name}</Link>
                    <span>
                      {item.quantity} шт. ·{" "}
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <span>Товаров: {order.totalCount}</span>
                <strong>{formatPrice(order.totalPrice)}</strong>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Package}
          className="panel"
          heading="h3"
          title="Заказов пока нет"
          message="Твой первый выбор уже ждёт в каталоге."
        >
          <Link to="/products" className="button button--primary">
            Перейти в каталог
          </Link>
        </EmptyState>
      )}
      <p className="demo-note">
        При выходе из профиля история заказов в этой вкладке очищается. Адрес
        доставки не сохраняется.
      </p>
    </section>
  );
}

export function ProfileSettings() {
  const { preference, setPreference, theme } = useTheme();
  return (
    <section className="panel">
      <h2>Настройки</h2>
      <p>Выбери оформление, в котором тебе комфортно.</p>
      <div className="stack-form">
        <label htmlFor="profile-theme">Тема сайта</label>
        <Select
          id="profile-theme"
          value={preference}
          onChange={(event) => setPreference(event.target.value)}
        >
          <option value="system">Как на устройстве</option>
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
        </Select>
        <p role="status">
          Сейчас включена {theme === "dark" ? "тёмная" : "светлая"} тема.
        </p>
      </div>
      <p className="demo-note">
        Выбор сохраняется автоматически в этом браузере и применяется ко всем
        страницам.
      </p>
    </section>
  );
}
