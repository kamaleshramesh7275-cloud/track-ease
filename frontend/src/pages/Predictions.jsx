import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useRealtime } from "../context/RealtimeContext.jsx";

export default function Predictions() {
  const { user } = useAuth();
  const { lastSync } = useRealtime();
  const [products, setProducts] = useState([]);
  const [forecasts, setForecasts] = useState([]);
  const [generatingId, setGeneratingId] = useState(null);

  const canForecast = user?.role === "admin" || user?.role === "manager";

  async function load() {
    const [pRes, fRes] = await Promise.all([api.getProducts(), api.getForecasts()]);
    setProducts(pRes.products);
    setForecasts(fRes.forecasts);
  }

  useEffect(() => {
    load();
  }, [lastSync]);

  async function handleGenerate(productId) {
    setGeneratingId(productId);
    try {
      await api.generateForecast(productId);
      await load();
    } finally {
      setGeneratingId(null);
    }
  }

  function trendBadge(dir) {
    if (dir === "RISING")
      return (
        <span className="inline-flex items-center gap-1 text-xs text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-full">
          <TrendingUp className="w-3 h-3" /> Rising
        </span>
      );
    if (dir === "DECLINING")
      return (
        <span className="inline-flex items-center gap-1 text-xs text-sky-300 bg-sky-500/20 px-2 py-0.5 rounded-full">
          <TrendingDown className="w-3 h-3" /> Declining
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-300 bg-slate-700 px-2 py-0.5 rounded-full">
        <Minus className="w-3 h-3" /> Stable
      </span>
    );
  }

  const forecastByProduct = Object.fromEntries(
    forecasts.map((f) => [f.product?._id, f])
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Trend Predictions</h1>
        <p className="text-xs text-slate-400">
          Statistical burn-rate analysis enriched with Gemini AI restock insights.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {products.map((p) => {
          const f = forecastByProduct[p._id];
          return (
            <div key={p._id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-indigo-400">{p.sku}</div>
                  <div className="text-base font-semibold text-slate-100">{p.name}</div>
                  <div className="text-xs text-slate-400">
                    Current Stock: {p.quantity} · Reorder Pt: {p.reorderPoint}
                  </div>
                </div>
                {canForecast && (
                  <button
                    onClick={() => handleGenerate(p._id)}
                    disabled={generatingId === p._id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {generatingId === p._id ? "Analyzing..." : "Predict"}
                  </button>
                )}
              </div>

              {f ? (
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {trendBadge(f.trendDirection)}
                    <span className="text-slate-300">Burn: {f.avgDailyBurn}/day</span>
                    <span className="text-slate-300">30d Demand: {f.predictedDemand30d}</span>
                    <span className="text-emerald-300 font-medium">
                      Reorder: {f.recommendedReorderQty} units
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-800/60 p-3 rounded-lg">
                    {f.aiSummary}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-800">
                  No forecast generated yet.
                </p>
              )}
            </div>
          );
        })}
        {products.length === 0 && (
          <p className="text-sm text-slate-500">Add products in Inventory to run predictions.</p>
        )}
      </div>
    </div>
  );
}
