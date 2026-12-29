"use client";

import { useEffect, useState, type ReactNode } from "react";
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
          <span
            className={`offline-indicator ${isOnline ? "offline-indicator--online" : "offline-indicator--offline"}`}
            role="status"
          >
            <span className="offline-indicator__dot" aria-hidden="true" />
            {isOnline ? "Tersambung" : "Mode luring \u2014 perubahan akan disinkronkan saat kembali tersambung"}
          </span>
        </div>
        <main className="workspace__content">{children}</main>
      </div>
    </div>
  );
}
