import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createDemoProducts,
  filterAndSortProducts,
  averagePrice,
  averageRating,
  calculateSomething,
} from "../labs/09-performance/catalog.js";

const catalog = JSON.parse(
  readFileSync(new URL("../src/data/products.json", import.meta.url), "utf8"),
);
const sample = Object.freeze([
  Object.freeze({ id: "a", name: "NOVA Sound Pro", category: "Наушники", price: 300, rating: 4.8 }),
  Object.freeze({ id: "b", name: "NOVA Sound Air", category: "Наушники", price: 100, rating: 4.9 }),
  Object.freeze({ id: "c", name: "NOVA Book", category: "Ноутбуки", price: 500, rating: 4.5 }),
]);

test("lab 9 builds 1000 deterministic products with unique IDs and retains the original catalog", () => {
  const snapshot = structuredClone(catalog);
  const products = createDemoProducts(catalog, 1000);
  assert.equal(products.length, 1000);
  assert.equal(new Set(products.map(({ id }) => id)).size, 1000);
  for (let index = 0; index < catalog.length; index += 1) {
    assert.strictEqual(products[index], catalog[index]);
  }
  assert.deepEqual(products, createDemoProducts(catalog, 1000));
  assert.deepEqual(catalog, snapshot);
  assert.ok(products.every((p) => p.id && p.name && p.category && Number.isFinite(p.price) && Number.isFinite(p.rating)));
});

test("lab 9 combines case-insensitive name search and category without mutating products", () => {
  const result = filterAndSortProducts(sample, "  sOuNd  ", "Наушники");
  assert.deepEqual(result.map(({ id }) => id), ["a", "b"]);
  assert.strictEqual(result[0], sample[0]);
  assert.strictEqual(result[1], sample[1]);
  assert.deepEqual(filterAndSortProducts(sample, "Sound", "Ноутбуки"), []);
  assert.deepEqual(filterAndSortProducts(sample, "missing"), []);
  assert.notStrictEqual(filterAndSortProducts(sample), sample);
});

test("lab 9 sorts by price and rating while preserving product references and source order", () => {
  assert.deepEqual(filterAndSortProducts(sample, "", "all", "price-asc").map((p) => p.id), ["b", "a", "c"]);
  assert.deepEqual(filterAndSortProducts(sample, "", "all", "price-desc").map((p) => p.id), ["c", "a", "b"]);
  assert.deepEqual(filterAndSortProducts(sample, "", "all", "rating").map((p) => p.id), ["b", "a", "c"]);
  assert.strictEqual(filterAndSortProducts(sample, "", "all", "price-asc")[0], sample[1]);
  assert.deepEqual(sample.map((p) => p.id), ["a", "b", "c"]);
});

test("lab 9 statistics describe only the filtered selection and handle an empty result", () => {
  const found = filterAndSortProducts(sample, "Sound");
  assert.equal(averagePrice(found), 200);
  assert.ok(Math.abs(averageRating(found) - 4.85) < 1e-10);
  assert.equal(averagePrice([]), 0);
  assert.equal(averageRating([]), 0);
  assert.equal(calculateSomething([]), 0);
});

test("lab 9 artificial calculation is deterministic, data-dependent and finite for 1000 products", () => {
  assert.equal(calculateSomething(sample), calculateSomething(sample));
  assert.notEqual(calculateSomething(sample), calculateSomething(sample.slice(0, 1)));
  assert.ok(Number.isFinite(calculateSomething(createDemoProducts(catalog, 1000))));
});

test("lab 9 data generation handles empty or smaller catalogs and rejects invalid counts", () => {
  assert.deepEqual(createDemoProducts([], 1000), []);
  assert.deepEqual(createDemoProducts(sample, 0), []);
  assert.strictEqual(createDemoProducts(sample, 1)[0], sample[0]);
  assert.throws(() => createDemoProducts(sample, -1), RangeError);
  assert.throws(() => createDemoProducts(sample, 1.5), RangeError);
});
