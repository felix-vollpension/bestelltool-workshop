import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { api } from "../api/client";
import { Product, Location, CreateOrderRequest } from "../types";

type OrderType = "internal" | "external";

interface OrderPosition {
  id: string;
  category: string;
  product_id: number | null;
  product_name: string;
  quantity: number;
  price: number;
}

const BACKWERK_CATEGORIES = ["Buchteln", "Torten", "Sonderbackwerk"];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items: cartItems, getTotalPrice, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [orderType, setOrderType] = useState<OrderType>("external");
  const [locations, setLocations] = useState<Location[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Formular-Daten
  const [formData, setFormData] = useState({
    // Intern
    orderer_name: user?.name || "",
    location_id: "",
    // Extern
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    customer_address: "",
    // Gemeinsam
    delivery_date: "",
    delivery_time: "08:00",
    notes: "",
  });

  // Bestellpositionen (wenn nicht aus Warenkorb)
  const [positions, setPositions] = useState<OrderPosition[]>([]);
  const [useCartItems, setUseCartItems] = useState(cartItems.length > 0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Bei internen Bestellungen Positionen initialisieren wenn Warenkorb leer
    if (orderType === "internal" && cartItems.length === 0 && positions.length === 0) {
      addPosition();
    }
  }, [orderType]);

  const loadData = async () => {
    try {
      const [productsData, locationsData] = await Promise.all([
        api.getProducts(),
        isAuthenticated() ? api.getLocations() : Promise.resolve({ locations: [] }),
      ]);
      setProducts(productsData.products);
      setLocations(locationsData.locations || []);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  const addPosition = () => {
    setPositions([
      ...positions,
      {
        id: crypto.randomUUID(),
        category: "",
        product_id: null,
        product_name: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const removePosition = (id: string) => {
    setPositions(positions.filter((p) => p.id !== id));
  };

  const updatePosition = (id: string, updates: Partial<OrderPosition>) => {
    setPositions(
      positions.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const handleProductSelect = (positionId: string, productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      updatePosition(positionId, {
        product_id: product.id,
        product_name: product.name,
        price: product.price,
      });
    }
  };

  const getFilteredProducts = (category: string) => {
    return products.filter((p) => p.category === category && p.product_type === "backwerk");
  };

  const calculateTotal = (): number => {
    if (useCartItems && cartItems.length > 0) {
      return getTotalPrice();
    }
    return positions.reduce((sum, p) => sum + p.price * p.quantity, 0);
  };

  const getOrderItems = () => {
    if (useCartItems && cartItems.length > 0) {
      return cartItems.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      }));
    }
    return positions
      .filter((p) => p.product_id !== null)
      .map((p) => ({
        product_id: p.product_id!,
        quantity: p.quantity,
      }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const items = getOrderItems();
      if (items.length === 0) {
        setError("Bitte fuegen Sie mindestens ein Produkt hinzu.");
        setLoading(false);
        return;
      }

      const orderData: CreateOrderRequest = {
        order_type: orderType,
        delivery_date: formData.delivery_date,
        delivery_time: formData.delivery_time,
        notes: formData.notes || undefined,
        items,
      };

      if (orderType === "internal") {
        orderData.orderer_name = formData.orderer_name;
        orderData.location_id = parseInt(formData.location_id);
      } else {
        orderData.customer_name = formData.customer_name;
        orderData.customer_email = formData.customer_email;
        orderData.customer_phone = formData.customer_phone;
        orderData.customer_address = formData.customer_address;
      }

      const response = await api.createOrder(orderData);

      if (response.success) {
        setSuccess(true);
        clearCart();
      }
    } catch (err) {
      setError(
        "Bestellung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut."
      );
      console.error("Checkout error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-gray-900 mb-2">
            Bestellung erfasst
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Die Bestellung wurde erfolgreich im System erfasst.
          </p>
          <button onClick={() => navigate("/")} className="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded transition-colors">
            Zurueck zur Uebersicht
          </button>
        </div>
      </div>
    );
  }

  const deliveryTimes = [
    "06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00",
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Neue Bestellung</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Typ:</span>
          <div className="inline-flex rounded border border-gray-300 bg-white">
            <button
              type="button"
              onClick={() => setOrderType("internal")}
              className={`px-3 py-1.5 text-sm font-medium transition-all ${
                orderType === "internal"
                  ? "bg-primary-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Intern
            </button>
            <button
              type="button"
              onClick={() => setOrderType("external")}
              className={`px-3 py-1.5 text-sm font-medium transition-all border-l border-gray-300 ${
                orderType === "external"
                  ? "bg-primary-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Extern
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formular */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Interne Bestellung Felder */}
            {orderType === "internal" && (
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Bestelldetails</h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Besteller *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field text-sm"
                      value={formData.orderer_name}
                      onChange={(e) =>
                        setFormData({ ...formData, orderer_name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Zielstandort *
                    </label>
                    <select
                      required
                      className="input-field text-sm"
                      value={formData.location_id}
                      onChange={(e) =>
                        setFormData({ ...formData, location_id: e.target.value })
                      }
                    >
                      <option value="">Auswaehlen...</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Externe Bestellung Felder */}
            {orderType === "external" && (
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Kundendaten</h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field text-sm"
                      value={formData.customer_name}
                      onChange={(e) =>
                        setFormData({ ...formData, customer_name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      E-Mail *
                    </label>
                    <input
                      type="email"
                      required
                      className="input-field text-sm"
                      value={formData.customer_email}
                      onChange={(e) =>
                        setFormData({ ...formData, customer_email: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Telefon *
                    </label>
                    <input
                      type="tel"
                      required
                      className="input-field text-sm"
                      value={formData.customer_phone}
                      onChange={(e) =>
                        setFormData({ ...formData, customer_phone: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Lieferadresse *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field text-sm"
                      value={formData.customer_address}
                      onChange={(e) =>
                        setFormData({ ...formData, customer_address: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Lieferdatum und -zeit */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
              <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Liefertermin</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Datum *
                  </label>
                  <input
                    type="date"
                    required
                    className="input-field text-sm"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.delivery_date}
                    onChange={(e) =>
                      setFormData({ ...formData, delivery_date: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Uhrzeit *
                  </label>
                  <select
                    required
                    className="input-field text-sm"
                    value={formData.delivery_time}
                    onChange={(e) =>
                      setFormData({ ...formData, delivery_time: e.target.value })
                    }
                  >
                    {deliveryTimes.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Produkte aus Warenkorb oder manuell */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Positionen</h2>
                {cartItems.length > 0 && (
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCartItems}
                      onChange={(e) => setUseCartItems(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-gray-300"
                    />
                    Aus Warenkorb
                  </label>
                )}
              </div>

              {useCartItems && cartItems.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase">
                      <th className="pb-2">Produkt</th>
                      <th className="pb-2 text-right">Menge</th>
                      <th className="pb-2 text-right">Preis</th>
                      <th className="pb-2 text-right">Summe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {cartItems.map((item) => (
                      <tr key={item.product.id}>
                        <td className="py-2">{item.product.name}</td>
                        <td className="py-2 text-right">{item.quantity}</td>
                        <td className="py-2 text-right">{item.product.price.toFixed(2)}</td>
                        <td className="py-2 text-right font-medium">
                          {(item.product.price * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="space-y-3">
                  {positions.map((position, index) => (
                    <div
                      key={position.id}
                      className="p-3 bg-gray-50 rounded border border-gray-200"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-medium text-gray-500">
                          #{index + 1}
                        </span>
                        {positions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePosition(position.id)}
                            className="text-xs text-red-600 hover:text-red-800"
                          >
                            Entfernen
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <select
                            className="input-field text-sm py-1.5"
                            value={position.category}
                            onChange={(e) =>
                              updatePosition(position.id, {
                                category: e.target.value,
                                product_id: null,
                                product_name: "",
                                price: 0,
                              })
                            }
                          >
                            <option value="">Kategorie</option>
                            {BACKWERK_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <select
                            className="input-field text-sm py-1.5"
                            value={position.product_id || ""}
                            onChange={(e) =>
                              handleProductSelect(position.id, parseInt(e.target.value))
                            }
                            disabled={!position.category}
                          >
                            <option value="">Produkt</option>
                            {getFilteredProducts(position.category).map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <input
                            type="number"
                            min="1"
                            placeholder="Menge"
                            className="input-field text-sm py-1.5"
                            value={position.quantity}
                            onChange={(e) =>
                              updatePosition(position.id, {
                                quantity: parseInt(e.target.value) || 1,
                              })
                            }
                          />
                        </div>

                        <div className="flex items-center justify-end text-sm text-gray-600">
                          {position.product_id ? `${(position.price * position.quantity).toFixed(2)} EUR` : "-"}
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addPosition}
                    className="w-full py-2 text-sm text-gray-600 hover:text-primary-600 border border-dashed border-gray-300 rounded hover:border-primary-400 transition-colors"
                  >
                    + Position
                  </button>
                </div>
              )}
            </div>

            {/* Anmerkungen */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm text-gray-600 mb-1">
                Anmerkungen (optional)
              </label>
              <textarea
                className="input-field text-sm"
                rows={2}
                placeholder="Besondere Hinweise..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded transition-colors disabled:opacity-50"
            >
              {loading ? "Wird verarbeitet..." : "Bestellung erfassen"}
            </button>
          </form>
        </div>

        {/* Zusammenfassung */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-lg p-4 sticky top-20">
            <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-4">
              Zusammenfassung
            </h2>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Typ:</span>
                <span className="text-gray-900">
                  {orderType === "internal" ? "Intern" : "Extern"}
                </span>
              </div>
              {formData.delivery_date && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Datum:</span>
                  <span className="text-gray-900">
                    {new Date(formData.delivery_date).toLocaleDateString("de-DE")}
                  </span>
                </div>
              )}
              {formData.delivery_time && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Uhrzeit:</span>
                  <span className="text-gray-900">{formData.delivery_time}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Gesamt:</span>
                <span className="text-lg font-semibold text-gray-900">
                  {calculateTotal().toFixed(2)} EUR
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
