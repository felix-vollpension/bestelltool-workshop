import { useState, useEffect } from "react";
import { api } from "../api/client";
import { Product, Location, CreateOrderRequest } from "../types";

type ProductTypeFilter = "backwerk" | "merch";

const DELIVERY_TIMES = [
  "Egal",
  "06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
  "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00",
];

const ORDERER_OPTIONS = [
  "Standortleitung SMG",
  "Standortleitung JHG",
  "Manuel",
  "Karin",
  "Charly",
  "Dilawar",
  "Moriz",
  "Julia",
  "Sonstige Person",
];

// Get tomorrow's date as default
const getTomorrowDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
};

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [productTypeFilter, setProductTypeFilter] = useState<ProductTypeFilter>("backwerk");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  // Order state
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [streetAddress, setStreetAddress] = useState<string>("");
  const [zipCity, setZipCity] = useState<string>("");
  const [attention, setAttention] = useState<string>("");
  const [deliveryDate, setDeliveryDate] = useState<string>(getTomorrowDate());
  const [deliveryTime, setDeliveryTime] = useState<string>("Egal");
  const [selectedOrderer, setSelectedOrderer] = useState<string>("");
  const [customOrdererName, setCustomOrdererName] = useState<string>("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState<string>("");


  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setSelectedCategory(null);
  }, [productTypeFilter]);

  const loadData = async () => {
    try {
      const [productsData, locationsData] = await Promise.all([
        api.getProducts(),
        api.getLocations().catch(() => ({ locations: [] })),
      ]);
      setProducts(productsData.products);
      setLocations(locationsData.locations || []);

      const initialQuantities: Record<number, number> = {};
      productsData.products.forEach((p: Product) => {
        initialQuantities[p.id] = 0;
      });
      setQuantities(initialQuantities);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const typeFilteredProducts = products.filter(
    (p) => (p.product_type || "backwerk") === productTypeFilter
  );

  const categories = Array.from(
    new Set(typeFilteredProducts.map((p) => p.category).filter(Boolean))
  ) as string[];

  const filteredProducts = selectedCategory
    ? typeFilteredProducts.filter((p) => p.category === selectedCategory)
    : typeFilteredProducts;

  const updateQuantity = (productId: number, delta: number) => {
    const newQty = Math.max(0, (quantities[productId] || 0) + delta);
    setQuantities((prev) => ({
      ...prev,
      [productId]: newQty,
    }));
  };

  // Calculate totals from quantities directly (not from localStorage cart)
  const getTotalItems = () => {
    return Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  };

  const getSelectedProducts = () => {
    return Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === parseInt(id));
        return { product, quantity: qty };
      })
      .filter((item) => item.product);
  };

  const isAndererLocation = () => {
    const loc = locations.find((l) => l.id.toString() === selectedLocation);
    return loc?.name === "Anderer";
  };

  const isSonstigeOrderer = () => selectedOrderer === "Sonstige Person";

  const getOrdererName = () => {
    if (isSonstigeOrderer()) {
      return customOrdererName.trim();
    }
    return selectedOrderer;
  };

  const canOrder = () => {
    const hasOrderer = isSonstigeOrderer() ? customOrdererName.trim() : selectedOrderer;
    const baseConditions = getTotalItems() > 0 &&
      selectedLocation &&
      deliveryDate &&
      deliveryTime &&
      hasOrderer;

    if (isAndererLocation()) {
      return baseConditions && streetAddress.trim() && zipCity.trim();
    }
    return baseConditions;
  };

  const getFullAddress = () => {
    let address = `${streetAddress.trim()}, ${zipCity.trim()}`;
    if (attention.trim()) {
      address = `z.H. ${attention.trim()}, ${address}`;
    }
    return address;
  };

  const handleSubmitOrder = async () => {
    if (!canOrder()) return;

    setOrderLoading(true);
    setOrderError("");

    try {
      // Build items from quantities directly (not from cart)
      const items = Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({
          product_id: parseInt(id),
          quantity: qty,
        }));

      const orderData: CreateOrderRequest = {
        order_type: "internal",
        location_id: parseInt(selectedLocation),
        orderer_name: getOrdererName(),
        delivery_date: deliveryDate,
        delivery_time: deliveryTime === "Egal" ? "Egal" : deliveryTime,
        notes: isAndererLocation() ? `Adresse: ${getFullAddress()}` : undefined,
        items,
      };

      await api.createOrder(orderData);
      setOrderSuccess(true);

      // Reset quantities
      const resetQuantities: Record<number, number> = {};
      products.forEach((p) => {
        resetQuantities[p.id] = 0;
      });
      setQuantities(resetQuantities);
    } catch (err) {
      setOrderError("Bestellung fehlgeschlagen. Bitte erneut versuchen.");
      console.error("Order error:", err);
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="text-sm text-gray-500">Lade Produkte...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Produkte</h1>
              <p className="text-sm text-gray-500">
                {filteredProducts.length} {productTypeFilter === "backwerk" ? "Backwaren" : "Artikel"} verfügbar
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Typ:</span>
              <div className="inline-flex rounded border border-gray-300 bg-white">
                <button
                  onClick={() => setProductTypeFilter("backwerk")}
                  className={`px-3 py-1.5 text-sm font-medium transition-all ${
                    productTypeFilter === "backwerk"
                      ? "bg-primary-600 text-white"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Backwerk
                </button>
                <button
                  onClick={() => setProductTypeFilter("merch")}
                  className={`px-3 py-1.5 text-sm font-medium transition-all border-l border-gray-300 ${
                    productTypeFilter === "merch"
                      ? "bg-primary-600 text-white"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Merch
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          {categories.length > 0 && (
            <div className="flex gap-2 mb-6 flex-wrap">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-1 text-sm rounded border transition-colors ${
                  selectedCategory === null
                    ? "bg-primary-600 text-white border-primary-600"
                    : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                }`}
              >
                Alle
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 text-sm rounded border transition-colors ${
                    selectedCategory === category
                      ? "bg-primary-600 text-white border-primary-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {/* Products Table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Produkt
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Kategorie
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Preis
                  </th>
                  <th className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3 w-32">
                    Menge
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-10 h-10 rounded object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center text-gray-400">
                            -
                          </div>
                        )}
                        <div>
                          <span className="font-medium text-gray-900">
                            {product.name}
                          </span>
                          {product.description && (
                            <p className="text-xs text-gray-500 truncate max-w-xs">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">{product.category || "-"}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-medium text-gray-700">
                        {product.price > 0 ? `${product.price.toFixed(2)} €` : "–"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => updateQuantity(product.id, -1)}
                          className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium"
                        >
                          -
                        </button>
                        <span className="text-sm w-8 text-center">
                          {quantities[product.id] || 0}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, 1)}
                          className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium"
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredProducts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  {productTypeFilter === "backwerk"
                    ? "Keine Backwaren gefunden."
                    : "Keine Merchandise-Artikel gefunden."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Sidebar */}
        <div className="w-80 flex-shrink-0">
          <div className="bg-white border border-gray-200 rounded-lg p-4 sticky top-20">
            <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-4">
              Bestellung
            </h2>

            {orderSuccess ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-base font-semibold text-gray-900 mb-1">Bestellung erfasst!</p>
                <p className="text-xs text-gray-500 mb-3">Deine Bestellung wurde erfolgreich aufgegeben.</p>
                <button
                  onClick={() => setOrderSuccess(false)}
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  Neue Bestellung aufgeben
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Orderer Dropdown */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Besteller *</label>
                  <select
                    value={selectedOrderer}
                    onChange={(e) => {
                      setSelectedOrderer(e.target.value);
                      if (e.target.value !== "Sonstige Person") {
                        setCustomOrdererName("");
                      }
                    }}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Auswählen...</option>
                    {ORDERER_OPTIONS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom Orderer Name */}
                {isSonstigeOrderer() && (
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Name *</label>
                    <input
                      type="text"
                      value={customOrdererName}
                      onChange={(e) => setCustomOrdererName(e.target.value)}
                      placeholder="Name eingeben..."
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                )}

                {/* Location */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Standort *</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => {
                      setSelectedLocation(e.target.value);
                      setStreetAddress("");
                      setZipCity("");
                      setAttention("");
                    }}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Auswählen...</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom Address for "Anderer" */}
                {isAndererLocation() && (
                  <>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Straße + Hausnummer *</label>
                      <input
                        type="text"
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        placeholder="z.B. Musterstraße 12"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">PLZ + Ort *</label>
                      <input
                        type="text"
                        value={zipCity}
                        onChange={(e) => setZipCity(e.target.value)}
                        placeholder="z.B. 1010 Wien"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">z.H. (optional)</label>
                      <input
                        type="text"
                        value={attention}
                        onChange={(e) => setAttention(e.target.value)}
                        placeholder="z.B. Herr Mustermann"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </>
                )}

                {/* Delivery Date */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Lieferdatum *</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                {/* Delivery Time */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Lieferzeit</label>
                  <select
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {DELIVERY_TIMES.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cart Summary */}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Produkte:</span>
                    <span className="font-medium">{getTotalItems()} Stück</span>
                  </div>

                  {getSelectedProducts().length > 0 && (
                    <div className="max-h-32 overflow-y-auto mb-3">
                      {getSelectedProducts().map((item) => (
                        <div key={item.product!.id} className="flex justify-between text-xs text-gray-600 py-0.5">
                          <span className="truncate">{item.product!.name}</span>
                          <span className="ml-2 whitespace-nowrap">{item.quantity}x {item.product!.price > 0 ? `· ${(item.quantity * item.product!.price).toFixed(2)} €` : ""}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {getSelectedProducts().length > 0 && (
                    <div className="flex justify-between text-sm font-semibold border-t border-gray-100 pt-2 mb-2">
                      <span className="text-gray-700">Gesamt:</span>
                      <span className="text-gray-900">
                        {getSelectedProducts().reduce((sum, item) => sum + item.quantity * (item.product?.price || 0), 0).toFixed(2)} €
                      </span>
                    </div>
                  )}
                </div>

                {/* Error */}
                {orderError && (
                  <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                    {orderError}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={handleSubmitOrder}
                  disabled={!canOrder() || orderLoading}
                  className="w-full py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {orderLoading ? "Wird gesendet..." : "Bestellung aufgeben"}
                </button>

                {!canOrder() && getTotalItems() === 0 && (
                  <p className="text-xs text-amber-600 text-center">
                    Bitte links bei den Produkten mit +/- Mengen auswählen
                  </p>
                )}
                {!canOrder() && getTotalItems() > 0 && (
                  <p className="text-xs text-gray-400 text-center">
                    Bitte alle Felder ausfüllen
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
