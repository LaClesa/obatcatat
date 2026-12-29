import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ClipboardList,
  PackageSearch,
  PlusCircle,
  Search,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { listObat } from "../../src/lib/repositories/obat.repository";
import { computeStockStatuses } from "../../src/lib/stock";
import { env } from "../../src/lib/env";
import type { StockStatus } from "../../src/lib/types";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function statusBadge(status: StockStatus): {
  label: string;
  tone: "danger" | "warning" | "success";
  Icon: LucideIcon;
} {
  if (status.kedaluwarsa) {
    return { label: "Kedaluwarsa", tone: "danger", Icon: AlertTriangle };
  }
  if (status.stokKritis) {
    return { label: "Stok Kritis", tone: "warning", Icon: AlertCircle };
  }
  if (status.hampirKedaluwarsa) {
    return { label: "Hampir Kedaluwarsa", tone: "warning", Icon: Clock };
  }
  return { label: "Aman", tone: "success", Icon: CheckCircle2 };
}

export default function ObatPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  const search = searchParams.search?.trim() || undefined;
  const obatList = listObat(search);
  const statuses = computeStockStatuses(obatList, {
    nearExpiryDays: env.nearExpiryDays,
    stokKritisRatio: env.stokKritisRatio,
  });
  const statusByObatId = new Map(statuses.map((status) => [status.obatId, status]));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <div>
        <h1>Daftar Obat</h1>
        <p style={{ color: "var(--muted)", fontSize: "var(--text-xs)", margin: "var(--space-1) 0 0" }}>
          Data induk obat beserta status stok dan kedaluwarsa
        </p>
      </div>

      <form
        action="/obat"
        method="GET"
        style={{ display: "flex", gap: "var(--space-2)", alignItems: "flex-end", flexWrap: "wrap" }}
      >
        <div className="form-field" style={{ flex: "1 1 240px", maxWidth: "360px" }}>
          <label htmlFor="search">Cari Obat</label>
          <input
            id="search"
            type="search"
            name="search"
            defaultValue={search ?? ""}
            placeholder="Cari nama atau kode obat"
          />
        </div>
        <button type="submit" className="btn">
          <Search size={16} /> Cari
        </button>
        {search ? (
          <Link href="/obat" className="btn btn--plain">
            <X size={16} /> Reset
          </Link>
        ) : null}
      </form>

      <p style={{ color: "var(--muted)", fontSize: "var(--text-xs)", margin: 0 }}>
        {search
          ? `Menampilkan ${obatList.length} obat untuk pencarian "${search}"`
          : `Menampilkan ${obatList.length} obat`}
      </p>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <table className="register-table">
          <thead>
            <tr>
              <th>Kode Obat</th>
              <th>Nama Obat</th>
              <th>Satuan</th>
              <th>Batch</th>
              <th>Kedaluwarsa</th>
              <th style={{ textAlign: "right" }}>Sisa Stok</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {obatList.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "var(--space-4) var(--space-2)", color: "var(--muted)" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-1)" }}>
                    <PackageSearch size={32} />
                    <span>{search ? "Tidak ada obat yang cocok dengan pencarian." : "Belum ada data obat."}</span>
                  </div>
                </td>
              </tr>
            ) : (
              obatList.map((obat) => {
                const status = statusByObatId.get(obat.id);
                const badge = status ? statusBadge(status) : null;
                return (
                  <tr key={obat.id}>
                    <td className="mono">{obat.kodeObat}</td>
                    <td>{obat.namaObat}</td>
                    <td>{obat.satuan}</td>
                    <td className="mono">{obat.batch}</td>
                    <td className="mono">{formatTanggal(obat.tanggalKedaluwarsa)}</td>
                    <td className="figure" style={{ textAlign: "right", fontWeight: 700 }}>
                      {obat.sisaStok} <span style={{ color: "var(--muted)", fontWeight: 400 }}>{obat.satuan}</span>
                    </td>
                    <td>
                      {badge ? (
                        <span className={`status-pill status-pill--${badge.tone}`}>
                          <badge.Icon size={14} /> {badge.label}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <Link
                        href={`/obat/${obat.id}/kartu-stok`}
                        style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1)", color: "var(--accent)" }}
                      >
                        <ClipboardList size={14} /> Kartu Stok
                      </Link>
                      {" \u00b7 "}
                      <Link
                        href={`/obat/${obat.id}/transaksi/baru`}
                        style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1)", color: "var(--accent)" }}
                      >
                        <PlusCircle size={14} /> Catat Transaksi
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
