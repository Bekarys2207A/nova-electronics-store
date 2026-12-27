import { useState } from "react";
import { ArrowRight, Check, CircleCheck, RotateCcw } from "lucide-react";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import { PRODUCT_CATEGORIES } from "../../data/categories.js";
import {
  createInitialRegistration,
  createRegistrationSummary,
  REGISTRATION_COUNTRIES,
  REGISTRATION_GENDERS,
  validateRegistration,
} from "../../lib/registration.js";

function FieldError({ name, errors }) {
  return errors[name] ? (
    <p className="register-error" id={`register-${name}-error`}>
      {errors[name]}
    </p>
  ) : null;
}

export default function RegisterForm({
  onContinue,
  continueLabel = "Перейти в профиль",
}) {
  // Все восемь полей управляются React через value или checked.
  const [form, setForm] = useState(createInitialRegistration);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValue =
      type === "checkbox"
        ? checked
          ? [...new Set([...form.interests, value])]
          : form.interests.filter((category) => category !== value)
        : value;
    const nextForm = { ...form, [name]: nextValue };
    setForm(nextForm);

    // Исправление одного поля не скрывает ошибки в остальных полях.
    if (errors[name]) {
      const fieldError = validateRegistration(nextForm)[name];
      setErrors((previous) => {
        const nextErrors = { ...previous };
        if (fieldError) nextErrors[name] = fieldError;
        else delete nextErrors[name];
        return nextErrors;
      });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateRegistration(form);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];

    if (firstError) {
      event.currentTarget.querySelector(`[name="${firstError}"]`)?.focus();
      return;
    }

    setSubmitted(createRegistrationSummary(form));
    setForm((previous) => ({ ...previous, password: "" }));
  }

  function handleReset() {
    setForm(createInitialRegistration());
    setErrors({});
    setSubmitted(null);
  }

  const accessibility = (name, hint) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby":
      [hint, errors[name] ? `register-${name}-error` : null]
        .filter(Boolean)
        .join(" ") || undefined,
  });

  if (submitted) {
    const rows = [
      ["Имя", submitted.name],
      ["Электронная почта", submitted.email],
      ["Пароль", "•••••••• (скрыт)"],
      ["Возраст", `${submitted.age} лет`],
      [
        "Страна",
        REGISTRATION_COUNTRIES.find(({ value }) => value === submitted.country)
          ?.label,
      ],
      [
        "Пол",
        REGISTRATION_GENDERS.find(({ value }) => value === submitted.gender)
          ?.label,
      ],
      ["Интересы", submitted.interests.join(", ")],
      ["О себе", submitted.about || "Не указано"],
    ];

    return (
      <section className="register-success" aria-labelledby="register-result">
        <div className="register-success-banner" role="status">
          <CircleCheck size={23} aria-hidden="true" />
          <div>
            <strong>Форма успешно отправлена</strong>
            <p>Всё готово. Проверьте данные вашей анкеты.</p>
          </div>
        </div>
        <h2 id="register-result">Данные пользователя</h2>
        <dl className="register-summary">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="register-hint">
          Пароль проверен только в этой форме и не сохраняется. В демопрофиль
          перейдут только имя и электронная почта.
        </p>
        <div className="register-actions">
          {onContinue && (
            <Button text={continueLabel} onClick={() => onContinue(submitted)}>
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          )}
          <Button text="Очистить форму" variant="outline" onClick={handleReset}>
            <RotateCcw size={15} aria-hidden="true" />
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form className="register-form" onSubmit={handleSubmit} noValidate>
      <div className="register-section-heading">
        <span aria-hidden="true">01</span>
        <div>
          <h2>Знакомство</h2>
          <p>Начнём с самого главного.</p>
        </div>
      </div>

      <div className="register-grid">
        <div className="register-field register-field--wide">
          <label htmlFor="register-name">Ваше имя *</label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Как к вам обращаться?"
            value={form.name}
            onChangeEvent={handleChange}
            required
            {...accessibility("name")}
          />
          <FieldError name="name" errors={errors} />
        </div>
        <div className="register-field">
          <label htmlFor="register-email">Электронная почта *</label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChangeEvent={handleChange}
            required
            {...accessibility("email")}
          />
          <FieldError name="email" errors={errors} />
        </div>
        <div className="register-field">
          <label htmlFor="register-password">Пароль *</label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Минимум 6 символов"
            value={form.password}
            onChangeEvent={handleChange}
            minLength={6}
            required
            {...accessibility("password", "register-password-hint")}
          />
          <p className="register-hint" id="register-password-hint">
            Для учебной формы придумайте тестовый пароль.
          </p>
          <FieldError name="password" errors={errors} />
        </div>
      </div>

      <div className="register-section-heading register-section-heading--next">
        <span aria-hidden="true">02</span>
        <div>
          <h2>Немного о вас</h2>
          <p>Укажите данные профиля и выберите категории техники.</p>
        </div>
      </div>

      <div className="register-grid">
        <div className="register-field">
          <label htmlFor="register-age">Возраст *</label>
          <Input
            id="register-age"
            name="age"
            type="number"
            inputMode="numeric"
            min={18}
            max={120}
            step={1}
            placeholder="От 18 лет"
            value={form.age}
            onChangeEvent={handleChange}
            required
            {...accessibility("age")}
          />
          <FieldError name="age" errors={errors} />
        </div>
        <div className="register-field">
          <label htmlFor="register-country">Страна *</label>
          <Select
            id="register-country"
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            {...accessibility("country")}
          >
            <option value="">Выберите страну</option>
            {REGISTRATION_COUNTRIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <FieldError name="country" errors={errors} />
        </div>

        <fieldset className="register-choices register-field--wide">
          <legend>Пол *</legend>
          <div className="register-options">
            {REGISTRATION_GENDERS.map(({ value, label }) => (
              <label
                className={`register-option ${form.gender === value ? "is-selected" : ""}`}
                key={value}
                htmlFor={`register-gender-${value}`}
              >
                <Input
                  id={`register-gender-${value}`}
                  name="gender"
                  type="radio"
                  value={value}
                  checked={form.gender === value}
                  onChangeEvent={handleChange}
                  required
                  {...accessibility("gender")}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <FieldError name="gender" errors={errors} />
        </fieldset>

        <fieldset className="register-choices register-field--wide">
          <legend>Какая техника вам интересна? *</legend>
          <p className="register-hint" id="register-interests-hint">
            Отметьте одну или несколько категорий.
          </p>
          <div className="register-options register-options--interests">
            {PRODUCT_CATEGORIES.map((category) => {
              const id = `register-interest-${category.toLowerCase()}`;
              const checked = form.interests.includes(category);
              return (
                <label
                  className={`register-option ${checked ? "is-selected" : ""}`}
                  key={category}
                  htmlFor={id}
                >
                  <Input
                    id={id}
                    name="interests"
                    type="checkbox"
                    value={category}
                    checked={checked}
                    onChangeEvent={handleChange}
                    {...accessibility("interests", "register-interests-hint")}
                  />
                  <span>{category}</span>
                </label>
              );
            })}
          </div>
          <FieldError name="interests" errors={errors} />
        </fieldset>

        <div className="register-field register-field--wide">
          <label htmlFor="register-about">
            О себе <span>необязательно</span>
          </label>
          <textarea
            id="register-about"
            name="about"
            rows={4}
            placeholder="Чем увлекаетесь? Какую технику любите?"
            value={form.about}
            onChange={handleChange}
          />
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <p className="register-error-summary" role="alert">
          Проверьте отмеченные поля — для них есть подсказки.
        </p>
      )}
      <div className="register-actions">
        <Button text="Зарегистрироваться" type="submit">
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
        <Button text="Сбросить" variant="outline" onClick={handleReset}>
          <RotateCcw size={15} aria-hidden="true" />
        </Button>
      </div>
      <p className="register-footnote">
        <Check size={14} aria-hidden="true" />
        Поля со звёздочкой обязательны для заполнения.
      </p>
    </form>
  );
}
