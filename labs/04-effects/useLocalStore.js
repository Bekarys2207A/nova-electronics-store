import { useEffect, useRef, useState } from "react";
import {
  addCartItem,
  changeCartQuantity,
  getCartTotals,
  removeCartItem,
  restoreCart,
} from "../../src/lib/cart";
import { readStoredValue, writeStoredValue } from "../../src/lib/storage";
const initial = {
  cartItems: [],
  favoriteIds: [],
  preference: "system",
  user: null,
};
/** В №4 состояние поднято в Shop и передаётся через props. Context появится в №5. */
export function useLocalStore() {
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const [systemTheme, setSystemTheme] = useState("light");
  const [toast, setToast] = useState(null);
  const sequence = useRef(0);
  useEffect(() => {
    const saved = readStoredValue("nova.lab4.v2", initial);
    setData({
      cartItems: restoreCart(saved?.cartItems),
      favoriteIds: Array.isArray(saved?.favoriteIds)
        ? saved.favoriteIds.filter((id) => typeof id === "string")
        : [],
      preference: ["system", "light", "dark"].includes(saved?.preference)
        ? saved.preference
        : "system",
      user:
        saved?.user &&
        typeof saved.user.name === "string" &&
        typeof saved.user.email === "string"
          ? saved.user
          : null,
    });
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) writeStoredValue("nova.lab4.v2", data);
  }, [data, ready]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = (e) => setSystemTheme(e.matches ? "dark" : "light");
    update(media);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const theme = data.preference === "system" ? systemTheme : data.preference;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);
  return {
    ...data,
    ready,
    theme,
    isAuthenticated: Boolean(data.user),
    totalFavorites: data.favoriteIds.length,
    ...getCartTotals(data.cartItems),
    toast,
    setPreference: (preference) => setData((p) => ({ ...p, preference })),
    toggleTheme: () =>
      setData((p) => ({
        ...p,
        preference: theme === "light" ? "dark" : "light",
      })),
    login: (profile) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))
        throw Error("Проверь адрес электронной почты");
      setData((p) => ({
        ...p,
        user: {
          ...profile,
          role: "Покупатель",
          avatarUrl: "/images/avatar.svg",
        },
      }));
    },
    logout: () => setData((p) => ({ ...p, user: null })),
    addToCart: (item, quantity = 1) =>
      setData((p) => ({
        ...p,
        cartItems: addCartItem(p.cartItems, item, quantity),
      })),
    removeFromCart: (id) =>
      setData((p) => ({ ...p, cartItems: removeCartItem(p.cartItems, id) })),
    updateQuantity: (id, value) =>
      setData((p) => ({
        ...p,
        cartItems: changeCartQuantity(p.cartItems, id, value),
      })),
    clearCart: () => setData((p) => ({ ...p, cartItems: [] })),
    toggleFavorite: (id) =>
      setData((p) => ({
        ...p,
        favoriteIds: p.favoriteIds.includes(id)
          ? p.favoriteIds.filter((x) => x !== id)
          : [...p.favoriteIds, id],
      })),
    isFavorite: (id) => data.favoriteIds.includes(id),
    notify: (message) => setToast({ id: ++sequence.current, message }),
    dismissToast: () => setToast(null),
  };
}
