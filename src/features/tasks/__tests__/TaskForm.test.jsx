import { useState } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskForm from "../TaskForm.jsx";

function FormWithResults() {
  const [titles, setTitles] = useState([]);
  return (
    <>
      <TaskForm
        onAdd={(title) => setTitles((previous) => [...previous, title])}
      />
      <ul aria-label="Добавленные задачи">
        {titles.map((title, index) => (
          <li key={index}>{title}</li>
        ))}
      </ul>
    </>
  );
}

describe("TaskForm: ввод и проверка задачи", () => {
  it("показывает поле с понятной подписью и подсказкой", () => {
    render(<FormWithResults />);
    expect(screen.getByRole("textbox", { name: "Новая задача" })).toBeVisible();
    expect(
      screen.getByPlaceholderText("Например, подготовиться к защите"),
    ).toHaveValue("");
  });

  it("показывает кнопку Добавить", () => {
    render(<FormWithResults />);
    expect(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    ).toBeVisible();
  });

  it("после ввода и нажатия Добавить показывает новую задачу", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      "Изучить Vitest",
    );
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    expect(screen.getByText("Изучить Vitest", { exact: true })).toBeVisible();
  });

  it("не добавляет пустую задачу и показывает ошибку", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Введите название задачи",
    );
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByRole("textbox", { name: "Новая задача" })).toHaveFocus();
  });

  it("не добавляет задачу из одних пробелов", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      "   ",
    );
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Введите название задачи",
    );
  });

  it("очищает поле после успешного добавления и убирает внешние пробелы", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    const input = screen.getByRole("textbox", { name: "Новая задача" });
    await user.type(input, "  Проверить форму  ");
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    expect(input).toHaveValue("");
    expect(screen.getByRole("listitem").textContent).toBe("Проверить форму");
  });

  it("позволяет добавить задачу клавишей Enter", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      "Проверить клавиатуру{Enter}",
    );
    expect(
      screen.getByText("Проверить клавиатуру", { exact: true }),
    ).toBeVisible();
  });

  it("убирает ошибку после исправления ввода", async () => {
    const user = userEvent.setup();
    render(<FormWithResults />);
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      "Новая идея",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
