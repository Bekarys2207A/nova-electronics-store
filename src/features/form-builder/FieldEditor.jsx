import { useId } from "react";
import { PencilLine, Trash2 } from "lucide-react";
import { useForm } from "./FormProvider.jsx";

export default function FieldEditor({ id, index }) {
  const { fields, updateField, removeField } = useForm();
  const inputId = useId();
  const field = fields.find((item) => item.id === id);
  if (!field) return null;
  return (
    <fieldset className="fb-editor" aria-label={`Редактор поля ${index + 1}`}>
      <legend className="sr-only">Редактор поля {index + 1}</legend>
      <div className="fb-editor-top">
        <span>
          <PencilLine size={17} aria-hidden="true" /> Поле {index + 1}
        </span>
        <span className="fb-type-badge">{field.type}</span>
        <button
          className="fb-icon-button fb-delete"
          type="button"
          aria-label={`Удалить поле: ${field.label || "Без названия"}`}
          onClick={() => removeField(field.id)}
        >
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="fb-editor-fields">
        <div className="fb-field">
          <label htmlFor={`${inputId}-label`}>Название</label>
          <input
            className="fb-control"
            id={`${inputId}-label`}
            value={field.label}
            onChange={(event) =>
              updateField(field.id, { label: event.target.value })
            }
            placeholder="Например, имя"
          />
        </div>
        <div className="fb-field">
          <label htmlFor={`${inputId}-type`}>Тип поля</label>
          <select
            className="fb-control"
            id={`${inputId}-type`}
            value={field.type}
            onChange={(event) =>
              updateField(field.id, { type: event.target.value })
            }
          >
            <option value="text">Текст · text</option>
            <option value="email">Почта · email</option>
            <option value="number">Число · number</option>
            <option value="select">Список · select</option>
          </select>
        </div>
      </div>
      {field.type === "select" && (
        <div className="fb-field fb-options">
          <label htmlFor={`${inputId}-options`}>Варианты списка</label>
          <textarea
            className="fb-control"
            id={`${inputId}-options`}
            rows={3}
            value={field.options.join("\n")}
            onChange={(event) =>
              updateField(field.id, { options: event.target.value.split("\n") })
            }
            aria-describedby={`${inputId}-hint`}
          />
          <p id={`${inputId}-hint`} className="fb-muted">
            Каждый вариант — с новой строки. Пустые строки не попадут в форму.
          </p>
        </div>
      )}
      <label className="fb-check">
        <input
          type="checkbox"
          checked={field.required}
          onChange={(event) =>
            updateField(field.id, { required: event.target.checked })
          }
        />{" "}
        Обязательное поле
      </label>
    </fieldset>
  );
}
