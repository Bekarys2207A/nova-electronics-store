import { ArrowUpRight, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import RegisterForm from "../../components/forms/RegisterForm.jsx";
import { Container } from "../../components/ui.jsx";
import { useAuth } from "../../state/StoreProviders.jsx";
import { safeReturnPath } from "../../lib/navigation.js";
import "../../styles/registration.css";

export default function RegisterPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = safeReturnPath(location.state?.from);
  const continueLabel = returnTo.startsWith("/checkout")
    ? "Продолжить оформление"
    : returnTo.startsWith("/profile")
      ? "Перейти в профиль"
      : "Продолжить";

  function handleContinue(profile) {
    login({ name: profile.name, email: profile.email });
    navigate(returnTo, { replace: true });
  }

  return (
    <Container className="register-page">
      <nav className="register-breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Регистрация</span>
      </nav>

      <div className="register-layout">
        <aside className="register-intro">
          <span className="eyebrow">ВАШЕ ПРОСТРАНСТВО NOVA</span>
          <h1>
            Ближе к тому,
            <br />
            что вам нравится.
          </h1>
          <p className="register-lead">
            Создайте профиль и соберите свою подборку техники для работы,
            творчества и каждого дня.
          </p>

          <div className="register-visual" aria-hidden="true">
            <span className="register-orbit register-orbit--one" />
            <span className="register-orbit register-orbit--two" />
            <img src="/images/products/sony-wh-ch720n-1.png" alt="" />
            <span className="register-visual-label">
              <Sparkles size={14} /> Свой ритм. Своя NOVA.
            </span>
          </div>

          <div className="register-perks">
            <div>
              <Heart size={19} aria-hidden="true" />
              <p>
                <strong>Ваши находки</strong>
                <span>Избранное всегда под рукой</span>
              </p>
            </div>
            <div>
              <ShoppingBag size={19} aria-hidden="true" />
              <p>
                <strong>Всё в одном месте</strong>
                <span>Корзина и личный профиль</span>
              </p>
            </div>
          </div>
        </aside>

        <div className="register-panel">
          <div className="register-panel-heading">
            <span className="eyebrow">ДОБРО ПОЖАЛОВАТЬ</span>
            <h2>Создать профиль</h2>
            <p>
              Уже знакомы с NOVA?{" "}
              <Link to="/login" state={{ from: returnTo }}>
                Войти <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </p>
          </div>
          <p className="register-demo-note">
            Учебная регистрация: данные формы не отправляются на сервер. Пароль
            не сохраняется.
          </p>
          <RegisterForm
            onContinue={handleContinue}
            continueLabel={continueLabel}
          />
        </div>
      </div>
    </Container>
  );
}
