import { StrictMode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useCatalog } from "../../../labs/04-effects/useCatalog.js";
import { useLocalStore } from "../../../labs/04-effects/useLocalStore.js";

it("№4 starts once, cancels obsolete requests and debounces typing from page 2", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  const fetch = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetch);
  const { rerender, unmount } = renderHook(
    (filters) => {
      const { ready } = useLocalStore();
      return useCatalog({ ready, ...filters });
    },
    { wrapper: StrictMode },
  );
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe(
    "/products.json?q=&category=all&page=1&sort=popular",
  );
  rerender({ favoriteIds: ["a"] });
  expect(fetch).toHaveBeenCalledTimes(1);
  rerender({ page: 2 });
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(fetch.mock.calls[1][0]).toContain("page=2");

  rerender({ searchQuery: "S", page: 1 });
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  act(() => vi.advanceTimersByTime(300));
  rerender({ searchQuery: "Sound", page: 1 });
  act(() => vi.advanceTimersByTime(499));
  expect(fetch).toHaveBeenCalledTimes(2);
  act(() => vi.advanceTimersByTime(1));
  expect(fetch.mock.calls[2][0]).toContain("q=Sound&category=all&page=1");
  rerender({ searchQuery: "Sound", category: "Наушники" });
  expect(fetch.mock.calls[2][1].signal.aborted).toBe(true);
  const url = new URL(fetch.mock.calls[3][0], "http://localhost");
  expect(url.searchParams.get("category")).toBe("Наушники");
  unmount();
  expect(fetch.mock.calls[3][1].signal.aborted).toBe(true);
});

it("№4 retries a malformed response and handles both paged and static catalogs", async () => {
  const product = { id: "a", name: "Sound", price: 100 };
  const response = (data) => ({ ok: true, json: async () => data });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(response({ products: [null] }))
      .mockResolvedValueOnce(
        response({
          products: [product],
          total: 9,
          totalPages: 2,
          effectivePage: 2,
        }),
      )
      .mockResolvedValue(response([product, { ...product, id: "b" }])),
  );
  const { result, rerender } = renderHook((filters) => useCatalog(filters), {
    initialProps: { page: 2 },
  });
  await waitFor(() =>
    expect(result.current.error).toMatch(/некорректный каталог/),
  );
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.total).toBe(9));
  expect(result.current.effectivePage).toBe(2);
  expect(result.current.products[0].id).toBe("a");
  rerender({ favoritesOnly: true, favoriteIds: ["b"] });
  await waitFor(() => expect(result.current.total).toBe(1));
  expect(result.current.products[0].id).toBe("b");
  rerender({ favoritesOnly: true, favoriteIds: [] });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.total).toBe(0);
  expect(result.current.error).toBeNull();
});
