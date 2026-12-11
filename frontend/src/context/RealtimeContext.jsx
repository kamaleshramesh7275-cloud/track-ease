import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const RealtimeContext = createContext(null);

export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [lastSync, setLastSync] = useState(Date.now());

  useEffect(() => {
    if (!user) return;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined;
    const socket = io(socketUrl, { withCredentials: true });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("stock:updated", () => setLastSync(Date.now()));
    socket.on("forecast:ready", () => setLastSync(Date.now()));
    socket.on("alert:new", ({ alert }) => {
      if (alert) setLiveAlerts((prev) => [alert, ...prev].slice(0, 10));
      setLastSync(Date.now());
    });

    return () => socket.disconnect();
  }, [user]);

  return (
    <RealtimeContext.Provider value={{ connected, liveAlerts, lastSync }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
