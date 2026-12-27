import { useId, useRef, useState } from "react";
import Input from "./Input.jsx";
import SearchInput from "./SearchInput.jsx";
import CustomInput from "./CustomInput.jsx";

export default function InputPlayground() {
  const id = useId();
  const [name, setName] = useState("Бекарыс");
  const [domValue, setDomValue] = useState(null);
  const [customValue, setCustomValue] = useState(null);
  const uncontrolledRef = useRef(null);
  const searchRef = useRef(null);
  const customRef = useRef(null);

  return (
    <section className="fb-playground" aria-labelledby={`${id}-heading`}>
      <div className="fb-section-heading">
        <div>
          <h2 id={`${id}-heading`}>Попробуй API компонентов</h2>
          <p className="fb-muted">
            Сравни хранение значения в React и в DOM, затем управляй полями
            через ref.
          </p>
        </div>
      </div>
      <div className="fb-demo-grid">
        <section className="fb-demo-card" aria-labelledby={`${id}-modes`}>
          <h3 id={`${id}-modes`}>Один Input, два режима</h3>
          <p className="fb-muted">
            Controlled получает value и onChange. Uncontrolled начинает с
            defaultValue и хранит ввод в DOM.
          </p>
          <div className="fb-field">
            <label htmlFor={`${id}-controlled`}>Имя · Controlled</label>
            <Input id={`${id}-controlled`} value={name} onChange={setName} />
          </div>
          <p className="fb-output">
            Значение в state: <strong>{name || "(пусто)"}</strong>
          </p>
          <div className="fb-field">
            <label htmlFor={`${id}-uncontrolled`}>Имя · Uncontrolled</label>
            <Input
              id={`${id}-uncontrolled`}
              defaultValue="John"
              ref={uncontrolledRef}
            />
          </div>
          <div className="fb-buttons">
            <button
              className="fb-button fb-button--secondary"
              type="button"
              onClick={() => setDomValue(uncontrolledRef.current.value)}
            >
              Прочитать DOM
            </button>
          </div>
          <p className="fb-output" role="status">
            {domValue === null
              ? "Введи текст и нажми «Прочитать DOM»."
              : `Прочитано из DOM: ${domValue || "(пусто)"}`}
          </p>
        </section>

        <section className="fb-demo-card" aria-labelledby={`${id}-forward`}>
          <h3 id={`${id}-forward`}>forwardRef: доступ к input</h3>
          <p className="fb-muted">
            Родитель получает настоящий DOM-элемент и вызывает его focus().
            Кнопка ниже переносит курсор в поле.
          </p>
          <div className="fb-field">
            <label htmlFor={`${id}-search`}>Поиск по примеру</label>
            <SearchInput
              id={`${id}-search`}
              ref={searchRef}
              placeholder="Например, наушники"
            />
          </div>
          <div className="fb-buttons">
            <button
              className="fb-button fb-button--secondary"
              type="button"
              onClick={() => searchRef.current.focus()}
            >
              Focus search
            </button>
          </div>
          <p className="fb-muted">
            Это пример управления фокусом. Поиск по каталогу здесь не
            выполняется.
          </p>
        </section>

        <section className="fb-demo-card" aria-labelledby={`${id}-imperative`}>
          <h3 id={`${id}-imperative`}>useImperativeHandle: свой API</h3>
          <p className="fb-muted">
            Компонент предоставляет три метода: focus(), clear() и getValue().
            Попробуй сфокусировать поле, прочитать и очистить его.
          </p>
          <div className="fb-field">
            <label htmlFor={`${id}-custom`}>Поле с собственным API</label>
            <CustomInput
              id={`${id}-custom`}
              ref={customRef}
              defaultValue="NOVA"
            />
          </div>
          <div className="fb-buttons">
            <button
              className="fb-button fb-button--secondary"
              type="button"
              onClick={() => customRef.current.focus()}
            >
              Focus
            </button>
            <button
              className="fb-button fb-button--secondary"
              type="button"
              onClick={() => {
                customRef.current.clear();
                setCustomValue(customRef.current.getValue());
              }}
            >
              Clear
            </button>
            <button
              className="fb-button fb-button--secondary"
              type="button"
              onClick={() => setCustomValue(customRef.current.getValue())}
            >
              Get value
            </button>
          </div>
          <p className="fb-output" role="status">
            {customValue === null
              ? "Нажми «Get value», чтобы прочитать значение."
              : `Результат getValue(): ${customValue || "(пусто)"}`}
          </p>
        </section>
      </div>
    </section>
  );
}
