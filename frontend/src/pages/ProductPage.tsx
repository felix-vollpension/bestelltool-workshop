import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Product } from "../types";
import { useCartStore } from "../store/cartStore";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (id) {
      loadProduct(parseInt(id));
    }
  }, [id]);

  const loadProduct = async (productId: number) => {
    try {
      const data = await api.getProduct(productId);
      setProduct(data.product);
    } catch (error) {
      console.error("Failed to load product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      navigate("/cart");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="text-xl text-gray-600">Lade Produkt...</div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Produkt nicht gefunden
          </h2>
          <button onClick={() => navigate("/")} className="btn-primary">
            Zurück zur Übersicht
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button
        onClick={() => navigate("/")}
        className="mb-6 text-gray-600 hover:text-brand-600 transition-colors flex items-center gap-2"
      >
        ← Zurück zur Übersicht
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-lg">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-9xl">🎂</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center">
          <div className="mb-4">
            <span className="text-sm font-semibold text-brand-600 uppercase tracking-wide">
              {product.category}
            </span>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            {product.name}
          </h1>

          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            {product.description}
          </p>

          <div className="mb-8">
            <span className="text-4xl font-bold text-brand-600">
              €{product.price.toFixed(2)}
            </span>
          </div>

          {/* Quantity Selector */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Anzahl
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-lg bg-gray-200 hover:bg-gray-300 transition-colors font-bold"
              >
                −
              </button>
              <span className="text-xl font-semibold w-12 text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-lg bg-gray-200 hover:bg-gray-300 transition-colors font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="btn-primary w-full text-lg py-4"
          >
            In den Warenkorb - €{(product.price * quantity).toFixed(2)}
          </button>

          {/* Info */}
          <div className="mt-8 p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-gray-700">
              🎉 Frisch gebacken auf Bestellung
              <br />
              📦 Abholung nach Vereinbarung
              <br />
              💝 Perfekt für besondere Anlässe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
