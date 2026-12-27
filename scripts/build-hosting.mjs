import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createStaticHandler } from "./static-handler.mjs";

// A self-contained Sites Worker keeps BrowserRouter deep links working.
// The ordinary Vite output remains usable on any static host with SPA fallback.
const dist = path.resolve("dist");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};
const assets = {};
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (["server", ".openai"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await collect(absolute);
    else {
      const url = "/" + path.relative(dist, absolute).split(path.sep).join("/");
      assets[url] = {
        type: types[path.extname(entry.name)] || "application/octet-stream",
        base64: (await readFile(absolute)).toString("base64"),
      };
    }
  }
}
await collect(dist);
if (!assets["/index.html"] || !assets["/products.json"])
  throw new Error("Run the Vite build first.");
await mkdir(path.join(dist, "server"), { recursive: true });
await mkdir(path.join(dist, ".openai"), { recursive: true });
await writeFile(
  path.join(dist, "server/index.js"),
  `export default (${createStaticHandler.toString()})(${JSON.stringify(assets)});\n`,
);
await writeFile(
  path.join(dist, ".openai/hosting.json"),
  await readFile(".openai/hosting.json"),
);
console.log(
  `Prepared SPA hosting with ${Object.keys(assets).length} embedded assets.`,
);
