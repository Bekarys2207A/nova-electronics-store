import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { catalogPage } from "../labs/04-effects/catalog.js";
import { PRODUCTS_API_URL } from "../src/services/api.js";

function register(server, directory) {
  const file = resolve(server.config.root, directory, "products.json");
  server.middlewares.use(async (req, res, next) => {
    // Обычный /products.json остаётся статическим файлом для остальных страниц.
    if (req.method !== "GET" || !req.url.startsWith(PRODUCTS_API_URL + "?"))
      return next();
    const { searchParams } = new URL(req.url, "http://localhost");
    if (!searchParams.has("page")) return next();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    try {
      const products = JSON.parse(await readFile(file, "utf8"));
      const page = catalogPage(products, searchParams);
      if (!page) throw new Error("Некорректный каталог");
      res.end(JSON.stringify(page));
    } catch {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: "Не удалось загрузить каталог" }));
    }
  });
}

export function catalogApiPlugin() {
  return {
    name: "nova-catalog-api",
    configureServer(server) {
      register(server, server.config.publicDir);
    },
    configurePreviewServer(server) {
      register(server, server.config.build.outDir);
    },
  };
}
