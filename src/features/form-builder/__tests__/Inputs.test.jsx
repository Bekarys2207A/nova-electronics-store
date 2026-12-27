import { createRef, useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Input from "../Input.jsx";
import SearchInput from "../SearchInput.jsx";
import CustomInput from "../CustomInput.jsx";
import InputPlayground from "../InputPlayground.jsx";

describe("Input: controlled and uncontrolled API", () => {
  it("accepts a state setter as onChange and follows updates from the parent", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [name, setName] = useState("John");
      return (
        <>
          <Input aria-label="Name" value={name} onChange={setName} />
          <output>{name}</output>
          <button onClick={() => setName("Jane")}>Replace</button>
        </>
      );
    }
    render(<Demo />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.clear(input);
    await user.type(input, "NOVA");
    expect(screen.getByRole("status")).toHaveTextContent("NOVA");
    await user.click(screen.getByRole("button", { name: "Replace" }));
    expect(input).toHaveValue("Jane");
  });

  it("keeps uncontrolled typing in the DOM across parent renders", async () => {
    const user = userEvent.setup();
    const inputRef = createRef();
    const change = vi.fn();
    const { rerender } = render(
      <Input
        ref={inputRef}
        aria-label="Name"
        defaultValue="John"
        onChange={change}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.clear(input);
    await user.type(input, "Jane");
    rerender(
      <Input
        ref={inputRef}
        aria-label="Name"
        defaultValue="Other"
        onChange={change}
      />,
    );
    expect(input).toHaveValue("Jane");
    expect(inputRef.current).toBe(input);
    expect(change).toHaveBeenLastCalledWith("Jane");
  });

  it("forwards native input attributes and blur behavior", async () => {
    const user = userEvent.setup();
    const blur = vi.fn();
    render(
      <Input
        aria-label="Email"
        type="email"
        required
        disabled={false}
        placeholder="mail@example.com"
        onBlur={blur}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("placeholder", "mail@example.com");
    await user.click(input);
    await user.tab();
    expect(blur).toHaveBeenCalledOnce();
  });
});

describe("Ref APIs", () => {
  it("SearchInput forwards a real input DOM node that can receive focus", () => {
    const searchRef = createRef();
    render(
      <SearchInput ref={searchRef} aria-label="Search" defaultValue="NOVA" />,
    );
    const input = screen.getByRole("searchbox", { name: "Search" });
    expect(searchRef.current).toBe(input);
    expect(searchRef.current).toBeInstanceOf(HTMLInputElement);
    act(() => searchRef.current.focus());
    expect(input).toHaveFocus();
    expect(input).toHaveValue("NOVA");
  });

  it("CustomInput exposes focus, clear and getValue for the current DOM value", async () => {
    const user = userEvent.setup();
    const customRef = createRef();
    const changed = vi.fn();
    render(
      <CustomInput
        ref={customRef}
        aria-label="Custom"
        defaultValue="NOVA"
        onChange={changed}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Custom" });
    expect(customRef.current).not.toBe(input);
    expect(customRef.current.getValue()).toBe("NOVA");
    act(() => customRef.current.focus());
    expect(input).toHaveFocus();
    await user.type(input, " Pro");
    expect(customRef.current.getValue()).toBe("NOVA Pro");
    act(() => customRef.current.clear());
    expect(input).toHaveValue("");
    expect(customRef.current.getValue()).toBe("");
    expect(changed).toHaveBeenLastCalledWith("");
    await user.type(input, "New");
    expect(customRef.current.getValue()).toBe("New");
  });
});

describe("InputPlayground demonstration", () => {
  it("updates controlled output instantly and reads uncontrolled output only on request", async () => {
    const user = userEvent.setup();
    render(<InputPlayground />);
    const controlled = screen.getByRole("textbox", {
      name: "Имя · Controlled",
    });
    await user.clear(controlled);
    await user.type(controlled, "Алина");
    expect(screen.getByText("Значение в state:")).toHaveTextContent("Алина");
    const uncontrolled = screen.getByRole("textbox", {
      name: "Имя · Uncontrolled",
    });
    expect(uncontrolled).toHaveValue("John");
    await user.clear(uncontrolled);
    await user.type(uncontrolled, "Данияр");
    expect(
      screen.queryByText("Прочитано из DOM: Данияр"),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Прочитать DOM" }));
    expect(screen.getByText("Прочитано из DOM: Данияр")).toBeVisible();
    await user.type(uncontrolled, "!");
    expect(screen.getByText("Прочитано из DOM: Данияр")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Прочитать DOM" }));
    expect(screen.getByText("Прочитано из DOM: Данияр!")).toBeVisible();
  });

  it("Focus search transfers focus to the search input", async () => {
    const user = userEvent.setup();
    render(<InputPlayground />);
    await user.click(
      screen.getByRole("button", { name: "Focus search", exact: true }),
    );
    expect(
      screen.getByRole("searchbox", { name: "Поиск по примеру" }),
    ).toHaveFocus();
  });

  it("custom buttons focus, show the current value and clear both the input and result", async () => {
    const user = userEvent.setup();
    render(<InputPlayground />);
    const input = screen.getByRole("textbox", {
      name: "Поле с собственным API",
    });
    await user.click(
      screen.getByRole("button", { name: "Focus", exact: true }),
    );
    expect(input).toHaveFocus();
    await user.type(input, " Pro");
    await user.click(
      screen.getByRole("button", { name: "Get value", exact: true }),
    );
    expect(screen.getByText("Результат getValue(): NOVA Pro")).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "Clear", exact: true }),
    );
    expect(input).toHaveValue("");
    expect(screen.getByText("Результат getValue(): (пусто)")).toBeVisible();
  });
});
