import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { api } from "../api/client";
import { Location } from "../types";

interface ReportItem {
  product_id: number;
  product_name: string;
  category: string | null;
  product_type: string;
  location_id: number | null;
  location_name: string | null;
  quantity: number;
  unit_price: number;
  total_value: number;
}

interface ReportSummary {
  total_orders: number;
  total_items: number;
  total_value: number;
  by_location: Array<{
    location_id: number | null;
    location_name: string | null;
    order_count: number;
    item_count: number;
    total_value: number;
  }>;
  by_product: Array<{
    product_id: number;
    product_name: string;
    category: string | null;
    product_type: string;
    total_quantity: number;
    total_value: number;
  }>;
}

interface ReportData {
  period: { from: string; to: string };
  filters: {
    location_id: string | null;
    product_type: string | null;
    order_type: string | null;
  };
  items: ReportItem[];
  summary: ReportSummary;
}

export default function ReportPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const [locations, setLocations] = useState<Location[]>([]);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const [filters, setFilters] = useState({
    from: firstOfMonth.toISOString().split("T")[0],
    to: today.toISOString().split("T")[0],
    location_id: "",
    product_type: "",
    order_type: "",
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    loadLocations();
  }, [isAuthenticated, user, navigate]);

  const loadLocations = async () => {
    try {
      const data = await api.getAllLocations();
      setLocations(data.locations);
    } catch (err) {
      console.error("Failed to load locations:", err);
    }
  };

  const generateReport = async () => {
    setLoading(true);
    setError("");
    try {
      const params: {
        from: string;
        to: string;
        location_id?: number;
        product_type?: string;
        order_type?: string;
      } = {
        from: filters.from,
        to: filters.to,
      };
      if (filters.location_id) params.location_id = parseInt(filters.location_id);
      if (filters.product_type) params.product_type = filters.product_type;
      if (filters.order_type) params.order_type = filters.order_type;

      const data = await api.getReport(params);
      setReportData(data);
    } catch (err) {
      setError("Fehler beim Generieren des Reports");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    const params: {
      from: string;
      to: string;
      location_id?: number;
      product_type?: string;
    } = {
      from: filters.from,
      to: filters.to,
    };
    if (filters.location_id) params.location_id = parseInt(filters.location_id);
    if (filters.product_type) params.product_type = filters.product_type;

    // Token fuer authentifizierten Download
    const token = localStorage.getItem("auth-storage");
    let authToken = "";
    if (token) {
      try {
        const parsed = JSON.parse(token);
        authToken = parsed.state?.token || "";
      } catch (e) {
        // ignore
      }
    }

    const url = api.getReportCsvUrl(params);
    // CSV im neuen Tab oeffnen (mit Auth-Header geht nicht direkt, daher Workaround)
    window.open(url, "_blank");
  };

  if (!isAuthenticated() || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Finanzauswertung
        </h1>
        <p className="text-gray-600">
          Auswertungen fuer die Verrechnung zwischen Gesellschaften und Standorten
        </p>
      </div>

      {/* Filter */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Filter</h2>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Von
            </label>
            <input
              type="date"
              className="input-field"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Bis
            </label>
            <input
              type="date"
              className="input-field"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Standort
            </label>
            <select
              className="input-field"
              value={filters.location_id}
              onChange={(e) =>
                setFilters({ ...filters, location_id: e.target.value })
              }
            >
              <option value="">Alle Standorte</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Produkttyp
            </label>
            <select
              className="input-field"
              value={filters.product_type}
              onChange={(e) =>
                setFilters({ ...filters, product_type: e.target.value })
              }
            >
              <option value="">Alle</option>
              <option value="backwerk">Backwerk</option>
              <option value="merch">Merchandising</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Bestelltyp
            </label>
            <select
              className="input-field"
              value={filters.order_type}
              onChange={(e) =>
                setFilters({ ...filters, order_type: e.target.value })
              }
            >
              <option value="">Alle</option>
              <option value="internal">Intern</option>
              <option value="external">Extern</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={generateReport}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? "Lade..." : "Report generieren"}
          </button>
          {reportData && (
            <button onClick={exportCsv} className="btn-secondary">
              Als CSV exportieren
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
          {error}
        </div>
      )}

      {reportData && (
        <>
          {/* Zusammenfassung */}
          <div className="card p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Zusammenfassung ({reportData.period.from} bis {reportData.period.to})
            </h2>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {reportData.summary.total_orders}
                </div>
                <div className="text-sm text-gray-600">Bestellungen</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {reportData.summary.total_items}
                </div>
                <div className="text-sm text-gray-600">Produkte</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {reportData.summary.total_value.toFixed(2)} EUR
                </div>
                <div className="text-sm text-gray-600">Gesamtwert</div>
              </div>
            </div>

            {/* Nach Standort */}
            <h3 className="font-semibold text-gray-700 mb-2">Nach Standort:</h3>
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Standort</th>
                    <th className="px-4 py-2 text-right">Bestellungen</th>
                    <th className="px-4 py-2 text-right">Produkte</th>
                    <th className="px-4 py-2 text-right">Wert</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.summary.by_location.map((loc, i) => (
                    <tr key={i} className="border-b">
                      <td className="px-4 py-2">
                        {loc.location_name || "Extern"}
                      </td>
                      <td className="px-4 py-2 text-right">{loc.order_count}</td>
                      <td className="px-4 py-2 text-right">{loc.item_count}</td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {loc.total_value.toFixed(2)} EUR
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Nach Produkt */}
            <h3 className="font-semibold text-gray-700 mb-2">Nach Produkt:</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Produkt</th>
                    <th className="px-4 py-2 text-left">Kategorie</th>
                    <th className="px-4 py-2 text-left">Typ</th>
                    <th className="px-4 py-2 text-right">Menge</th>
                    <th className="px-4 py-2 text-right">Wert</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.summary.by_product.map((prod, i) => (
                    <tr key={i} className="border-b">
                      <td className="px-4 py-2">{prod.product_name}</td>
                      <td className="px-4 py-2">{prod.category || "-"}</td>
                      <td className="px-4 py-2">
                        {prod.product_type === "backwerk"
                          ? "Backwerk"
                          : "Merchandising"}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {prod.total_quantity}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {prod.total_value.toFixed(2)} EUR
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detaillierte Tabelle */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Detaillierte Auswertung
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Produkt</th>
                    <th className="px-4 py-2 text-left">Kategorie</th>
                    <th className="px-4 py-2 text-left">Typ</th>
                    <th className="px-4 py-2 text-left">Zielort</th>
                    <th className="px-4 py-2 text-right">Menge</th>
                    <th className="px-4 py-2 text-right">Einzelpreis</th>
                    <th className="px-4 py-2 text-right">Gesamt</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.items.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2">{item.product_name}</td>
                      <td className="px-4 py-2">{item.category || "-"}</td>
                      <td className="px-4 py-2">
                        {item.product_type === "backwerk"
                          ? "Backwerk"
                          : "Merchandising"}
                      </td>
                      <td className="px-4 py-2">
                        {item.location_name || "Extern"}
                      </td>
                      <td className="px-4 py-2 text-right">{item.quantity}</td>
                      <td className="px-4 py-2 text-right">
                        {item.unit_price.toFixed(2)} EUR
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {item.total_value.toFixed(2)} EUR
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-bold">
                    <td colSpan={4} className="px-4 py-2">
                      Summe
                    </td>
                    <td className="px-4 py-2 text-right">
                      {reportData.summary.total_items}
                    </td>
                    <td className="px-4 py-2"></td>
                    <td className="px-4 py-2 text-right">
                      {reportData.summary.total_value.toFixed(2)} EUR
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}

      {!reportData && !loading && (
        <div className="text-center py-12 text-gray-600">
          Waehlen Sie einen Zeitraum und klicken Sie auf "Report generieren"
        </div>
      )}
    </div>
  );
}
