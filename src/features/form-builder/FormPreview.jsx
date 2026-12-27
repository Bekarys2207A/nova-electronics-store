import { useLayoutEffect, useRef } from "react";
import { CheckCircle2, FileCheck2 } from "lucide-react";
import { useForm } from "./FormProvider.jsx";
import DynamicField from "./DynamicField.jsx";

export default function FormPreview({ interactive = true }) {
  const { fields, errors, submitted, submitForm, resetForm } = useForm();
  const formRef = useRef(null);
  const focusInvalid = useRef(false);
  useLayoutEffect(() => {
    if (!focusInvalid.current) return;
    focusInvalid.current = false;
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);
  function handleSubmit(event) {
    event.preventDefault();
    const numberErrors = Object.fromEntries(
      Array.from(event.currentTarget.elements)
        .filter((element) => element.validity?.badInput)
        .map((element) => [element.name, "Введи число целиком."]),
    );
    focusInvalid.current = !submitForm(numberErrors);
  }
  return (
    <section
      className={`fb-preview ${interactive ? "fb-preview--interactive" : ""}`}
      aria-label={interactive ? "Форма для заполнения" : "Живой предпросмотр"}
    >
      <div className="fb-preview-top">
        <span className="fb-eyebrow">
          {interactive ? "PREVIEW MODE" : "LIVE PREVIEW"}
        </span>
        <span className="fb-preview-mark">
          <FileCheck2 size={18} aria-hidden="true" />
        </span>
      </div>
      <h2>Твоя форма NOVA</h2>
      <p className="fb-muted">
        {interactive
          ? "Заполни поля и отправь форму. Звёздочкой отмечены обязательные."
          : "Здесь сразу видны изменения из редактора. Для заполнения выбери Preview."}
      </p>
      {fields.length === 0 ? (
        <div className="fb-empty">
          <FileCheck2 size={28} aria-hidden="true" />
          <h3>Пока нет полей</h3>
          <p>Добавь поле в режиме Edit, чтобы собрать форму.</p>
        </div>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-label="Динамическая форма"
        >
          <div className="fb-preview-fields">
            {fields.map((field) => (
              <DynamicField
                key={field.id}
                field={field}
                disabled={!interactive}
              />
            ))}
          </div>
          {interactive && (
            <>
              <div className="fb-buttons">
                <button className="fb-button" type="submit">
                  Submit
                </button>
                <button
                  className="fb-button fb-button--secondary"
                  type="button"
                  onClick={resetForm}
                >
                  Очистить значения
                </button>
              </div>
              {Object.keys(errors).length > 0 && (
                <p className="fb-error-summary" role="alert">
                  Исправь ошибки в отмеченных полях и отправь форму ещё раз.
                </p>
              )}
            </>
          )}
        </form>
      )}
      {interactive && submitted !== null && (
        <div className="fb-result" role="status">
          <h3>
            <CheckCircle2 size={19} aria-hidden="true" /> Форма отправлена
          </h3>
          <p>Объект введённых значений. Ключи — постоянные ID полей.</p>
          <pre aria-label="Результат отправки">
            <code>{JSON.stringify(submitted, null, 2)}</code>
          </pre>
          <span className="fb-muted">
            Учебный пример: результат остаётся в этом браузере.
          </span>
        </div>
      )}
    </section>
  );
}
