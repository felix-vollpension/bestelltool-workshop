import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuthStore } from "../store/authStore";
import { Product, Order, Location } from "../types";

type TabType = "products" | "orders" | "users" | "locations";

const BACKWERK_CATEGORIES = [
  "Buchteln",
  "Torten",
  "Sonderbackwerk",
  "Rohlinge",
  "Fertige Kuchen",
  "Tortenbestellungen 18cm",
  "Tortenbestellungen 26cm",
];

export default function AdminPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>("products");

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Panel</h1>
        <p className="text-gray-600">Willkommen, {user?.name}!</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-gray-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "products"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Produkte
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Bestellungen
        </button>
        <button
          onClick={() => setActiveTab("locations")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "locations"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Standorte
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "users"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Benutzer
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "products" && <ProductsTab />}
      {activeTab === "orders" && <OrdersTab />}
      {activeTab === "locations" && <LocationsTab />}
      {activeTab === "users" && <UsersTab />}
    </div>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [filterType, setFilterType] = useState<string>("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data.products);
    } catch (error) {
      console.error("Failed to load products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Möchten Sie dieses Produkt wirklich löschen?")) return;

    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (error) {
      alert("Fehler beim Löschen");
    }
  };

  const filteredProducts = filterType
    ? products.filter((p) => p.product_type === filterType)
    : products;

  if (loading) {
    return <div className="text-center py-12">Lade Daten...</div>;
  }

  if (isCreating || editingProduct) {
    return (
      <ProductForm
        product={editingProduct}
        onSave={() => {
          setIsCreating(false);
          setEditingProduct(null);
          loadProducts();
        }}
        onCancel={() => {
          setIsCreating(false);
          setEditingProduct(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setIsCreating(true)} className="btn-primary">
          + Neues Produkt hinzufügen
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType("")}
            className={`px-3 py-1 rounded ${
              filterType === "" ? "bg-brand-600 text-white" : "bg-gray-200"
            }`}
          >
            Alle
          </button>
          <button
            onClick={() => setFilterType("backwerk")}
            className={`px-3 py-1 rounded ${
              filterType === "backwerk" ? "bg-brand-600 text-white" : "bg-gray-200"
            }`}
          >
            Backwerk
          </button>
          <button
            onClick={() => setFilterType("merch")}
            className={`px-3 py-1 rounded ${
              filterType === "merch" ? "bg-brand-600 text-white" : "bg-gray-200"
            }`}
          >
            Merchandising
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredProducts.map((product) => (
          <div key={product.id} className="card p-6 flex items-center gap-6">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">
                  {product.product_type === "backwerk" ? "&#127856;" : "&#128085;"}
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-gray-900">
                  {product.name}
                </h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    product.product_type === "backwerk"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-purple-100 text-purple-700"
                  }`}
                >
                  {product.product_type === "backwerk" ? "Backwerk" : "Merch"}
                </span>
              </div>
              <p className="text-gray-600 text-sm">{product.category}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setEditingProduct(product)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Bearbeiten
              </button>
              <button
                onClick={() => handleDelete(product.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Löschen
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductForm({
  product,
  onSave,
  onCancel,
}: {
  product: Product | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || 0,
    category: product?.category || "",
    product_type: product?.product_type || "backwerk",
    image_url: product?.image_url || "",
    available: product?.available ?? 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (product) {
        await api.updateProduct(product.id, formData);
      } else {
        await api.createProduct(formData);
      }
      onSave();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unbekannter Fehler";
      alert(`Fehler beim Speichern: ${message}`);
    }
  };

  return (
    <div className="card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {product ? "Produkt bearbeiten" : "Neues Produkt hinzufügen"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Produkttyp Toggle */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Produkttyp
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="product_type"
                value="backwerk"
                checked={formData.product_type === "backwerk"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    product_type: e.target.value,
                    category: "",
                  })
                }
                className="w-4 h-4"
              />
              <span>Backwerk</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="product_type"
                value="merch"
                checked={formData.product_type === "merch"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    product_type: e.target.value,
                    category: "",
                  })
                }
                className="w-4 h-4"
              />
              <span>Merchandising</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name
          </label>
          <input
            type="text"
            required
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Beschreibung
          </label>
          <textarea
            className="input-field"
            rows={3}
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Preis (EUR)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              className="input-field"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Kategorie
            </label>
            {formData.product_type === "backwerk" ? (
              <select
                className="input-field"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              >
                <option value="">Kategorie wählen...</option>
                {BACKWERK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="input-field"
                placeholder="z.B. T-Shirts, Tassen..."
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Bild URL
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="https://..."
            value={formData.image_url}
            onChange={(e) =>
              setFormData({ ...formData, image_url: e.target.value })
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="available"
            checked={formData.available === 1}
            onChange={(e) =>
              setFormData({ ...formData, available: e.target.checked ? 1 : 0 })
            }
            className="w-4 h-4"
          />
          <label
            htmlFor="available"
            className="text-sm font-semibold text-gray-700"
          >
            Verfügbar
          </label>
        </div>

        <div className="flex gap-4">
          <button type="submit" className="btn-primary flex-1">
            Speichern
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary flex-1"
          >
            Abbrechen
          </button>
        </div>
      </form>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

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

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status);
      loadOrders();
    } catch (error) {
      alert("Fehler beim Aktualisieren des Status");
    }
  };

  const statusOptions = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "delivered",
    "cancelled",
  ];
  const statusLabels: Record<string, string> = {
    pending: "Ausstehend",
    confirmed: "Bestätigt",
    preparing: "In Vorbereitung",
    ready: "Bereit",
    delivered: "Geliefert",
    cancelled: "Storniert",
  };

  if (loading) {
    return <div className="text-center py-12">Lade Bestellungen...</div>;
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="card p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-gray-900">
                  Bestellung #{order.id}
                </h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    order.order_type === "internal"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {order.order_type === "internal" ? "Intern" : "Extern"}
                </span>
              </div>
              <p className="text-gray-600">
                {order.order_type === "internal"
                  ? `${order.orderer_name} -> ${order.location_name || "Standort #" + order.location_id}`
                  : `${order.customer_name} (${order.customer_email})`}
              </p>
              {order.delivery_date && (
                <p className="text-sm text-gray-500">
                  Lieferung: {new Date(order.delivery_date).toLocaleDateString("de-DE")}{" "}
                  {order.delivery_time && `um ${order.delivery_time} Uhr`}
                </p>
              )}
              <p className="text-sm text-gray-500">
                Erstellt: {new Date(order.created_at).toLocaleString("de-DE")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-brand-600">
                {order.total_price.toFixed(2)} EUR
              </p>
            </div>
          </div>

          {order.notes && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">Anmerkung: {order.notes}</p>
            </div>
          )}

          <div className="flex gap-2 items-center">
            <label className="text-sm font-semibold text-gray-700">
              Status:
            </label>
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}

      {orders.length === 0 && (
        <div className="text-center py-16">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm font-medium text-gray-500">Noch keine Bestellungen vorhanden</p>
        </div>
      )}
    </div>
  );
}

function LocationsTab() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      const data = await api.getAllLocations();
      setLocations(data.locations);
    } catch (error) {
      console.error("Failed to load locations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Möchten Sie diesen Standort wirklich löschen?")) return;

    try {
      await api.deleteLocation(id);
      loadLocations();
    } catch (error) {
      alert("Fehler beim Löschen. Möglicherweise gibt es noch Bestellungen für diesen Standort.");
    }
  };

  if (loading) {
    return <div className="text-center py-12">Lade Standorte...</div>;
  }

  if (isCreating || editingLocation) {
    return (
      <LocationForm
        location={editingLocation}
        onSave={() => {
          setIsCreating(false);
          setEditingLocation(null);
          loadLocations();
        }}
        onCancel={() => {
          setIsCreating(false);
          setEditingLocation(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="mb-6">
        <button onClick={() => setIsCreating(true)} className="btn-primary">
          + Neuer Standort
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {locations.map((location) => (
          <div key={location.id} className="card p-6 flex items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-gray-900">
                  {location.name}
                </h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    location.active
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {location.active ? "Aktiv" : "Inaktiv"}
                </span>
              </div>
              <p className="text-gray-600 text-sm">Typ: {location.type}</p>
              {location.address && (
                <p className="text-gray-500 text-sm">{location.address}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setEditingLocation(location)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Bearbeiten
              </button>
              <button
                onClick={() => handleDelete(location.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Löschen
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LocationForm({
  location,
  onSave,
  onCancel,
}: {
  location: Location | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: location?.name || "",
    type: location?.type || "cafe",
    address: location?.address || "",
    active: location?.active ?? 1,
  });

  const locationTypes = [
    { value: "cafe", label: "Cafe" },
    { value: "event", label: "Event" },
    { value: "sales", label: "Sales" },
    { value: "produktion", label: "Produktion" },
    { value: "sonstiges", label: "Sonstiges" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (location) {
        await api.updateLocation(location.id, formData);
      } else {
        await api.createLocation(formData);
      }
      onSave();
    } catch (error) {
      alert("Fehler beim Speichern");
    }
  };

  return (
    <div className="card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {location ? "Standort bearbeiten" : "Neuer Standort"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name
          </label>
          <input
            type="text"
            required
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Typ
          </label>
          <select
            className="input-field"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          >
            {locationTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Adresse (optional)
          </label>
          <input
            type="text"
            className="input-field"
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="active"
            checked={formData.active === 1}
            onChange={(e) =>
              setFormData({ ...formData, active: e.target.checked ? 1 : 0 })
            }
            className="w-4 h-4"
          />
          <label
            htmlFor="active"
            className="text-sm font-semibold text-gray-700"
          >
            Aktiv
          </label>
        </div>

        <div className="flex gap-4">
          <button type="submit" className="btn-primary flex-1">
            Speichern
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary flex-1"
          >
            Abbrechen
          </button>
        </div>
      </form>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<{ id: number; name: string; email: string; role: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "besteller",
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data.users);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");

    try {
      await api.createUser(formData);
      setIsCreating(false);
      setFormData({ email: "", password: "", name: "", role: "besteller" });
      loadUsers();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unbekannter Fehler";
      setCreateError(message);
    }
  };

  const roleLabels: Record<string, string> = {
    admin: "Administrator",
    backstube: "Backstube",
    besteller: "Besteller",
  };

  if (loading) {
    return <div className="text-center py-12">Lade Benutzer...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="btn-primary"
        >
          {isCreating ? "Abbrechen" : "+ Neuer Benutzer"}
        </button>
      </div>

      {isCreating && (
        <div className="card p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Neuer Benutzer
          </h3>
          <form onSubmit={handleCreateUser} className="space-y-4">
            {createError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {createError}
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                required
                className="input-field"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                E-Mail
              </label>
              <input
                type="email"
                required
                className="input-field"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Passwort
              </label>
              <input
                type="password"
                required
                className="input-field"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Rolle
              </label>
              <select
                className="input-field"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="besteller">Besteller</option>
                <option value="backstube">Backstube</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">
              Benutzer erstellen
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {users.map((user) => (
          <div key={user.id} className="card p-6">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
              <span
                className={`text-xs px-2 py-0.5 rounded ${
                  user.role === "admin"
                    ? "bg-red-100 text-red-700"
                    : user.role === "backstube"
                    ? "bg-orange-100 text-orange-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {roleLabels[user.role] || user.role}
              </span>
            </div>
            <p className="text-gray-600">{user.email}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
