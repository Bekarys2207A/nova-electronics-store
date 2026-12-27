import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {
  Container,
  Button,
  Modal,
  SectionHeader,
  StatCard,
} from "../components/ui.jsx";
import { TestimonialCard } from "../components/home/HomeSections.jsx";
import { useAuth, useToast } from "../state/StoreProviders.jsx";
import useProducts from "../hooks/useProducts.js";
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
export default function AboutPage() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewText, setReviewText] = useState("");
  const { user, isAuthenticated } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const { products, loading, error } = useProducts();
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
  return (
    <>
      <Container>
        <div className="page-heading">
          <span className="page-kicker">О NOVA</span>
          <h1>Магазин электроники из Алматы</h1>
          <p>
            Здесь можно собрать рабочее место из техники разных брендов и
            сравнить цены в тенге. Цены проверены 26 декабря 2026 года. Заказы
            учебные, без оплаты и доставки.
          </p>
        </div>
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
          </div>
          <div className="editorial-copy">
            <span className="eyebrow">ПАМЯТКА ПО ВЫБОРУ</span>
            <h2>Что поместится на столе?</h2>
            <p>
              Начни с размера экрана. Для небольшого стола выбери компактную
              клавиатуру, чтобы осталось место для мыши. Если часто работаешь с
              числами, пригодится отдельный цифровой блок.
            </p>
            <button className="text-link" onClick={() => setGuideOpen(true)}>
              Как собрать свой сетап <ArrowUpRight size={18} />
            </button>
          </div>
        </section>
        {!loading && !error && products.length > 0 && (
          <section className="stats-section">
            <SectionHeader title="NOVA в цифрах" align="center" />
            <div className="stats-grid">
              <StatCard title="Товаров" value={products.length} />
              <StatCard
                title="Брендов"
                value={new Set(products.map((p) => p.brand)).size}
              />
              <StatCard
                title="Категорий"
                value={new Set(products.map((p) => p.category)).size}
              />
              <StatCard
                title="Фотографий"
                value={products.reduce(
                  (count, p) => count + p.gallery.length,
                  0,
                )}
              />
            </div>
          </section>
        )}
        <section className="reviews-section" id="reviews">
          <SectionHeader
            title="Отзывы о магазине"
            subtitle="Учебные примеры. Добавленные отзывы видны только в текущем сеансе."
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
                : "Оставить отзыв"}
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
                  onClick={() =>
                    navigate("/login", { state: { from: "/about" } })
                  }
                />
              )}
            </div>
          </form>
        </section>
      </Container>{" "}
      <Modal
        isOpen={guideOpen}
        title="Как выбрать технику для работы"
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
              navigate("/products");
            }}
          />
        </div>
      </Modal>
    </>
  );
}
