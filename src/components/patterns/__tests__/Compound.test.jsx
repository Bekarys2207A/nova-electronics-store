import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Tabs from "../Tabs.jsx";
import Toggle from "../Toggle.jsx";
import Accordion from "../Accordion.jsx";

function NamedTabs() {
  return (
    <Tabs defaultValue="profile">
      <Tabs.List aria-label="Кабинет">
        <Tabs.Tab value="profile">Профиль</Tabs.Tab>
        <Tabs.Tab value="settings">Настройки</Tabs.Tab>
        <Tabs.Tab value="orders">Заказы</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="profile">Данные профиля</Tabs.Panel>
      <Tabs.Panel value="settings">Настройки темы</Tabs.Panel>
      <Tabs.Panel value="orders">Список заказов</Tabs.Panel>
    </Tabs>
  );
}

describe("Tabs: compound component with shared context", () => {
  it("shows the default panel and exposes selected tab semantics", () => {
    render(<NamedTabs />);
    expect(screen.getByRole("tab", { name: "Профиль" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel", { name: "Профиль" })).toHaveTextContent(
      "Данные профиля",
    );
    expect(
      screen.queryByRole("tabpanel", { name: "Настройки" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Настройки" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("switches exactly the matching panel on click", async () => {
    const user = userEvent.setup();
    render(<NamedTabs />);
    await user.click(screen.getByRole("tab", { name: "Настройки" }));
    expect(
      screen.getByRole("tabpanel", { name: "Настройки" }),
    ).toHaveTextContent("Настройки темы");
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "Профиль" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("supports the assignment example without explicit values", async () => {
    const user = userEvent.setup();
    render(
      <Tabs>
        <Tabs.List>
          <Tabs.Tab>Profile</Tabs.Tab>
          <Tabs.Tab>Settings</Tabs.Tab>
          <Tabs.Tab>Orders</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Profile content</Tabs.Panel>
        <Tabs.Panel>Settings content</Tabs.Panel>
        <Tabs.Panel>Orders content</Tabs.Panel>
      </Tabs>,
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Profile content");
    await user.click(screen.getByRole("tab", { name: "Orders" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Orders content");
  });

  it("uses values to match reordered panels", async () => {
    const user = userEvent.setup();
    render(
      <Tabs>
        <Tabs.List>
          <Tabs.Tab value="a">Alpha</Tabs.Tab>
          <Tabs.Tab value="b">Beta</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="b">Second</Tabs.Panel>
        <Tabs.Panel value="a">First</Tabs.Panel>
      </Tabs>,
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First");
    await user.click(screen.getByRole("tab", { name: "Beta" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second");
  });

  it("moves focus and selection with arrows, Home and End, skipping disabled tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs>
        <Tabs.List>
          <Tabs.Tab>First</Tabs.Tab>
          <Tabs.Tab disabled>Unavailable</Tabs.Tab>
          <Tabs.Tab>Last</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>First page</Tabs.Panel>
        <Tabs.Panel>Unavailable page</Tabs.Panel>
        <Tabs.Panel>Last page</Tabs.Panel>
      </Tabs>,
    );
    await user.click(screen.getByRole("tab", { name: "First" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Last" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Last page");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "First" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Last" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "First" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Last" })).toHaveFocus();
  });

  it("keeps two tab groups independent with unique control IDs", async () => {
    const user = userEvent.setup();
    render(
      <>
        <section aria-label="First group">
          <NamedTabs />
        </section>
        <section aria-label="Second group">
          <NamedTabs />
        </section>
      </>,
    );
    const first = within(screen.getByRole("region", { name: "First group" }));
    const second = within(screen.getByRole("region", { name: "Second group" }));
    await user.click(first.getByRole("tab", { name: "Заказы" }));
    expect(first.getByRole("tabpanel")).toHaveTextContent("Список заказов");
    expect(second.getByRole("tabpanel")).toHaveTextContent("Данные профиля");
    expect(first.getByRole("tab", { name: "Профиль" }).id).not.toBe(
      second.getByRole("tab", { name: "Профиль" }).id,
    );
  });

  it("initially selects the first available tab rather than a disabled one", () => {
    render(
      <Tabs>
        <Tabs.List>
          <Tabs.Tab disabled>Disabled</Tabs.Tab>
          <Tabs.Tab>Available</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Disabled panel</Tabs.Panel>
        <Tabs.Panel>Available panel</Tabs.Panel>
      </Tabs>,
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Available panel");
    expect(screen.getByRole("tab", { name: "Available" })).toHaveAttribute(
      "tabindex",
      "0",
    );
  });
});

describe("Toggle: reusable shared open state", () => {
  it("opens and closes arbitrary children using the default button", async () => {
    const user = userEvent.setup();
    render(
      <Toggle>
        <Toggle.Button />
        <Toggle.Content>
          <p>Additional information</p>
        </Toggle.Content>
      </Toggle>,
    );
    const button = screen.getByRole("button", { name: "Подробнее" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Additional information")).not.toBeVisible();
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Additional information")).toBeVisible();
    await user.click(button);
    expect(screen.getByText("Additional information")).not.toBeVisible();
  });

  it("supports defaultOpen and a custom button label", async () => {
    const user = userEvent.setup();
    render(
      <Toggle defaultOpen>
        <Toggle.Button>Details</Toggle.Button>
        <Toggle.Content>Initially visible</Toggle.Content>
      </Toggle>,
    );
    expect(screen.getByText("Initially visible")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText("Initially visible")).not.toBeVisible();
  });

  it("keeps instances independent and forwards disabled to its button", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Toggle>
          <Toggle.Button disabled>Blocked</Toggle.Button>
          <Toggle.Content>Hidden A</Toggle.Content>
        </Toggle>
        <Toggle>
          <Toggle.Button>Enabled</Toggle.Button>
          <Toggle.Content>Hidden B</Toggle.Content>
        </Toggle>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Blocked" }));
    expect(screen.getByText("Hidden A")).not.toBeVisible();
    await user.click(screen.getByRole("button", { name: "Enabled" }));
    expect(screen.getByText("Hidden B")).toBeVisible();
    expect(screen.getByText("Hidden A")).not.toBeVisible();
    expect(
      screen
        .getByRole("button", { name: "Blocked" })
        .getAttribute("aria-controls"),
    ).not.toBe(
      screen
        .getByRole("button", { name: "Enabled" })
        .getAttribute("aria-controls"),
    );
  });
});

function Questions({ multiple = false, defaultValue }) {
  return (
    <Accordion multiple={multiple} defaultValue={defaultValue}>
      <Accordion.Item value="react">
        <Accordion.Title>What is React?</Accordion.Title>
        <Accordion.Content>React is a UI library.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="components">
        <Accordion.Title>What are components?</Accordion.Title>
        <Accordion.Content>Reusable UI elements.</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  );
}

describe("Accordion: single and multiple modes", () => {
  it("single mode opens one item and closes the previous item", async () => {
    const user = userEvent.setup();
    render(<Questions />);
    await user.click(screen.getByRole("button", { name: "What is React?" }));
    expect(screen.getByText("React is a UI library.")).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "What are components?" }),
    );
    expect(screen.getByText("React is a UI library.")).not.toBeVisible();
    expect(screen.getByText("Reusable UI elements.")).toBeVisible();
    expect(screen.getAllByRole("region")).toHaveLength(1);
  });

  it("clicking an open item closes it", async () => {
    const user = userEvent.setup();
    render(<Questions defaultValue="react" />);
    const title = screen.getByRole("button", { name: "What is React?" });
    expect(title).toHaveAttribute("aria-expanded", "true");
    await user.click(title);
    expect(title).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("multiple mode allows simultaneous open items", async () => {
    const user = userEvent.setup();
    render(<Questions multiple />);
    await user.click(screen.getByRole("button", { name: "What is React?" }));
    await user.click(
      screen.getByRole("button", { name: "What are components?" }),
    );
    expect(screen.getAllByRole("region")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "What is React?" }));
    expect(screen.getByText("Reusable UI elements.")).toBeVisible();
    expect(screen.getByText("React is a UI library.")).not.toBeVisible();
  });

  it("supports the assignment's implicit item indices", async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <Accordion.Item>
          <Accordion.Title>First</Accordion.Title>
          <Accordion.Content>One</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item>
          <Accordion.Title>Second</Accordion.Title>
          <Accordion.Content>Two</Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    );
    await user.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByText("Two")).toBeVisible();
    expect(screen.getByText("One")).not.toBeVisible();
  });

  it("changing multiple to single never leaves multiple items visible", () => {
    const { rerender } = render(
      <Questions multiple defaultValue={["react", "components"]} />,
    );
    expect(screen.getAllByRole("region")).toHaveLength(2);
    rerender(<Questions multiple={false} />);
    expect(screen.getAllByRole("region")).toHaveLength(1);
    rerender(<Questions multiple />);
    expect(screen.getAllByRole("region")).toHaveLength(1);
  });

  it("works with the keyboard and does not share state across instances", async () => {
    const user = userEvent.setup();
    render(
      <>
        <section aria-label="First accordion">
          <Questions />
        </section>
        <section aria-label="Second accordion">
          <Questions />
        </section>
      </>,
    );
    const first = within(
      screen.getByRole("region", { name: "First accordion" }),
    );
    const second = within(
      screen.getByRole("region", { name: "Second accordion" }),
    );
    const title = first.getByRole("button", { name: "What is React?" });
    title.focus();
    await user.keyboard("{Enter}");
    expect(first.getByText("React is a UI library.")).toBeVisible();
    expect(second.getByText("React is a UI library.")).not.toBeVisible();
  });
});
