import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import useFetch from "../useFetch.js";
function Harness({ url }) {
  const { data, loading, error, refetch } = useFetch(url);
  return (
    <>
      <button onClick={refetch}>Повторить</button>
      {loading ? (
        <p>Загрузка...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <p>{data?.name || "Нет данных"}</p>
      )}
    </>
  );
}
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
const response = (name) => ({
  ok: true,
  status: 200,
  json: async () => ({ name }),
});
it("ignores a late previous URL response after the new user appears", async () => {
  const old = deferred(),
    latest = deferred();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockReturnValueOnce(old.promise)
      .mockReturnValueOnce(latest.promise),
  );
  const { rerender } = render(<Harness url="/users/1" />);
  rerender(<Harness url="/users/2" />);
  await act(async () => latest.resolve(response("Ervin")));
  expect(screen.getByText("Ervin")).toBeInTheDocument();
  await act(async () => old.resolve(response("Leanne")));
  expect(screen.getByText("Ervin")).toBeInTheDocument();
  expect(screen.queryByText("Leanne")).not.toBeInTheDocument();
});
it("clears previous data while a new URL is loading", async () => {
  const later = deferred();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(response("Leanne"))
      .mockReturnValueOnce(later.promise),
  );
  const { rerender } = render(<Harness url="/users/1" />);
  await screen.findByText("Leanne");
  rerender(<Harness url="/users/2" />);
  expect(screen.queryByText("Leanne")).not.toBeInTheDocument();
  expect(screen.getByText("Загрузка...")).toBeInTheDocument();
  await act(async () => later.resolve(response("Ervin")));
  expect(screen.getByText("Ervin")).toBeInTheDocument();
});
it("a refetch replaces an in-flight result instead of letting the old one win", async () => {
  const old = deferred(),
    fresh = deferred();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockReturnValueOnce(old.promise).mockReturnValueOnce(fresh.promise),
  );
  render(<Harness url="/users/1" />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Повторить" }));
  await act(async () => fresh.resolve(response("Fresh")));
  await act(async () => old.resolve(response("Stale")));
  expect(screen.getByText("Fresh")).toBeInTheDocument();
  expect(screen.queryByText("Stale")).not.toBeInTheDocument();
});
it("a disabled null URL does not fetch and does not show loading", () => {
  vi.stubGlobal("fetch", vi.fn());
  render(<Harness url={null} />);
  expect(screen.getByText("Нет данных")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
