import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useRealtime } from "../context/RealtimeContext.jsx";

export default function Movements() {
  const { lastSync } = useRealtime();
  const [movements, setMovements] = useState([]);

  useEffect(() => {
    api.getMovements().then((res) => setMovements(res.movements)).catch(() => {});
  }, [lastSync]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Stock Movements</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">User</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {movements.map((m) => (
              <tr key={m._id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 text-xs text-slate-400">
                  {new Date(m.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 font-medium text-slate-200">
                  {m.product?.name || "Deleted"} ({m.product?.sku || "-"})
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      m.type === "IN"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : m.type === "OUT"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-sky-500/20 text-sky-300"
                    }`}
                  >
                    {m.type}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono">{m.quantity}</td>
                <td className="px-4 py-3 text-slate-400">{m.reason || "—"}</td>
                <td className="px-4 py-3 text-slate-400">{m.performedBy?.name || "System"}</td>
              </tr>
            ))}
            {movements.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500 text-xs">
                  No stock movements recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
