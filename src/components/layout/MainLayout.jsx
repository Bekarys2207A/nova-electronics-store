import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Instagram, Send } from "lucide-react";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import { Container, Toast } from "../ui.jsx";
import { useTheme, useToast } from "../../state/StoreProviders.jsx";
import { useScrollProgress, useWindowWidth } from "../../hooks/useBrowser.js";

const titles = {
  "/": "Магазин электроники",
  "/products": "Каталог электроники",
  "/favorites": "Избранное",
  "/about": "О NOVA",
  "/cart": "Твоя корзина",
  "/checkout": "Оформление заказа",
  "/login": "Вход",
  "/register": "Регистрация",
  ...(import.meta.env.MODE === "labs" && {
    "/labs": "Лабораторные работы",
    "/users": "Каталог пользователей · №10",
    "/tasks": "Менеджер задач · №11",
    "/patterns": "Паттерны компонентов · №12",
    "/form-builder": "Конструктор форм · №13",
  }),
  "/profile": "Личный кабинет",
  "/profile/orders": "Мои заказы",
  "/profile/settings": "Настройки",
};
function pageTitle(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (Object.hasOwn(titles, path)) return titles[path];
  if (/^\/products\/[^/]+$/.test(path)) return "Товар";
  if (import.meta.env.MODE === "labs" && /^\/users\/[^/]+$/.test(path))
    return "Пользователь · №10";
  return "Страница не найдена";
}

function RouteEffects({ mainRef }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${pageTitle(pathname)} | NOVA`;
    window.scrollTo({ top: 0, behavior: "instant" });
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, mainRef]);
  return null;
}

export default function MainLayout() {
  const { theme, preference, setPreference } = useTheme();
  const { toast, dismissToast } = useToast();
  const width = useWindowWidth();
  const progress = useScrollProgress();
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef(null);
  return (
    <div className={`app storefront theme-${theme}`}>
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <div
        className="reading-progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
      <Header
        width={width}
        onLogin={() =>
          navigate("/login", {
            state: { from: location.pathname + location.search },
          })
        }
      />
      <RouteEffects mainRef={mainRef} />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer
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
          <span>Алматы, Казахстан</span>
        </Container>
      </div>
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
}
