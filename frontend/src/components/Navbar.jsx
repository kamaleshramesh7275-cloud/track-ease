import { Package, Radio, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useRealtime } from "../context/RealtimeContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useRealtime();

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/80 backdrop-blur px-6 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
          <Package className="w-5 h-5" />
        </div>
        <span className="font-bold tracking-tight text-slate-100">TRACK EASE</span>
        <span className="text-xs text-slate-400 hidden sm:inline">
          Smart Inventory & Trend Prediction
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700">
          <Radio className={`w-3.5 h-3.5 ${connected ? "text-emerald-400" : "text-slate-500"}`} />
          <span className={connected ? "text-emerald-300" : "text-slate-400"}>
            {connected ? "Live" : "Offline"}
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-200">{user.name}</div>
              <div className="text-[11px] uppercase tracking-wider text-indigo-400">
                {user.role}
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
