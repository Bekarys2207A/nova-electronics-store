import "./sync-catalog.mjs";
import { createServer } from "vite";

// Оба режима работают из одной папки. Если порт занят, печатаем фактический адрес.
const servers = [];
try {
  for (const mode of ["development", "labs"]) {
    const server = await createServer({ mode, clearScreen: false });
    servers.push(server);
    await server.listen();
  }
  const [shop, labs] = servers.map((server) => server.resolvedUrls.local[0]);
  console.log("\nNOVA — магазин         " + shop);
  console.log("Лабораторные №2–13     " + new URL("/labs", labs).href);
  console.log("\nОставь это окно открытым. Для остановки нажми Ctrl+C.");
} catch (error) {
  await Promise.allSettled(servers.map((server) => server.close()));
  throw error;
}
