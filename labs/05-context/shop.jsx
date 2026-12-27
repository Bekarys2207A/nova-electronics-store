import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  Headphones,
  Heart,
  Laptop,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Mouse,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Truck,
  UserRound,
  X,
  Keyboard,
  Cable,
  Grid2X2,
} from "lucide-react";
import {
  useAuth,
  useCart,
  useFavorites,
  useTheme,
  useToast,
} from "../../src/state/StoreProviders";
import {
  Badge,
  Button,
  Container,
  Logo,
  QuantitySelector,
  RatingStars,
  formatPrice,
} from "../../src/components/ui";
const categoryIcons = {
  Ноутбуки: Laptop,
  Наушники: Headphones,
  Клавиатуры: Keyboard,
  Мыши: Mouse,
  Мониторы: Monitor,
  Аксессуары: Cable,
  "Все товары": Grid2X2,
};

/** @param {{navItems: Array<{id:string,label:string,link:string}>, onNavigate?:Function, activeId?:string}} props */
export function Navigation({ navItems, onNavigate, activeId }) {
  return (
    <nav className="navigation" aria-label="Главная навигация">
      {navItems.map((item) => (
        <a
          key={item.id}
          href={item.link}
          className={activeId === item.id ? "active" : ""}
          onClick={(event) => onNavigate?.(item, event)}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
/** @param {{user: {name:string,avatarUrl:string,role:string,email:string}}} props */
export function UserProfile({ user }) {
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
export function Header({
  onCart,
  onLogin,
  onFavorites,
  onCatalog,
  isFavorites,
  width,
}) {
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
    { id: "catalog", label: "Каталог", link: "#catalog" },
    {
      id: "favorites",
      label: `Избранное${totalFavorites ? ` (${totalFavorites})` : ""}`,
      link: "#catalog",
    },
    { id: "about", label: "О NOVA", link: "#about" },
  ];
  function navigate(item) {
    if (item.id === "catalog") onCatalog();
    if (item.id === "favorites") onFavorites();
    setMenuOpen(false);
  }
  return (
    <>
      <div className="utility-bar">
        <Container>
          <span>
            <Truck size={13} /> Техника ближе. Доставка по Казахстану.
          </span>
          <span className="utility-right">
            Алматы <span>·</span> KZT / ₸
          </span>
        </Container>
      </div>
      <header className={`header theme-${theme}`}>
        <Container className="header-inner">
          <a href="#" aria-label="NOVA — на главную" onClick={onCatalog}>
            <Logo src="/images/logo.svg" altText="NOVA" />
          </a>
          <div className="desktop-navigation">
            <Navigation
              navItems={navItems}
              onNavigate={navigate}
              activeId={isFavorites ? "favorites" : "catalog"}
            />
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
            <Button
              text=""
              variant="outline"
              className="cart-trigger"
              aria-label={`Открыть корзину, товаров: ${totalCount}`}
              onClick={onCart}
            >
              <ShoppingBag size={19} />
              <span className="cart-label">Корзина</span>
              <span className="cart-count">{totalCount}</span>
            </Button>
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
              onNavigate={navigate}
              activeId={isFavorites ? "favorites" : "catalog"}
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
/** @param {{heading:import('react').ReactNode,subheading:string,buttonText:string,onAction:Function}} props */
export function HeroSection({ heading, subheading, buttonText, onAction }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <span className="eyebrow">
          <span className="small-dot" /> НОВАЯ ЭРА ТВОЕГО ПРОСТРАНСТВА
        </span>
        <h1 id="hero-title">{heading}</h1>
        <p>{subheading}</p>
        <Button text={buttonText} onClick={onAction}>
          <ArrowUpRight size={19} />
        </Button>
        <div className="hero-footnote">
          <span className="avatar-stack">
            <span>А</span>
            <span>М</span>
            <span>Д</span>
          </span>
          <div>
            <span className="little-stars">★★★★★</span>
            <small>Вдохновение для твоего сетапа</small>
          </div>
        </div>
      </div>
      <div className="hero-visual">
        <span className="hero-watermark" aria-hidden="true">
          SOUND
        </span>
        <div className="hero-orbit" />
        <img
          src="/images/products/sony-wh-ch720n-1.png"
          alt="Белые беспроводные наушники Sony WH-CH720N"
          fetchPriority="high"
        />
        <div className="hero-product-caption">
          <span>МЕНЬШЕ ШУМА. БОЛЬШЕ ТЕБЯ.</span>
          <strong>Sony WH-CH720N</strong>
        </div>
        <span className="hero-visual-label">
          <span /> БЕСПРОВОДНАЯ СВОБОДА
        </span>
        <span className="hero-index">01 / 06</span>
      </div>
    </section>
  );
}
export function Benefits() {
  return (
    <div className="benefits">
      <div>
        <Truck />
        <span>
          <strong>Бережная доставка</strong>
          <small>По всему Казахстану</small>
        </span>
      </div>
      <div>
        <ShieldCheck />
        <span>
          <strong>Уверенность в выборе</strong>
          <small>Подробные характеристики</small>
        </span>
      </div>
      <div>
        <Headphones />
        <span>
          <strong>Всё для твоего ритма</strong>
          <small>Работа, учёба и любимые игры</small>
        </span>
      </div>
      <div>
        <Sparkles />
        <span>
          <strong>Продумано до мелочей</strong>
          <small>Техника, которую приятно выбрать</small>
        </span>
      </div>
    </div>
  );
}
/** @param {{categories:string[],activeCategory:string,onChange:Function}} props */
export function CategoryFilter({ categories, activeCategory, onChange }) {
  return (
    <div
      className="category-filter"
      role="group"
      aria-label="Категории товаров"
    >
      {categories.map((category) => {
        const Icon = categoryIcons[category] || Grid2X2;
        return (
          <button
            key={category}
            onClick={() => onChange(category)}
            className={activeCategory === category ? "active" : ""}
            aria-pressed={activeCategory === category}
          >
            <Icon size={19} />
            {category}
          </button>
        );
      })}
    </div>
  );
}
/** @param {{title:string,description:string,imageUrl:string,price:number,product:Object,onOpen:Function}} props */
export function Card({ title, description, imageUrl, price, product, onOpen }) {
  const { theme } = useTheme();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { notify } = useToast();
  const [quantity, setQuantity] = useState(1);
  const favorite = isFavorite(product.id);
  return (
    <article className={`product-card theme-${theme}`}>
      <div className="product-visual">
        <div className="product-badge">
          {product.badge && (
            <Badge
              label={product.badge}
              colorScheme={
                product.badge.includes("%")
                  ? "red"
                  : product.badge === "Хит"
                    ? "yellow"
                    : "green"
              }
            />
          )}
        </div>
        <button
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          aria-label={`${favorite ? "Убрать из избранного" : "В избранное"}: ${title}`}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart size={18} fill={favorite ? "currentColor" : "none"} />
        </button>
        <button
          className="product-image-button"
          aria-label={`Подробнее: ${title}`}
          onClick={() => onOpen(product)}
        >
          <img src={imageUrl} alt={title} loading="lazy" />
        </button>
        <span className="quick-view">
          Быстрый просмотр <ArrowUpRight size={12} />
        </span>
      </div>
      <div className="product-info">
        <div className="product-category">
          {product.category}
          <span
            className="color-dot"
            style={{
              background:
                {
                  Графит: "#383d48",
                  Белый: "#e1e4e9",
                  "Синий акцент": "#667ea7",
                  Серебристый: "#aeb4bf",
                  Чёрный: "#282b30",
                  Бежевый: "#d8c5ab",
                }[product.color] || "#7c8799",
            }}
            title="Цвет корпуса"
          />
        </div>
        <h3>
          <button onClick={() => onOpen(product)}>{title}</button>
        </h3>
        <p className="product-description">{description}</p>
        <RatingStars score={product.rating} reviewsCount={product.reviews} />
        <div className="product-price">
          <strong>{formatPrice(price)}</strong>
          {product.oldPrice > price && (
            <del>{formatPrice(product.oldPrice)}</del>
          )}
        </div>
        <div className="product-actions">
          <QuantitySelector
            quantity={quantity}
            onChange={setQuantity}
            compact
            label={`Количество ${title}`}
          />
          <Button
            text={product.inStock ? "В корзину" : "Нет в наличии"}
            variant="secondary"
            isDisabled={!product.inStock}
            onClick={() => {
              addToCart(product, quantity);
              notify(`${title} добавлен в корзину`);
            }}
          >
            <ShoppingBag size={15} />
          </Button>
        </div>
      </div>
    </article>
  );
}
export function SaleBanner({ onAction }) {
  const [remaining, setRemaining] = useState(10 * 60);
  useEffect(() => {
    const deadline = Date.now() + 10 * 60 * 1000;
    const timer = setInterval(
      () =>
        setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="sale-banner">
      <div className="sale-icon">
        <Sparkles size={23} />
      </div>
      <div>
        <strong>Маленькое обновление. Большая разница.</strong>
        <p>Найди свой следующий любимый аксессуар.</p>
      </div>
      <div
        className="countdown"
        aria-label={`До конца предложения ${Math.floor(remaining / 60)} минут ${remaining % 60} секунд`}
      >
        <span>Предложение дня</span>
        <strong>
          {String(Math.floor(remaining / 3600)).padStart(2, "0")} <i>:</i>{" "}
          {String(Math.floor(remaining / 60) % 60).padStart(2, "0")} <i>:</i>{" "}
          {String(remaining % 60).padStart(2, "0")}
        </strong>
      </div>
      <Button
        text={remaining ? "Посмотреть" : "В каталог"}
        variant="outline"
        onClick={onAction}
      >
        <ArrowRight size={16} />
      </Button>
    </section>
  );
}
/** @param {{authorName:string,authorRole:string,avatar:string|null,text:string,date:string}} props */
export function TestimonialCard({
  authorName,
  authorRole,
  avatar,
  text,
  date,
}) {
  return (
    <article className="testimonial">
      <div className="little-stars">★★★★★</div>
      <p>«{text}»</p>
      <div className="testimonial-author">
        {avatar ? (
          <img src={avatar} alt="" width="38" height="38" />
        ) : (
          <span className="initial-avatar">{authorName[0]}</span>
        )}
        <div>
          <strong>{authorName}</strong>
          <span>{authorRole}</span>
        </div>
        <time dateTime={date}>
          {new Date(`${date}T12:00:00`).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "short",
          })}
        </time>
      </div>
    </article>
  );
}
/** @param {{copyrightText:string,socialLinks:Array<{platform:string,url:string,icon:import('react').ReactNode}>}} props */
export function Footer({ copyrightText, socialLinks }) {
  const { theme } = useTheme();
  return (
    <footer className={`footer theme-${theme}`}>
      <Container>
        <div className="footer-main">
          <div>
            <a href="#" aria-label="NOVA — наверх">
              <Logo
                src="/images/logo.svg"
                altText="NOVA"
                width={116}
                height={30}
              />
            </a>
            <p>
              Техника для твоего пространства.
              <br />И для всего, что ты задумал.
            </p>
          </div>
          <div className="footer-links">
            <a href="#catalog">Каталог</a>
            <a href="#about">О NOVA</a>
            <a href="#reviews">Отзывы</a>
          </div>
          <div className="social-links">
            {socialLinks.map(({ platform, url, icon }) => (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={platform}
              >
                {icon}
                <span>{platform}</span>
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>{copyrightText}</span>
          <span>
            Цены на 26.12.2026. Оформление заказа учебное, без оплаты.
          </span>
        </div>
      </Container>
    </footer>
  );
}
