import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnPath } from "../src/lib/navigation.js";

test("после входа сохраняются адрес оформления и параметры каталога", () => {
  assert.equal(safeReturnPath("/checkout"), "/checkout");
  assert.equal(safeReturnPath("/checkout/"), "/checkout");
  assert.equal(
    safeReturnPath({
      pathname: "/catalog",
      search: "?category=audio",
      hash: "#catalog",
    }),
    "/catalog?category=audio#catalog",
  );
  assert.equal(safeReturnPath("/profile/orders"), "/profile/orders");
  assert.equal(
    safeReturnPath("/products/nova-sound-pro"),
    "/products/nova-sound-pro",
  );
  assert.equal(safeReturnPath("/products?q=air"), "/products?q=air");
  assert.equal(
    safeReturnPath("/product/nova-sound-pro"),
    "/product/nova-sound-pro",
  );
});

test("перенаправление не может отправить пользователя на другой сайт", () => {
  for (const from of [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/%2f%2fevil.example",
    "/\nevil.example",
  ]) {
    assert.equal(safeReturnPath(from), "/profile", from);
  }
});

test("неизвестные страницы и формы входа не создают циклы перенаправлений", () => {
  for (const from of [
    "/login",
    "/register",
    "/login?next=/checkout",
    "/missing",
    "/contacts",
    null,
    undefined,
    7,
    {},
    { pathname: 42 },
  ]) {
    assert.equal(safeReturnPath(from), "/profile");
  }
  assert.equal(safeReturnPath("/missing", "/catalog"), "/catalog");
});
