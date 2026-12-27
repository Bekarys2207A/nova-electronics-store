import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import { isEmail } from "../../utils/helpers.js";

const initialValues = { name: "", email: "", theme: "", remember: true };
const fields = [
  {
    name: "name",
    label: "Твоё имя",
    autoComplete: "given-name",
    maxLength: 60,
  },
  {
    name: "email",
    label: "Электронная почта",
    type: "email",
    autoComplete: "email",
    maxLength: 254,
  },
];

export default function LoginForm({ onLogin, submitLabel, children }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  function changeField(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "", form: "" }));
  }
  function submit(event) {
    event.preventDefault();
    const name = values.name.trim();
    const email = values.email.trim().toLowerCase();
    const errors = {};
    if (name.length < 2) errors.name = "Укажи имя: не менее 2 символов.";
    if (!isEmail(email))
      errors.email = "Введи почту в формате name@example.com.";
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      event.currentTarget.elements.namedItem(first)?.focus();
      return;
    }
    try {
      onLogin({ name, email, theme: values.theme, remember: values.remember });
    } catch (error) {
      setErrors({ form: error.message || "Не удалось войти. Проверь данные." });
    }
  }
  return (
    <form
      className="panel stack-form"
      onSubmit={submit}
      onReset={(event) => {
        event.preventDefault();
        setValues(initialValues);
        setErrors({});
      }}
      noValidate
    >
      {fields.map(({ name, label, ...props }) => (
        <div className="login-field" key={name}>
          <label htmlFor={`login-${name}`}>{label}</label>
          <Input
            {...props}
            id={`login-${name}`}
            name={name}
            value={values[name]}
            onChange={(value) => changeField(name, value)}
            required
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `login-${name}-error` : undefined}
          />
          {errors[name] && (
            <p id={`login-${name}-error`} className="form-error" role="alert">
              {errors[name]}
            </p>
          )}
        </div>
      ))}
      <div className="login-field">
        <label htmlFor="login-theme">Оформление после входа</label>
        <Select
          id="login-theme"
          value={values.theme}
          onChange={(event) => changeField("theme", event.target.value)}
        >
          <option value="">Текущее оформление</option>
          <option value="system">Как на устройстве</option>
          <option value="light">Светлое</option>
          <option value="dark">Тёмное</option>
        </Select>
      </div>
      <label className="login-remember">
        <Input
          type="checkbox"
          checked={values.remember}
          onChangeEvent={(event) =>
            changeField("remember", event.target.checked)
          }
        />{" "}
        Запомнить вход в этом браузере
      </label>
      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}
      <div className="login-actions">
        <Button type="submit">
          {submitLabel}
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
        <Button type="reset" variant="outline">
          Сбросить
        </Button>
      </div>
      {children}
    </form>
  );
}
