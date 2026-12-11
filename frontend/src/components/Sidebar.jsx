import { NavLink } from "react-router-dom";
import { LayoutDashboard, Boxes, ArrowLeftRight, TrendingUp, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Sidebar() {
  const { user } = useAuth();

  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/inventory", label: "Inventory", icon: Boxes },
    { to: "/movements", label: "Stock Movements", icon: ArrowLeftRight },
    { to: "/predictions", label: "Trend Predictions", icon: TrendingUp },
  ];

  if (user?.role === "admin" || user?.role === "manager") {
    links.push({ to: "/users", label: "Team & Roles", icon: Users });
  }

  return (
    <aside className="w-56 border-r border-slate-800 bg-slate-900/50 p-4 hidden md:flex flex-col gap-1">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
              isActive
                ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/70"
            }`
          }
        >
          <Icon className="w-4 h-4" />
          {label}
        </NavLink>
      ))}
    </aside>
  );
}
