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
    <div>
      {/* Hero Section */}
      <div className="relative h-[500px] overflow-hidden">
        <img
          src="https://backademie.imgix.net/2024/02/vr3H17EH-Tortenkarton.jpeg?fit=scale&fm=pjpg&h=1425&ixlib=php-3.3.1&w=1900&wpsize=x-large&s=16ddc80d62555e923ed285ff48e180e4"
          alt="Tortenkarton"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30" />
        <div className="relative h-full flex items-center justify-center px-4">
          <div className="text-center text-white max-w-4xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              {productTypeFilter === "backwerk"
                ? "Omas Backkunst fuer Sie!"
                : "Vollpension Merchandising"}
              <div className="h-2 bg-primary-500 mt-2 mx-auto w-[300px] md:w-[400px]"></div>
            </h1>
            <p className="text-lg md:text-xl leading-relaxed">
              {productTypeFilter === "backwerk"
                ? "Alle Vollpension-Torten werden von unseren Backomas und -opas nach deren Familienrezepten handgebacken."
                : "Nehmen Sie ein Stueck Vollpension mit nach Hause - unsere exklusiven Merchandise-Artikel."}
            </p>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Product Type Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg bg-gray-100 p-1">
            <button
              onClick={() => setProductTypeFilter("backwerk")}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                productTypeFilter === "backwerk"
                  ? "bg-brand-600 text-white shadow"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              Backwerk
            </button>
            <button
              onClick={() => setProductTypeFilter("merch")}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                productTypeFilter === "merch"
                  ? "bg-brand-600 text-white shadow"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              Merchandising
            </button>
          </div>
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="flex justify-center gap-3 mb-8 flex-wrap">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedCategory === null
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Alle
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category
                    ? "bg-primary-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="card hover:shadow-lg transition-shadow"
            >
              <Link to={`/product/${product.id}`}>
                <div className="aspect-square overflow-hidden bg-gray-100">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                      {productTypeFilter === "backwerk" ? "&#127856;" : "&#128085;"}
                    </div>
                  )}
                </div>
              </Link>

              <div className="p-6">
                <div className="mb-2">
                  <span className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
                    {product.category}
                  </span>
                </div>

                <Link to={`/product/${product.id}`}>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-brand-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>

                <p className="text-gray-600 mb-4 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-brand-600">
                    {product.price.toFixed(2)} EUR
                  </span>

                  <button
                    id={`add-${product.id}`}
                    onClick={() => handleAddToCart(product)}
                    className="btn-primary text-sm"
                  >
                    In den Warenkorb
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">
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
