import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App.jsx";

async function add(user, title) {
  await user.type(screen.getByRole("textbox", { name: "Новая задача" }), title);
  await user.click(
    screen.getByRole("button", { name: "Добавить", exact: true }),
  );
}

describe("Task Manager: полные пользовательские сценарии", () => {
  it("начинает работу с пустого списка и сообщения Задач пока нет", () => {
    render(<App />);
    expect(screen.getByText("Задач пока нет", { exact: true })).toBeVisible();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByText("Выполнено 0 из 0", { exact: true })).toBeVisible();
  });

  it("выполняет сценарий Добавление → выполнение → фильтрация → удаление", async () => {
    const user = userEvent.setup();
    render(<App />);
    await add(user, "Learn React Testing");
    expect(
      screen.getByText("Learn React Testing", { exact: true }),
    ).toBeVisible();
    await user.click(
      screen.getByRole("checkbox", { name: "Learn React Testing" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Completed", exact: true }),
    );
    expect(
      screen.getByRole("checkbox", { name: "Learn React Testing" }),
    ).toBeChecked();
    await user.click(
      screen.getByRole("button", {
        name: "Удалить задачу: Learn React Testing",
      }),
    );
    expect(
      screen.queryByText("Learn React Testing", { exact: true }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "All", exact: true }));
    expect(screen.getByText("Задач пока нет", { exact: true })).toBeVisible();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("различает одинаковые названия и удаляет только выбранную задачу", async () => {
    const user = userEvent.setup();
    render(<App />);
    await add(user, "Повторить тему");
    await add(user, "Повторить тему");
    await user.click(
      screen.getAllByRole("checkbox", { name: "Повторить тему" })[0],
    );
    await user.click(
      screen.getAllByRole("button", {
        name: "Удалить задачу: Повторить тему",
      })[1],
    );
    expect(
      screen.getAllByRole("checkbox", { name: "Повторить тему" }),
    ).toHaveLength(1);
    expect(
      screen.getByRole("checkbox", { name: "Повторить тему" }),
    ).toBeChecked();
  });

  it("показывает новую задачу сразу при добавлении из Completed", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Completed", exact: true }),
    );
    await add(user, "Следующий шаг");
    expect(screen.getByText("Следующий шаг", { exact: true })).toBeVisible();
    expect(
      screen.getByRole("button", { name: "All", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
