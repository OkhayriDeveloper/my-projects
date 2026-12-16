
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Register from "./pages/Register";
import Login from "./pages/Login";

import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";

function App() {
  return (
    <Routes>
      {/* صفحه اصلی فروشگاه */}
      <Route path="/" element={<Home />} />

      {/* جزئیات محصول */}
      <Route path="/products/:id" element={<ProductDetails />} />

      {/* سبد خرید */}
      <Route path="/cart" element={<Cart />} />

      {/* ثبت‌نام و ورود */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* مسیرهای محافظت‌شده مدیریت */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
      </Route>
    </Routes>
  );
}

export default App;
