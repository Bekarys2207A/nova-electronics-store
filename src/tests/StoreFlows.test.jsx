import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import App from "../App.jsx";
import products from "../data/products.json";
import { PRODUCTS_API_URL } from "../services/api.js";
import { formatPrice } from "../utils/helpers.js";

const pro = products.find(({ id }) => id === "sony-wh-ch720n");
function json(data, status = 200) {
  return { ok: status === 200, status, json: async () => data };
}
function LocationProbe() {
  const { pathname, search } = useLocation();
  return (
    <span hidden data-testid="location">
      {pathname}
      {search}
    </span>
  );
}
function open(path = "/") {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), ...view };
}
const path = () => screen.getByTestId("location").textContent;
const button = (name, scope = screen) =>
  scope.getByRole("button", { name, exact: true });
const main = () => within(screen.getByRole("main"));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => json(products)),
  );
});

describe("NOVA · итоговый магазин", () => {
  it("открывает каталог из шапки и выводит товары из API после loading", async () => {
    const { user } = open("/about");
    let resolve;
    fetch.mockImplementationOnce(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    await user.click(
      within(
        screen.getByRole("navigation", { name: "Главная навигация" }),
      ).getByRole("link", { name: "Каталог" }),
    );
    expect(path()).toBe("/products");
    expect(
      screen.getByRole("status", { name: "Загрузка товаров" }),
    ).toBeVisible();
    expect(fetch).toHaveBeenCalledWith(PRODUCTS_API_URL, {
      signal: expect.any(AbortSignal),
    });
    await act(async () => resolve(json([pro])));
    expect(
      await screen.findByRole("link", { name: `Подробнее: ${pro.name}` }),
    ).toBeVisible();
    expect(screen.getByText("Найдено: 1")).toBeVisible();
  });

  it("после паузы фильтрует товары без новых запросов и показывает пустой поиск со сбросом", async () => {
    const { user } = open("/products");
    await screen.findByRole("link", { name: `Подробнее: ${pro.name}` });
    const search = screen.getByRole("searchbox", { name: "Поиск товаров" });
    await user.type(search, "M190");
    expect(screen.getByText("Ищем…")).toBeVisible();
    expect(await screen.findByText("Найдено: 1")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Подробнее: Logitech M190" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: `Подробнее: ${pro.name}` }),
    ).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
    await user.clear(search);
    await user.type(search, "missing-184");
    expect(
      await screen.findByRole("heading", { name: "Товары не найдены" }),
    ).toBeVisible();
    await user.click(button("Сбросить фильтры"));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(await screen.findByText("Найдено: 36")).toBeVisible();
  });

  it("сохраняет и категорию, и сортировку при последовательных событиях до обновления маршрута", async () => {
    open("/products");
    await screen.findByRole("link", { name: `Подробнее: ${pro.name}` });
    const sort = screen.getByRole("combobox", { name: "Сортировка товаров" });
    act(() => {
      fireEvent.click(button("Наушники"));
      fireEvent.change(sort, { target: { value: "price-asc" } });
    });
    await waitFor(() => {
      const params = new URLSearchParams(path().split("?")[1]);
      expect(params.get("category")).toBe("Наушники");
      expect(params.get("sort")).toBe("price-asc");
    });
    expect(
      screen.getByRole("link", { name: "Подробнее: Apple AirPods 4" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "Подробнее: Logitech M170" }),
    ).not.toBeInTheDocument();
  });

  it("показывает HTTP-ошибку, повторяет загрузку и различает пустой ответ", async () => {
    fetch.mockResolvedValueOnce(json({}, 503)).mockResolvedValueOnce(json([]));
    const { user } = open("/products");
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
    await user.click(button("Попробовать снова"));
    expect(
      await screen.findByRole("heading", { name: "Товары не найдены" }),
    ).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("открывает товар, возвращает фильтры, сохраняет избранное и меняет корзину", async () => {
    const { user } = open("/products?q=Sony");
    await user.click(
      await screen.findByRole("link", { name: `Подробнее: ${pro.name}` }),
    );
    expect(path()).toBe(`/products/${pro.id}`);
    expect(
      await screen.findByRole("heading", { name: pro.name }),
    ).toBeVisible();
    await user.click(button("Назад"));
    expect(path()).toBe("/products?q=Sony");
    expect(
      screen.getByRole("searchbox", { name: "Поиск товаров" }),
    ).toHaveValue("Sony");
    await user.click(
      await screen.findByRole("link", { name: `Подробнее: ${pro.name}` }),
    );
    await screen.findByRole("heading", { name: pro.name });
    await user.click(button("Сохранить в избранное"));
    await user.click(button("Добавить в корзину"));
    await user.click(screen.getByRole("link", { name: "Избранное (1)" }));
    expect(
      await screen.findByRole("link", { name: `Подробнее: ${pro.name}` }),
    ).toBeVisible();
    await user.click(
      screen.getByRole("link", { name: "Открыть корзину, товаров: 1" }),
    );
    const cartSummary = within(
      screen.getByRole("complementary", { name: "Итог заказа" }),
    );
    await user.click(button("Увеличить количество"));
    expect(
      cartSummary.getAllByText(formatPrice(pro.price * 2).replace(/\s/g, " ")),
    ).toHaveLength(2);
    await user.click(button(`Удалить ${pro.name}`));
    expect(
      screen.getByRole("heading", { name: "Корзина пока пуста" }),
    ).toBeVisible();
  });

  it("сбрасывает контролируемый вход, проверяет поля, возвращает в защищённый маршрут и открывает Outlet", async () => {
    const { user } = open("/profile/orders");
    expect(
      await screen.findByRole("heading", { name: "Вход в профиль" }),
    ).toBeVisible();
    expect(path()).toBe("/login");
    await user.click(button("Войти в демо-профиль"));
    expect(main().getAllByRole("alert")).toHaveLength(2);
    await user.type(screen.getByLabelText("Твоё имя"), "Тест");
    await user.selectOptions(
      screen.getByLabelText("Оформление после входа"),
      "dark",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Запомнить вход в этом браузере" }),
    );
    await user.click(button("Сбросить"));
    expect(screen.getByLabelText("Твоё имя")).toHaveValue("");
    expect(screen.getByLabelText("Оформление после входа")).toHaveValue("");
    expect(
      screen.getByRole("checkbox", { name: "Запомнить вход в этом браузере" }),
    ).toBeChecked();
    expect(main().queryByRole("alert")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Твоё имя"), "Айжан");
    await user.type(
      screen.getByLabelText("Электронная почта"),
      "aizhan@example.com",
    );
    await user.click(button("Войти в демо-профиль"));
    expect(
      await screen.findByRole("heading", { name: "Мои заказы" }),
    ).toBeVisible();
    expect(path()).toBe("/profile/orders");
    await user.click(screen.getByRole("link", { name: "Настройки" }));
    expect(screen.getByRole("heading", { name: "Настройки" })).toBeVisible();
    await user.click(screen.getByRole("link", { name: "Обзор" }));
    expect(
      screen.getByRole("heading", { name: "Привет, Айжан!" }),
    ).toBeVisible();
    await user.click(button("Выйти из профиля"));
    expect(path()).toBe("/");
    expect(localStorage.getItem("nova.session")).toBe("null");
  });

  it("предлагает категории каталога в анкете, проверяет выбор и сбрасывает его", async () => {
    const { user } = open("/register");
    const group = within(
      screen.getByRole("group", { name: /Какая техника вам интересна/ }),
    );
    const categories = new Set(products.map((product) => product.category));
    expect(group.getAllByRole("checkbox")).toHaveLength(categories.size);
    for (const name of categories) {
      expect(group.getByLabelText(name)).not.toBeChecked();
    }
    const headphones = group.getByRole("checkbox", { name: "Наушники" });
    const laptops = group.getByRole("checkbox", { name: "Ноутбуки" });
    await user.click(button("Зарегистрироваться"));
    expect(headphones).toHaveAccessibleDescription(
      /Выберите хотя бы одну категорию/,
    );
    expect(headphones).toHaveAttribute("aria-invalid", "true");
    await user.click(headphones);
    expect(
      group.queryByText("Выберите хотя бы одну категорию."),
    ).not.toBeInTheDocument();
    expect(headphones).toHaveAttribute("aria-invalid", "false");
    await user.click(laptops);
    await user.click(headphones);
    expect(laptops).toBeChecked();
    expect(headphones).not.toBeChecked();
    await user.click(button("Сбросить"));
    expect(laptops).not.toBeChecked();
  });

  it("валидирует регистрацию, позволяет сбросить и продолжает в профиль без хранения пароля", async () => {
    const { user } = open("/register");
    await user.click(button("Зарегистрироваться"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Проверьте отмеченные поля",
    );
    const name = screen.getByLabelText(/^Ваше имя/);
    await user.type(name, "Тест");
    await user.click(button("Сбросить"));
    expect(name).toHaveValue("");
    await user.type(name, "Данияр");
    await user.type(
      screen.getByLabelText(/^Электронная почта/),
      "daniyar@example.com",
    );
    await user.type(screen.getByLabelText(/^Пароль/), "test-pass");
    await user.type(screen.getByRole("spinbutton", { name: /Возраст/ }), "22");
    await user.selectOptions(screen.getByLabelText(/^Страна/), "kz");
    await user.click(screen.getByRole("radio", { name: "Не хочу указывать" }));
    await user.click(screen.getByRole("checkbox", { name: "Ноутбуки" }));
    await user.click(screen.getByRole("checkbox", { name: "Наушники" }));
    await user.click(button("Зарегистрироваться"));
    expect(
      screen.getByRole("heading", { name: "Данные пользователя" }),
    ).toBeVisible();
    expect(screen.getByText("Ноутбуки, Наушники")).toBeVisible();
    expect(screen.queryByText("test-pass")).not.toBeInTheDocument();
    await user.click(button("Перейти в профиль"));
    expect(
      await screen.findByRole("heading", { name: "Привет, Данияр!" }),
    ).toBeVisible();
    expect(localStorage.getItem("nova.session")).toContain(
      "daniyar@example.com",
    );
    expect(localStorage.getItem("nova.session")).not.toContain("test-pass");
  });

  it("связывает корзину с оформлением и восстанавливает заказ только до выхода из профиля", async () => {
    localStorage.setItem(
      "nova.session",
      JSON.stringify({ name: "Дана", email: "dana@example.com" }),
    );
    localStorage.setItem(
      "nova.cart.v2",
      JSON.stringify([{ ...pro, quantity: 2 }]),
    );
    const view = open("/cart");
    await view.user.click(
      main().getByRole("link", { name: "Перейти к оформлению" }),
    );
    const submit = button("Создать демо-заказ");
    await view.user.click(submit);
    expect(main().getByRole("alert")).toHaveTextContent("Укажите улицу");
    const address = "Учебная улица, 5";
    await view.user.type(screen.getByLabelText("Адрес доставки"), address);
    await view.user.click(submit);
    expect(path()).toBe("/profile/orders");
    const number = main().getByRole("heading", { name: /^NOVA-/ }).textContent;
    expect(main().getByRole("link", { name: pro.name })).toHaveAttribute(
      "href",
      "/products/" + pro.id,
    );
    expect(
      main().getByText(formatPrice(pro.price * 2).replace(/\s/g, " ")),
    ).toBeVisible();
    expect(localStorage.getItem("nova.cart.v2")).toBe("[]");
    expect(sessionStorage.getItem("nova.orders.v2")).not.toContain(address);
    view.unmount();
    const next = open("/profile/orders");
    expect(await screen.findByRole("heading", { name: number })).toBeVisible();
    await next.user.click(button("Выйти из профиля"));
    expect(sessionStorage.getItem("nova.orders.v2")).toBe("[]");
  });

  it("не показывает в профиле чужие или повреждённые заказы", async () => {
    localStorage.setItem(
      "nova.session",
      JSON.stringify({ name: "Дана", email: "dana@example.com" }),
    );
    const order = {
      id: "order123",
      createdAt: new Date().toISOString(),
      ownerEmail: "other@example.com",
      items: [{ ...pro, quantity: 1 }],
    };
    sessionStorage.setItem(
      "nova.orders.v2",
      JSON.stringify([
        order,
        null,
        { ...order, ownerEmail: "dana@example.com", createdAt: "invalid" },
      ]),
    );
    open("/profile/orders");
    expect(
      await screen.findByRole("heading", { name: "Заказов пока нет" }),
    ).toBeVisible();
    expect(sessionStorage.getItem("nova.orders.v2")).toBe("[]");
  });

  it("ведёт в заказы из подвала магазина", async () => {
    const { user } = open("/about");
    const footer = within(screen.getByRole("contentinfo"));
    await user.click(footer.getByRole("link", { name: "Мои заказы" }));
    expect(
      await screen.findByRole("heading", { name: "Вход в профиль" }),
    ).toBeVisible();
  });

  it.each([
    "/404",
    "/nesushchestvuyushchaya-stranitsa",
    "/labs",
    "/tasks",
    "/users/1",
    "/patterns",
    "/form-builder",
    "/labs/04-effects/",
  ])("показывает 404 по адресу %s", (url) => {
    open(url);
    expect(
      screen.getByRole("heading", { name: "Этой страницы пока нет." }),
    ).toBeVisible();
    expect(main().getByRole("link", { name: "В каталог" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("сохраняет старые ссылки на каталог с параметрами и страницу товара", async () => {
    const { user } = open("/catalog?q=Sony");
    await waitFor(() => expect(path()).toBe("/products?q=Sony"));
    await user.click(
      await screen.findByRole("link", { name: `Подробнее: ${pro.name}` }),
    );
    expect(
      await screen.findByRole("heading", { name: pro.name }),
    ).toBeVisible();
    expect(path()).toBe(`/products/${pro.id}`);
  });
});

describe("NOVA · главная страница", () => {
  it("переключает модели кнопками и с клавиатуры, открывает выбранный товар и возвращается на главную", async () => {
    const { user } = open();
    const hero = within(
      await screen.findByRole("region", { name: "Витрина NOVA" }),
    );
    expect(hero.getByRole("heading", { level: 1 })).toHaveTextContent(pro.name);
    await user.click(button("Следующая модель", hero));
    expect(hero.getByRole("heading")).toHaveTextContent("MacBook Air M5");
    await user.keyboard("{ArrowRight}");
    expect(hero.getByRole("heading")).toHaveTextContent("Ajazz AK820");
    await user.click(button("Следующая модель", hero));
    expect(hero.getByRole("heading")).toHaveTextContent(pro.name);
    await user.click(button("Показать Apple MacBook Air 13 M5", hero));
    await user.click(hero.getByRole("link", { name: "О товаре" }));
    expect(path()).toBe("/products/macbook-air-m5");
    await screen.findByRole("heading", { name: "Apple MacBook Air 13 M5" });
    await user.click(button("Назад"));
    expect(path()).toBe("/");
    await screen.findByRole("region", { name: "Витрина NOVA" });
  });

  it("меняет подборки без запросов и сразу открывает категорию в каталоге", async () => {
    const { user } = open();
    const picks = within(
      await screen.findByRole("region", { name: "Подборки товаров" }),
    );
    await user.click(button("Новинки", picks));
    expect(picks.getAllByText("Новинка")).toHaveLength(4);
    await user.click(button("Со скидкой", picks));
    expect(picks.getAllByRole("article")).toHaveLength(4);
    expect(picks.getAllByRole("deletion")).toHaveLength(4);
    expect(fetch).toHaveBeenCalledTimes(1);
    await user.click(main().getByRole("link", { name: "Мыши" }));
    expect(
      new URL(path(), "https://nova.example").searchParams.get("category"),
    ).toBe("Мыши");
    expect(await screen.findByText("Найдено: 6")).toBeVisible();
    expect(button("Мыши")).toHaveAttribute("aria-pressed", "true");
  });

  it("пересчитывает комплект и добавляет только выбранные модели в общую корзину", async () => {
    const { user } = open();
    const desk = within(
      await screen.findByRole("region", { name: "Собери рабочее место" }),
    );
    const total = desk.getByLabelText("Сумма комплекта");
    expect(total).toHaveTextContent("113 270 ₸");
    await user.click(desk.getByRole("checkbox", { name: "Logitech M190" }));
    expect(total).toHaveTextContent("105 380 ₸");
    await user.click(button("Добавить в корзину", desk));
    expect(path()).toBe("/cart");
    expect(
      screen.getByRole("link", { name: "Открыть корзину, товаров: 2" }),
    ).toBeVisible();
    expect(
      main().getByRole("link", { name: "Xiaomi A27Qi 2026" }),
    ).toBeVisible();
    expect(main().queryByText("Logitech M190")).not.toBeInTheDocument();
    expect(main().getByRole("complementary")).toHaveTextContent("105 380 ₸");
  });

  it("не разрешает пустой комплект и учитывает лимит каждой позиции в корзине", async () => {
    const mouse = products.find(({ id }) => id === "logitech-m190");
    localStorage.setItem(
      "nova.cart.v2",
      JSON.stringify([{ ...mouse, quantity: 99 }]),
    );
    const { user } = open();
    const desk = within(
      await screen.findByRole("region", { name: "Собери рабочее место" }),
    );
    const submit = button("Добавить в корзину", desk);
    expect(submit).toBeDisabled();
    expect(desk.getByRole("alert")).toHaveTextContent("99 шт.");
    for (const option of desk.getAllByRole("checkbox"))
      await user.click(option);
    expect(submit).toBeDisabled();
    expect(desk.getByLabelText("Сумма комплекта")).toHaveTextContent("0 ₸");
    await user.click(desk.getByRole("checkbox", { name: "Ajazz AK820" }));
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(
      screen.getByRole("link", { name: "Открыть корзину, товаров: 100" }),
    ).toBeVisible();
  });
});

describe("NOVA · каталог и фотографии", () => {
  it("помнит бренд и границы цены при возврате и сбрасывает ошибочный диапазон", async () => {
    const { user } = open("/products?page=2");
    await screen.findByText("Найдено: 36");
    const brand = () => screen.getByRole("combobox", { name: "Бренд" });
    const price = (label) => screen.getByLabelText("Цена " + label);
    await user.selectOptions(brand(), "Apple");
    expect(path()).toBe("/products?brand=Apple");
    await user.type(price("от"), "400000");
    await user.type(price("до"), "500000");
    expect(await screen.findByText("Найдено: 1")).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
    await user.click(
      screen.getByRole("link", { name: "Подробнее: Apple MacBook Neo 13" }),
    );
    await screen.findByRole("heading", { name: "Apple MacBook Neo 13" });
    await user.click(button("Назад"));
    await screen.findByText("Найдено: 1");
    expect(brand()).toHaveValue("Apple");
    expect(price("от")).toHaveValue("400000");
    expect(price("до")).toHaveValue("500000");
    await user.clear(price("до"));
    await user.type(price("до"), "2000");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Минимальная цена выше максимальной",
    );
    await user.click(button("Сбросить фильтры"));
    expect(await screen.findByText("Найдено: 36")).toBeVisible();
    expect(path()).toBe("/products");
  });
  it("открывает галерею, листает фото и показывает дату и источники", async () => {
    const { user } = open("/products/" + pro.id);
    await screen.findByRole("heading", { name: pro.name });
    const photo = screen.getByRole("img", { name: pro.name });
    await user.click(button("Фото 2 из 3"));
    expect(photo).toHaveAttribute("src", pro.gallery[1]);
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(photo).toHaveAttribute("src", pro.image);
    await user.keyboard("{ArrowLeft}");
    expect(photo).toHaveAttribute("src", pro.gallery[2]);
    expect(screen.getByText("26.12.2026")).toBeVisible();
    expect(screen.getByRole("link", { name: /Sony Centre/ })).toHaveAttribute(
      "href",
      pro.sourceUrl,
    );
    expect(
      screen.getByRole("link", { name: /Серия у производителя/ }),
    ).toHaveAttribute("href", pro.makerUrl);
  });
  it("сохраняет отдельную корзину старой версии, не добавляя её товары в новый заказ", async () => {
    const old = JSON.stringify([
      {
        id: "nova-sound-pro",
        name: "NOVA Sound Pro",
        price: 79990,
        quantity: 1,
      },
    ]);
    localStorage.setItem("nova.cart", old);
    const { user } = open("/products/" + pro.id);
    await screen.findByRole("heading", { name: pro.name });
    await user.click(button("Добавить в корзину"));
    expect(
      screen.getByRole("link", { name: "Открыть корзину, товаров: 1" }),
    ).toBeVisible();
    expect(localStorage.getItem("nova.cart")).toBe(old);
    const items = JSON.parse(localStorage.getItem("nova.cart.v2"));
    expect(items.map((item) => item.id)).toEqual([pro.id]);
  });
});
