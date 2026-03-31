import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { api } from "../api/client";
import { DailyOrdersResponse, DailyOrderGroup } from "../types";

type ViewMode = "day" | "week";

interface WeekData {
  [date: string]: DailyOrdersResponse;
}

interface ProductWeekSummary {
  productName: string;
  days: {
    [date: string]: {
      quantity: number;
      locations: string[];
    };
  };
}

export default function BackstubePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [weekStartDate, setWeekStartDate] = useState(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    return monday.toISOString().split("T")[0];
  });

  const [data, setData] = useState<DailyOrdersResponse | null>(null);
  const [weekData, setWeekData] = useState<WeekData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }
    if (user?.role !== "admin" && user?.role !== "backstube") {
      navigate("/");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (viewMode === "day") {
      loadDailyOrders();
    }
  }, [selectedDate, viewMode]);

  useEffect(() => {
    if (viewMode === "week") {
      loadWeeklyOrders();
    }
  }, [weekStartDate, viewMode]);

  const getWeekDays = (startDate: string): string[] => {
    const days: string[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day.toISOString().split("T")[0]);
    }
    return days;
  };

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

  const loadWeeklyOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const days = getWeekDays(weekStartDate);
      const results = await Promise.allSettled(
        days.map((day) => api.getDailyOrders(day))
      );
      const newWeekData: WeekData = {};
      const failures: string[] = [];
      days.forEach((day, index) => {
        const result = results[index];
        if (result.status === "fulfilled") {
          newWeekData[day] = result.value;
        } else {
          failures.push(day);
          newWeekData[day] = { date: day, groups: [], total_orders: 0 };
        }
      });
      setWeekData(newWeekData);
      if (failures.length > 0 && failures.length < 7) {
        setError(`Daten für ${failures.length} Tag(e) konnten nicht geladen werden`);
      } else if (failures.length === 7) {
        setError("Fehler beim Laden der Wochenbestellungen. Bitte erneut versuchen.");
      }
    } catch (err) {
      setError("Fehler beim Laden der Wochenbestellungen");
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

  const navigateWeek = (weeks: number) => {
    const date = new Date(weekStartDate);
    date.setDate(date.getDate() + weeks * 7);
    setWeekStartDate(date.toISOString().split("T")[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
  };

  const goToThisWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    setWeekStartDate(monday.toISOString().split("T")[0]);
  };

  const escapeHtml = (str: string): string => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const printDeliveryNote = (group: DailyOrderGroup) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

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
        <title>Lieferschein - ${escapeHtml(group.location_name)}</title>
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
            <div class="meta-item"><span class="meta-label">Zielort:</span> ${escapeHtml(group.location_name)}</div>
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
                <td>${escapeHtml(p.name)}</td>
                <td class="quantity">${p.quantity}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        ${
          group.orders.some((o) => o.notes)
            ? `
          <div style="margin-bottom: 30px;">
            <strong>Anmerkungen:</strong>
            <ul>
              ${group.orders
                .filter((o) => o.notes)
                .map((o) => `<li>${escapeHtml(o.notes!)}</li>`)
                .join("")}
            </ul>
          </div>
        `
            : ""
        }

        <div class="signature">
          <div class="signature-box">
            <div class="signature-line">Backstube (Ausgabe)</div>
          </div>
          <div class="signature-box">
            <div class="signature-line">Empfänger (Annahme)</div>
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
    confirmed: "Bestätigt",
    preparing: "In Vorbereitung",
    ready: "Bereit",
    delivered: "Geliefert",
    cancelled: "Storniert",
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    preparing: "bg-orange-100 text-orange-800",
    ready: "bg-green-100 text-green-800",
    delivered: "bg-gray-100 text-gray-800",
    cancelled: "bg-red-100 text-red-800",
  };

  const getProductWeekSummary = (): ProductWeekSummary[] => {
    const productMap = new Map<string, ProductWeekSummary>();
    const days = getWeekDays(weekStartDate);

    days.forEach((date) => {
      const dayData = weekData[date];
      if (!dayData) return;

      dayData.groups.forEach((group) => {
        group.orders.forEach((order) => {
          order.items.forEach((item) => {
            if (!productMap.has(item.product_name)) {
              productMap.set(item.product_name, {
                productName: item.product_name,
                days: {},
              });
            }
            const product = productMap.get(item.product_name)!;
            if (!product.days[date]) {
              product.days[date] = { quantity: 0, locations: [] };
            }
            product.days[date].quantity += item.quantity;
            if (!product.days[date].locations.includes(group.location_name)) {
              product.days[date].locations.push(group.location_name);
            }
          });
        });
      });
    });

    return Array.from(productMap.values()).sort((a, b) =>
      a.productName.localeCompare(b.productName)
    );
  };

  const getDayLabel = (dateStr: string): string => {
    const date = new Date(dateStr);
    const weekdays = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
    return weekdays[date.getDay()];
  };

  const formatShortDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return `${date.getDate()}.${date.getMonth() + 1}.`;
  };

  if (!isAuthenticated() || (user?.role !== "admin" && user?.role !== "backstube")) {
    return null;
  }

  const weekDays = getWeekDays(weekStartDate);
  const productSummary = viewMode === "week" ? getProductWeekSummary() : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Backstube
          </h1>
          <p className="text-sm text-gray-500">
            {viewMode === "day"
              ? new Date(selectedDate).toLocaleDateString("de-DE", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : `KW ${getWeekNumber(weekStartDate)} - ${formatShortDate(weekDays[0])} bis ${formatShortDate(weekDays[6])}`}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("day")}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === "day"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Tag
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === "week"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Woche
            </button>
          </div>

          {/* Navigation */}
          {viewMode === "day" ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateDate(-1)}
                className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                &larr;
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1.5 text-sm rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Heute
              </button>
              <button
                onClick={() => navigateDate(1)}
                className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                &rarr;
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="ml-2 px-2 py-1 text-sm border border-gray-300 rounded-lg"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateWeek(-1)}
                className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                &larr;
              </button>
              <button
                onClick={goToThisWeek}
                className="px-3 py-1.5 text-sm rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Diese Woche
              </button>
              <button
                onClick={() => navigateWeek(1)}
                className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                &rarr;
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-sm text-gray-500">Lade Bestellungen...</div>
      ) : viewMode === "week" ? (
        /* WEEK VIEW */
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {productSummary.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm font-medium text-gray-500">Keine Bestellungen in dieser Woche</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900 w-48">
                      Produkt
                    </th>
                    {weekDays.map((day) => (
                      <th
                        key={day}
                        className={`text-center px-3 py-3 text-sm font-semibold min-w-[100px] ${
                          day === new Date().toISOString().split("T")[0]
                            ? "bg-brand-50 text-brand-700"
                            : "text-gray-900"
                        }`}
                      >
                        <div>{getDayLabel(day)}</div>
                        <div className="text-xs font-normal text-gray-500">
                          {formatShortDate(day)}
                        </div>
                      </th>
                    ))}
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900 bg-gray-100">
                      Gesamt
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {productSummary.map((product, idx) => {
                    const totalQuantity = Object.values(product.days).reduce(
                      (sum, d) => sum + d.quantity,
                      0
                    );
                    return (
                      <tr
                        key={product.productName}
                        className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-4 py-3 border-b border-gray-100">
                          <span className="text-base font-semibold text-gray-900">
                            {product.productName}
                          </span>
                        </td>
                        {weekDays.map((day) => {
                          const dayData = product.days[day];
                          return (
                            <td
                              key={day}
                              className={`text-center px-3 py-3 border-b border-gray-100 ${
                                day === new Date().toISOString().split("T")[0]
                                  ? "bg-brand-50"
                                  : ""
                              }`}
                            >
                              {dayData ? (
                                <div>
                                  <div className="text-lg font-bold text-gray-900">
                                    {dayData.quantity}
                                  </div>
                                  <div className="text-xs text-gray-400 truncate max-w-[90px]">
                                    {dayData.locations.join(", ")}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-300">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="text-center px-4 py-3 border-b border-gray-100 bg-gray-100">
                          <span className="text-lg font-bold text-brand-600">
                            {totalQuantity}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="px-4 py-3 text-sm text-gray-900">Gesamt</td>
                    {weekDays.map((day) => {
                      const dayTotal = productSummary.reduce(
                        (sum, p) => sum + (p.days[day]?.quantity || 0),
                        0
                      );
                      return (
                        <td
                          key={day}
                          className={`text-center px-3 py-3 text-base ${
                            day === new Date().toISOString().split("T")[0]
                              ? "bg-brand-100 text-brand-700"
                              : "text-gray-900"
                          }`}
                        >
                          {dayTotal || "-"}
                        </td>
                      );
                    })}
                    <td className="text-center px-4 py-3 text-lg text-brand-700">
                      {productSummary.reduce(
                        (sum, p) =>
                          sum +
                          Object.values(p.days).reduce((s, d) => s + d.quantity, 0),
                        0
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      ) : data?.groups.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <p className="text-sm font-medium text-gray-500">Keine Bestellungen für diesen Tag</p>
          <p className="text-xs text-gray-400 mt-1">Bestellungen erscheinen hier sobald sie aufgegeben werden</p>
        </div>
      ) : (
        /* DAY VIEW */
        <div className="space-y-6">
          {/* Zusammenfassung */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Zusammenfassung</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-brand-600">
                  {data?.total_orders || 0}
                </div>
                <div className="text-xs text-gray-500">Bestellungen</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-brand-600">
                  {data?.groups.length || 0}
                </div>
                <div className="text-xs text-gray-500">Lieferorte</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-brand-600">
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
                <div className="text-xs text-gray-500">Produkte gesamt</div>
              </div>
            </div>
          </div>

          {/* Gruppen nach Lieferort */}
          {data?.groups.map((group, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 p-4 flex justify-between items-center border-b border-gray-200">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">
                    {group.location_name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Lieferzeit: {group.delivery_time} Uhr |{" "}
                    {group.order_type === "internal" ? "Intern" : "Extern"} |{" "}
                    {group.orders.length} Bestellung(en)
                  </p>
                </div>
                <button
                  onClick={() => printDeliveryNote(group)}
                  className="px-3 py-1.5 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
                >
                  Lieferschein
                </button>
              </div>

              <div className="p-4">
                {/* Aggregierte Produktliste */}
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                    Produkte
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
                        className="p-2 bg-gray-50 rounded-lg flex justify-between text-sm"
                      >
                        <span className="text-gray-700">{item.name}</span>
                        <span className="font-semibold text-gray-900">{item.quantity}x</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Einzelne Bestellungen */}
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                    Einzelbestellungen
                  </h4>
                  <div className="space-y-2">
                    {group.orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-3 bg-gray-50 rounded-lg flex justify-between items-start"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            #{order.id}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.items
                              .map((i) => `${i.quantity}x ${i.product_name}`)
                              .join(", ")}
                          </p>
                          {order.notes && (
                            <p className="text-xs text-orange-600 mt-1">
                              {order.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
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
                            className="text-xs border border-gray-300 rounded px-1.5 py-0.5"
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

function getWeekNumber(dateStr: string): number {
  const date = new Date(dateStr + "T12:00:00");
  const thursday = new Date(date);
  thursday.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  firstThursday.setDate(firstThursday.getDate() + 3 - ((firstThursday.getDay() + 6) % 7));
  return 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * 86400000));
}
