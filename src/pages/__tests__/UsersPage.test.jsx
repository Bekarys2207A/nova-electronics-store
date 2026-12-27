import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UsersPage, { USERS_API_URL } from "../UsersPage.jsx";
import UserDetailsPage from "../UserDetailsPage.jsx";

const people = [
  {
    id: 1,
    name: "Leanne Graham",
    username: "Bret",
    email: "leanne@example.com",
    phone: "555-0101",
    company: { name: "Romaguera-Crona" },
  },
  {
    id: 2,
    name: "Ervin Howell",
    username: "Antonette",
    email: "ervin@example.com",
    phone: "555-0102",
    company: { name: "Deckow-Crist" },
  },
];
const posts = [
  {
    id: 1,
    userId: 1,
    title: "Learning React",
    body: "Reusable hooks separate requests from the interface.",
  },
];
const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function show(path = "/users") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/users" element={<UsersPage />} />
        <Route path="/users/:id" element={<UserDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}
beforeEach(() => vi.stubGlobal("fetch", vi.fn()));

describe("UsersPage: Lab 10 API, tested in Lab 11", () => {
  it("shows Loading until the API response arrives, then replaces it with users", async () => {
    const request = deferred();
    fetch.mockReturnValue(request.promise);
    show();
    expect(screen.getByText("Загрузка...")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Повторить запрос", exact: true }),
    ).toBeDisabled();
    await act(async () => request.resolve(response(people)));
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    expect(screen.queryByText("Загрузка...")).not.toBeInTheDocument();
  });
  it("renders the five required UserCard fields from API data", async () => {
    fetch.mockResolvedValue(response(people));
    show();
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    expect(screen.getByText("@Bret")).toBeInTheDocument();
    expect(screen.getByText("leanne@example.com")).toBeInTheDocument();
    expect(screen.getByText("555-0101")).toBeInTheDocument();
    expect(screen.getAllByText("Romaguera-Crona").length).toBeGreaterThan(0);
    expect(fetch).toHaveBeenCalledWith(
      USERS_API_URL,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });
  it("shows a comprehensible network error without pretending that users loaded", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Проверьте подключение",
    );
    expect(screen.queryByText("Leanne Graham")).not.toBeInTheDocument();
  });
  it("recognizes a server HTTP error even when fetch resolved", async () => {
    fetch.mockResolvedValue(response({}, 503));
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
  });
  it("retries after failure and replaces the error with successful results", async () => {
    const user = userEvent.setup();
    fetch
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(response(people));
    show();
    await screen.findByRole("alert");
    await user.click(
      screen.getByRole("button", { name: "Повторить запрос", exact: true }),
    );
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it("can refresh an already loaded list and displays new data", async () => {
    const user = userEvent.setup();
    fetch
      .mockResolvedValueOnce(response(people))
      .mockResolvedValueOnce(response([people[1]]));
    show();
    await screen.findByText("Leanne Graham");
    await user.click(
      screen.getByRole("button", { name: "Повторить запрос", exact: true }),
    );
    await waitFor(() =>
      expect(screen.queryByText("Leanne Graham")).not.toBeInTheDocument(),
    );
    expect(await screen.findByText("Ervin Howell")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it("filters after a pause and makes no request while the user types", async () => {
    fetch.mockResolvedValue(response(people));
    show();
    await screen.findByText("Leanne Graham");
    const user = userEvent.setup();
    await user.type(
      screen.getByRole("searchbox", { name: "Поиск пользователей по имени" }),
      "leanne",
    );
    expect(screen.getByText("Ervin Howell")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText("Ervin Howell")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Leanne Graham")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("combines company and name filters and clear restores the full list", async () => {
    fetch.mockResolvedValue(response(people));
    show();
    await screen.findByText("Leanne Graham");
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText("Компания"), "Deckow-Crist");
    expect(screen.queryByText("Leanne Graham")).not.toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "Leanne");
    expect(
      await screen.findByText("Пользователи не найдены"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Очистить поиск" }));
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    expect(await screen.findByText("Ervin Howell")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByLabelText("Компания")).toHaveValue("");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("shows empty results for an empty response", async () => {
    fetch.mockResolvedValue(response([]));
    show();
    expect(
      await screen.findByText("Пользователи не найдены"),
    ).toBeInTheDocument();
  });
  it("handles an unexpected API shape without crashing", async () => {
    fetch.mockResolvedValue(response({ message: "not a list" }));
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "некорректный список",
    );
  });
  it("handles invalid JSON as a visible error", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError("bad JSON");
      },
    });
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "некорректные данные",
    );
  });
});

describe("User details and posts: additional Lab 10 tasks", () => {
  it("opens a user via the list, loads their posts, and goes back", async () => {
    const user = userEvent.setup();
    fetch.mockImplementation(async (url) =>
      response(
        url === USERS_API_URL
          ? people
          : url.endsWith("/posts")
            ? posts
            : people[0],
      ),
    );
    show();
    await user.click(
      await screen.findByRole("link", {
        name: "Открыть профиль: Leanne Graham",
      }),
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Leanne Graham" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Learning React")).toBeInTheDocument();
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      USERS_API_URL,
      USERS_API_URL + "/1",
      USERS_API_URL + "/1/posts",
    ]);
    await user.click(screen.getByRole("link", { name: "Назад", exact: true }));
    expect(
      await screen.findByRole("link", {
        name: "Открыть профиль: Ervin Howell",
      }),
    ).toBeInTheDocument();
  });
  it("keeps the profile visible when posts fail and retries only the posts", async () => {
    const user = userEvent.setup();
    let postCalls = 0;
    fetch.mockImplementation(async (url) => {
      if (url.endsWith("/posts"))
        return ++postCalls === 1 ? response({}, 503) : response(posts);
      return response(people[0]);
    });
    show("/users/1");
    await screen.findByRole("heading", { name: "Leanne Graham" });
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
    await user.click(
      screen.getByRole("button", { name: "Повторить запрос публикаций" }),
    );
    expect(await screen.findByText("Learning React")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(3);
  });
  it("shows an empty posts state for a user without posts", async () => {
    fetch.mockImplementation(async (url) =>
      response(url.endsWith("/posts") ? [] : people[0]),
    );
    show("/users/1");
    expect(await screen.findByText("Публикаций пока нет")).toBeInTheDocument();
  });
  it("rejects invalid IDs without sending API requests", () => {
    show("/users/not-an-id");
    expect(screen.getByRole("alert")).toHaveTextContent("идентификатор");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("shows an error for a user that does not exist", async () => {
    fetch.mockResolvedValue(response({}, 404));
    show("/users/999");
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 404");
  });
});
