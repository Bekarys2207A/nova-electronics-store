import { useId } from "react";
import { useForm } from "./FormProvider.jsx";
import { getSelectOptions } from "./formReducer.js";
import Input from "./Input.jsx";

// Описание выбирает вид поля; значение и ошибка приходят из общего Context.
export default function DynamicField({ field, disabled = false }) {
  const { values, errors, updateValue } = useForm();
  const id = useId();
  const error = disabled ? null : errors[field.id];
  const common = {
    id,
    name: field.id,
    className: "fb-control",
    disabled,
    required: field.required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  const options = getSelectOptions(field);
  return (
    <div className="fb-field fb-dynamic-field">
      <label htmlFor={id}>
        {field.label.trim() || "Поле без названия"}
        {field.required && (
          <span className="fb-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {field.type === "select" ? (
        <select
          {...common}
          value={values[field.id] ?? ""}
          onChange={(event) => updateValue(field.id, event.target.value)}
        >
          <option value="">Выбери вариант</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : field.type === "number" ? (
        <input
          {...common}
          type="number"
          step="any"
          value={values[field.id] ?? ""}
          onInput={(event) => {
            const { value, validity } = event.currentTarget;
            updateValue(
              field.id,
              value,
              validity.badInput ? "Введи число целиком." : undefined,
            );
          }}
          placeholder="Введи число"
        />
      ) : (
        <Input
          {...common}
          type={field.type}
          value={values[field.id] ?? ""}
          onChange={(value) => updateValue(field.id, value)}
          placeholder={
            field.type === "email" ? "name@example.com" : "Введи ответ"
          }
        />
      )}
      {error && (
        <p className="fb-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
