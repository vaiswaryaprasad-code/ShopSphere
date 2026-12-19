
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Profile from "./pages/Profile.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Orders from "./pages/Orders.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import OrderTracking from "./pages/OrderTracking.jsx";
import NotFound from "./pages/NotFound.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";

import { CartProvider } from "./context/CartContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import { CompareProvider } from "./context/CompareContext.jsx";

import Addresses from "./pages/Addresses.jsx";
import AddressForm from "./pages/AddressForm.jsx";

import AdminLayout from "./admin/AdminLayout.jsx";
import AdminLogin from "./admin/pages/AdminLogin.jsx";
import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import AdminProducts from "./admin/pages/AdminProducts.jsx";
import AdminOrders from "./admin/pages/AdminOrders.jsx";
import AdminCustomers from "./admin/pages/AdminCustomers.jsx";
import AdminCategories from "./admin/pages/AdminCategories.jsx";

import Compare from "./pages/Compare.jsx";

// Protect Admin Routes
function ProtectedRoute({ children }) {
  const adminToken = localStorage.getItem("adminToken");

  return adminToken ? children : <Navigate to="/admin/login" replace />;
}

// Protect Customer Routes
function CustomerProtectedRoute({ children }) {
  const isLoggedIn = !!localStorage.getItem("customerToken");

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");

  // Automatically scroll to top whenever the route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  return (
    <>
      {!isAdminPage && <Navbar />}

      <Routes>
        {/* Public Customer Website */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer Account */}
        <Route
          path="/profile"
          element={
            <CustomerProtectedRoute>
              <Profile />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/change-password"
          element={
            <CustomerProtectedRoute>
              <ChangePassword />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/addresses"
          element={
            <CustomerProtectedRoute>
              <Addresses />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/addresses/add"
          element={
            <CustomerProtectedRoute>
              <AddressForm />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/addresses/edit/:id"
          element={
            <CustomerProtectedRoute>
              <AddressForm />
            </CustomerProtectedRoute>
          }
        />

        {/* Protected Customer Routes */}
        <Route
          path="/orders"
          element={
            <CustomerProtectedRoute>
              <Orders />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <CustomerProtectedRoute>
              <Checkout />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/order-success"
          element={
            <CustomerProtectedRoute>
              <OrderSuccess />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/orders/:id/track"
          element={
            <CustomerProtectedRoute>
              <OrderTracking />
            </CustomerProtectedRoute>
          }
        />

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="categories" element={<AdminCategories />} />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Footer - Customer Pages Only */}
      {!isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <CompareProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </CompareProvider>
      </WishlistProvider>
    </CartProvider>
  );
}

export default App;
