/** Максимум 99 штук одного товара защищает корзину от случайного большого ввода. */
export const MAX_QUANTITY = 99;

/** Числовые и строковые идентификаторы одного товара считаем одинаковыми. */
export const sameId = (left, right) => String(left) === String(right);

export function isValidId(id) {
  return (
    (typeof id === "string" && id.trim().length > 0) ||
    (typeof id === "number" && Number.isFinite(id))
  );
}

/** @param {unknown} value */
export function normalizeQuantity(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(number)));
}

/**
 * Проверяем данные из localStorage: браузерное хранилище может быть повреждено
 * или содержать данные от старой версии приложения.
 * @param {unknown} product
 */
export function sanitizeProduct(product) {
  if (!product || typeof product !== "object" || !isValidId(product.id))
    return null;
  if (typeof product.name !== "string" || !product.name.trim()) return null;
  if (
    typeof product.price !== "number" ||
    !Number.isFinite(product.price) ||
    product.price < 0
  )
    return null;

  return {
    id: product.id,
    name: product.name,
    description:
      typeof product.description === "string" ? product.description : "",
    image: typeof product.image === "string" ? product.image : "",
    price: product.price,
    oldPrice:
      typeof product.oldPrice === "number" && Number.isFinite(product.oldPrice)
        ? product.oldPrice
        : null,
    rating:
      typeof product.rating === "number" && Number.isFinite(product.rating)
        ? Math.min(5, Math.max(0, product.rating))
        : 0,
    reviews:
      typeof product.reviews === "number" && Number.isFinite(product.reviews)
        ? Math.max(0, Math.floor(product.reviews))
        : 0,
    category: typeof product.category === "string" ? product.category : "",
    brand: typeof product.brand === "string" ? product.brand : "",
    color: typeof product.color === "string" ? product.color : "",
    badge: typeof product.badge === "string" ? product.badge : "",
    inStock: product.inStock !== false,
    specs: Array.isArray(product.specs)
      ? product.specs.filter(
          (spec) => typeof spec === "string" && spec.trim().length > 0,
        )
      : [],
  };
}

/** @param {unknown} value */
export function restoreCart(value) {
  if (!Array.isArray(value)) return [];
  return value.reduce((items, row) => {
    const product = sanitizeProduct(row);
    if (!product || !Number.isInteger(row.quantity) || row.quantity < 1)
      return items;
    const quantity = normalizeQuantity(row.quantity);
    const existing = items.find((item) => sameId(item.id, product.id));
    if (existing) {
      return items.map((item) =>
        sameId(item.id, product.id)
          ? { ...item, quantity: normalizeQuantity(item.quantity + quantity) }
          : item,
      );
    }
    return [...items, { ...product, quantity }];
  }, []);
}

/** Чистые функции не изменяют старое состояние — это важно для StrictMode. */
export function addCartItem(items, product, quantity = 1) {
  const validProduct = sanitizeProduct(product);
  if (!validProduct || validProduct.inStock === false) return items;
  const amount = normalizeQuantity(quantity);
  const existing = items.find((item) => sameId(item.id, product.id));
  return existing
    ? items.map((item) =>
        sameId(item.id, product.id)
          ? {
              ...validProduct,
              quantity: normalizeQuantity(item.quantity + amount),
            }
          : item,
      )
    : [...items, { ...validProduct, quantity: amount }];
}

export function removeCartItem(items, id) {
  return items.filter((item) => !sameId(item.id, id));
}

export function changeCartQuantity(items, id, quantity) {
  return items.map((item) =>
    sameId(item.id, id)
      ? { ...item, quantity: normalizeQuantity(quantity) }
      : item,
  );
}

export function getCartTotals(items) {
  return items.reduce(
    (totals, item) => ({
      totalCount: totals.totalCount + item.quantity,
      // Считаем в минимальных денежных единицах, чтобы избежать ошибок 0.1 + 0.2.
      totalPrice:
        (Math.round(totals.totalPrice * 100) +
          Math.round(item.price * 100) * item.quantity) /
        100,
    }),
    { totalCount: 0, totalPrice: 0 },
  );
}
