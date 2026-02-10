import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { api } from "../api/client";

interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface OrderGroup {
  location_id: number | null;
  location_name: string;
  delivery_time: string;
  order_type: string;
  orders: Array<{
    id: number;
    orderer_name: string | null;
    customer_name: string | null;
    customer_address: string | null;
    notes: string | null;
    status: string;
    items: OrderItem[];
  }>;
}

interface DailyOrdersResponse {
  date: string;
  groups: OrderGroup[];
  total_orders: number;
}

export default function BackstubePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [data, setData] = useState<DailyOrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }
    // Nur Admin und Backstube haben Zugriff
    if (user?.role !== "admin" && user?.role !== "backstube") {
      navigate("/");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    loadDailyOrders();
  }, [selectedDate]);

  const loadDailyOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getDailyOrders(selectedDate);
      setData(response);
    } catch (err) {
      setError("Fehler beim Laden der Tagesbestellungen");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const navigateDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split("T")[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
  };

  const printDeliveryNote = (group: OrderGroup) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    // Alle Produkte aus allen Bestellungen der Gruppe aggregieren
    const productMap = new Map<string, { name: string; quantity: number }>();
    group.orders.forEach((order) => {
      order.items.forEach((item) => {
        const existing = productMap.get(item.product_name);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          productMap.set(item.product_name, {
            name: item.product_name,
            quantity: item.quantity,
          });
        }
      });
    });

    const products = Array.from(productMap.values());
    const formattedDate = new Date(selectedDate).toLocaleDateString("de-DE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lieferschein - ${group.location_name}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
          }
          .logo-placeholder {
            width: 150px;
            height: 60px;
            background: #f0f0f0;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: #666;
          }
          h1 { margin: 0; font-size: 24px; }
          .meta {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            font-size: 14px;
          }
          .meta-item { margin-bottom: 5px; }
          .meta-label { font-weight: bold; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
          }
          th, td {
            border: 1px solid #333;
            padding: 12px;
            text-align: left;
          }
          th {
            background: #f5f5f5;
            font-weight: bold;
          }
          .quantity { text-align: center; width: 100px; }
          .signature {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
          }
          .signature-box {
            width: 45%;
          }
          .signature-line {
            border-top: 1px solid #333;
            margin-top: 60px;
            padding-top: 10px;
            font-size: 12px;
          }
          @media print {
            body { padding: 20px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-placeholder">[Vollpension Logo]</div>
          <h1>LIEFERSCHEIN</h1>
        </div>

        <div class="meta">
          <div>
            <div class="meta-item"><span class="meta-label">Zielort:</span> ${group.location_name}</div>
            <div class="meta-item"><span class="meta-label">Bestelltyp:</span> ${group.order_type === "internal" ? "Intern" : "Extern"}</div>
          </div>
          <div>
            <div class="meta-item"><span class="meta-label">Datum:</span> ${formattedDate}</div>
            <div class="meta-item"><span class="meta-label">Lieferzeit:</span> ${group.delivery_time} Uhr</div>
            <div class="meta-item"><span class="meta-label">Anzahl Bestellungen:</span> ${group.orders.length}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Produkt</th>
              <th class="quantity">Menge</th>
            </tr>
          </thead>
          <tbody>
            ${products
              .map(
                (p) => `
              <tr>
                <td>${p.name}</td>
                <td class="quantity">${p.quantity}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        ${group.orders.some((o) => o.notes)
          ? `
          <div style="margin-bottom: 30px;">
            <strong>Anmerkungen:</strong>
            <ul>
              ${group.orders
                .filter((o) => o.notes)
                .map((o) => `<li>${o.notes}</li>`)
                .join("")}
            </ul>
          </div>
        `
          : ""}

        <div class="signature">
          <div class="signature-box">
            <div class="signature-line">Backstube (Ausgabe)</div>
          </div>
          <div class="signature-box">
            <div class="signature-line">Empfaenger (Annahme)</div>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status);
      loadDailyOrders();
    } catch (err) {
      alert("Fehler beim Aktualisieren des Status");
    }
  };

  const statusLabels: Record<string, string> = {
    pending: "Ausstehend",
    confirmed: "Bestaetigt",
    preparing: "In Vorbereitung",
    ready: "Bereit",
    completed: "Abgeschlossen",
    cancelled: "Storniert",
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    preparing: "bg-orange-100 text-orange-800",
    ready: "bg-green-100 text-green-800",
    completed: "bg-gray-100 text-gray-800",
    cancelled: "bg-red-100 text-red-800",
  };

  if (!isAuthenticated() || (user?.role !== "admin" && user?.role !== "backstube")) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Backstube - Tagesuebersicht
          </h1>
          <p className="text-gray-600">
            {new Date(selectedDate).toLocaleDateString("de-DE", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Datum-Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateDate(-1)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            &larr; Gestern
          </button>
          <button
            onClick={goToToday}
            className="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
          >
            Heute
          </button>
          <button
            onClick={() => navigateDate(1)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            Morgen &rarr;
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="ml-4 input-field"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">Lade Bestellungen...</div>
      ) : data?.groups.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">&#128230;</div>
          <p className="text-xl text-gray-600">
            Keine Bestellungen fuer diesen Tag
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Zusammenfassung */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Zusammenfassung
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {data?.total_orders || 0}
                </div>
                <div className="text-sm text-gray-600">Bestellungen</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {data?.groups.length || 0}
                </div>
                <div className="text-sm text-gray-600">Lieferorte</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-brand-600">
                  {data?.groups.reduce(
                    (sum, g) =>
                      sum +
                      g.orders.reduce(
                        (s, o) => s + o.items.reduce((is, i) => is + i.quantity, 0),
                        0
                      ),
                    0
                  ) || 0}
                </div>
                <div className="text-sm text-gray-600">Produkte gesamt</div>
              </div>
            </div>
          </div>

          {/* Gruppen nach Lieferort */}
          {data?.groups.map((group, index) => (
            <div key={index} className="card overflow-hidden">
              <div className="bg-gray-50 p-4 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {group.location_name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Lieferzeit: {group.delivery_time} Uhr |{" "}
                    {group.order_type === "internal" ? "Intern" : "Extern"} |{" "}
                    {group.orders.length} Bestellung(en)
                  </p>
                </div>
                <button
                  onClick={() => printDeliveryNote(group)}
                  className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors flex items-center gap-2"
                >
                  <span>&#128424;</span> Lieferschein drucken
                </button>
              </div>

              <div className="p-4">
                {/* Aggregierte Produktliste */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-700 mb-2">
                    Backwaren (gesamt):
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {Array.from(
                      group.orders
                        .flatMap((o) => o.items)
                        .reduce((map, item) => {
                          const existing = map.get(item.product_name);
                          if (existing) {
                            existing.quantity += item.quantity;
                          } else {
                            map.set(item.product_name, {
                              name: item.product_name,
                              quantity: item.quantity,
                            });
                          }
                          return map;
                        }, new Map<string, { name: string; quantity: number }>())
                        .values()
                    ).map((item, i) => (
                      <div
                        key={i}
                        className="p-2 bg-gray-100 rounded-lg flex justify-between"
                      >
                        <span>{item.name}</span>
                        <span className="font-bold">{item.quantity}x</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Einzelne Bestellungen */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-700 mb-2">
                    Einzelbestellungen:
                  </h4>
                  <div className="space-y-2">
                    {group.orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-3 bg-gray-50 rounded-lg flex justify-between items-start"
                      >
                        <div>
                          <p className="font-medium">
                            #{order.id} -{" "}
                            {order.orderer_name || order.customer_name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {order.items
                              .map((i) => `${i.quantity}x ${i.product_name}`)
                              .join(", ")}
                          </p>
                          {order.notes && (
                            <p className="text-sm text-orange-600 mt-1">
                              Anmerkung: {order.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              statusColors[order.status]
                            }`}
                          >
                            {statusLabels[order.status]}
                          </span>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className="text-sm border rounded px-2 py-1"
                          >
                            {Object.entries(statusLabels).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
