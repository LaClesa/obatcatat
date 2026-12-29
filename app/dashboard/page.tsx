import Link from "next/link";
import { AlertTriangle, PackageX, Clock, CheckCircle2, Inbox, PlusCircle } from "lucide-react";
import AlertBanner from "../components/AlertBanner";
import { listObat } from "../../src/lib/repositories/obat.repository";
import { computeStockStatuses } from "../../src/lib/stock";
import { env } from "../../src/lib/env";
import type { StockStatus } from "../../src/lib/types";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function renderStatusPill(status: StockStatus) {
  if (status.kedaluwarsa) {
    return (
      <span className="status-pill status-pill--danger">
        <AlertTriangle size={14} aria-hidden="true" />
        Kedaluwarsa
      </span>
    );
  }
  if (status.stokKritis) {
    return (
      <span className="status-pill status-pill--danger">
        <PackageX size={14} aria-hidden="true" />
        Stok Kritis
      </span>
    );
  }
  if (status.hampirKedaluwarsa) {
    return (
      <span className="status-pill status-pill--warning">
        <Clock size={14} aria-hidden="true" />
        Hampir Kedaluwarsa
      </span>
    );
  }
  return (
    <span className="status-pill status-pill--success">
      <CheckCircle2 size={14} aria-hidden="true" />
      Aman
    </span>
  );
}

export default function DashboardPage() {
  const obatList = listObat();
  const statuses = computeStockStatuses(obatList, {
    nearExpiryDays: env.nearExpiryDays,
    stokKritisRatio: env.stokKritisRatio,
  });

  const jumlahKedaluwarsa = statuses.filter((s) => s.kedaluwarsa).length;
  const jumlahStokKritis = statuses.filter((s) => s.stokKritis && !s.kedaluwarsa).length;
  const jumlahHampirKedaluwarsa = statuses.filter((s) => s.hampirKedaluwarsa && !s.kedaluwarsa).length;
  // A medicine can be both low on stock and near expiry, so "safe" is counted
  // directly rather than by subtracting the other rows.
  const jumlahAman = statuses.filter((s) => !s.kedaluwarsa && !s.stokKritis && !s.hampirKedaluwarsa).length;

  const summaryCards = [
    { label: "Kedaluwarsa", value: jumlahKedaluwarsa, color: "var(--danger)", icon: AlertTriangle },
    { label: "Stok Kritis", value: jumlahStokKritis, color: "var(--danger)", icon: PackageX },
    { label: "Hampir Kedaluwarsa", value: jumlahHampirKedaluwarsa, color: "var(--warning)", icon: Clock },
    { label: "Aman", value: jumlahAman, color: "var(--success)", icon: CheckCircle2 },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "var(--space-2)",
          marginBottom: "var(--space-3)",
        }}
      >
        <div>
          <h1 style={{ margin: 0, marginBottom: "var(--space-1)" }}>Dashboard</h1>
          <p className="form-hint" style={{ margin: 0 }}>
            Ringkasan stok obat puskesmas per {formatTanggal(new Date().toISOString().slice(0, 10))}.
          </p>
        </div>
        <Link href="/obat" className="btn">
          <PlusCircle size={18} aria-hidden="true" />
          Catat Transaksi Baru
        </Link>
      </div>

      <AlertBanner statuses={statuses} />

      <section>
        <h2>Ringkasan Stok</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-3)",
            marginBottom: "var(--space-3)",
          }}
        >
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  padding: "var(--space-3)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-1)",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-1)",
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: "var(--text-xs)",
                    color: "var(--muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                  }}
                >
                  <Icon size={14} aria-hidden="true" style={{ color: card.color }} />
                  {card.label}
                </span>
                <span className="figure" style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: card.color }}>
                  {card.value}
                </span>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted)" }}>item</span>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          Semua Obat
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-xs)",
              color: "var(--muted)",
              fontWeight: 400,
            }}
          >
            {statuses.length} item
          </span>
        </h2>
        {statuses.length === 0 ? (
          <p className="form-hint" style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
            <Inbox size={16} aria-hidden="true" />
            Belum ada data obat. Tambahkan data melalui halaman Daftar Obat.
          </p>
        ) : (
          <table className="register-table">
            <thead>
              <tr>
                <th>Kode Obat</th>
                <th>Nama Obat</th>
                <th>Satuan</th>
                <th>Sisa Stok</th>
                <th>Stok Minimum</th>
                <th>Tgl. Kedaluwarsa</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {statuses.map((status) => (
                <tr key={status.obatId}>
                  <td className="mono">
                    <Link href={`/obat/${status.obatId}/kartu-stok`}>{status.kodeObat}</Link>
                  </td>
                  <td>{status.namaObat}</td>
                  <td>{status.satuan}</td>
                  <td className="figure">{status.sisaStok}</td>
                  <td className="figure">{status.stokMinimum}</td>
                  <td className="mono">{formatTanggal(status.tanggalKedaluwarsa)}</td>
                  <td>{renderStatusPill(status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
