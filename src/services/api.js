export const PRODUCTS_API_URL = "/products.json";
export const USERS_API_URL = "https://jsonplaceholder.typicode.com/users";

export const userUrl = (id) => `${USERS_API_URL}/${encodeURIComponent(id)}`;
export const userPostsUrl = (id) => `${userUrl(id)}/posts`;

export async function requestJson(url, { signal } = {}) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Не удалось загрузить данные (HTTP ${response.status}). Повторите запрос.`,
    );
  }
  return response.json();
}
