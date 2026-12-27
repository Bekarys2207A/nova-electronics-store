import { useState } from "react";
import {
  addCartItem,
  changeCartQuantity,
  getCartTotals,
  removeCartItem,
} from "../../src/lib/cart";
/** №3: локальный useState. Данные ещё не сохраняются после перезагрузки. */
export function useLocalStore() {
  const [cartItems, setCartItems] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [theme, setTheme] = useState("light");
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  return {
    cartItems,
    favoriteIds,
    theme,
    preference: theme,
    user,
    toast,
    isAuthenticated: Boolean(user),
    totalFavorites: favoriteIds.length,
    ...getCartTotals(cartItems),
    toggleTheme: () => setTheme((p) => (p === "light" ? "dark" : "light")),
    setPreference: (value) => setTheme(value === "dark" ? "dark" : "light"),
    login: (profile) =>
      setUser({
        ...profile,
        role: "Покупатель",
        avatarUrl: "/images/avatar.svg",
      }),
    logout: () => setUser(null),
    addToCart: (item, quantity = 1) =>
      setCartItems((p) => addCartItem(p, item, quantity)),
    removeFromCart: (id) => setCartItems((p) => removeCartItem(p, id)),
    updateQuantity: (id, value) =>
      setCartItems((p) => changeCartQuantity(p, id, value)),
    clearCart: () => setCartItems([]),
    toggleFavorite: (id) =>
      setFavoriteIds((p) =>
        p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
      ),
    isFavorite: (id) => favoriteIds.includes(id),
    notify: (message) => setToast({ message }),
    dismissToast: () => setToast(null),
  };
}
