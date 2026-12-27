import { useState } from "react";
import products from "../../src/data/products.json";
import {
  Button,
  Container,
  Modal,
  RatingStars,
  SectionHeader,
  StatCard,
  formatPrice,
} from "../../src/components/ui";
import {
  Benefits,
  Card,
  CategoryFilter,
  Footer,
  Header,
  HeroSection,
  TestimonialCard,
  UserProfile,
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
const user = {
  name: "Алекс Новиков",
  avatarUrl: "/images/avatar.svg",
  role: "Покупатель",
  email: "alex@example.com",
};
/** №2: каждый блок получает предметные данные через props. State нужен только для демонстрации диалога и выбора категории. */
export default function App() {
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState("Все товары");
  const store = {
    theme: "light",
    preference: "light",
    user,
    isAuthenticated: true,
    totalCount: 0,
    totalFavorites: 0,
    isFavorite: () => false,
    toggleFavorite: () => {},
    notify: () => {},
    toggleTheme: () => {},
    setPreference: () => {},
    logout: () => {},
    addToCart: (product) => setSelected(product),
  };
  const cards = (
    category === "Все товары"
      ? products
      : products.filter((p) => p.category === category)
  ).slice(0, 8);
  return (
    <div className="app theme-light">
      <Header
        store={store}
        width={1024}
        onCart={() =>
          setSelected({
            name: "Твоя корзина",
            description: "На следующем этапе здесь появятся выбранные товары.",
          })
        }
        onLogin={() =>
          setSelected({ name: "Твой профиль", description: user.email })
        }
        onFavorites={() =>
          setSelected({
            name: "Твоё избранное",
            description: "Сохраняй понравившуюся технику на следующем этапе.",
          })
        }
        onCatalog={() => setCategory("Все товары")}
        isFavorites={false}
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
            onAction={() =>
              document
                .getElementById("catalog")
                .scrollIntoView({ behavior: "smooth" })
            }
          />
          <Benefits />
          <section className="catalog-section" id="catalog">
            <SectionHeader
              title="Найди своё."
              subtitle="Хорошая техника. Для твоих больших планов."
              eyebrow="КАТАЛОГ NOVA"
            />
            <CategoryFilter
              categories={categories}
              activeCategory={category}
              onChange={setCategory}
            />
            <div className="product-grid" style={{ marginTop: 28 }}>
              {cards.map((product) => (
                <Card
                  key={product.id}
                  title={product.name}
                  description={product.description}
                  imageUrl={product.image}
                  price={product.price}
                  product={product}
                  onOpen={setSelected}
                  store={{
                    ...store,
                    toggleFavorite: () => setSelected(product),
                  }}
                />
              ))}
            </div>
          </section>
          <section
            className="stats-section"
            style={{ marginTop: 50 }}
            id="about"
          >
            <SectionHeader
              title="NOVA в цифрах"
              subtitle="Демонстрационные показатели учебного магазина."
              align="center"
            />
            <div className="stats-grid">
              <StatCard
                title="Товаров в коллекции"
                value={products.length}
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
              title="У каждого — своя NOVA."
              subtitle="Впечатления покупателей."
            />
            <div className="reviews-grid">
              {[
                {
                  name: "Алина К.",
                  role: "Учёба и творчество",
                  text: "Вещи, за которыми приятно возвращаться.",
                },
                {
                  name: "Данияр М.",
                  role: "Работа из дома",
                  text: "Нашёл удобную клавиатуру для своего рабочего места.",
                },
                {
                  name: "Мария С.",
                  role: "Музыка каждый день",
                  text: "Всё нужное для музыки и любимых дел.",
                },
              ].map((review, i) => (
                <TestimonialCard
                  key={review.name}
                  authorName={review.name}
                  authorRole={review.role}
                  avatar={null}
                  text={review.text}
                  date={`2026-10-0${i + 1}`}
                />
              ))}
            </div>
            <div className="review-form">
              <UserProfile user={user} />
            </div>
          </section>
        </Container>
      </main>
      <Footer
        store={store}
        copyrightText="© 2026 NOVA. Учебный проект."
        socialLinks={[
          { platform: "Telegram", url: "https://telegram.org/", icon: "↗" },
          {
            platform: "Instagram",
            url: "https://www.instagram.com/",
            icon: "↗",
          },
        ]}
      />
      <Modal
        isOpen={Boolean(selected)}
        title={selected?.name || "Товар"}
        onClose={() => setSelected(null)}
      >
        {selected?.image && (
          <img
            style={{ height: 200, margin: "auto" }}
            src={selected.image}
            alt={selected.name}
          />
        )}
        <p className="modal-intro">{selected?.description}</p>
        {selected?.price && (
          <p className="detail-price">{formatPrice(selected.price)}</p>
        )}
        {Boolean(selected?.rating) && (
          <RatingStars
            score={selected.rating}
            reviewsCount={selected.reviews}
          />
        )}
        <Button text="Продолжить выбор" onClick={() => setSelected(null)} />
      </Modal>
    </div>
  );
}
