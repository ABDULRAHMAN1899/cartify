import PageLoader from "./components/PageLoader";
import Layout from "./components/Layout";
import { Routes, Route, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import OrderSummaryPage from "./pages/OrderSummaryPage";
import AdminProductsPage from "./pages/AdminProductsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { useAuth } from "./hooks/useAuth.js";

function App() {
  const { isLoaded, isSignedIn, user } = useAuth();

  if (!isLoaded) return <PageLoader />;

  const isAdmin = user?.role === "admin";

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/login" element={isSignedIn ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route
          path="/register"
          element={isSignedIn ? <Navigate to="/" replace /> : <RegisterPage />}
        />
        <Route
          path="/orders"
          element={isSignedIn ? <OrdersPage /> : <Navigate to={"/login"} replace />}
        />

        <Route
          path="/admin"
          element={isSignedIn && isAdmin ? <AdminProductsPage /> : <Navigate to="/" replace />}
        />

        {/* NESTED ROUTES */}
        <Route path="/orders/:id" element={<OrderDetailPage />}>
          <Route index element={<OrderSummaryPage />} />
        </Route>
      </Routes>
    </Layout>
  );
}

export default App;
