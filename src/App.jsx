import AppRoutes from "./routes/AppRoutes.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import { StoreProviders } from "./state/StoreProviders.jsx";
import { OrdersProvider } from "./state/OrdersProvider.jsx";

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProviders>
        <OrdersProvider>
          <AppRoutes />
        </OrdersProvider>
      </StoreProviders>
    </ErrorBoundary>
  );
}
