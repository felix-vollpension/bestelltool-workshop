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
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="card p-12 text-center">
          <div className="text-6xl mb-6">&#127881;</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Bestellung erfolgreich!
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Vielen Dank fuer Ihre Bestellung. Sie wird schnellstmoeglich bearbeitet.
          </p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Zurueck zur Startseite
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
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Bestellung aufgeben</h1>

      {/* Bestelltyp Toggle */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Bestellart</h2>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setOrderType("internal")}
            className={`flex-1 py-4 px-6 rounded-lg font-semibold transition-all ${
              orderType === "internal"
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Interne Bestellung
            <span className="block text-sm font-normal mt-1">
              Fuer Cafes, Event, Sales
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOrderType("external")}
            className={`flex-1 py-4 px-6 rounded-lg font-semibold transition-all ${
              orderType === "external"
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Externe Bestellung
            <span className="block text-sm font-normal mt-1">
              Privat- / Firmenkunden
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formular */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            {/* Interne Bestellung Felder */}
            {orderType === "internal" && (
              <div className="card p-6 space-y-6">
                <h2 className="text-xl font-bold text-gray-900">Bestelldetails</h2>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Besteller-Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.orderer_name}
                    onChange={(e) =>
                      setFormData({ ...formData, orderer_name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Zielstandort *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.location_id}
                    onChange={(e) =>
                      setFormData({ ...formData, location_id: e.target.value })
                    }
                  >
                    <option value="">Standort auswaehlen...</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Externe Bestellung Felder */}
            {orderType === "external" && (
              <div className="card p-6 space-y-6">
                <h2 className="text-xl font-bold text-gray-900">Kontaktdaten</h2>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.customer_name}
                    onChange={(e) =>
                      setFormData({ ...formData, customer_name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    E-Mail *
                  </label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={formData.customer_email}
                    onChange={(e) =>
                      setFormData({ ...formData, customer_email: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Telefon *
                  </label>
                  <input
                    type="tel"
                    required
                    className="input-field"
                    value={formData.customer_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, customer_phone: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lieferadresse *
                  </label>
                  <textarea
                    required
                    className="input-field"
                    rows={3}
                    value={formData.customer_address}
                    onChange={(e) =>
                      setFormData({ ...formData, customer_address: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {/* Lieferdatum und -zeit */}
            <div className="card p-6 space-y-6">
              <h2 className="text-xl font-bold text-gray-900">Liefertermin</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lieferdatum *
                  </label>
                  <input
                    type="date"
                    required
                    className="input-field"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.delivery_date}
                    onChange={(e) =>
                      setFormData({ ...formData, delivery_date: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lieferzeit *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.delivery_time}
                    onChange={(e) =>
                      setFormData({ ...formData, delivery_time: e.target.value })
                    }
                  >
                    {deliveryTimes.map((time) => (
                      <option key={time} value={time}>
                        {time} Uhr
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Produkte aus Warenkorb oder manuell */}
            <div className="card p-6 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Bestellpositionen</h2>
                {cartItems.length > 0 && (
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="useCart"
                      checked={useCartItems}
                      onChange={(e) => setUseCartItems(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="useCart" className="text-sm text-gray-600">
                      Warenkorb verwenden
                    </label>
                  </div>
                )}
              </div>

              {useCartItems && cartItems.length > 0 ? (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.quantity} x {item.product.price.toFixed(2)} EUR
                        </p>
                      </div>
                      <p className="font-semibold">
                        {(item.product.price * item.quantity).toFixed(2)} EUR
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {positions.map((position, index) => (
                    <div
                      key={position.id}
                      className="p-4 bg-gray-50 rounded-lg space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-700">
                          Position {index + 1}
                        </span>
                        {positions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePosition(position.id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Entfernen
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Kategorie
                          </label>
                          <select
                            className="input-field text-sm"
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
                            <option value="">Auswaehlen...</option>
                            {BACKWERK_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Produkt
                          </label>
                          <select
                            className="input-field text-sm"
                            value={position.product_id || ""}
                            onChange={(e) =>
                              handleProductSelect(position.id, parseInt(e.target.value))
                            }
                            disabled={!position.category}
                          >
                            <option value="">Auswaehlen...</option>
                            {getFilteredProducts(position.category).map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} - {p.price.toFixed(2)} EUR
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Stueckzahl
                          </label>
                          <input
                            type="number"
                            min="1"
                            className="input-field text-sm"
                            value={position.quantity}
                            onChange={(e) =>
                              updatePosition(position.id, {
                                quantity: parseInt(e.target.value) || 1,
                              })
                            }
                          />
                        </div>
                      </div>

                      {position.product_id && (
                        <div className="text-right text-sm text-gray-600">
                          Summe: {(position.price * position.quantity).toFixed(2)} EUR
                        </div>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addPosition}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-brand-500 hover:text-brand-600 transition-colors"
                  >
                    + Position hinzufuegen
                  </button>
                </div>
              )}
            </div>

            {/* Anmerkungen */}
            <div className="card p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Anmerkungen
              </label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Besondere Wuensche, Allergien, etc."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg py-4"
            >
              {loading ? "Wird verarbeitet..." : "Bestellung abschliessen"}
            </button>
          </form>
        </div>

        {/* Zusammenfassung */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Zusammenfassung
            </h2>

            <div className="space-y-2 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Bestellart:</span>
                <span className="font-medium">
                  {orderType === "internal" ? "Intern" : "Extern"}
                </span>
              </div>
              {formData.delivery_date && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Lieferdatum:</span>
                  <span className="font-medium">
                    {new Date(formData.delivery_date).toLocaleDateString("de-DE")}
                  </span>
                </div>
              )}
              {formData.delivery_time && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Lieferzeit:</span>
                  <span className="font-medium">{formData.delivery_time} Uhr</span>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900">Gesamt:</span>
                <span className="text-2xl font-bold text-brand-600">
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
