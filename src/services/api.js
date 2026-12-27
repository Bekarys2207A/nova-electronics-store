export const PRODUCTS_API_URL = "/products.json";

export async function requestJson(url, { signal } = {}) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Не удалось загрузить данные (HTTP ${response.status}). Повторите запрос.`,
    );
  }
  return response.json();
}
