import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import LoginForm from "../../components/forms/LoginForm.jsx";
import { Container } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../state/StoreProviders.jsx";
import { safeReturnPath } from "../../lib/navigation.js";

export default function LoginPage() {
  const { login, isAuthenticated, isRestoring } = useAuth();
  const { setPreference } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = safeReturnPath(location.state?.from);
  if (isRestoring)
    return (
      <div className="empty-state" role="status">
        Проверяем вход…
      </div>
    );
  if (isAuthenticated) return <Navigate to={returnTo} replace />;

  function handleLogin({ name, email, theme, remember }) {
    login({ name, email }, { remember });
    if (theme) setPreference(theme);
    navigate(returnTo, { replace: true });
  }
  return (
    <section className="page-section">
      <Container maxWidth={590}>
        <span className="page-kicker">Твой профиль NOVA</span>
        <h1 className="page-heading">Вход в профиль</h1>
        <p className="page-intro">
          Войди, чтобы оформлять заказы и видеть их в личном кабинете.
        </p>
        <LoginForm
          onLogin={handleLogin}
          submitLabel={
            returnTo === "/checkout"
              ? "Войти и продолжить оформление"
              : "Войти в демо-профиль"
          }
        >
          <p className="demo-note">
            Для учебного входа используй вымышленное имя и email.
          </p>
          <p>
            Первый раз здесь?{" "}
            <Link
              to="/register"
              state={{ from: returnTo }}
              className="text-link"
            >
              Создать профиль
            </Link>
          </p>
        </LoginForm>
      </Container>
    </section>
  );
}
