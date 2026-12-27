import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { readStoredValue, writeStoredValue } from "../lib/storage.js";
import { isEmail } from "../utils/helpers.js";
import useRequiredContext from "./useRequiredContext.js";
export const AuthContext = createContext(null);
function restoreUser(value) {
  if (!value || typeof value !== "object") return null;
  if (!isEmail(value.email)) return null;
  return {
    name:
      typeof value.name === "string" && value.name.trim()
        ? value.name.trim()
        : value.email.split("@")[0],
    email: value.email.trim().toLowerCase(),
    role: "Покупатель",
    avatarUrl: "/images/avatar.svg",
  };
}
export function AuthProvider({ children }) {
  // undefined — проверяем сессию, null — гость, объект — данные входа.
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    const saved = restoreUser(readStoredValue("nova.session", null));
    const restored = saved ? { user: saved, remembered: true } : null;
    setSession((current) => (current === undefined ? restored : current));
  }, []);

  const login = useCallback((userData, { remember = true } = {}) => {
    const profile = restoreUser(userData);
    if (!profile)
      throw new Error("Укажите корректный адрес электронной почты.");
    const saved = writeStoredValue("nova.session", remember ? profile : null);
    setSession({ user: profile, remembered: remember && saved });
    return profile;
  }, []);
  const logout = useCallback(() => {
    writeStoredValue("nova.session", null);
    setSession(null);
  }, []);
  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      remembered: session?.remembered ?? false,
      isAuthenticated: Boolean(session),
      isRestoring: session === undefined,
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  return useRequiredContext(AuthContext, "useAuth");
}
