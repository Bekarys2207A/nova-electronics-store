import {
  ArrowUpRight,
  BookOpen,
  CheckCheck,
  Boxes,
  ListPlus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "../components/ui.jsx";
import "../styles/labs.css";

const recentLabs = [
  {
    number: "11",
    title: "Менеджер задач",
    description:
      "Планируй, отмечай выполненное и проверяй работу приложения с помощью тестов.",
    path: "/tasks",
    topic: "Vitest · Testing Library",
    icon: CheckCheck,
  },
  {
    number: "12",
    title: "Паттерны компонентов",
    description:
      "Карточки, окна, вкладки и другие компоненты: попробуй разные способы композиции интерфейса.",
    path: "/patterns",
    topic: "Composition · Context · Render Props · HOC",
    icon: Boxes,
  },
  {
    number: "13",
    title: "Конструктор форм",
    description:
      "Добавляй и меняй поля, заполняй свою форму и отменяй правки через Undo.",
    path: "/form-builder",
    topic: "Context · useReducer · ref",
    icon: ListPlus,
  },
];
const previousLabs = [
  ["02", "Компоненты и props", "/labs/02-props/", true],
  ["03", "Локальное состояние", "/labs/03-state/", true],
  ["04", "Эффекты и сохранение", "/labs/04-effects/", true],
  ["05", "Общие данные: Context", "/labs/05-context/", true],
  ["06", "Страницы и маршруты", "/products", false],
  ["07", "Midterm: магазин целиком", "/", false],
  ["08", "Форма регистрации", "/register", false],
  ["09", "Оптимизация каталога", "/labs/09-performance/", true],
  ["10", "Каталог пользователей", "/users", false],
];

export default function LabsPage() {
  return (
    <Container className="labs-page">
      <section className="labs-hero">
        <span className="labs-eyebrow">
          <BookOpen size={16} /> NOVA / УЧЕБНЫЙ ПРОЕКТ
        </span>
        <h1>
          История
          <br />
          <span>проекта NOVA</span>
        </h1>
        <p>
          Здесь собраны учебные версии NOVA, которые предшествовали итоговому
          магазину.
        </p>
      </section>
      <Link className="button button--primary" to="/products">
        Открыть итоговый каталог
      </Link>
      <div className="labs-section-title">
        <h2>Примеры компонентов</h2>
        <span>11 — 13</span>
      </div>
      <div className="labs-grid">
        {recentLabs.map(
          ({ number, title, description, path, topic, icon: Icon }) => (
            <Link key={number} className="labs-card" to={path}>
              <div className="labs-card-top">
                <Icon size={24} />
                <span>ЛАБОРАТОРНАЯ / {number}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <div className="labs-card-bottom">
                <span>{topic}</span>
                <ArrowUpRight size={22} />
              </div>
            </Link>
          ),
        )}
      </div>
      <div className="labs-section-title">
        <h2>Ранние этапы</h2>
        <span>02 — 10</span>
      </div>
      <div className="labs-previous">
        {previousLabs.map(([number, title, path, separate]) => {
          const content = (
            <>
              <span>№{number}</span>
              <strong>{title}</strong>
              <ArrowUpRight size={18} />
            </>
          );
          return separate ? (
            <a key={number} href={path}>
              {content}
            </a>
          ) : (
            <Link key={number} to={path}>
              {content}
            </Link>
          );
        })}
      </div>
      <p className="labs-note">
        №10 загружает демонстрационные данные из JSONPlaceholder — для него
        нужен интернет. №11 хранит задачи до перезагрузки страницы.
        Автоматические тесты запускаются из терминала командой{" "}
        <code>npm test</code>.
      </p>
    </Container>
  );
}
