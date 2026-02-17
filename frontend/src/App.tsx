import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import HomePage from "./pages/HomePage";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import BackstubePage from "./pages/BackstubePage";
import ReportPage from "./pages/ReportPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import { FeedbackButton } from "./components/FeedbackButton";

function App() {
  const { user, logout, isAuthenticated } = useAuthStore();

  const isBesteller = () => user?.role === "besteller";
  const isBackstube = () => user?.role === "backstube";
  const isAdmin = () => user?.role === "admin";

  const canAccessBestellen = () => isAdmin() || isBesteller();
  const canAccessBackstube = () => isAdmin() || isBackstube();
  const canAccessReports = () => isAdmin();
  const canAccessAdmin = () => isAdmin();

  // Determine default route based on role
  const getDefaultRoute = () => {
    if (!isAuthenticated()) return "/login";
    if (isBackstube()) return "/backstube";
    return "/"; // besteller and admin go to order page
  };

  // If not authenticated, only show login
  if (!isAuthenticated()) {
    return (
      <Router>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex justify-between items-center h-14">
              <Link to={getDefaultRoute()} className="flex items-center py-2">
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
                {/* Besteller & Admin: Produkte/Bestellen */}
                {canAccessBestellen() && (
                  <Link
                    to="/"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Bestellen
                  </Link>
                )}

                {/* Besteller: Meine Bestellungen */}
                {isBesteller() && (
                  <Link
                    to="/my-orders"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Meine Bestellungen
                  </Link>
                )}

                {/* Backstube & Admin: Backoffice */}
                {canAccessBackstube() && (
                  <Link
                    to="/backstube"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Backoffice
                  </Link>
                )}

                {/* Admin only: Auswertungen */}
                {canAccessReports() && (
                  <Link
                    to="/reports"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Auswertungen
                  </Link>
                )}

                {/* Admin only: Admin Panel */}
                {canAccessAdmin() && (
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Admin
                  </Link>
                )}

                {/* User info & Logout */}
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                  <span className="text-sm text-gray-600">
                    {user?.name}
                  </span>
                  <button
                    onClick={logout}
                    className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Abmelden
                  </button>
                </div>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <Routes>
            {/* Bestellen page - for besteller and admin */}
            <Route
              path="/"
              element={
                canAccessBestellen() ? (
                  <HomePage />
                ) : (
                  <Navigate to={getDefaultRoute()} replace />
                )
              }
            />

            {/* My Orders - for besteller */}
            <Route
              path="/my-orders"
              element={
                isBesteller() ? (
                  <MyOrdersPage />
                ) : (
                  <Navigate to={getDefaultRoute()} replace />
                )
              }
            />

            {/* Backstube - for backstube and admin */}
            <Route
              path="/backstube"
              element={
                canAccessBackstube() ? (
                  <BackstubePage />
                ) : (
                  <Navigate to={getDefaultRoute()} replace />
                )
              }
            />

            {/* Reports - admin only */}
            <Route
              path="/reports"
              element={
                canAccessReports() ? (
                  <ReportPage />
                ) : (
                  <Navigate to={getDefaultRoute()} replace />
                )
              }
            />

            {/* Admin - admin only */}
            <Route
              path="/admin"
              element={
                canAccessAdmin() ? (
                  <AdminPage />
                ) : (
                  <Navigate to={getDefaultRoute()} replace />
                )
              }
            />

            {/* Login redirect if already authenticated */}
            <Route path="/login" element={<Navigate to={getDefaultRoute()} replace />} />

            {/* Catch all - redirect to default */}
            <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-100 border-t border-gray-200 py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-gray-500">Pensn Bestellsystem &middot; Vollpension &copy; 2026</p>
          </div>
        </footer>

        {/* Feedback Button */}
        <FeedbackButton />
      </div>
    </Router>
  );
}

export default App;
