import { describe, expect, it } from "vitest";
import {
  createHistoryState,
  createInitialState,
  formReducer,
  getSelectOptions,
  keepLastFieldReducer,
  reduceFormHistory,
  validateForm,
} from "../formReducer.js";

const textField = {
  id: "note",
  label: "Комментарий",
  type: "text",
  required: false,
  options: [],
};
function freeze(value) {
  Object.freeze(value);
  Object.values(value).forEach((item) => {
    if (item && typeof item === "object" && !Object.isFrozen(item))
      freeze(item);
  });
  return value;
}

const required = (type) => [
  { id: "value", label: "Значение", type, required: true, options: ["A", "B"] },
];

describe("Dynamic form reducer and validation", () => {
  it("creates independent field, option and value objects for each form", () => {
    const first = createInitialState();
    const second = createInitialState();
    first.fields[2].options.push("Мониторы");
    first.values.name = "Бекарыс";
    expect(second.fields[2].options).not.toContain("Мониторы");
    expect(second.values.name).toBe("");
  });

  it("adds a unique field without changing the prior snapshot; duplicate IDs are ignored", () => {
    const state = freeze(createInitialState());
    const next = formReducer(state, { type: "ADD_FIELD", field: textField });
    expect(next.fields.at(-1)).toEqual(textField);
    expect(next.values.note).toBe("");
    expect(state.fields).toHaveLength(3);
    expect(formReducer(next, { type: "ADD_FIELD", field: textField })).toBe(
      next,
    );
  });

  it("removes only the chosen ID, including its value and validation error", () => {
    const state = freeze({
      ...createInitialState(),
      values: { name: "Алина", email: "bad", category: "" },
      errors: { email: "Invalid", category: "Pick one" },
    });
    const next = formReducer(state, { type: "REMOVE_FIELD", id: "email" });
    expect(next.fields.map((field) => field.id)).toEqual(["name", "category"]);
    expect(next.values).toEqual({ name: "Алина", category: "" });
    expect(next.errors).toEqual({ category: "Pick one" });
    expect(state.values.email).toBe("bad");
  });

  it("edits metadata while keeping a stable ID and clearing a value when type changes", () => {
    const state = freeze({
      ...createInitialState(),
      values: { name: "Алина", email: "", category: "" },
    });
    const renamed = formReducer(state, {
      type: "UPDATE_FIELD",
      id: "name",
      patch: { label: "Имя клиента", id: "other", required: false },
    });
    expect(renamed.fields[0]).toMatchObject({
      id: "name",
      label: "Имя клиента",
      required: false,
    });
    expect(renamed.values.name).toBe("Алина");
    const number = formReducer(renamed, {
      type: "UPDATE_FIELD",
      id: "name",
      patch: { type: "number" },
    });
    expect(number.values.name).toBe("");
    expect(renamed.values.name).toBe("Алина");
  });

  it("preserves the exact textarea draft and keeps a choice that is still available after normalization", () => {
    const state = {
      ...createInitialState(),
      values: { name: "", email: "", category: "Ноутбуки" },
    };
    const draft = " Ноутбуки \n\nНоутбуки\nМыши\n";
    const preserved = formReducer(state, {
      type: "UPDATE_FIELD",
      id: "category",
      patch: { options: draft.split("\n") },
    });
    expect(preserved.fields[2].options.join("\n")).toBe(draft);
    expect(getSelectOptions(preserved.fields[2])).toEqual(["Ноутбуки", "Мыши"]);
    expect(preserved.values.category).toBe("Ноутбуки");
    expect(validateForm([preserved.fields[2]], preserved.values)).toEqual({});
    expect(
      formReducer(preserved, {
        type: "UPDATE_FIELD",
        id: "category",
        patch: { options: ["Мыши"] },
      }).values.category,
    ).toBe("");
  });

  it("ignores updates/removals for unknown IDs and edits that do not change anything", () => {
    const state = createInitialState();
    for (const action of [
      { type: "REMOVE_FIELD", id: "missing" },
      { type: "UPDATE_VALUE", id: "missing", value: "x" },
      { type: "UPDATE_FIELD", id: "missing", patch: { label: "x" } },
      { type: "UPDATE_VALUE", id: "name", value: "" },
      { type: "UPDATE_FIELD", id: "name", patch: { label: "Имя" } },
      { type: "UNKNOWN" },
    ])
      expect(formReducer(state, action)).toBe(state);
  });

  it("rejects empty and whitespace-only required values but permits empty optional fields", () => {
    expect(validateForm(required("text"), { value: "   " })).toHaveProperty(
      "value",
    );
    const fields = required("email").map((field) => ({
      ...field,
      required: false,
    }));
    expect(validateForm(fields, { value: "" })).toEqual({});
    expect(validateForm(fields, { value: "broken" })).toHaveProperty("value");
  });

  it("validates email format and accepts surrounding spaces during validation", () => {
    for (const value of ["name", "a@", "@host.com", "a@host", "a b@host.com"])
      expect(validateForm(required("email"), { value })).toHaveProperty(
        "value",
      );
    expect(
      validateForm(required("email"), { value: " person@example.com " }),
    ).toEqual({});
  });

  it("accepts zero, negatives, decimals and exponents, rejecting non-finite and non-decimal numbers", () => {
    for (const value of ["0", "-12", "+3.5", ".25", "1e3", "1."])
      expect(validateForm(required("number"), { value })).toEqual({});
    for (const value of [
      "abc",
      "Infinity",
      "NaN",
      "0x10",
      "1e999",
      "1,5",
      "--1",
      "2e",
    ])
      expect(validateForm(required("number"), { value })).toHaveProperty(
        "value",
      );
  });

  it("rejects unknown select choices and invalid form structure even on optional fields", () => {
    expect(validateForm(required("select"), { value: "C" })).toHaveProperty(
      "value",
    );
    expect(validateForm(required("select"), { value: "A" })).toEqual({});
    for (const patch of [
      { label: " " },
      { type: "file" },
      { type: "select", options: [] },
      { type: "select", options: [" ", ""] },
    ]) {
      const field = { ...textField, ...patch };
      expect(validateForm([field], { note: "" })).toHaveProperty("note");
    }
  });

  it("updates an existing validation error while typing and removes it when corrected", () => {
    const invalid = formReducer(createInitialState(), { type: "SUBMIT_FORM" });
    const badEmail = formReducer(invalid, {
      type: "UPDATE_VALUE",
      id: "email",
      value: "a",
    });
    expect(badEmail.errors.email).toContain("email");
    const goodEmail = formReducer(badEmail, {
      type: "UPDATE_VALUE",
      id: "email",
      value: "a@example.com",
    });
    expect(goodEmail.errors).not.toHaveProperty("email");
    expect(goodEmail.errors).toHaveProperty("name");
  });

  it("returns all submitted values keyed by stable IDs and converts numbers including zero", () => {
    const fields = [
      ...required("number"),
      textField,
      { ...textField, id: "optional", type: "number" },
    ];
    const state = {
      ...createInitialState(fields),
      values: { value: "0", note: "Привет", optional: "" },
    };
    const next = formReducer(state, { type: "SUBMIT_FORM" });
    expect(next.submitted).toEqual({ value: 0, note: "Привет", optional: "" });
    expect(next.errors).toEqual({});
    const edited = formReducer(next, {
      type: "UPDATE_VALUE",
      id: "note",
      value: "Изменено",
    });
    expect(edited.submitted).toBeNull();
  });

  it("clears an obsolete successful result on invalid submit, metadata change and explicit errors", () => {
    const state = {
      ...createInitialState([textField]),
      values: { note: "" },
      submitted: { note: "Old" },
    };
    const requiredState = formReducer(state, {
      type: "UPDATE_FIELD",
      id: "note",
      patch: { required: true },
    });
    expect(requiredState.submitted).toBeNull();
    expect(formReducer(requiredState, { type: "SUBMIT_FORM" })).toMatchObject({
      submitted: null,
      errors: { note: expect.any(String) },
    });
    expect(
      formReducer(state, {
        type: "SET_ERRORS",
        errors: { note: "Server error" },
      }),
    ).toMatchObject({ submitted: null, errors: { note: "Server error" } });
  });

  it("resets values and errors while preserving the edited field structure", () => {
    const state = {
      ...createInitialState([textField]),
      values: { note: "Hello" },
      errors: { note: "Error" },
      submitted: { note: "Hello" },
    };
    const reset = formReducer(state, { type: "RESET_FORM" });
    expect(reset).toEqual({
      fields: state.fields,
      values: { note: "" },
      errors: {},
      submitted: null,
    });
    expect(formReducer(reset, { type: "RESET_FORM" })).toBe(reset);
  });
});

describe("Undo / Redo and external State Reducer", () => {
  it("replays Add → Change → Delete → Undo → Undo → Redo without changing snapshots", () => {
    let history = freeze(createHistoryState([]));
    for (const action of [
      { type: "ADD_FIELD", field: textField },
      { type: "UPDATE_FIELD", id: "note", patch: { label: "Отзыв" } },
      { type: "REMOVE_FIELD", id: "note" },
    ])
      history = freeze(reduceFormHistory(history, action));
    expect(history.present.fields).toEqual([]);
    history = reduceFormHistory(history, { type: "UNDO" });
    expect(history.present.fields[0].label).toBe("Отзыв");
    history = reduceFormHistory(history, { type: "UNDO" });
    expect(history.present.fields[0].label).toBe("Комментарий");
    history = reduceFormHistory(history, { type: "REDO" });
    expect(history.present.fields[0].label).toBe("Отзыв");
    expect(history.future).toHaveLength(1);
  });

  it("restores values on undo/reset, and discards redo after a new edit", () => {
    let history = createHistoryState([textField]);
    history = reduceFormHistory(history, {
      type: "UPDATE_VALUE",
      id: "note",
      value: "До сброса",
    });
    history = reduceFormHistory(history, { type: "RESET_FORM" });
    history = reduceFormHistory(history, { type: "UNDO" });
    expect(history.present.values.note).toBe("До сброса");
    expect(history.future).toHaveLength(1);
    history = reduceFormHistory(history, {
      type: "UPDATE_VALUE",
      id: "note",
      value: "Новая ветка",
    });
    expect(history.future).toHaveLength(0);
    expect(reduceFormHistory(history, { type: "REDO" })).toBe(history);
  });

  it("does not add history steps for validation, submitting, no-op edits or unavailable undo/redo", () => {
    const history = createHistoryState([textField]);
    expect(reduceFormHistory(history, { type: "UNDO" })).toBe(history);
    expect(reduceFormHistory(history, { type: "REDO" })).toBe(history);
    let next = reduceFormHistory(history, {
      type: "SET_ERRORS",
      errors: { note: "Error" },
    });
    next = reduceFormHistory(next, { type: "SUBMIT_FORM" });
    next = reduceFormHistory(next, {
      type: "UPDATE_VALUE",
      id: "note",
      value: "",
    });
    expect(next.past).toHaveLength(0);
    expect(next.present.submitted).toEqual({ note: "" });
  });

  it("lets the external reducer reject final-field removal while preserving every other action", () => {
    let history = createHistoryState([textField]);
    expect(
      reduceFormHistory(
        history,
        { type: "REMOVE_FIELD", id: "note" },
        keepLastFieldReducer,
      ),
    ).toBe(history);
    history = reduceFormHistory(
      history,
      { type: "ADD_FIELD", field: { ...textField, id: "second" } },
      keepLastFieldReducer,
    );
    history = reduceFormHistory(
      history,
      { type: "REMOVE_FIELD", id: "note" },
      keepLastFieldReducer,
    );
    expect(history.present.fields.map((field) => field.id)).toEqual(["second"]);
    expect(history.past).toHaveLength(2);
    expect(
      reduceFormHistory(history, { type: "UNDO" }, keepLastFieldReducer).present
        .fields,
    ).toHaveLength(2);
  });
});
