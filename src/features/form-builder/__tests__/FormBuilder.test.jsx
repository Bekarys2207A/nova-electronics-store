import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FormBuilder from "../FormBuilder.jsx";
import FormProvider from "../FormProvider.jsx";

function openBuilder() {
  render(
    <FormProvider>
      <FormBuilder />
    </FormProvider>,
  );
  return userEvent.setup();
}

const button = (name) => screen.getByRole("button", { name, exact: true });
const livePreview = () =>
  within(screen.getByRole("region", { name: "Живой предпросмотр" }));
const result = () =>
  JSON.parse(screen.getByLabelText("Результат отправки").textContent);

describe("путь пользователя в конструкторе", () => {
  it("добавляет и редактирует поле, удаляет и возвращает его с прежним значением", async () => {
    const user = openBuilder();
    await user.click(button("Добавить поле"));
    const editor = within(
      screen.getByRole("group", { name: "Редактор поля 4" }),
    );
    const title = editor.getByLabelText("Название");
    await user.clear(title);
    await user.type(title, "Возраст");
    await user.selectOptions(
      editor.getByRole("combobox", { name: "Тип поля" }),
      "number",
    );
    await user.click(
      editor.getByRole("checkbox", { name: "Обязательное поле" }),
    );
    expect(
      livePreview().getByRole("spinbutton", { name: "Возраст" }),
    ).toBeRequired();
    expect(
      livePreview().getByRole("spinbutton", { name: "Возраст" }),
    ).toBeDisabled();

    await user.click(button("Preview"));
    await user.type(screen.getByRole("spinbutton", { name: "Возраст" }), "20");
    await user.click(button("Edit"));
    await user.click(button("Удалить поле: Возраст"));
    expect(
      livePreview().queryByRole("spinbutton", { name: "Возраст" }),
    ).not.toBeInTheDocument();
    await user.click(button("Undo"));
    expect(
      livePreview().getByRole("spinbutton", { name: "Возраст" }),
    ).toHaveValue(20);
    await user.click(button("Redo"));
    expect(
      livePreview().queryByRole("spinbutton", { name: "Возраст" }),
    ).not.toBeInTheDocument();
    await user.click(button("Undo"));

    await user.click(button("Preview"));
    await user.type(screen.getByRole("textbox", { name: "Имя" }), "Бекарыс");
    await user.type(
      screen.getByRole("textbox", { name: "Email" }),
      "student@example.com",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Категория" }),
      "Наушники",
    );
    const age = screen.getByRole("spinbutton", { name: "Возраст" });
    await user.click(button("Submit"));
    expect(result()).toEqual({
      name: "Бекарыс",
      email: "student@example.com",
      category: "Наушники",
      [age.name]: 20,
    });
  });

  it("показывает ошибки заполнения, принимает исправления и восстанавливает очищенную форму", async () => {
    const user = openBuilder();
    await user.click(button("Preview"));
    const name = screen.getByRole("textbox", { name: "Имя" });
    const email = screen.getByRole("textbox", { name: "Email" });
    await user.type(email, "student");
    await user.click(button("Submit"));
    expect(
      screen.queryByLabelText("Результат отправки"),
    ).not.toBeInTheDocument();
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription(/обязательное/);
    expect(email).toHaveAccessibleDescription(/корректный email/);
    await user.type(name, "Алина");
    await user.type(email, "@example.kz");
    await user.click(button("Submit"));
    expect(result()).toEqual({
      name: "Алина",
      email: "student@example.kz",
      category: "",
    });

    await user.click(button("Очистить значения"));
    expect(name).toHaveValue("");
    expect(email).toHaveValue("");
    expect(
      screen.queryByLabelText("Результат отправки"),
    ).not.toBeInTheDocument();
    await user.click(button("Undo"));
    expect(name).toHaveValue("Алина");
    expect(email).toHaveValue("student@example.kz");
    await user.click(button("Edit"));
    expect(livePreview().getByRole("textbox", { name: "Имя" })).toHaveValue(
      "Алина",
    );
  });
});
