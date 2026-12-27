import { useTheme } from "../../state/StoreProviders.jsx";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Container, Logo } from "../ui.jsx";
export default function Footer({ copyrightText, socialLinks }) {
  const { theme } = useTheme();
  return (
    <footer className={`footer theme-${theme}`}>
      <Container>
        <div className="footer-main">
          <div>
            <Link to="/" aria-label="NOVA — на главную">
              <Logo
                src="/images/logo.svg"
                altText="NOVA"
                width={116}
                height={30}
              />
            </Link>
            <p>
              Магазин электроники и аксессуаров.
              <br />
              Алматы, Казахстан.
            </p>
          </div>
          <div className="footer-links">
            <Link to="/products">Каталог</Link>
            <Link to="/about">О NOVA</Link>
            <Link to="/register">Регистрация</Link>
            {import.meta.env.MODE === "labs" ? (
              <Link to="/labs">История проекта</Link>
            ) : (
              <Link to="/profile/orders">Мои заказы</Link>
            )}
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
