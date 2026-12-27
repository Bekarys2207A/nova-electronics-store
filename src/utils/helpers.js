export const formatPrice = (value) =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₸";

export const isEmail = (value) =>
  typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
