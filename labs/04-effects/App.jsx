import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Heart,
  Instagram,
  PackageCheck,
  Search,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useLocalStore } from "./useLocalStore";
import { useCatalog } from "./useCatalog";
import { useScrollProgress, useWindowWidth } from "../../src/hooks/useBrowser";
import {
  Button,
  Container,
  Modal,
  Pagination,
  QuantitySelector,
  RatingStars,
  SectionHeader,
  StatCard,
  Toast,
  formatPrice,
} from "../../src/components/ui";
import {
  Benefits,
  Card,
  CategoryFilter,
  Footer,
  Header,
  HeroSection,
  SaleBanner,
  TestimonialCard,
} from "../shared/shop";

const categories = [
  "Все товары",
  "Ноутбуки",
  "Наушники",
  "Клавиатуры",
  "Мыши",
  "Мониторы",
  "Аксессуары",
];
const initialReviews = [
  {
    id: 1,
    authorName: "Алина К.",
    authorRole: "Учёба и творчество",
    avatar: null,
    text: "Наконец собрала рабочее место, за которое хочется возвращаться. Ничего лишнего — просто удобные вещи.",
    date: "2026-10-02",
  },
  {
    id: 2,
    authorName: "Данияр М.",
    authorRole: "Работа из дома",
    avatar: null,
    text: "Удобно сравнить характеристики и сразу подобрать клавиатуру к ноутбуку. Всё нужное оказалось в одном месте.",
    date: "2026-10-04",
  },
  {
    id: 3,
    authorName: "Мария С.",
    authorRole: "Музыка каждый день",
    avatar: null,
    text: "Люблю, когда выбирать технику легко. Добавила несколько вариантов в избранное и спокойно выбрала свой.",
    date: "2026-10-07",
  },
];
function scrollToCatalog() {
  document
    .getElementById("catalog")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Shop() {
  const store = useLocalStore();
  const [category, setCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recommended");
  const [page, setPage] = useState(1);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quickQuantity, setQuickQuantity] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewText, setReviewText] = useState("");
  const [loginError, setLoginError] = useState("");
  const { favoriteIds, totalFavorites, isFavorite, toggleFavorite } = store;
  const { user, isAuthenticated, login } = store;
  const { theme, preference, setPreference } = store;
  const {
    cartItems,
    totalCount,
    totalPrice,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = store;
  const { toast, notify, dismissToast } = store;
  const width = useWindowWidth();
  const progress = useScrollProgress();
  const {
    products,
    total,
    totalPages,
    effectivePage,
    loading,
    error,
    retry,
    isSearchPending,
  } = useCatalog({
    ready: store.ready,
    category,
    searchQuery,
    sortBy,
    page,
    favoritesOnly,
    favoriteIds,
  });
  useEffect(() => {
    document.title = `${favoritesOnly ? "Избранное" : category === "all" ? "Каталог электроники" : category} | NOVA`;
  }, [category, favoritesOnly]);
  // Эффект только при смене страницы каталога, не при первом открытии магазина.
  const previousPage = useRef(page);
  useEffect(() => {
    if (previousPage.current !== page)
      window.scrollTo({ top: 0, behavior: "smooth" });
    previousPage.current = page;
  }, [page]);
  const changeCategory = (value) => {
    setCategory(value === "Все товары" ? "all" : value);
    setPage(1);
  };
  const resetCatalog = () => {
    setCategory("all");
    setSearchQuery("");
    setFavoritesOnly(false);
    setPage(1);
  };
  const openProduct = (product) => {
    setSelectedProduct(product);
    setQuickQuantity(1);
  };
  function submitLogin(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      login({ name: values.get("name"), email: values.get("email") });
      setLoginOpen(false);
      setLoginError("");
      notify(`Добро пожаловать, ${String(values.get("name")).trim()}!`);
    } catch (error) {
      setLoginError(error.message);
    }
  }
  function submitReview(event) {
    event.preventDefault();
    if (!isAuthenticated || !reviewText.trim()) return;
    setReviews((previous) => [
      ...previous,
      {
        id: Date.now(),
        authorName: user.name,
        authorRole: "Покупатель NOVA",
        avatar: user.avatarUrl,
        text: reviewText.trim(),
        date: new Date().toISOString().slice(0, 10),
      },
    ]);
    setReviewText("");
    notify("Спасибо! Ваш отзыв опубликован в этой сессии");
  }
  function submitOrder(event) {
    event.preventDefault();
    if (!cartItems.length) return;
    setReceipt({
      number: `NV-${Date.now().toString().slice(-6)}`,
      count: totalCount,
      total: totalPrice,
    });
    clearCart();
    setCheckoutOpen(false);
  }
  return (
    <div className={`app theme-${theme}`}>
      <a className="skip-link" href="#catalog">
        Перейти к каталогу
      </a>
      <div
        className="reading-progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
      <Header
        store={store}
        width={width}
        onCart={() => setCartOpen(true)}
        onLogin={() => setLoginOpen(true)}
        onFavorites={() => {
          setFavoritesOnly(true);
          setCategory("all");
          setSearchQuery("");
          setPage(1);
        }}
        onCatalog={resetCatalog}
        isFavorites={favoritesOnly}
      />
      <main>
        <Container>
          <HeroSection
            heading={
              <>
                Твоё пространство.
                <br />
                <span>Твоя техника.</span>
              </>
            }
            subheading="Для больших идей, маленьких побед и всего, что ты любишь. Найди технику, которая подходит тебе."
            buttonText="Открыть каталог"
            onAction={() => {
              resetCatalog();
              scrollToCatalog();
            }}
          />
          <Benefits />
          <section
            className="catalog-section"
            id="catalog"
            aria-labelledby="catalog-title"
          >
            <SectionHeader
              id="catalog-title"
              title={favoritesOnly ? "Твоё избранное" : "Найди своё."}
              subtitle={
                favoritesOnly
                  ? "Всё, что понравилось, — в одном месте."
                  : "Хорошая техника. Для твоих больших планов."
              }
              eyebrow="КАТАЛОГ NOVA"
            >
              <span className="section-side-note">
                Моделей в подборке · {favoritesOnly ? totalFavorites : 36}{" "}
                <ArrowUpRight size={17} />
              </span>
            </SectionHeader>
            <CategoryFilter
              categories={categories}
              activeCategory={category === "all" ? "Все товары" : category}
              onChange={changeCategory}
            />
            <div className="catalog-toolbar">
              <label className="search-field">
                <Search size={18} />
                <span className="sr-only">Поиск товаров</span>
                <input
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Что ищем сегодня?"
                  type="search"
                />
                {searchQuery && (
                  <button
                    aria-label="Очистить поиск"
                    onClick={() => {
                      setSearchQuery("");
                      setPage(1);
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </label>
              <span className="results-count" aria-live="polite">
                {isSearchPending
                  ? "Ищем…"
                  : loading
                    ? "Загружаем…"
                    : error
                      ? ""
                      : `Найдено: ${total}`}
              </span>
              <label className="sort-control">
                <SlidersHorizontal size={16} />
                <span className="sr-only">Сортировка товаров</span>
                <select
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="recommended">Рекомендуем</option>
                  <option value="popular">По популярности</option>
                  <option value="price-asc">Сначала дешевле</option>
                  <option value="price-desc">Сначала дороже</option>
                  <option value="rating">По рейтингу</option>
                  <option value="newest">Сначала новинки</option>
                </select>
                <ChevronDown size={14} />
              </label>
            </div>
            {favoritesOnly && (
              <div className="active-filter">
                <Heart size={14} /> Только избранное
                <button
                  onClick={() => {
                    setFavoritesOnly(false);
                    setPage(1);
                  }}
                  aria-label="Показать все товары"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            {error ? (
              <div className="empty-state" role="alert">
                <PackageCheck size={36} />
                <h3>Каталог пока недоступен</h3>
                <p>{error}</p>
                <Button text="Попробовать снова" onClick={retry} />
              </div>
            ) : loading ? (
              <div
                className="product-grid"
                aria-label="Загрузка товаров"
                aria-busy="true"
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="skeleton-card">
                    <div />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            ) : products.length ? (
              <div className="product-grid">
                {products.map((product) => (
                  <Card
                    store={store}
                    key={product.id}
                    title={product.name}
                    description={product.description}
                    imageUrl={product.image}
                    price={product.price}
                    product={product}
                    onOpen={openProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Heart size={36} />
                <h3>
                  {favoritesOnly
                    ? "Здесь будет то, что тебе нравится"
                    : "Пока ничего не нашлось"}
                </h3>
                <p>
                  {favoritesOnly
                    ? "Нажми на сердечко у товара, чтобы сохранить его здесь."
                    : "Попробуй другой запрос или выбери другую категорию."}
                </p>
                <Button text="Посмотреть все товары" onClick={resetCatalog} />
              </div>
            )}
            {!error && (
              <Pagination
                currentPage={effectivePage}
                totalPages={totalPages}
                onChange={setPage}
              />
            )}
          </section>
          <SaleBanner
            onAction={() => {
              setCategory("Аксессуары");
              setPage(1);
              setFavoritesOnly(false);
              setSearchQuery("");
              scrollToCatalog();
            }}
          />
          <section className="editorial" id="about">
            <div className="editorial-image">
              <div className="editorial-circle" />
              <img
                src="/images/products/xiaomi-a27qi-1.jpg"
                alt="Монитор Xiaomi A27Qi"
                loading="lazy"
              />
              <img
                className="editorial-keyboard"
                src="/images/products/ajazz-ak820-1.jpg"
                alt="Компактная клавиатура Ajazz AK820"
                loading="lazy"
              />
              <span>
                MAKE ROOM
                <br />
                FOR YOUR IDEAS.
              </span>
            </div>
            <div className="editorial-copy">
              <span className="eyebrow">БОЛЬШЕ, ЧЕМ ПРОСТО ТЕХНИКА</span>
              <h2>
                Место, где
                <br />
                рождаются идеи.
              </h2>
              <p>
                NOVA — про вещи, которые делают каждый день удобнее. Собери
                пространство для концентрации, творчества и отдыха. Начни с
                того, что важно тебе.
              </p>
              <button className="text-link" onClick={() => setGuideOpen(true)}>
                Как собрать свой сетап <ArrowUpRight size={18} />
              </button>
            </div>
          </section>
          <section className="stats-section">
            <SectionHeader
              title="Небольшие детали. Большое впечатление."
              subtitle="Демонстрационные показатели учебного магазина."
              align="center"
            />
            <div className="stats-grid">
              <StatCard
                title="Товаров в коллекции"
                value={36}
                change={20}
                isPositive
              />
              <StatCard
                title="Заказов за месяц"
                value={1280}
                change={12}
                isPositive
              />
              <StatCard
                title="Довольных покупателей"
                value={98}
                change={3}
                isPositive
              />
              <StatCard
                title="Время сборки, минут"
                value={35}
                change={8}
                isPositive={false}
              />
            </div>
          </section>
          <section className="reviews-section" id="reviews">
            <SectionHeader
              eyebrow="ВЫБИРАЮТ СВОЁ"
              title="У каждого — своя NOVA."
              subtitle="Истории о технике, которая вписалась в жизнь."
            />
            <div className="reviews-grid">
              {reviews.map((review) => (
                <TestimonialCard key={review.id} {...review} />
              ))}
            </div>
            <form className="review-form" onSubmit={submitReview}>
              <label htmlFor="review">
                {isAuthenticated
                  ? `${user.name}, поделись впечатлением`
                  : "Твоя история тоже может быть здесь"}
              </label>
              <div>
                <textarea
                  id="review"
                  rows="2"
                  value={reviewText}
                  disabled={!isAuthenticated}
                  onChange={(event) => setReviewText(event.target.value)}
                  placeholder={
                    isAuthenticated
                      ? "Что понравилось в NOVA?"
                      : "Войди в профиль, чтобы оставить отзыв"
                  }
                  required
                  minLength={5}
                  maxLength={600}
                />
                {isAuthenticated ? (
                  <Button
                    text="Отправить отзыв"
                    type="submit"
                    isDisabled={reviewText.trim().length < 5}
                  />
                ) : (
                  <Button
                    text="Войти в профиль"
                    variant="outline"
                    onClick={() => setLoginOpen(true)}
                  />
                )}
              </div>
            </form>
          </section>
        </Container>
      </main>
      <Footer
        store={store}
        copyrightText="© 2026 NOVA. Учебный проект."
        socialLinks={[
          {
            platform: "Instagram",
            url: "https://www.instagram.com/",
            icon: <Instagram size={18} />,
          },
          {
            platform: "Telegram",
            url: "https://telegram.org/",
            icon: <Send size={18} />,
          },
        ]}
      />
      <div className="theme-preference">
        <Container>
          <label>
            Оформление{" "}
            <select
              aria-label="Режим оформления"
              value={preference}
              onChange={(event) => setPreference(event.target.value)}
            >
              <option value="system">Как на устройстве</option>
              <option value="light">Светлое</option>
              <option value="dark">Тёмное</option>
            </select>
          </label>
          <span>Сделано с вниманием к деталям.</span>
        </Container>
      </div>
      <Modal
        isOpen={Boolean(selectedProduct)}
        title="Ближе к твоему выбору"
        onClose={() => setSelectedProduct(null)}
        className="product-modal"
      >
        {selectedProduct && (
          <div className="product-detail">
            <div className="detail-image">
              <img src={selectedProduct.image} alt={selectedProduct.name} />
            </div>
            <div>
              <span className="eyebrow">{selectedProduct.category}</span>
              <h3>{selectedProduct.name}</h3>
              <RatingStars
                score={selectedProduct.rating}
                reviewsCount={selectedProduct.reviews}
              />
              <p>{selectedProduct.description}</p>
              <ul className="spec-list">
                {(
                  selectedProduct.specs || [
                    selectedProduct.description,
                    "Продуманный дизайн",
                    "Для твоего рабочего места",
                  ]
                ).map((spec) => (
                  <li key={spec}>
                    <Check size={15} />
                    {spec}
                  </li>
                ))}
              </ul>
              <strong className="detail-price">
                {formatPrice(selectedProduct.price)}
              </strong>
              <div className="detail-actions">
                <QuantitySelector
                  quantity={quickQuantity}
                  onChange={setQuickQuantity}
                />
                <Button
                  text={
                    selectedProduct.inStock
                      ? "Добавить в корзину"
                      : "Нет в наличии"
                  }
                  isDisabled={!selectedProduct.inStock}
                  onClick={() => {
                    addToCart(selectedProduct, quickQuantity);
                    notify(`${selectedProduct.name} добавлен в корзину`);
                  }}
                />
              </div>
              <button
                className={`text-link ${isFavorite(selectedProduct.id) ? "favorite-text" : ""}`}
                onClick={() => toggleFavorite(selectedProduct.id)}
              >
                <Heart
                  size={17}
                  fill={
                    isFavorite(selectedProduct.id) ? "currentColor" : "none"
                  }
                />
                {isFavorite(selectedProduct.id)
                  ? "Убрать из избранного"
                  : "Сохранить в избранное"}
              </button>
              <small className="demo-note">
                Модель и характеристики созданы для учебного проекта.
              </small>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={cartOpen}
        title={`Твоя корзина · ${totalCount}`}
        onClose={() => setCartOpen(false)}
        kind="drawer"
      >
        {cartItems.length ? (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div>
                    <h3>{item.name}</h3>
                    <p>{formatPrice(item.price)}</p>
                    <QuantitySelector
                      quantity={item.quantity}
                      onChange={(value) => updateQuantity(item.id, value)}
                      compact
                      label={`Количество ${item.name}`}
                    />
                  </div>
                  <button
                    className="icon-button remove-item"
                    aria-label={`Удалить ${item.name}`}
                    onClick={() => removeFromCart(item.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </article>
              ))}
            </div>
            <div className="cart-summary">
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
              <Button
                text="Перейти к оформлению"
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
              >
                <ArrowRight size={17} />
              </Button>
              <button className="clear-cart" onClick={clearCart}>
                Очистить корзину
              </button>
              <p className="demo-note">
                Демонстрационный заказ. Оплата не списывается.
              </p>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <ShoppingBag size={42} />
            <h3>Пока немного пусто</h3>
            <p>Самое время найти что-то для себя.</p>
            <Button
              text="В каталог"
              onClick={() => {
                setCartOpen(false);
                resetCatalog();
                scrollToCatalog();
              }}
            />
          </div>
        )}
      </Modal>
      <Modal
        isOpen={loginOpen}
        title="Привет, это NOVA."
        onClose={() => setLoginOpen(false)}
      >
        <p className="modal-intro">
          Создай демо-профиль, чтобы делиться впечатлениями. Настоящая
          регистрация и пароль не нужны.
        </p>
        <form className="stack-form" onSubmit={submitLogin}>
          <label>
            Твоё имя
            <input
              name="name"
              autoComplete="given-name"
              placeholder="Как к тебе обращаться?"
              required
              minLength={2}
              maxLength={60}
            />
          </label>
          <label>
            Электронная почта
            <input
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              type="email"
              required
            />
          </label>
          {loginError && (
            <p className="form-error" role="alert">
              {loginError}
            </p>
          )}
          <Button text="Продолжить" type="submit" />
          <p className="demo-note">
            Данные остаются в этом браузере. Достаточно вымышленного адреса.
          </p>
        </form>
      </Modal>
      <Modal
        isOpen={checkoutOpen}
        title="Оформление заказа"
        onClose={() => setCheckoutOpen(false)}
      >
        <p className="modal-intro">
          Один шаг до обновления твоего пространства.
        </p>
        <form className="stack-form" onSubmit={submitOrder}>
          <label>
            Получатель
            <input
              name="recipient"
              defaultValue={user?.name || ""}
              required
              minLength={2}
              placeholder="Имя и фамилия"
            />
          </label>
          <label>
            Город
            <select name="city" defaultValue="Алматы">
              <option>Алматы</option>
              <option>Астана</option>
              <option>Шымкент</option>
              <option>Караганда</option>
              <option>Другой город</option>
            </select>
          </label>
          <label>
            Адрес доставки
            <input
              name="address"
              required
              minLength={5}
              placeholder="Улица, дом, квартира"
            />
          </label>
          <div className="checkout-total">
            <span>К оплате</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <Button
            text="Создать демо-заказ"
            type="submit"
            isDisabled={!cartItems.length}
          />
          <p className="demo-note">
            Учебное оформление. Данные никуда не отправляются, реальные доставка
            и оплата не выполняются.
          </p>
        </form>
      </Modal>
      <Modal
        isOpen={Boolean(receipt)}
        title="Всё получилось!"
        onClose={() => setReceipt(null)}
      >
        {receipt && (
          <div className="success-state">
            <CheckCircle2 size={60} />
            <h3>Заказ {receipt.number} создан</h3>
            <p>
              Товаров: {receipt.count} · {formatPrice(receipt.total)}
            </p>
            <p>Это демонстрация оформления. Платёж не проводился.</p>
            <Button
              text="Продолжить покупки"
              onClick={() => setReceipt(null)}
            />
          </div>
        )}
      </Modal>
      <Modal
        isOpen={guideOpen}
        title="Твоё рабочее место — твои правила"
        onClose={() => setGuideOpen(false)}
        className="guide-modal"
      >
        <div className="guide-content">
          <p>
            Хороший сетап начинается с привычек. Подумай, что ты делаешь чаще:
            пишешь код, работаешь с текстом, учишься или создаёшь иллюстрации.
          </p>
          <h3>01. Экран, на котором хватает места</h3>
          <p>
            Начни с монитора или ноутбука. Обращай внимание на размер экрана,
            доступные разъёмы и возможность удобно расположить устройство на
            столе.
          </p>
          <h3>02. Вещи, которых касаешься каждый день</h3>
          <p>
            Клавиатура и мышь должны соответствовать твоим задачам и привычкам.
            Компактный формат оставляет больше места, а дополнительные клавиши
            удобны для работы с числами.
          </p>
          <h3>03. Свой звук</h3>
          <p>
            Наушники помогают сосредоточиться и переключиться на любимую музыку.
            Для звонков обрати внимание на микрофон и удобство длительного
            использования.
          </p>
          <h3>04. Меньше визуального шума</h3>
          <p>
            Подставка, коврик и аккуратно уложенные кабели делают рабочее место
            приятнее. Собирай комплект постепенно — начни с одного полезного
            изменения.
          </p>
          <Button
            text="Найти свою технику"
            onClick={() => {
              setGuideOpen(false);
              resetCatalog();
              scrollToCatalog();
            }}
          />
        </div>
      </Modal>
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
}
export default function App() {
  return <Shop />;
}
