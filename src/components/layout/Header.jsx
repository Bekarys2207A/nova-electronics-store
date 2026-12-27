import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Check,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
  ShoppingBag,
  Sun,
  CalendarDays,
  UserRound,
  X,
} from "lucide-react";
import {
  useAuth,
  useCart,
  useFavorites,
  useTheme,
  useToast,
} from "../../state/StoreProviders.jsx";
import { Container, Logo } from "../ui.jsx";
function Navigation({ navItems, onNavigate }) {
  return (
    <nav className="navigation" aria-label="Главная навигация">
      {navItems.map((item) => (
        <NavLink
          key={item.id}
          to={item.link}
          end={item.link === "/"}
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
          onClick={(event) => onNavigate?.(item, event)}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
function UserProfile({ user }) {
  return (
    <div className="user-profile">
      <img
        src={user.avatarUrl || "/images/avatar.svg"}
        alt=""
        width="42"
        height="42"
      />
      <div>
        <strong>{user.name}</strong>
        <span>{user.email}</span>
        <small>{user.role || "Покупатель"}</small>
      </div>
    </div>
  );
}
export default function Header({ onLogin, width }) {
  const { theme, toggleTheme, setPreference, preference } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount } = useCart();
  const { totalFavorites } = useFavorites();
  const { notify } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest("header"))
      )
        setMenuOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [menuOpen]);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  useEffect(() => {
    if (width >= 768) setMenuOpen(false);
  }, [width]);
  useEffect(() => {
    if (!profileOpen) return;
    const outside = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [profileOpen]);
  const navItems = [
    { id: "catalog", label: "Каталог", link: "/products" },
    {
      id: "favorites",
      label: `Избранное${totalFavorites ? ` (${totalFavorites})` : ""}`,
      link: "/favorites",
    },
    { id: "about", label: "О NOVA", link: "/about" },
  ];
  function closeNavigation() {
    setMenuOpen(false);
  }
  return (
    <>
      <div className="utility-bar">
        <Container>
          <span>
            <CalendarDays size={13} /> Цены проверены 26 декабря 2026
          </span>
          <span className="utility-right">
            <MapPin size={13} /> Алматы <span>·</span> KZT / ₸
          </span>
        </Container>
      </div>
      <header className={`header theme-${theme}`}>
        <Container className="header-inner">
          <Link to="/" aria-label="NOVA — на главную">
            <Logo src="/images/logo.svg" altText="NOVA" />
          </Link>
          <div className="desktop-navigation">
            <Navigation navItems={navItems} onNavigate={closeNavigation} />
          </div>
          <div className="header-actions">
            <button
              className="icon-button theme-toggle"
              title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
              aria-label={
                theme === "dark"
                  ? "Включить светлую тему"
                  : "Включить тёмную тему"
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="profile-menu" ref={profileRef}>
              <button
                className="icon-button"
                aria-label={
                  isAuthenticated ? "Меню профиля" : "Войти в профиль"
                }
                aria-expanded={isAuthenticated ? profileOpen : undefined}
                onClick={() =>
                  isAuthenticated ? setProfileOpen(!profileOpen) : onLogin()
                }
              >
                {isAuthenticated ? (
                  <img
                    className="header-avatar"
                    src={user.avatarUrl || "/images/avatar.svg"}
                    alt=""
                  />
                ) : (
                  <UserRound size={20} />
                )}
              </button>
              {profileOpen && (
                <div className="dropdown profile-dropdown">
                  <UserProfile user={user} />
                  <Link
                    className="profile-page-link"
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                  >
                    Личный кабинет
                  </Link>
                  <button
                    onClick={() => {
                      setPreference("system");
                      notify("Тема следует настройкам устройства");
                      setProfileOpen(false);
                    }}
                  >
                    <Monitor size={16} /> Системная тема{" "}
                    {preference === "system" && <Check size={15} />}
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setProfileOpen(false);
                      notify("Вы вышли из профиля");
                    }}
                  >
                    <LogOut size={16} /> Выйти
                  </button>
                </div>
              )}
            </div>
            <Link
              to="/cart"
              className="button button--outline cart-trigger"
              aria-label={`Открыть корзину, товаров: ${totalCount}`}
            >
              <ShoppingBag size={19} />
              <span className="cart-label">Корзина</span>
              <span className="cart-count" key={totalCount}>
                {totalCount}
              </span>
            </Link>
            <button
              className="icon-button mobile-toggle"
              aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </Container>
        {menuOpen && (
          <Container className="mobile-navigation">
            <Navigation
              navItems={navItems.map((item) =>
                item.id === "favorites"
                  ? { ...item, label: `Избранное (${totalFavorites})` }
                  : item,
              )}
              onNavigate={closeNavigation}
            />
            <button
              onClick={() => {
                setPreference("system");
                setMenuOpen(false);
              }}
            >
              Тема как на устройстве
            </button>
          </Container>
        )}
      </header>
    </>
  );
}
