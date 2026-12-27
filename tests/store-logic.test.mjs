import test from "node:test";
import assert from "node:assert/strict";
import {
  addCartItem,
  changeCartQuantity,
  getCartTotals,
  normalizeQuantity,
  removeCartItem,
  restoreCart,
  sanitizeProduct,
} from "../src/lib/cart.js";
import { selectCatalog } from "../src/lib/catalog.js";

const keyboard = Object.freeze({
  id: "keyboard",
  name: "NOVA Keys",
  price: 12990,
  category: "Клавиатуры",
  description: "Механическая клавиатура",
  rating: 4.7,
  reviews: 60,
  inStock: true,
});
const mouse = Object.freeze({
  id: "mouse",
  name: "NOVA Air",
  price: 7990,
  category: "Мыши",
  description: "Беспроводная мышь",
  rating: 4.9,
  reviews: 22,
  inStock: true,
});
const headphones = Object.freeze({
  id: "headphones",
  name: "NOVA Sound",
  price: 25990,
  category: "Наушники",
  description: "Шумоподавление",
  rating: 4.9,
  reviews: 80,
  inStock: true,
});

test("cart merges repeated products without mutating previous state", () => {
  const original = Object.freeze([Object.freeze({ ...keyboard, quantity: 2 })]);
  const next = addCartItem(original, keyboard, 3);
  assert.equal(next.length, 1);
  assert.equal(next[0].quantity, 5);
  assert.equal(original[0].quantity, 2);
  assert.notStrictEqual(next, original);
});

test("cart enforces quantity boundaries and ignores unavailable or invalid items", () => {
  assert.equal(normalizeQuantity(-4), 1);
  assert.equal(normalizeQuantity(1000), 99);
  assert.equal(normalizeQuantity(Infinity), 1);
  assert.equal(normalizeQuantity("3"), 3);
  const items = addCartItem([], keyboard);
  assert.equal(changeCartQuantity(items, keyboard.id, 0)[0].quantity, 1);
  assert.equal(addCartItem(items, keyboard, 100)[0].quantity, 99);
  assert.strictEqual(addCartItem(items, { ...mouse, inStock: false }), items);
  assert.strictEqual(addCartItem(items, { ...mouse, price: NaN }), items);
});

test("storage restoration rejects damaged rows and merges duplicate identifiers", () => {
  assert.deepEqual(restoreCart(null), []);
  assert.deepEqual(restoreCart({ quantity: 2 }), []);
  const restored = restoreCart([
    null,
    { ...keyboard, quantity: 2 },
    { ...keyboard, quantity: 3 },
    { ...mouse, quantity: -1 },
    { ...mouse, quantity: "2" },
    { ...headphones, price: -10, quantity: 2 },
    { ...headphones, quantity: 1.5 },
  ]);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].quantity, 5);
});

test("cart totals reflect quantities and removal, including decimal prices", () => {
  const items = [
    { ...keyboard, quantity: 2 },
    { ...mouse, quantity: 3 },
  ];
  assert.deepEqual(getCartTotals(items), { totalCount: 5, totalPrice: 49950 });
  assert.deepEqual(getCartTotals(removeCartItem(items, mouse.id)), {
    totalCount: 2,
    totalPrice: 25980,
  });
  assert.equal(
    getCartTotals([{ ...keyboard, price: 0.1, quantity: 3 }]).totalPrice,
    0.3,
  );
});

test("product validation keeps usable specification and brand data for detail views", () => {
  const originalSpecs = Object.freeze(["USB-C", null, "  ", 20, "Bluetooth"]);
  const product = sanitizeProduct({
    ...keyboard,
    brand: "NOVA",
    specs: originalSpecs,
  });
  assert.equal(product.brand, "NOVA");
  assert.deepEqual(product.specs, ["USB-C", "Bluetooth"]);
  assert.notStrictEqual(product.specs, originalSpecs);
  assert.deepEqual(
    restoreCart([{ ...product, quantity: 1 }])[0].specs,
    product.specs,
  );
});

test("catalog combines text, category, and favorites filters without mutating data", () => {
  const source = Object.freeze([keyboard, mouse, headphones]);
  const result = selectCatalog(source, {
    searchQuery: "  КЛАВИАТУРА ",
    category: "Клавиатуры",
    favoritesOnly: true,
    favoriteIds: ["keyboard"],
  });
  assert.deepEqual(result.products, [keyboard]);
  assert.equal(result.total, 1);
  assert.deepEqual(
    source.map((item) => item.id),
    ["keyboard", "mouse", "headphones"],
  );
  assert.equal(
    selectCatalog(source, { favoritesOnly: true, favoriteIds: [] }).total,
    0,
  );
});

test("catalog applies price and rating ordering, and supports all-category labels", () => {
  const source = [keyboard, mouse, headphones];
  assert.deepEqual(
    selectCatalog(source, { sortBy: "price-asc" }).products.map(
      (item) => item.id,
    ),
    ["mouse", "keyboard", "headphones"],
  );
  assert.deepEqual(
    selectCatalog(source, { sortBy: "price-desc" }).products.map(
      (item) => item.id,
    ),
    ["headphones", "keyboard", "mouse"],
  );
  assert.deepEqual(
    selectCatalog(source, { sortBy: "rating" }).products.map((item) => item.id),
    ["headphones", "mouse", "keyboard"],
  );
  assert.equal(selectCatalog(source, { category: "Все" }).total, 3);
  assert.equal(selectCatalog(source, { category: "Все товары" }).total, 3);
});

test("pagination stays in bounds after a filter shrinks the result set", () => {
  const source = Array.from({ length: 19 }, (_, index) => ({
    ...keyboard,
    id: `keyboard-${index}`,
  }));
  assert.equal(selectCatalog(source).totalPages, 3);
  assert.equal(selectCatalog(source, { page: 3 }).products.length, 3);
  const clamped = selectCatalog(source, { page: 100 });
  assert.equal(clamped.effectivePage, 3);
  assert.equal(clamped.products.length, 3);
  const empty = selectCatalog(source, {
    searchQuery: "не существующий товар",
    page: 5,
  });
  assert.equal(empty.total, 0);
  assert.equal(empty.totalPages, 1);
  assert.equal(empty.effectivePage, 1);
  assert.deepEqual(empty.products, []);
});

test("new-arrival sorting puts tagged products first and keeps untagged order stable", () => {
  const taggedMouse = { ...mouse, badge: "Новинка" };
  const products = [keyboard, taggedMouse, headphones];
  const result = selectCatalog(products, { sortBy: "newest" });
  assert.deepEqual(
    result.products.map((item) => item.id),
    ["mouse", "keyboard", "headphones"],
  );
  assert.deepEqual(
    products.map((item) => item.id),
    ["keyboard", "mouse", "headphones"],
  );
});
