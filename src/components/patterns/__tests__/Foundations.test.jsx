import { useState } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Card from "../Card.jsx";
import Button from "../Button.jsx";
import Layout from "../Layout.jsx";
import Modal from "../Modal.jsx";
import DataLoader from "../DataLoader.jsx";
import withLoading from "../withLoading.jsx";

function deferred() {
  let resolve, reject;
  const promise = new Promise((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}
function LoadedView(data, loading, error) {
  if (loading) return <p role="status">Получаем данные</p>;
  if (error) return <p role="alert">{error}</p>;
  return <p>{data?.name || "Нет записей"}</p>;
}

describe("Card, Button and Layout: content belongs to the caller", () => {
  it("accepts different content and extra DOM props inside Card", () => {
    render(
      <>
        <Card title="Товар" size="large" aria-label="Карточка товара">
          <p>Описание товара</p>
          <Button>Выбрать</Button>
        </Card>
        <Card>
          <ul aria-label="Список">
            <li>Произвольная строка</li>
          </ul>
        </Card>
      </>,
    );
    expect(screen.getByRole("region", { name: "Карточка товара" })).toHaveClass(
      "kit-card--large",
    );
    expect(screen.getByRole("heading", { name: "Товар" })).toBeVisible();
    expect(screen.getByText("Описание товара")).toBeVisible();
    expect(screen.getByRole("list", { name: "Список" })).toHaveTextContent(
      "Произвольная строка",
    );
  });

  it("renders all three button variants with children", () => {
    render(
      <>
        <Button variant="primary">Сохранить</Button>
        <Button variant="secondary">Отмена</Button>
        <Button variant="danger">Удалить</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Сохранить" })).toHaveClass(
      "kit-button--primary",
    );
    expect(screen.getByRole("button", { name: "Отмена" })).toHaveClass(
      "kit-button--secondary",
    );
    expect(screen.getByRole("button", { name: "Удалить" })).toHaveClass(
      "kit-button--danger",
    );
  });

  it("handles clicks and ignores disabled button clicks", async () => {
    function Demo() {
      const [count, setCount] = useState(0);
      return (
        <>
          <Button onClick={() => setCount((n) => n + 1)}>Добавить</Button>
          <Button disabled onClick={() => setCount((n) => n + 100)}>
            Недоступно
          </Button>
          <output>{count}</output>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Добавить" }));
    await user.click(screen.getByRole("button", { name: "Недоступно" }));
    expect(screen.getByRole("status")).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: "Недоступно" })).toBeDisabled();
  });

  it("does not submit a surrounding form unless type=submit is requested", async () => {
    const submit = vi.fn((event) => event.preventDefault());
    const user = userEvent.setup();
    render(
      <form onSubmit={submit}>
        <Button>Обычная кнопка</Button>
        <Button type="submit">Отправить</Button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Обычная кнопка" }));
    expect(submit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Отправить" }));
    expect(submit).toHaveBeenCalledOnce();
  });

  it("composes header, sidebar, content and footer without knowing their contents", () => {
    render(
      <Layout
        header={<h2>Мой заголовок</h2>}
        sidebar={<nav aria-label="Разделы">Меню</nav>}
        footer={<p>Авторский подвал</p>}
      >
        <p>Произвольное содержимое</p>
      </Layout>,
    );
    expect(
      screen.getByRole("heading", { name: "Мой заголовок" }),
    ).toBeVisible();
    expect(screen.getByRole("navigation", { name: "Разделы" })).toBeVisible();
    expect(screen.getByText("Произвольное содержимое")).toBeVisible();
    expect(screen.getByText("Авторский подвал")).toBeVisible();
  });
});

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Открыть</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Подтверждение">
        <p>Любое содержимое</p>
        <Button onClick={() => setOpen(false)}>Отмена</Button>
      </Modal>
    </>
  );
}
describe("Modal: reusable content and keyboard interaction", () => {
  it("is absent while closed, opens with caller content, closes and restores focus", async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: "Открыть" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Подтверждение" });
    expect(within(dialog).getByText("Любое содержимое")).toBeVisible();
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(screen.getByRole("button", { name: "Закрыть окно" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("supports Escape and cycles keyboard focus inside the dialog", async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    await user.click(screen.getByRole("button", { name: "Открыть" }));
    const close = screen.getByRole("button", { name: "Закрыть окно" });
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Отмена" })).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes on the backdrop but not when clicking its content", async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    await user.click(screen.getByRole("button", { name: "Открыть" }));
    await user.click(screen.getByText("Любое содержимое"));
    expect(screen.getByRole("dialog")).toBeVisible();
    await user.click(screen.getByRole("dialog").parentElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("allows all content including its heading to be supplied through children", () => {
    render(
      <Modal isOpen onClose={() => {}} ariaLabel="Пользовательский диалог">
        <h2>Мой заголовок</h2>
        <p>Мой текст</p>
      </Modal>,
    );
    expect(
      screen.getByRole("dialog", { name: "Пользовательский диалог" }),
    ).toContainElement(screen.getByRole("heading", { name: "Мой заголовок" }));
  });
});

describe("DataLoader: render props and async results", () => {
  it("lets the caller render loading and successful data", async () => {
    const request = deferred();
    const loadData = () => request.promise;
    render(<DataLoader loadData={loadData}>{LoadedView}</DataLoader>);
    expect(screen.getByRole("status")).toHaveTextContent("Получаем данные");
    await act(async () => request.resolve({ name: "Leanne" }));
    expect(screen.getByText("Leanne")).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("exposes an error and can retry with reloadKey", async () => {
    const first = deferred(),
      second = deferred();
    const loadData = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { rerender } = render(
      <DataLoader loadData={loadData}>{LoadedView}</DataLoader>,
    );
    await act(async () =>
      first.reject(new Error("Сервис временно недоступен")),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Сервис временно недоступен",
    );
    rerender(
      <DataLoader loadData={loadData} reloadKey={1}>
        {LoadedView}
      </DataLoader>,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeVisible();
    await act(async () => second.resolve({ name: "Восстановлено" }));
    expect(screen.getByText("Восстановлено")).toBeVisible();
  });

  it("ignores an old request that resolves after the replacement", async () => {
    const old = deferred(),
      latest = deferred();
    const loadOld = () => old.promise,
      loadLatest = () => latest.promise;
    const { rerender } = render(
      <DataLoader loadData={loadOld}>{LoadedView}</DataLoader>,
    );
    rerender(<DataLoader loadData={loadLatest}>{LoadedView}</DataLoader>);
    await act(async () => latest.resolve({ name: "Новые данные" }));
    await act(async () => old.resolve({ name: "Устаревшие данные" }));
    expect(screen.getByText("Новые данные")).toBeVisible();
    expect(screen.queryByText("Устаревшие данные")).not.toBeInTheDocument();
  });

  it("does not show the previous result while a new source is loading", async () => {
    const next = deferred();
    const loadFirst = async () => ({ name: "Первый результат" }),
      loadNext = () => next.promise;
    const { rerender } = render(
      <DataLoader loadData={loadFirst}>{LoadedView}</DataLoader>,
    );
    await screen.findByText("Первый результат");
    rerender(<DataLoader loadData={loadNext}>{LoadedView}</DataLoader>);
    expect(screen.queryByText("Первый результат")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeVisible();
    await act(async () => next.resolve({ name: "Второй результат" }));
    expect(screen.getByText("Второй результат")).toBeVisible();
  });

  it("accepts a loader without parameters and leaves empty UI to its caller", async () => {
    const loadData = async () => [];
    render(
      <DataLoader loadData={loadData}>
        {(data, loading) =>
          loading ? (
            <p>Ожидание</p>
          ) : data.length ? (
            <p>Есть записи</p>
          ) : (
            <p>Пустая подборка</p>
          )
        }
      </DataLoader>,
    );
    expect(await screen.findByText("Пустая подборка")).toBeVisible();
  });
});

describe("withLoading: generic wrapper", () => {
  function Person({ name, detail, onSelect }) {
    return (
      <div>
        <h2>{name}</h2>
        <p>{detail}</p>
        <button onClick={onSelect}>Выбрать человека</button>
      </div>
    );
  }
  const PersonWithLoading = withLoading(Person);
  it("shows Loading... instead of the wrapped component while loading", () => {
    render(<PersonWithLoading loading name="Leanne" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    expect(screen.queryByText("Leanne")).not.toBeInTheDocument();
  });
  it("forwards display and event props when loading completes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(
      <PersonWithLoading
        loading
        name="Leanne"
        detail="Компания NOVA"
        onSelect={onSelect}
      />,
    );
    rerender(
      <PersonWithLoading
        loading={false}
        name="Leanne"
        detail="Компания NOVA"
        onSelect={onSelect}
      />,
    );
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Leanne" })).toBeVisible();
    expect(screen.getByText("Компания NOVA")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Выбрать человека" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
