import { PRODUCT_CATEGORIES } from "../data/categories.js";
import { isEmail } from "../utils/helpers.js";

export const REGISTRATION_COUNTRIES = [
  { value: "kz", label: "Казахстан" },
  { value: "kg", label: "Кыргызстан" },
  { value: "uz", label: "Узбекистан" },
  { value: "ru", label: "Россия" },
  { value: "other", label: "Другая страна" },
];

export const REGISTRATION_GENDERS = [
  { value: "female", label: "Женский" },
  { value: "male", label: "Мужской" },
  { value: "private", label: "Не хочу указывать" },
];

// При каждом сбросе у формы свой пустой список интересов.
export function createInitialRegistration() {
  return {
    name: "",
    email: "",
    password: "",
    age: "",
    country: "",
    gender: "",
    interests: [],
    about: "",
  };
}

/** Возвращает только ошибки: пустой объект означает, что форма корректна. */
export function validateRegistration(values) {
  const errors = {};

  if (!values.name.trim()) errors.name = "Введите ваше имя.";

  if (!values.email.trim()) {
    errors.email = "Введите электронную почту.";
  } else if (!isEmail(values.email)) {
    errors.email = "Укажите адрес в формате name@example.com.";
  }

  if (values.password.length < 6) {
    errors.password = "Пароль должен содержать минимум 6 символов.";
  } else if (!values.password.trim()) {
    errors.password = "Пароль не может состоять только из пробелов.";
  }

  const age = Number(values.age);
  if (!String(values.age).trim()) {
    errors.age = "Укажите ваш возраст.";
  } else if (!Number.isInteger(age) || age < 18 || age > 120) {
    errors.age = "Введите целый возраст от 18 до 120 лет.";
  }

  if (!REGISTRATION_COUNTRIES.some(({ value }) => value === values.country)) {
    errors.country = "Выберите страну.";
  }
  if (!REGISTRATION_GENDERS.some(({ value }) => value === values.gender)) {
    errors.gender = "Выберите один из вариантов.";
  }
  if (
    !Array.isArray(values.interests) ||
    !values.interests.length ||
    values.interests.some((category) => !PRODUCT_CATEGORIES.includes(category))
  ) {
    errors.interests = "Выберите хотя бы одну категорию.";
  }

  return errors;
}

// Пароль не попадает ни в результат на экране, ни в данные демопрофиля.
export function createRegistrationSummary(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    age: Number(values.age),
    country: values.country,
    gender: values.gender,
    interests: [...values.interests],
    about: values.about.trim(),
  };
}
