/** Small hosting adapter: serve Vite assets, or the SPA shell for a page URL. */
export function createStaticHandler(assets) {
  return {
    async fetch(request) {
      if (!["GET", "HEAD"].includes(request.method))
        return new Response("Method not allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD" },
        });
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(request.url).pathname);
      } catch {
        return new Response("Bad URL", { status: 400 });
      }
      const read = (key) =>
        Object.prototype.hasOwnProperty.call(assets, key)
          ? assets[key]
          : undefined;
      let asset =
        read(pathname) || read(`${pathname.replace(/\/$/, "")}/index.html`);
      const assetPath =
        /^\/(assets|images|fonts|labs)\//.test(pathname) ||
        pathname === "/products.json";
      if (
        !asset &&
        !assetPath &&
        (request.headers.get("accept")?.includes("text/html") ||
          !/\.[^/]+$/.test(pathname))
      )
        asset = read("/index.html");
      if (!asset) return new Response("Not found", { status: 404 });
      const bytes = Uint8Array.from(atob(asset.base64), (character) =>
        character.charCodeAt(0),
      );
      return new Response(request.method === "HEAD" ? null : bytes, {
        headers: {
          "Content-Type": asset.type,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": pathname.startsWith("/assets/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
        },
      });
    },
  };
}
