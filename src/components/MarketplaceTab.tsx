import React, { useState, useEffect } from "react";
import { ShoppingBag, Tag, Star, Package, ChevronRight, CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import { Product, UserProfile } from "../types";

interface MarketplaceTabProps {
  userProfile: UserProfile | null;
  onCoinsUpdate: (newBalance: number) => void;
  onSwitchTab: (tab: string) => void;
}

export default function MarketplaceTab({
  userProfile,
  onCoinsUpdate,
  onSwitchTab
}: MarketplaceTabProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [checkoutSuccess, setCheckoutSuccess] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Listing creation simulation
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/marketplace/products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBuy = async (productId: string) => {
    if (!userProfile) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setCheckoutError("");
    setCheckoutSuccess("");

    if (userProfile.coinBalance < prod.priceInCoins) {
      setCheckoutError(`Insufficient coins! This item requires 🪙 ${prod.priceInCoins} Coins.`);
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch("/api/marketplace/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onCoinsUpdate(data.newBalance);
        setCheckoutSuccess(`Your order for "${prod.name}" has been placed successfully! 🪙 ${prod.priceInCoins} Coins deducted from wallet. Tracking code is active.`);
        // Refresh products list to update stocks
        await fetchProducts();
        setSelectedProduct(null);
      } else {
        setCheckoutError(data.error || "Purchase failed.");
      }
    } catch (err) {
      console.error(err);
      setCheckoutError("Connection failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const pr = Number(newProdPrice);
    const newProd: Product = {
      id: "prod_" + Math.random(),
      name: newProdName,
      price: pr,
      priceInCoins: Math.floor(pr * 100),
      image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=300",
      category: "Creator Merchandise",
      rating: 5.0,
      reviewsCount: 1,
      description: newProdDesc || "Original creator handicraft directly listed on NepLive+.",
      author: userProfile?.fullName || "Aayush Shrestha",
      stock: 5
    };

    setProducts(prev => [newProd, ...prev]);
    setShowAddModal(false);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdDesc("");
  };

  const categories = ["All", "Organic & Cultural", "Creator Merchandise"];

  const filteredProducts = activeCategory === "All"
    ? products
    : products.filter((p) => p.category === activeCategory);

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Product list grid */}
      <div className="flex-1 space-y-6">
        {/* Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-rose-500" /> NepLive+ Creator Bazaar
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Browse hand-woven Nepali Dhaka Topis, organic Himalayan teas, and exclusive creator goods.
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-nepal-red hover:bg-rose-700 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer w-full md:w-auto justify-center"
            >
              <Plus className="w-4 h-4" /> List Product
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-semibold py-1.5 px-3 rounded-full shrink-0 transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-nepal-red text-white"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              onClick={() => {
                setSelectedProduct(prod);
                setCheckoutError("");
                setCheckoutSuccess("");
              }}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 cursor-pointer transition-all flex flex-col"
            >
              <div className="aspect-video bg-slate-950 relative overflow-hidden flex items-center justify-center">
                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                {prod.stock < 10 && (
                  <span className="absolute bottom-2 right-2 bg-rose-950/80 text-rose-400 border border-rose-900/40 text-[9px] font-black px-1.5 py-0.5 rounded">
                    Low Stock: {prod.stock} left
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Tag className="w-3 h-3 text-rose-500" />
                    <span>{prod.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{prod.name}</h4>
                  <div className="flex items-center gap-1 mt-1 text-[10px]">
                    <Star className="w-3.5 h-3.5 fill-current text-yellow-400" />
                    <span className="text-slate-200 font-bold">{prod.rating}</span>
                    <span className="text-slate-500 font-medium">({prod.reviewsCount} reviews)</span>
                  </div>
                </div>

                <div className="border-t border-slate-800/60 pt-2.5 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Coins Price</span>
                  <div className="text-right">
                    <span className="text-xs font-black text-gold-accent">🪙 {prod.priceInCoins}</span>
                    <p className="text-[9px] text-slate-500">${prod.price}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side checkout drawer */}
      <div className="w-full lg:w-[350px] shrink-0">
        {selectedProduct ? (
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Product Checkout</h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <div className="aspect-video bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
              </div>

              <div>
                <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">{selectedProduct.category}</span>
                <h4 className="text-xs font-bold text-white mt-1">{selectedProduct.name}</h4>
                <p className="text-[10px] text-slate-500 mt-1">Merchant: {selectedProduct.author}</p>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {selectedProduct.description}
              </p>

              <div className="bg-slate-950 p-3.5 border border-slate-800/80 rounded-2xl flex justify-between items-center text-xs">
                <span className="text-slate-400">Debit Total</span>
                <div className="text-right">
                  <span className="text-sm font-black text-gold-accent">🪙 {selectedProduct.priceInCoins} Coins</span>
                  <p className="text-[10px] text-slate-500">Includes secure air delivery</p>
                </div>
              </div>

              {checkoutSuccess && (
                <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-[11px] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{checkoutSuccess}</span>
                </div>
              )}

              {checkoutError && (
                <div className="bg-red-950/50 border border-red-900 text-red-300 p-3 rounded-xl text-[11px] flex flex-col gap-2">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                    <span>{checkoutError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchTab("wallet")}
                    className="text-left font-bold text-rose-400 hover:underline"
                  >
                    Go to Coin Shop ➔
                  </button>
                </div>
              )}

              <button
                onClick={() => handleBuy(selectedProduct.id)}
                disabled={isProcessing || selectedProduct.stock === 0}
                className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-extrabold py-3 rounded-xl text-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Package className="w-4 h-4" />
                {isProcessing ? "Validating security tunnel..." : selectedProduct.stock === 0 ? "Out of Stock" : "Place Order with Coins"}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center text-slate-500">
            <ShoppingBag className="w-12 h-12 text-slate-800 mx-auto mb-2" />
            <h4 className="font-bold text-white text-xs">Bazaar Checkout</h4>
            <p className="text-[11px] max-w-xs mt-1 mx-auto">Select a cultural product to inspect detail parameters, shipping policies, and buy using coins.</p>
          </div>
        )}
      </div>

      {/* Listing Creation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">List New Merchandise</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold border border-slate-800 px-2 py-1 rounded"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Handmade Palpali Dhaka Topi"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">Price Tag (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 15.00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  placeholder="Provide materials, shipping, and source guidelines..."
                  className="w-full h-20 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-bold py-3 rounded-xl text-xs transition-all"
              >
                List Item Live
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
