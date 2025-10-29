import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuthStore } from "../store/authStore";
import { Product, Order } from "../types";

type TabType = "products" | "orders" | "users";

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
      <div className="flex gap-2 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 ${
            activeTab === "products"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Torten
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 ${
            activeTab === "orders"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Bestellungen
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-6 py-3 font-semibold transition-colors border-b-2 ${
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
      {activeTab === "users" && <UsersTab />}
    </div>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);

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
    if (!confirm("Möchten Sie diese Torte wirklich löschen?")) return;

    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (error) {
      alert("Fehler beim Löschen");
    }
  };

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
      <div className="mb-6">
        <button onClick={() => setIsCreating(true)} className="btn-primary">
          + Neue Torte hinzufügen
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {products.map((product) => (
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
                  🎂
                </div>
              )}
            </div>

            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">
                {product.name}
              </h3>
              <p className="text-gray-600 text-sm">{product.category}</p>
              <p className="text-brand-600 font-semibold">
                €{product.price.toFixed(2)}
              </p>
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
      alert("Fehler beim Speichern");
    }
  };

  return (
    <div className="card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {product ? "Torte bearbeiten" : "Neue Torte hinzufügen"}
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
              Preis (€)
            </label>
            <input
              type="number"
              step="0.01"
              required
              className="input-field"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: parseFloat(e.target.value) })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Kategorie
            </label>
            <input
              type="text"
              className="input-field"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Bild URL
          </label>
          <input
            type="url"
            className="input-field"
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
    "completed",
    "cancelled",
  ];
  const statusLabels: Record<string, string> = {
    pending: "Ausstehend",
    confirmed: "Bestätigt",
    preparing: "In Vorbereitung",
    ready: "Bereit",
    completed: "Abgeschlossen",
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
              <h3 className="text-xl font-bold text-gray-900">
                Bestellung #{order.id}
              </h3>
              <p className="text-gray-600">
                {order.customer_name} • {order.customer_email}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(order.created_at).toLocaleString("de-DE")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-brand-600">
                €{order.total_price.toFixed(2)}
              </p>
            </div>
          </div>

          {order.notes && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">📝 {order.notes}</p>
            </div>
          )}

          <div className="flex gap-2">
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
        <div className="text-center py-12 text-gray-600">
          Noch keine Bestellungen vorhanden.
        </div>
      )}
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "admin",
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

    try {
      await api.createUser(formData);
      setIsCreating(false);
      setFormData({ email: "", password: "", name: "", role: "admin" });
      loadUsers();
    } catch (error) {
      alert("Fehler beim Erstellen des Benutzers");
    }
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
            <button type="submit" className="btn-primary">
              Benutzer erstellen
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {users.map((user) => (
          <div key={user.id} className="card p-6">
            <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
            <p className="text-gray-600">{user.email}</p>
            <p className="text-sm text-gray-500">Rolle: {user.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
