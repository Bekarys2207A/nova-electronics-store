import test from "node:test";
import assert from "node:assert/strict";
import { createStaticHandler } from "../scripts/static-handler.mjs";
const asset = (text, type = "text/html") => ({
  base64: Buffer.from(text).toString("base64"),
  type,
});
const worker = createStaticHandler({
  "/index.html": asset("NOVA app"),
  "/labs/05-context/index.html": asset("Lab 5"),
  "/products.json": asset("[1]", "application/json"),
  "/assets/test.js": asset("export{}", "text/javascript"),
});
const request = (path, options) =>
  worker.fetch(new Request("https://nova.invalid" + path, options));
test("deep links and unknown page URLs serve the React shell while lab entries retain their own HTML", async () => {
  for (const route of [
    "/catalog?q=Sound",
    "/product/nova-sound-pro",
    "/profile/orders",
    "/register",
    "/does-not-exist",
  ])
    assert.equal(await (await request(route)).text(), "NOVA app");
  assert.equal(await (await request("/labs/05-context/")).text(), "Lab 5");
});
test("assets retain MIME types and missing assets do not receive HTML", async () => {
  const response = await request("/products.json?category=all");
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.equal(await response.text(), "[1]");
  assert.equal((await request("/assets/missing.js")).status, 404);
  assert.equal((await request("/toString.js")).status, 404);
  assert.equal(
    (await request("/assets/test.js")).headers.get("cache-control"),
    "public, max-age=31536000, immutable",
  );
});
test("hosting handles HEAD, unsupported methods and malformed URL encoding", async () => {
  assert.equal(
    await (await request("/register", { method: "HEAD" })).text(),
    "",
  );
  assert.equal((await request("/register", { method: "POST" })).status, 405);
  assert.equal((await request("/%ZZ")).status, 400);
});
