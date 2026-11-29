import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import ManageProducts from "./pages/ManageProducts";
import ProductForm from "./pages/ProductForm";
import ManageOrders from "./pages/ManageOrders";
function Footer() {
  return (
    <footer className="site-footer">
      <div className="container d-flex justify-content-between flex-wrap gap-2">
        <span className="brand-mark">
          apna bazaar<span>.</span>
        </span>
        <span>Thoughtful things for ordinary days.</span>
        <span>© 2026 Apna Bazaar</span>
      </div>
    </footer>
  );
}
function AppShell() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const hideFooter = pathname === "/login" || pathname === "/signup";
  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={user ? <Home /> : <Navigate to="/login" replace />}
        />
        <Route path="/home" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute admin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute admin>
              <ManageProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/new"
          element={
            <ProtectedRoute admin>
              <ProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/:id/edit"
          element={
            <ProtectedRoute admin>
              <ProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute admin>
              <ManageOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <main className="container page-section">
              <h1>Page not found.</h1>
            </main>
          }
        />
      </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
