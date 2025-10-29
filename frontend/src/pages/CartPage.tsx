import { useNavigate } from "react-router-dom";
import { useCartStore } from "../store/cartStore";

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore();

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Dein Warenkorb ist leer
          </h2>
          <p className="text-gray-600 mb-8">
            Entdecke unsere köstlichen Torten!
          </p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Zur Tortenauswahl
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Warenkorb</h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div key={item.product.id} className="card p-6">
            <div className="flex items-center gap-6">
              {/* Image */}
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {item.product.image_url ? (
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">
                    🎂
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {item.product.name}
                </h3>
                <p className="text-gray-600 text-sm mb-2">
                  {item.product.category}
                </p>
                <p className="text-lg font-semibold text-brand-600">
                  €{item.product.price.toFixed(2)} / Stück
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    updateQuantity(item.product.id, item.quantity - 1)
                  }
                  className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 transition-colors font-bold"
                >
                  −
                </button>
                <span className="text-lg font-semibold w-8 text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() =>
                    updateQuantity(item.product.id, item.quantity + 1)
                  }
                  className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 transition-colors font-bold"
                >
                  +
                </button>
              </div>

              {/* Subtotal */}
              <div className="text-right min-w-[100px]">
                <p className="text-xl font-bold text-gray-900">
                  €{(item.product.price * item.quantity).toFixed(2)}
                </p>
              </div>

              {/* Remove Button */}
              <button
                onClick={() => removeItem(item.product.id)}
                className="text-red-600 hover:text-red-700 transition-colors p-2"
                title="Entfernen"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="card p-6">
        <div className="flex justify-between items-center mb-6">
          <span className="text-2xl font-bold text-gray-900">Gesamt:</span>
          <span className="text-3xl font-bold text-brand-600">
            €{getTotalPrice().toFixed(2)}
          </span>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/")}
            className="btn-secondary flex-1"
          >
            Weiter einkaufen
          </button>
          <button onClick={handleCheckout} className="btn-primary flex-1">
            Zur Kasse
          </button>
        </div>
      </div>
    </div>
  );
}
