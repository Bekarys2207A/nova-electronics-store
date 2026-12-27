import { useState } from "react";
import { Link } from "react-router-dom";
import { Layers, ShieldCheck } from "lucide-react";
import { Container } from "../components/ui.jsx";
import FormProvider from "../features/form-builder/FormProvider.jsx";
import { keepLastFieldReducer } from "../features/form-builder/formReducer.js";
import FormBuilder from "../features/form-builder/FormBuilder.jsx";
import InputPlayground from "../features/form-builder/InputPlayground.jsx";
import "../features/form-builder/form-builder.css";

export default function FormBuilderPage() {
  const [protectLastField, setProtectLastField] = useState(false);
  return (
    <Container className="fb-page">
      <Link className="fb-back" to="/labs">
        Все лабораторные
      </Link>
      <header className="fb-hero">
        <div>
          <span className="fb-eyebrow">
            <Layers size={17} aria-hidden="true" /> Лабораторная №13 · Advanced
            Form Builder
          </span>
          <h1>Конструктор форм</h1>
          <p>
            Добавь нужные поля в Edit. Перейди в Preview, чтобы заполнить форму
            и получить ответы в JSON.
          </p>
        </div>
        <a className="fb-hero-link" href="#fb-inputs">
          Примеры Input и ref
        </a>
      </header>
      <FormProvider
        reducer={protectLastField ? keepLastFieldReducer : undefined}
      >
        <FormBuilder />
        <section className="fb-policy" aria-label="Внешний reducer">
          <div>
            <ShieldCheck size={22} aria-hidden="true" />
            <div>
              <h2>Правило удаления</h2>
              <p>
                Внешний reducer позволяет защитить последнее поле. Включи
                правило и попробуй удалить все поля в Edit.
              </p>
            </div>
          </div>
          <label className="fb-check">
            <input
              type="checkbox"
              checked={protectLastField}
              onChange={(event) => setProtectLastField(event.target.checked)}
            />{" "}
            Не удалять последнее поле
          </label>
        </section>
      </FormProvider>
      <div id="fb-inputs">
        <InputPlayground />
      </div>
      <footer className="fb-page-note">
        Ответы и история хранятся в памяти страницы до её обновления.
      </footer>
    </Container>
  );
}
