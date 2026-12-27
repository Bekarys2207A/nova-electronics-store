import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isValidId, sameId } from "../lib/cart.js";
import { AuthProvider } from "../context/AuthContext.jsx";
import { CartProvider } from "../context/CartContext.jsx";
import useRequiredContext from "../context/useRequiredContext.js";
import useStoredState from "../hooks/useStoredState.js";
export { AuthContext, AuthProvider, useAuth } from "../context/AuthContext.jsx";
export { CartContext, CartProvider, useCart } from "../context/CartContext.jsx";
export const ThemeContext = createContext(null);
export const FavoritesContext = createContext(null);
export const ToastContext = createContext(null);

const EMPTY_LIST = [];
const validateTheme = (value) =>
  ["system", "light", "dark"].includes(value) ? value : "system";

function restoreFavorites(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (id, index, ids) =>
      isValidId(id) &&
      ids.findIndex((candidate) => sameId(candidate, id)) === index,
  );
}

/** В учебной сессии храним только открытые данные профиля, без пароля. */

export function ThemeProvider({ children }) {
  const [preference, setStoredPreference, isReady] = useStoredState(
    "nova.theme",
    "system",
    validateTheme,
  );
  const [systemTheme, setSystemTheme] = useState("light");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleThemeChange = (event) =>
      setSystemTheme(event.matches ? "dark" : "light");
    handleThemeChange(mediaQuery);
    mediaQuery.addEventListener("change", handleThemeChange);
    return () => mediaQuery.removeEventListener("change", handleThemeChange);
  }, []);

  const theme = preference === "system" ? systemTheme : preference;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const setPreference = useCallback(
    (next) => setStoredPreference(validateTheme(next)),
    [setStoredPreference],
  );
  const toggleTheme = useCallback(() => {
    setStoredPreference(theme === "light" ? "dark" : "light");
  }, [theme, setStoredPreference]);
  const value = useMemo(
    () => ({ theme, preference, toggleTheme, setPreference, isReady }),
    [theme, preference, toggleTheme, setPreference, isReady],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds, isReady] = useStoredState(
    "nova.favorites.v2",
    EMPTY_LIST,
    restoreFavorites,
  );
  const toggleFavorite = useCallback(
    (id) => {
      if (!isValidId(id)) return;
      setFavoriteIds((previous) =>
        previous.some((savedId) => sameId(savedId, id))
          ? previous.filter((savedId) => !sameId(savedId, id))
          : [...previous, id],
      );
    },
    [setFavoriteIds],
  );
  const isFavorite = useCallback(
    (id) => favoriteIds.some((savedId) => sameId(savedId, id)),
    [favoriteIds],
  );
  const value = useMemo(
    () => ({
      favoriteIds,
      toggleFavorite,
      isFavorite,
      totalFavorites: favoriteIds.length,
      isReady,
    }),
    [favoriteIds, toggleFavorite, isFavorite, isReady],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const notificationSequence = useRef(0);
  const notify = useCallback((message) => {
    notificationSequence.current += 1;
    // Новый id перезапускает таймер, даже если текст уведомления не изменился.
    setToast({ id: notificationSequence.current, message: String(message) });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timerId = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timerId);
  }, [toast]);

  const value = useMemo(
    () => ({ toast, notify, dismissToast }),
    [toast, notify, dismissToast],
  );
  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

/** Провайдеры дают разным частям интерфейса доступ к одному состоянию. */
export function StoreProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <ToastProvider>{children}</ToastProvider>
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export function useTheme() {
  return useRequiredContext(ThemeContext, "useTheme");
}
export function useFavorites() {
  return useRequiredContext(FavoritesContext, "useFavorites");
}
export function useToast() {
  return useRequiredContext(ToastContext, "useToast");
}
