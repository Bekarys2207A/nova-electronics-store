/** Хранилище может быть недоступно, например при ограничениях браузера. */
export function readStoredValue(key, fallback, storage = "localStorage") {
  try {
    const raw = window[storage].getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStoredValue(key, value, storage = "localStorage") {
  try {
    window[storage].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // В ограниченном режиме браузера магазин продолжит работать в памяти.
    return false;
  }
}
