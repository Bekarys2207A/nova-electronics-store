import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App.jsx";

async function prepareThreeTasks() {
  const user = userEvent.setup();
  render(<App />);
  for (const title of ["Первая задача", "Вторая задача", "Третья задача"]) {
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      title,
    );
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
  }
  await user.click(screen.getByRole("checkbox", { name: "Вторая задача" }));
  return user;
}

describe("TaskFilter: три задачи, одна выполнена", () => {
  it("All показывает все задачи, включая выполненную", async () => {
    const user = await prepareThreeTasks();
    await user.click(
      screen.getByRole("button", { name: "Active", exact: true }),
    );
    await user.click(screen.getByRole("button", { name: "All", exact: true }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByText("Первая задача", { exact: true })).toBeVisible();
    expect(screen.getByText("Вторая задача", { exact: true })).toBeVisible();
    expect(screen.getByText("Третья задача", { exact: true })).toBeVisible();
  });

  it("Active показывает только невыполненные задачи", async () => {
    const user = await prepareThreeTasks();
    await user.click(
      screen.getByRole("button", { name: "Active", exact: true }),
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    expect(screen.getByText("Первая задача", { exact: true })).toBeVisible();
    expect(
      screen.queryByText("Вторая задача", { exact: true }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Третья задача", { exact: true })).toBeVisible();
  });

  it("Completed показывает только выполненные задачи", async () => {
    const user = await prepareThreeTasks();
    await user.click(
      screen.getByRole("button", { name: "Completed", exact: true }),
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByText("Вторая задача", { exact: true })).toBeVisible();
    expect(
      screen.queryByText("Первая задача", { exact: true }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Третья задача", { exact: true }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Completed", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("сообщает, что в выбранном фильтре пока нет выполненных задач", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(
      screen.getByRole("textbox", { name: "Новая задача" }),
      "Ещё в работе",
    );
    await user.click(
      screen.getByRole("button", { name: "Добавить", exact: true }),
    );
    await user.click(
      screen.getByRole("button", { name: "Completed", exact: true }),
    );
    expect(
      screen.getByText("Выполненных задач пока нет", { exact: true }),
    ).toBeVisible();
    expect(
      screen.queryByText("Задач пока нет", { exact: true }),
    ).not.toBeInTheDocument();
  });
});
