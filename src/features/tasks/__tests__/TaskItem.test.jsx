import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskItem from "../TaskItem.jsx";
import App from "../App.jsx";

async function addTask(user, title = "Прочитать документацию") {
  await user.type(screen.getByRole("textbox", { name: "Новая задача" }), title);
  await user.click(
    screen.getByRole("button", { name: "Добавить", exact: true }),
  );
}

describe("TaskItem: отображение и действия", () => {
  it("показывает переданное через props название задачи", () => {
    render(
      <ul>
        <TaskItem
          task={{ id: 1, title: "Прочитать документацию", completed: false }}
          onToggle={() => {}}
          onDelete={() => {}}
        />
      </ul>,
    );
    expect(
      screen.getByText("Прочитать документацию", { exact: true }),
    ).toBeVisible();
    expect(
      screen.getByRole("checkbox", { name: "Прочитать документацию" }),
    ).not.toBeChecked();
  });

  it("показывает выполненную задачу отмеченной", () => {
    render(
      <ul>
        <TaskItem
          task={{ id: 1, title: "Готовая работа", completed: true }}
          onToggle={() => {}}
          onDelete={() => {}}
        />
      </ul>,
    );
    expect(
      screen.getByRole("checkbox", { name: "Готовая работа" }),
    ).toBeChecked();
    expect(screen.getByText("Готово", { exact: true })).toBeVisible();
  });

  it("после удаления задача исчезает из списка", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    await user.click(
      screen.getByRole("button", {
        name: "Удалить задачу: Прочитать документацию",
      }),
    );
    expect(
      screen.queryByText("Прочитать документацию", { exact: true }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Задач пока нет", { exact: true })).toBeVisible();
  });

  it("нажатие checkbox завершает задачу и меняет видимый прогресс", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    await user.click(
      screen.getByRole("checkbox", { name: "Прочитать документацию" }),
    );
    expect(
      screen.getByRole("checkbox", { name: "Прочитать документацию" }),
    ).toBeChecked();
    expect(screen.getByText("Выполнено 1 из 1", { exact: true })).toBeVisible();
  });

  it("повторное нажатие checkbox возвращает задачу в работу", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    const checkbox = screen.getByRole("checkbox", {
      name: "Прочитать документацию",
    });
    await user.click(checkbox);
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText("Выполнено 0 из 1", { exact: true })).toBeVisible();
  });
});
