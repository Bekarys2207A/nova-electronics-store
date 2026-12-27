import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getCartTotals, restoreCart } from "../lib/cart.js";
import { readStoredValue, writeStoredValue } from "../lib/storage.js";
import { useAuth } from "../context/AuthContext.jsx";
import useRequiredContext from "../context/useRequiredContext.js";

const OrdersContext = createContext(null);
const ORDERS_KEY = "nova.orders.v2";

// И при покупке, и при восстановлении пересчитываем сумму по составу заказа.
function makeOrder({ id, createdAt, ownerEmail, items } = {}) {
  if (
    typeof id !== "string" ||
    !id ||
    typeof ownerEmail !== "string" ||
    typeof createdAt !== "string" ||
    !Number.isFinite(Date.parse(createdAt))
  )
    return null;
  const products = restoreCart(items).filter((item) => item.inStock);
  if (!products.length) return null;
  return {
    id,
    number: `NOVA-${id.slice(0, 8).toUpperCase()}`,
    ownerEmail,
    createdAt,
    items: products.map(({ id, name, price, quantity }) => ({
      id,
      name,
      price,
      quantity,
    })),
    ...getCartTotals(products),
  };
}

function readOrders() {
  const stored = readStoredValue(ORDERS_KEY, [], "sessionStorage");
  return Array.isArray(stored)
    ? stored.filter(Boolean).map(makeOrder).filter(Boolean)
    : [];
}

export function OrdersProvider({ children }) {
  const { user, isRestoring, remembered } = useAuth();
  const [allOrders, setAllOrders] = useState(readOrders);
  const ownerEmail = user?.email || null;
  const orders = useMemo(
    () => allOrders.filter((order) => order.ownerEmail === ownerEmail),
    [allOrders, ownerEmail],
  );
  useEffect(() => {
    // При обновлении страницы ждём AuthContext, чтобы не затереть историю.
    if (isRestoring) return;
    if (orders.length !== allOrders.length) setAllOrders(orders);
    writeStoredValue(ORDERS_KEY, remembered ? orders : [], "sessionStorage");
  }, [isRestoring, remembered, allOrders, orders]);

  const addOrder = useCallback(
    (cartItems) => {
      if (!ownerEmail)
        throw new Error("Для оформления войдите в демо-профиль.");
      const order = makeOrder({
        id: globalThis.crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        ownerEmail,
        items: cartItems,
      });
      if (!order) throw new Error("Добавьте товары в корзину.");
      setAllOrders((previous) => [order, ...previous]);
      return order;
    },
    [ownerEmail],
  );
  const value = useMemo(() => ({ orders, addOrder }), [orders, addOrder]);
  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders() {
  return useRequiredContext(OrdersContext, "useOrders");
}
