import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useCartStore } from "./store/cartStore";
import { useAuthStore } from "./store/authStore";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";

function App() {
  const totalItems = useCartStore((state) => state.getTotalItems());
  const { user, logout } = useAuthStore();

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

              <nav className="flex items-center space-x-8">
                <Link
                  to="/"
                  className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                >
                  Torten
                </Link>

                <Link
                  to="/cart"
                  className="relative flex items-center space-x-2 text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                >
                  <span className="text-xl">🛒</span>
                  <span>Warenkorb</span>
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>

                {user ? (
                  <>
                    <Link
                      to="/admin"
                      className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                    >
                      Admin
                    </Link>
                    <button
                      onClick={logout}
                      className="text-base font-medium text-gray-900 hover:text-brand-600 transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="px-6 py-2 bg-white border-2 border-gray-900 text-gray-900 font-medium rounded-full hover:bg-gray-900 hover:text-white transition-all"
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
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p>&copy; 2025 Pensn Tortenbestellung. Alle Rechte vorbehalten.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
