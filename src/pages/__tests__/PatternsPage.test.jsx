import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PatternsPage from "../PatternsPage.jsx";

function openPage() {
  render(
    <MemoryRouter>
      <PatternsPage />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

function section(id) {
  return within(document.getElementById(`pattern-${id}`));
}

describe("PatternsPage — сценарии лабораторной №12", () => {
  it("показывает разное содержимое карточек и результат нажатий доступных кнопок", async () => {
    const user = openPage();
    const cards = section("cards");
    const profile = within(
      cards.getByRole("heading", { name: "Профиль" }).closest("section"),
    );
    const product = within(
      cards.getByRole("heading", { name: "Товар" }).closest("section"),
    );

    expect(profile.getByText("Бекарыс")).toBeVisible();
    expect(profile.queryByText("Sony WH-CH720N")).not.toBeInTheDocument();
    expect(product.getByText("Sony WH-CH720N")).toBeVisible();
    expect(product.getByText("45 990 ₸")).toBeVisible();

    await user.click(cards.getByRole("button", { name: "Сохранить" }));
    expect(cards.getByRole("status")).toHaveTextContent("Настройки сохранены");
    await user.click(cards.getByRole("button", { name: "Отмена" }));
    expect(cards.getByRole("status")).toHaveTextContent("Изменения отменены");
    const disabled = cards.getByRole("button", { name: "Недоступно" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(cards.getByRole("status")).toHaveTextContent("Изменения отменены");
  });

  it("показывает информационное окно, отменяет и подтверждает удаление, восстанавливает пример", async () => {
    const user = openPage();
    const dialogs = section("dialogs");
    await user.click(dialogs.getByRole("button", { name: "Открыть окно" }));
    const info = screen.getByRole("dialog", {
      name: "Один Modal — любое содержимое",
    });
    expect(
      within(info).getByText(/Заголовок, текст, кнопки или целая форма/),
    ).toBeVisible();
    await user.click(within(info).getByRole("button", { name: "Понятно" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      dialogs.getByRole("button", { name: "Открыть подтверждение" }),
    );
    let confirmation = screen.getByRole("dialog", { name: "Удалить пример?" });
    await user.click(
      within(confirmation).getByRole("button", { name: "Отмена" }),
    );
    expect(
      dialogs.getByRole("heading", { name: "Демонстрационный пример" }),
    ).toBeVisible();

    await user.click(
      section("cards").getByRole("button", { name: "Удалить пример" }),
    );
    confirmation = screen.getByRole("dialog", { name: "Удалить пример?" });
    await user.click(
      within(confirmation).getByRole("button", {
        name: "Подтвердить удаление",
      }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      dialogs.getByRole("heading", { name: "Пример удалён" }),
    ).toBeVisible();
    expect(section("cards").getByRole("status")).toHaveTextContent(
      "Демонстрационный пример удалён",
    );
    await user.click(
      dialogs.getByRole("button", { name: "Восстановить пример" }),
    );
    expect(
      dialogs.getByRole("heading", { name: "Демонстрационный пример" }),
    ).toBeVisible();
    expect(
      dialogs.getByRole("button", { name: "Открыть подтверждение" }),
    ).toBeEnabled();
  });

  it("переключает вкладки кабинета и сохраняет выбранную настройку при переходах", async () => {
    const user = openPage();
    const tabs = section("tabs");
    expect(tabs.getByRole("tabpanel", { name: "Профиль" })).toBeVisible();
    expect(
      tabs.queryByRole("tabpanel", { name: "Настройки" }),
    ).not.toBeInTheDocument();

    await user.click(tabs.getByRole("tab", { name: "Настройки" }));
    const notifications = tabs.getByRole("checkbox", {
      name: "Получать уведомления",
    });
    expect(notifications).not.toBeChecked();
    await user.click(notifications);
    expect(tabs.getByText("Уведомления включены")).toBeVisible();
    await user.click(tabs.getByRole("tab", { name: "Заказы" }));
    expect(tabs.getByText("Учебный заказ N-001")).toBeVisible();
    expect(
      tabs.queryByRole("checkbox", { name: "Получать уведомления" }),
    ).not.toBeInTheDocument();
    await user.click(tabs.getByRole("tab", { name: "Настройки" }));
    expect(
      tabs.getByRole("checkbox", { name: "Получать уведомления" }),
    ).toBeChecked();
  });

  it("раскрывает и снова скрывает дополнительные возможности", async () => {
    const user = openPage();
    const toggle = section("toggle");
    const button = toggle.getByRole("button", {
      name: "Дополнительные возможности",
    });
    expect(toggle.getByText("Содержание выбираешь ты")).not.toBeVisible();
    await user.click(button);
    expect(toggle.getByText("Содержание выбираешь ты")).toBeVisible();
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.click(button);
    expect(toggle.getByText("Содержание выбираешь ты")).not.toBeVisible();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("показывает загрузку и одни данные через Render Props и HOC, меняет источник и повторяет запрос", async () => {
    const user = openPage();
    const data = section("data");
    const retry = data.getByRole("button", { name: "Загрузить снова" });
    expect(data.getByText("Загрузка данных…")).toBeVisible();
    expect(data.getByText("Loading...")).toBeVisible();
    expect(retry).toBeDisabled();
    expect(await data.findAllByText("Алина")).toHaveLength(2);
    expect(data.getAllByText("Данияр")).toHaveLength(2);
    expect(
      data.getByText("Отображение задано функцией children"),
    ).toBeVisible();
    expect(data.getByText("Данные и подпись переданы через HOC")).toBeVisible();
    expect(retry).toBeEnabled();

    await user.selectOptions(
      data.getByRole("combobox", { name: "Демонстрационные данные" }),
      "products",
    );
    expect(data.queryByText("Алина")).not.toBeInTheDocument();
    expect(data.getByText("Loading...")).toBeVisible();
    expect(await data.findAllByText("Ajazz AK820")).toHaveLength(2);
    expect(data.getAllByText("Sony WH-CH720N")).toHaveLength(2);
    await user.click(retry);
    expect(retry).toBeDisabled();
    expect(data.queryByText("Ajazz AK820")).not.toBeInTheDocument();
    expect(await data.findAllByText("Ajazz AK820")).toHaveLength(2);
  });

  it("демонстрирует ошибку запроса и восстанавливает оба представления после её отключения", async () => {
    const user = openPage();
    const data = section("data");
    const simulateError = data.getByRole("checkbox", {
      name: "Смоделировать ошибку",
    });
    await user.click(simulateError);
    expect(await data.findByRole("alert")).toHaveTextContent(
      "Учебная ошибка загрузки",
    );
    expect(data.queryByText("Алина")).not.toBeInTheDocument();
    expect(data.queryByText("Loading...")).not.toBeInTheDocument();
    expect(
      data.getByText("Данные не получены. Исправь ошибку и повтори загрузку."),
    ).toBeVisible();
    await user.click(data.getByRole("button", { name: "Загрузить снова" }));
    expect(data.queryByRole("alert")).not.toBeInTheDocument();
    expect(await data.findByRole("alert")).toHaveTextContent(
      "Учебная ошибка загрузки",
    );

    await user.click(simulateError);
    expect(data.queryByRole("alert")).not.toBeInTheDocument();
    expect(await data.findAllByText("Алина")).toHaveLength(2);
    expect(
      data.queryByText(
        "Данные не получены. Исправь ошибку и повтори загрузку.",
      ),
    ).not.toBeInTheDocument();
  });

  it("позволяет раскрыть один либо несколько ответов и сбрасывает примеры при смене режима", async () => {
    const user = openPage();
    const accordion = section("accordion");
    const firstName = "Что такое React?";
    const secondName = "Зачем нужны переиспользуемые компоненты?";
    const mode = accordion.getByRole("combobox", { name: "Режим аккордеона" });
    await user.click(accordion.getByRole("button", { name: firstName }));
    expect(accordion.getByRole("region", { name: firstName })).toBeVisible();
    await user.click(accordion.getByRole("button", { name: secondName }));
    expect(
      accordion.queryByRole("region", { name: firstName }),
    ).not.toBeInTheDocument();
    expect(accordion.getByRole("region", { name: secondName })).toBeVisible();

    await user.selectOptions(mode, "multiple");
    expect(accordion.queryAllByRole("region")).toHaveLength(0);
    await user.click(accordion.getByRole("button", { name: firstName }));
    await user.click(accordion.getByRole("button", { name: secondName }));
    expect(accordion.getAllByRole("region")).toHaveLength(2);
    await user.selectOptions(mode, "single");
    await waitFor(() =>
      expect(accordion.queryAllByRole("region")).toHaveLength(0),
    );
  });
});
