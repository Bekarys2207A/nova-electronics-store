import { copyFileSync } from "node:fs";
// Один исходный каталог для статических уроков и учебного HTTP API.
copyFileSync(
  new URL("../src/data/products.json", import.meta.url),
  new URL("../public/products.json", import.meta.url),
);
