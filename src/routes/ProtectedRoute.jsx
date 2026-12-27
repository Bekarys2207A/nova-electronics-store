import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../state/StoreProviders.jsx";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isRestoring } = useAuth();
  const location = useLocation();
  // При перезагрузке сначала ждём проверки сессии в AuthProvider.
  if (isRestoring)
    return (
      <div className="empty-state" role="status">
        Открываем профиль…
      </div>
    );
  if (!isAuthenticated)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search + location.hash }}
      />
    );
  return children;
}
