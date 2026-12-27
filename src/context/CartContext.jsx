import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import {
  addCartItem,
  changeCartQuantity,
  getCartTotals,
  removeCartItem,
  restoreCart,
} from "../lib/cart.js";
import { readStoredValue, writeStoredValue } from "../lib/storage.js";
import useRequiredContext from "./useRequiredContext.js";

export const CartContext = createContext(null);
const loadCart = () => restoreCart(readStoredValue("nova.cart.v2", []));
function cartReducer(items, action) {
  switch (action.type) {
    case "add":
      return addCartItem(items, action.item, action.quantity);
    case "remove":
      return removeCartItem(items, action.id);
    case "quantity":
      return changeCartQuantity(items, action.id, action.quantity);
    case "clear":
      return [];
    default:
      return items;
  }
}
export function CartProvider({ children }) {
  const [cartItems, dispatch] = useReducer(cartReducer, undefined, loadCart);
  useEffect(() => {
    writeStoredValue("nova.cart.v2", cartItems);
  }, [cartItems]);
  const addToCart = useCallback(
    (item, quantity = 1) => dispatch({ type: "add", item, quantity }),
    [],
  );
  const removeFromCart = useCallback(
    (id) => dispatch({ type: "remove", id }),
    [],
  );
  const updateQuantity = useCallback(
    (id, quantity) => dispatch({ type: "quantity", id, quantity }),
    [],
  );
  const clearCart = useCallback(() => dispatch({ type: "clear" }), []);
  const totals = useMemo(() => getCartTotals(cartItems), [cartItems]);
  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      ...totals,
    }),
    [cartItems, addToCart, removeFromCart, updateQuantity, clearCart, totals],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() {
  return useRequiredContext(CartContext, "useCart");
}
