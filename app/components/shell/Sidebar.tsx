"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Pill, FileText, Stethoscope, type LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/obat", label: "Daftar Obat", icon: Pill },
  { href: "/laporan", label: "Laporan", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname() ?? "";

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="sidebar__title" style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
          <Stethoscope size={20} aria-hidden="true" />
          ObatCatat
        </div>
        <div className="sidebar__subtitle">Kartu Stok Puskesmas</div>
      </div>
      <nav className="sidebar__nav" aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => {
          // /obat/123/kartu-stok should still highlight "Daftar Obat".
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar__nav-link${isActive ? " sidebar__nav-link--active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
