import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { catalogApiPlugin } from "./scripts/catalog-api.mjs";

const entry = (path) => fileURLToPath(new URL(path, import.meta.url));

// Vite в режиме разработки сам открывает любой index.html из дерева проекта.
// В магазине старые адреса лабораторных обрабатывает обычная страница 404.
const storeNavigation = {
  name: "nova-store-navigation",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (
        /^\/labs(?:\/|\?|$)/.test(req.url) &&
        req.headers.accept?.includes("text/html")
      ) {
        req.url = "/index.html";
      }
      next();
    });
  },
};

export default defineConfig(({ mode }) => {
  const labs = mode === "labs";
  return {
    cacheDir: labs ? "node_modules/.vite-labs" : "node_modules/.vite",
    plugins: [react(), labs ? catalogApiPlugin() : storeNavigation],
    server: { port: labs ? 5174 : 5173, host: "127.0.0.1" },
    preview: { port: labs ? 4174 : 4173, host: "127.0.0.1" },
    build: {
      outDir: labs ? "dist-labs" : "dist",
      rollupOptions: {
        input: {
          main: entry("./index.html"),
          ...(labs && {
            lab2: entry("./labs/02-props/index.html"),
            lab3: entry("./labs/03-state/index.html"),
            lab4: entry("./labs/04-effects/index.html"),
            lab5: entry("./labs/05-context/index.html"),
            lab9: entry("./labs/09-performance/index.html"),
          }),
        },
      },
    },
  };
});
