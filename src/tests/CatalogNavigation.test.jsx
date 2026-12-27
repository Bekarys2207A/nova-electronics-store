import { expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";
import products from "../data/products.json";

async function openCatalog() {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("fetch", async () => ({
    ok: true,
    json: async () => products,
  }));
  render(
    <MemoryRouter initialEntries={["/products?brand=Sony"]}>
      <App />
    </MemoryRouter>,
  );
  await screen.findByText("Найдено: 1");
  return userEvent.setup();
}

it("связывает фильтры с подписями, а обе границы цены с общей ошибкой", async () => {
  const user = await openCatalog();
  for (const name of ["Сортировка товаров", "Бренд", "Цена от", "Цена до"]) {
    const field = screen.getByLabelText(name);
    expect(field.labels[0]).toHaveAttribute("for", field.id);
  }
  const min = screen.getByLabelText("Цена от");
  const max = screen.getByLabelText("Цена до");
  await user.type(min, "20");
  await user.tab();
  expect(max).toHaveFocus();
  await user.keyboard("1");
  for (const field of [min, max]) {
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(/Минимальная цена выше/);
  }
  await user.keyboard("00");
  expect(max).toHaveFocus();
  expect(min).toBeValid();
  expect(max).not.toHaveAttribute("aria-describedby");
});

it("открывает подборки из подвала и возвращает фокус в начало каталога", async () => {
  const user = await openCatalog();
  const footer = within(screen.getByRole("contentinfo"));
  for (const link of footer.getAllByRole("link")) {
    expect(link.getAttribute("href")).toMatch(/^\/(?!\/)/);
  }
  for (const [name, sort] of [
    ["Популярные товары", "popular"],
    ["Новые поступления", "newest"],
    ["Вся техника", "recommended"],
  ]) {
    await user.click(footer.getByRole("link", { name }));
    expect(screen.getByRole("main")).toHaveFocus();
    expect(screen.getByLabelText("Сортировка товаров")).toHaveValue(sort);
    expect(screen.getByLabelText("Бренд")).toHaveValue("");
  }
});
