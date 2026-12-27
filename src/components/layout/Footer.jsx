import { useTheme } from "../../state/StoreProviders.jsx";
import { Link } from "react-router-dom";
import { Container, Logo } from "../ui.jsx";

function FooterLink({ to, children }) {
  return (
    <Link to={to} state={{ fromFooter: true }}>
      {children}
    </Link>
  );
}

export default function Footer({ copyrightText }) {
  const { theme } = useTheme();
  return (
    <footer className={`footer theme-${theme}`}>
      <Container>
        <div className="footer-main">
          <div>
            <Link
              to="/"
              state={{ fromFooter: true }}
              aria-label="На главную страницу NOVA"
            >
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
          <nav className="footer-menu" aria-label="Навигация в подвале">
            <div>
              <strong>Каталог</strong>
              <FooterLink to="/products">Вся техника</FooterLink>
              <FooterLink to="/products?sort=popular">
                Популярные товары
              </FooterLink>
              <FooterLink to="/products?sort=newest">
                Новые поступления
              </FooterLink>
            </div>
            <div>
              <strong>Покупателям</strong>
              <FooterLink to="/about">О магазине</FooterLink>
              <FooterLink to="/register">Регистрация</FooterLink>
              <FooterLink to="/profile/orders">Мои заказы</FooterLink>
            </div>
          </nav>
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
