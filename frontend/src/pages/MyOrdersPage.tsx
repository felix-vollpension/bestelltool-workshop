import { useState, useEffect } from "react";
import { api } from "../api/client";
import { Order } from "../types";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await api.getOrders();
      setOrders(data.orders);
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId: number) => {
    if (!confirm("Möchtest du diese Bestellung wirklich stornieren?")) return;
    setCancellingId(orderId);
    try {
      await api.cancelOrder(orderId);
      loadOrders();
    } catch (error) {
      alert("Stornierung fehlgeschlagen. Nur ausstehende Bestellungen können storniert werden.");
    } finally {
      setCancellingId(null);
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
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    preparing: "bg-orange-100 text-orange-700",
    ready: "bg-green-100 text-green-700",
    delivered: "bg-gray-100 text-gray-700",
    cancelled: "bg-red-100 text-red-700",
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-sm text-gray-500 text-center">Lade Bestellungen...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Meine Bestellungen</h1>
        <p className="text-sm text-gray-500">{orders.length} Bestellung(en)</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm font-medium text-gray-500">Noch keine Bestellungen vorhanden</p>
          <p className="text-xs text-gray-400 mt-1">Deine Bestellungen erscheinen hier</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      Bestellung #{order.id}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${statusColors[order.status] || "bg-gray-100 text-gray-700"}`}>
                      {statusLabels[order.status] || order.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {order.location_name || `Standort #${order.location_id}`}
                  </p>
                </div>
                <div className="text-right">
                  {order.delivery_date && (
                    <p className="text-sm text-gray-900">
                      {new Date(order.delivery_date).toLocaleDateString("de-DE")}
                      {order.delivery_time && ` ${order.delivery_time}`}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    Erstellt: {new Date(order.created_at).toLocaleDateString("de-DE")}
                  </p>
                </div>
              </div>

              {order.items && order.items.length > 0 && (
                <div className="border-t border-gray-100 pt-3">
                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{item.product_name}</span>
                        <span className="text-gray-900">{item.quantity}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {order.notes && (
                <div className="border-t border-gray-100 pt-3 mt-3">
                  <p className="text-xs text-gray-500">Anmerkung: {order.notes}</p>
                </div>
              )}

              {order.status === "pending" && (
                <div className="border-t border-gray-100 pt-3 mt-3">
                  <button
                    onClick={() => handleCancel(order.id)}
                    disabled={cancellingId === order.id}
                    className="text-xs text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                  >
                    {cancellingId === order.id ? "Wird storniert..." : "Bestellung stornieren"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
