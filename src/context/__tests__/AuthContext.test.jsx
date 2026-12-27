import { StrictMode, useEffect } from "react";
import { act, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, expect, it } from "vitest";
import ProtectedRoute from "../../routes/ProtectedRoute.jsx";
import { AuthProvider, useAuth } from "../AuthContext.jsx";

const profile = { name: "Айжан", email: "aizhan@example.com" };
const address = "/profile/orders?year=2026#latest";

beforeEach(() => localStorage.clear());

function Login() {
  const { state } = useLocation();
  return <p>Вход для перехода на {state.from}</p>;
}

function openOrders() {
  const states = [];
  function SessionProbe() {
    const { isRestoring, user } = useAuth();
    useEffect(() => {
      states.push({ isRestoring, user });
    }, [isRestoring, user]);
    return null;
  }

  render(
    <StrictMode>
      <AuthProvider>
        <SessionProbe />
        <MemoryRouter initialEntries={[address]}>
          <Routes>
            <Route
              path="/profile/orders"
              element={<ProtectedRoute>Мои заказы</ProtectedRoute>}
            />
            <Route path="/login" element={<Login />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </StrictMode>,
  );
  return states;
}

it("ждёт проверки сохранённого профиля и остаётся в заказах при перезагрузке", () => {
  localStorage.setItem("nova.session", JSON.stringify(profile));
  const states = openOrders();
  expect(states[0]).toEqual({ isRestoring: true, user: null });
  expect(states.at(-1)).toMatchObject({ isRestoring: false, user: profile });
  expect(screen.getByText("Мои заказы")).toBeVisible();
});

it.each(["{", '{"email":"bad"}'])(
  "при повреждённой сессии %s отправляет гостя на вход с адресом возврата",
  async (raw) => {
    localStorage.setItem("nova.session", raw);
    const states = openOrders();
    expect(
      await screen.findByText(`Вход для перехода на ${address}`),
    ).toBeVisible();
    expect(states.at(-1)).toEqual({ isRestoring: false, user: null });
  },
);

it("сразу записывает вход и выход, а при отключённом запоминании хранит профиль только в памяти", () => {
  const mount = () => renderHook(useAuth, { wrapper: AuthProvider });
  const first = mount();
  act(() => {
    first.result.current.login(profile);
    expect(JSON.parse(localStorage.getItem("nova.session"))).toMatchObject(
      profile,
    );
  });
  first.unmount();
  const next = mount();
  expect(next.result.current.user).toMatchObject(profile);
  act(() => {
    next.result.current.logout();
    expect(JSON.parse(localStorage.getItem("nova.session"))).toBeNull();
  });
  expect(next.result.current.user).toBeNull();
  act(() => {
    next.result.current.login(profile, { remember: false });
  });
  expect(next.result.current.isAuthenticated).toBe(true);
  next.unmount();
  expect(mount().result.current.isAuthenticated).toBe(false);
});
