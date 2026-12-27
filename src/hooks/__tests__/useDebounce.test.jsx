import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import useDebounce from "../useDebounce.js";
function Preview({ value }) {
  const result = useDebounce(value, 500);
  return (
    <output aria-label="Поисковый запрос">
      {result || "Все пользователи"}
    </output>
  );
}
it("publishes the new query only after 500ms", () => {
  vi.useFakeTimers();
  const { rerender } = render(<Preview value="" />);
  rerender(<Preview value="Leanne" />);
  act(() => vi.advanceTimersByTime(499));
  expect(screen.getByLabelText("Поисковый запрос")).toHaveTextContent(
    "Все пользователи",
  );
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByLabelText("Поисковый запрос")).toHaveTextContent("Leanne");
});
it("cancels the old timer when the query changes during the pause", () => {
  vi.useFakeTimers();
  const { rerender } = render(<Preview value="" />);
  rerender(<Preview value="Le" />);
  act(() => vi.advanceTimersByTime(400));
  rerender(<Preview value="Leanne" />);
  act(() => vi.advanceTimersByTime(499));
  expect(screen.getByLabelText("Поисковый запрос")).toHaveTextContent(
    "Все пользователи",
  );
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByLabelText("Поисковый запрос")).toHaveTextContent("Leanne");
});
