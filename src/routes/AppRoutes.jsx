import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import MainLayout from "../components/layout/MainLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import HomePage from "../pages/Home/index.jsx";
import ProductsPage from "../pages/Products/index.jsx";
import AboutPage from "../pages/AboutPage.jsx";
import ProductDetailsPage from "../pages/ProductDetails/index.jsx";
import CartPage from "../pages/Cart/index.jsx";
import CheckoutPage from "../pages/CheckoutPage.jsx";
import LoginPage from "../pages/Login/index.jsx";
import RegisterPage from "../pages/Register/index.jsx";
import ProfileLayout, {
  ProfileOverview,
  OrdersPage,
  ProfileSettings,
} from "../pages/Profile/index.jsx";
import NotFoundPage from "../pages/NotFound/index.jsx";
import FavoritesPage from "../pages/Favorites/index.jsx";

function LegacyProductsRedirect({ detail = false }) {
  const { id } = useParams();
  const { search, hash, state } = useLocation();
  const pathname = detail ? `/products/${encodeURIComponent(id)}` : "/products";
  return <Navigate to={{ pathname, search, hash }} state={state} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailsPage />} />
        <Route path="catalog" element={<LegacyProductsRedirect />} />
        <Route path="product/:id" element={<LegacyProductsRedirect detail />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <ProfileLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ProfileOverview />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="settings" element={<ProfileSettings />} />
        </Route>
        <Route path="404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
