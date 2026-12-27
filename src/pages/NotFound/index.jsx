import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Container } from "../../components/ui.jsx";

export default function NotFoundPage() {
  return (
    <Container>
      <section className="not-found page-section">
        <span className="page-kicker">НЕМНОГО СБИЛИСЬ С ПУТИ</span>
        <div className="error-code" aria-hidden="true">
          404<span>●</span>
        </div>
        <h1>Этой страницы пока нет.</h1>
        <p>
          Возможно, адрес изменился. Твоя следующая находка ждёт в каталоге.
        </p>
        <div className="page-actions">
          <Link className="button button--primary" to="/products">
            В каталог <ArrowUpRight size={18} />
          </Link>
          <Link className="text-link" to="/">
            <ArrowLeft size={17} /> На главную
          </Link>
        </div>
      </section>
    </Container>
  );
}
