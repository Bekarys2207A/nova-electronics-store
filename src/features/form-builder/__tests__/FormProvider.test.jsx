import { StrictMode } from "react";
import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormProvider, { useForm } from "../FormProvider.jsx";
import { keepLastFieldReducer } from "../formReducer.js";

const field = {
  id: "name",
  label: "Имя",
  type: "text",
  required: true,
  options: [],
};
const wrapper = ({ children }) => (
  <StrictMode>
    <FormProvider>{children}</FormProvider>
  </StrictMode>
);

describe("FormProvider", () => {
  it("distinguishes an incomplete optional number from an empty number and invalidates a prior submission", () => {
    const amount = { ...field, type: "number", required: false };
    const { result } = renderHook(() => useForm(), {
      wrapper: ({ children }) => (
        <FormProvider initialFields={[amount]}>{children}</FormProvider>
      ),
    });
    let valid;
    act(() => {
      valid = result.current.submitForm();
    });
    expect(valid).toBe(true);
    const message = "Заверши ввод числа.";
    act(() => result.current.updateValue("name", "", message));
    expect(result.current.submitted).toBeNull();
    expect(result.current.errors.name).toBe(message);
    const steps = result.current.historyCounts.past;
    act(() => result.current.updateValue("name", "", message));
    expect(result.current.historyCounts.past).toBe(steps);
    act(() => {
      valid = result.current.submitForm({ name: message });
    });
    expect(valid).toBe(false);
    expect(result.current.errors.name).toBe(message);
    expect(result.current.submitted).toBeNull();
    act(() => result.current.updateValue("name", ""));
    expect(result.current.errors).toEqual({});
    act(() => {
      valid = result.current.submitForm();
    });
    expect(valid).toBe(true);
    expect(result.current.submitted).toEqual({ name: "" });
  });
  it("exposes shared values and validation, then submits a complete corrected form", () => {
    const { result } = renderHook(() => useForm(), { wrapper });
    let valid;
    act(() => {
      valid = result.current.submitForm();
    });
    expect(valid).toBe(false);
    expect(Object.keys(result.current.errors)).toEqual(["name", "email"]);
    act(() => {
      result.current.updateValue("name", "Бекарыс");
      result.current.updateValue("email", "bekarys@example.com");
    });
    expect(result.current.errors).toEqual({});
    act(() => {
      valid = result.current.submitForm();
    });
    expect(valid).toBe(true);
    expect(result.current.submitted).toEqual({
      name: "Бекарыс",
      email: "bekarys@example.com",
      category: "",
    });
    expect(result.current.historyCounts).toEqual({ past: 2, future: 0 });
  });

  it("creates unique stable IDs outside the reducer, even with StrictMode and repeated additions", () => {
    const { result } = renderHook(() => useForm(), { wrapper });
    let first, second;
    act(() => {
      first = result.current.addField("number");
      second = result.current.addField("select");
    });
    expect(first).not.toBe(second);
    expect(result.current.fields).toHaveLength(5);
    expect(
      result.current.fields.find((item) => item.id === first),
    ).toMatchObject({ type: "number", required: false });
    expect(
      result.current.fields.find((item) => item.id === second).options,
    ).toEqual(["Вариант 1", "Вариант 2"]);
    act(() => result.current.undo());
    expect(result.current.fields).toHaveLength(4);
    act(() => result.current.redo());
    expect(result.current.fields.at(-1).id).toBe(second);
  });

  it("keeps schema during reset and makes values and removed fields undoable", () => {
    const { result } = renderHook(() => useForm(), { wrapper });
    act(() => {
      result.current.updateField("name", { label: "Клиент" });
      result.current.updateValue("name", "Алина");
    });
    act(() => result.current.resetForm());
    expect(result.current.fields[0].label).toBe("Клиент");
    expect(result.current.values.name).toBe("");
    act(() => result.current.undo());
    expect(result.current.values.name).toBe("Алина");
    act(() => result.current.removeField("name"));
    expect(result.current.values).not.toHaveProperty("name");
    expect(result.current.canRedo).toBe(false);
    act(() => result.current.undo());
    expect(result.current.fields[0].label).toBe("Клиент");
    expect(result.current.values.name).toBe("Алина");
  });

  it("uses an external reducer while two consumers receive the same provider state", () => {
    const customWrapper = ({ children }) => (
      <FormProvider initialFields={[field]} reducer={keepLastFieldReducer}>
        {children}
      </FormProvider>
    );
    const { result } = renderHook(
      () => ({ editor: useForm(), preview: useForm() }),
      { wrapper: customWrapper },
    );
    act(() => result.current.editor.removeField("name"));
    expect(result.current.preview.fields).toHaveLength(1);
    expect(result.current.preview.canUndo).toBe(false);
    act(() => result.current.editor.updateValue("name", "Алина"));
    expect(result.current.preview.values.name).toBe("Алина");
    act(() => result.current.editor.addField());
    act(() => result.current.editor.removeField("name"));
    expect(result.current.preview.fields).toHaveLength(1);
    expect(result.current.preview.fields[0].id).not.toBe("name");
  });

  it("allows a changed external reducer prop without remounting or losing form data", () => {
    function Consumer() {
      const { fields, values, updateValue, removeField } = useForm();
      return (
        <>
          <button onClick={() => updateValue("name", "Алина")}>Fill</button>
          <button onClick={() => removeField("name")}>Remove</button>
          <output>
            {fields.length} | {values.name || "empty"}
          </output>
        </>
      );
    }
    const view = (reducer) => (
      <FormProvider initialFields={[field]} reducer={reducer}>
        <Consumer />
      </FormProvider>
    );
    const { rerender } = render(view(keepLastFieldReducer));
    act(() => screen.getByRole("button", { name: "Fill" }).click());
    act(() => screen.getByRole("button", { name: "Remove" }).click());
    expect(screen.getByText("1 | Алина")).toBeVisible();
    rerender(view(undefined));
    expect(screen.getByText("1 | Алина")).toBeVisible();
    act(() => screen.getByRole("button", { name: "Remove" }).click());
    expect(screen.getByText("0 | empty")).toBeVisible();
  });
});
