import { useEffect, useState } from "react";
import { AlertTriangle, Boxes, DollarSign, Layers, CheckCircle2 } from "lucide-react";
import { api } from "../services/api.js";
import { useRealtime } from "../context/RealtimeContext.jsx";

export default function Dashboard() {
  const { lastSync } = useRealtime();
  const [summary, setSummary] = useState(null);

  async function load() {
    try {
      const data = await api.getAnalyticsSummary();
      setSummary(data);
    } catch {
      // handled silently
    }
  }

  useEffect(() => {
    load();
  }, [lastSync]);

  async function resolveAlert(id) {
    await api.resolveAlert(id);
    load();
  }

  if (!summary) {
    return <div className="text-slate-400 text-sm">Loading dashboard...</div>;
  }

  const cards = [
    { label: "Total SKUs", value: summary.kpis.totalSkus, icon: Boxes, color: "text-indigo-400" },
    { label: "Total Units", value: summary.kpis.totalUnits, icon: Layers, color: "text-sky-400" },
    {
      label: "Inventory Value",
      value: `$${summary.kpis.totalValue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-400",
    },
    {
      label: "Low Stock Alerts",
      value: summary.kpis.lowStockCount,
      icon: AlertTriangle,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-slate-100">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-3">Active Stock Alerts</h2>
          {summary.recentAlerts.length === 0 ? (
            <p className="text-xs text-slate-500">All stock levels look healthy.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.recentAlerts.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-800/60 border border-slate-700/60"
                >
                  <div>
                    <div className="text-xs font-semibold text-amber-300">{a.type}</div>
                    <div className="text-sm text-slate-200">{a.message}</div>
                  </div>
                  <button
                    onClick={() => resolveAlert(a._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-700"
                    title="Resolve alert"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-3">Category Breakdown</h2>
          {summary.categories.length === 0 ? (
            <p className="text-xs text-slate-500">No inventory categories yet.</p>
          ) : (
            <div className="space-y-2">
              {summary.categories.map((c) => (
                <div
                  key={c.category}
                  className="flex items-center justify-between text-sm py-2 border-b border-slate-800 last:border-0"
                >
                  <span className="text-slate-200 font-medium">{c.category}</span>
                  <span className="text-slate-400 text-xs">
                    {c.skus} SKUs · {c.units} units · ${c.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
