import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar     from "./components/Navbar";
import Footer     from "./components/Footer";
import AdminRoute from "./components/AdminRoute";

// ── Pages publiques ───────────────────────────────────────────────────────────
import Home           from "./pages/Home";
import About          from "./pages/About";
import Contact        from "./pages/Contact";
import Settings       from "./pages/Settings";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword  from "./pages/ResetPassword";
import Account        from "./pages/Account";
import Brands         from "./pages/Brands";
import Models         from "./pages/Models";
import Parts          from "./pages/Parts";
import PartDetail     from "./pages/PartDetail";
import Cart           from "./pages/Cart";
import Checkout       from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import SearchResults  from "./pages/SearchResults";
import OrderDetail     from "./pages/OrderDetail";
import NotFound       from "./pages/NotFound";

// ── Pages admin ───────────────────────────────────────────────────────────────
import Dashboard       from "./pages/admin/Dashboard";
import AdminBrands     from "./pages/admin/Brands";
import AdminCategories from "./pages/admin/Categories";
import AdminParts      from "./pages/admin/Parts";
import AdminOrders     from "./pages/admin/Orders";
import AdminMessages   from "./pages/admin/Messages";
import AdminUsers      from "./pages/admin/Users";
import AdminSettings   from "./pages/admin/Settings";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
            <Navbar />

          <Routes>
            {/* ── Publiques ──────────────────────────────────────── */}
            <Route path="/"                                      element={<Home />} />
            <Route path="/about"                                  element={<About />} />
            <Route path="/contact"                                element={<Contact />} />
            <Route path="/settings"                               element={<Settings />} />
            <Route path="/login"                                 element={<Login />} />
            <Route path="/register"                              element={<Register />} />
            <Route path="/forgot-password"                       element={<ForgotPassword />} />
            <Route path="/reset-password/:token"                 element={<ResetPassword />} />
            <Route path="/account"                                element={<Account />} />
            <Route path="/account/orders/:id"                    element={<OrderDetail />} />
            <Route path="/brands"                                element={<Brands />} />
            <Route path="/brands/:brandId/models"                element={<Models />} />
            <Route path="/brands/:brandId/models/:modelId/parts" element={<Parts />} />
            <Route path="/parts"                                 element={<Parts />} />
            <Route path="/parts/:id"                             element={<PartDetail />} />
            <Route path="/cart"                                  element={<Cart />} />
            <Route path="/checkout"   element={<Checkout />} />
            <Route path="/search"     element={<SearchResults />} />
            <Route path="/order-confirmation/:orderId"          element={<OrderConfirmation />} />

            {/* ── Admin ──────────────────────────────────────────── */}
            <Route path="/admin"            element={<AdminRoute><Dashboard /></AdminRoute>} />
            <Route path="/admin/brands"     element={<AdminRoute><AdminBrands /></AdminRoute>} />
            <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
            <Route path="/admin/parts"      element={<AdminRoute><AdminParts /></AdminRoute>} />
            <Route path="/admin/orders"     element={<AdminRoute><AdminOrders /></AdminRoute>} />
            <Route path="/admin/messages"   element={<AdminRoute><AdminMessages /></AdminRoute>} />
            <Route path="/admin/users"      element={<AdminRoute><AdminUsers /></AdminRoute>} />
            <Route path="/admin/settings"   element={<AdminRoute><AdminSettings /></AdminRoute>} />

            {/* ── 404 ────────────────────────────────────────────── */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          <Footer />
          </div>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
