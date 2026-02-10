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
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex justify-between items-center h-14">
              <Link to="/" className="flex items-center py-2">
                <img
                  src="/vollpension_logo.svg"
                  alt="Vollpension Logo"
                  className="h-8"
                />
                <span className="ml-3 text-sm font-medium text-gray-500 border-l border-gray-300 pl-3">
                  Bestellsystem
                </span>
              </Link>

              <nav className="flex items-center space-x-6">
                <Link
                  to="/"
                  className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                >
                  Produkte
                </Link>

                {isAuthenticated() && (
                  <Link
                    to="/checkout"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Bestellen
                  </Link>
                )}

                <Link
                  to="/cart"
                  className="relative flex items-center space-x-1 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <span>Warenkorb</span>
                  {totalItems > 0 && (
                    <span className="bg-gray-600 text-white text-xs font-medium px-1.5 py-0.5 rounded">
                      {totalItems}
                    </span>
                  )}
                </Link>

                {user ? (
                  <>
                    {canAccessBackstube() && (
                      <Link
                        to="/backstube"
                        className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                      >
                        Backstube
                      </Link>
                    )}

                    {canAccessReports() && (
                      <Link
                        to="/reports"
                        className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                      >
                        Auswertungen
                      </Link>
                    )}

                    {canAccessAdmin() && (
                      <Link
                        to="/admin"
                        className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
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
                    className="px-4 py-1.5 bg-primary-600 text-white text-sm font-medium rounded hover:bg-primary-700 transition-all"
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
        <footer className="bg-gray-100 border-t border-gray-200 py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-gray-500">Pensn Bestellsystem &middot; Vollpension &copy; 2026</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
