import { useEffect, useState } from "react";
import { Plus, Search, ArrowUpDown, Trash2 } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useRealtime } from "../context/RealtimeContext.jsx";
import ProductFormModal from "../components/ProductFormModal.jsx";
import StockAdjustModal from "../components/StockAdjustModal.jsx";

export default function Inventory() {
  const { user } = useAuth();
  const { lastSync } = useRealtime();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [adjustProduct, setAdjustProduct] = useState(null);

  const canManage = user?.role === "admin" || user?.role === "manager";

  async function load() {
    const res = await api.getProducts(search ? { search } : {});
    setProducts(res.products);
  }

  useEffect(() => {
    load();
  }, [search, lastSync]);

  async function handleDelete(id) {
    await api.deleteProduct(id);
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              placeholder="Search SKU or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm"
            />
          </div>
          {canManage && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Reorder Pt</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((p) => {
              const low = p.quantity <= p.reorderPoint;
              return (
                <tr key={p._id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-300">{p.sku}</td>
                  <td className="px-4 py-3 font-medium text-slate-100">{p.name}</td>
                  <td className="px-4 py-3 text-slate-400">{p.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        low
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {p.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{p.reorderPoint}</td>
                  <td className="px-4 py-3 text-slate-200">${p.unitPrice.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => setAdjustProduct(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" /> Adjust
                    </button>
                    {canManage && (
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-slate-500 text-xs">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <ProductFormModal onClose={() => setShowCreate(false)} onSaved={load} />
      )}
      {adjustProduct && (
        <StockAdjustModal
          product={adjustProduct}
          onClose={() => setAdjustProduct(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
