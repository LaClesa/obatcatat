"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/obat", label: "Daftar Obat" },
  { href: "/laporan", label: "Laporan" },
];

export default function Sidebar() {
  const pathname = usePathname() ?? "";

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="sidebar__title">ObatCatat</div>
        <div className="sidebar__subtitle">Kartu Stok Puskesmas</div>
      </div>
      <nav className="sidebar__nav" aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => {
          // /obat/123/kartu-stok should still highlight "Daftar Obat".
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar__nav-link${isActive ? " sidebar__nav-link--active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
