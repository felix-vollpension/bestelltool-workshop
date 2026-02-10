import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { Product } from "../types";
import { useCartStore } from "../store/cartStore";

type ProductTypeFilter = "backwerk" | "merch";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productTypeFilter, setProductTypeFilter] = useState<ProductTypeFilter>("backwerk");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    // Reset category filter when switching product type
    setSelectedCategory(null);
  }, [productTypeFilter]);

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

  // Filter products by type
  const typeFilteredProducts = products.filter(
    (p) => (p.product_type || "backwerk") === productTypeFilter
  );

  // Get unique categories for current product type
  const categories = Array.from(
    new Set(typeFilteredProducts.map((p) => p.category).filter(Boolean))
  ) as string[];

  // Filter by category
  const filteredProducts = selectedCategory
    ? typeFilteredProducts.filter((p) => p.category === selectedCategory)
    : typeFilteredProducts;

  const handleAddToCart = (product: Product) => {
    addItem(product);
    // Visual Feedback
    const button = document.getElementById(`add-${product.id}`);
    if (button) {
      button.textContent = "Hinzugefuegt!";
      setTimeout(() => {
        button.textContent = "In den Warenkorb";
      }, 1500);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="text-xl text-gray-600">Lade Produkte...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Produkte</h1>
          <p className="text-sm text-gray-500">
            {filteredProducts.length} {productTypeFilter === "backwerk" ? "Backwaren" : "Artikel"} verfuegbar
          </p>
        </div>

        {/* Product Type Toggle */}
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
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3 w-40">
                Aktion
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
                      <Link
                        to={`/product/${product.id}`}
                        className="font-medium text-gray-900 hover:text-primary-600"
                      >
                        {product.name}
                      </Link>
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
                  <span className="font-medium text-gray-900">
                    {product.price.toFixed(2)} EUR
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    id={`add-${product.id}`}
                    onClick={() => handleAddToCart(product)}
                    className="px-3 py-1 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded transition-colors"
                  >
                    + Warenkorb
                  </button>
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
  );
}
