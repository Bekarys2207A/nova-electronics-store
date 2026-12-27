const RETURN_ROUTES = new Set([
  "/",
  "/catalog",
  "/products",
  "/favorites",
  "/cart",
  "/checkout",
  "/profile",
  "/profile/orders",
  "/profile/settings",
  "/about",
]);

/** Возвращаем пользователя только на известную страницу нашего приложения. */
export function safeReturnPath(from, fallback = "/profile") {
  let candidate = from;
  if (from && typeof from === "object") {
    if (typeof from.pathname !== "string") return fallback;
    const search =
      typeof from.search === "string" && from.search.startsWith("?")
        ? from.search
        : "";
    const hash =
      typeof from.hash === "string" && from.hash.startsWith("#")
        ? from.hash
        : "";
    candidate = `${from.pathname}${search}${hash}`;
  }
  if (
    typeof candidate !== "string" ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(candidate)
  )
    return fallback;

  try {
    const url = new URL(candidate, "https://nova.invalid");
    if (url.origin !== "https://nova.invalid") return fallback;
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    // Не принимаем login/register, внешние URL и неизвестные пути.
    const knownRoute =
      RETURN_ROUTES.has(pathname) ||
      /^\/products?\/[a-zA-Z0-9_-]+$/.test(pathname);
    return knownRoute ? `${pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}
