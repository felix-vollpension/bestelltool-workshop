import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";
import { useCartStore } from "./store/cartStore";
import { useAuthStore } from "./store/authStore";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import BackstubePage from "./pages/BackstubePage";
import ReportPage from "./pages/ReportPage";

function App() {
  const totalItems = useCartStore((state) => state.getTotalItems());
  const { user, logout, isAuthenticated } = useAuthStore();

  const canAccessBackstube = () => {
    return user?.role === "admin" || user?.role === "backstube";
  };

  const canAccessReports = () => {
    return user?.role === "admin";
  };

  const canAccessAdmin = () => {
    return user?.role === "admin";
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <Link to="/" className="flex items-center py-2">
                <img
                  src="/vollpension_logo.svg"
                  alt="Vollpension Logo"
                  className="h-12"
                />
              </Link>

              <nav className="flex items-center space-x-6">
                <Link
                  to="/"
                  className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                >
                  Shop
                </Link>

                {isAuthenticated() && (
                  <Link
                    to="/checkout"
                    className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                  >
                    Bestellen
                  </Link>
                )}

                <Link
                  to="/cart"
                  className="relative flex items-center space-x-2 text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                >
                  <span>Warenkorb</span>
                  {totalItems > 0 && (
                    <span className="bg-primary-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>

                {user ? (
                  <>
                    {canAccessBackstube() && (
                      <Link
                        to="/backstube"
                        className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                      >
                        Backstube
                      </Link>
                    )}

                    {canAccessReports() && (
                      <Link
                        to="/reports"
                        className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                      >
                        Auswertungen
                      </Link>
                    )}

                    {canAccessAdmin() && (
                      <Link
                        to="/admin"
                        className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                      >
                        Admin
                      </Link>
                    )}

                    <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                      <span className="text-sm text-gray-600">
                        {user.name}
                        <span className="ml-1 text-xs text-gray-400">
                          ({user.role})
                        </span>
                      </span>
                      <button
                        onClick={logout}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        Abmelden
                      </button>
                    </div>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="px-5 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-all"
                  >
                    Anmelden
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes */}
            <Route
              path="/backstube"
              element={
                isAuthenticated() && canAccessBackstube() ? (
                  <BackstubePage />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/reports"
              element={
                isAuthenticated() && canAccessReports() ? (
                  <ReportPage />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/admin"
              element={
                isAuthenticated() && canAccessAdmin() ? (
                  <AdminPage />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p>&copy; 2026 Pensn Backwaren-Bestellsystem. Vollpension.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
