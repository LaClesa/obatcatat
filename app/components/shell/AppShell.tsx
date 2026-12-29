"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Wifi, WifiOff, Building2 } from "lucide-react";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: ReactNode }) {
  // Default true to match server-rendered markup; the real state lands
  // right after mount via the effect below, before the user can act on it.
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="workspace">
        <div className="workspace__status-bar">
          <div className="workspace__status-bar-inner">
            <span className="workspace__context">
              <Building2 size={16} aria-hidden="true" />
              UPTD Puskesmas Mekar Jaya
            </span>
            <span
              className={`offline-indicator ${isOnline ? "offline-indicator--online" : "offline-indicator--offline"}`}
              role="status"
            >
              {isOnline ? (
                <Wifi size={14} aria-hidden="true" />
              ) : (
                <WifiOff size={14} aria-hidden="true" />
              )}
              {isOnline ? "Tersambung" : "Mode luring \u2014 perubahan akan disinkronkan saat kembali tersambung"}
            </span>
          </div>
        </div>
        <main className="workspace__content">{children}</main>
      </div>
    </div>
  );
}
