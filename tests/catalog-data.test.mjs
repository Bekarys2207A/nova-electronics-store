import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { selectCatalog } from "../src/lib/catalog.js";
import { sanitizeCatalogProduct } from "../src/lib/products.js";
import { sanitizeProduct } from "../src/lib/cart.js";

const raw = JSON.parse(
  readFileSync(new URL("../src/data/products.json", import.meta.url), "utf8"),
);
const products = raw.map(sanitizeCatalogProduct);

test("NOVA ships the same 36 real models in the API and source catalog", () => {
  assert.deepEqual(
    JSON.parse(
      readFileSync(new URL("../public/products.json", import.meta.url), "utf8"),
    ),
    raw,
  );
  assert.equal(new Set(products.map((p) => p.id)).size, 36);
  assert.equal(new Set(products.map((p) => p.sku)).size, 36);
  assert.equal(new Set(products.map((p) => p.brand)).size, 13);
  const categories = new Set(products.map((p) => p.category));
  assert.equal(categories.size, 6);
  for (const category of categories)
    assert.equal(selectCatalog(products, { category }).total, 6);
});
test("prices, discounts, dated listings, ratings and local photo files", () => {
  const files = new Set();
  for (const p of products) {
    assert.ok(
      p.name.startsWith(p.brand) && p.model && p.sku && p.specs.length >= 5,
      p.id,
    );
    assert.ok(p.price > 0 && Number.isInteger(p.price));
    assert.ok(p.oldPrice === null || p.oldPrice > p.price);
    assert.equal(Boolean(p.rating), Boolean(p.reviews));
    assert.match(p.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(
      ["www.technodom.kz", "sonycenter.kz"].includes(
        new URL(p.sourceUrl).hostname,
      ),
    );
    assert.equal(new URL(p.makerUrl).protocol, "https:");
    assert.equal(p.image, p.gallery[0]);
    assert.ok(p.gallery.length >= 2);
    for (const src of p.gallery) {
      assert.match(src, /^\/images\/products\/[\w-]+\.(png|jpg)$/);
      const image = readFileSync(new URL("../public" + src, import.meta.url));
      assert.ok(image.length > 2000);
      assert.equal(image.readUInt16BE(), src.endsWith("jpg") ? 0xffd8 : 0x8950);
      files.add(src);
    }
  }
  assert.equal(files.size, 105);
});
test("brand and inclusive price bounds combine with SKU, category and favorites", () => {
  const p = products.find((item) => item.id === "macbook-air-m5");
  for (const q of [p.model.toLowerCase(), p.sku]) {
    const result = selectCatalog(products, {
      category: "Ноутбуки",
      brand: "Apple",
      minPrice: "699990",
      maxPrice: "699990",
      searchQuery: q,
      favoritesOnly: true,
      favoriteIds: [p.id],
    });
    assert.deepEqual(result.products, [p]);
  }
  assert.equal(
    selectCatalog(products, {
      brand: "Apple",
      category: "Ноутбуки",
      maxPrice: "500000",
    }).total,
    1,
  );
  assert.equal(
    selectCatalog(products, { minPrice: "20000", maxPrice: "10000" }).total,
    0,
  );
});
test("untrusted links are omitted, duplicates removed and gallery excluded from saved cart", () => {
  const p = sanitizeCatalogProduct({
    ...raw[0],
    gallery: [null, raw[0].image, 12],
    sourceUrl: "javascript:void(0)",
    makerUrl: "data:text/html,test",
  });
  assert.deepEqual(p.gallery, [p.image]);
  assert.equal(p.sourceUrl, "");
  assert.equal(p.makerUrl, "");
  assert.equal(sanitizeProduct(p).gallery, undefined);
  assert.equal(sanitizeCatalogProduct(null), null);
});
