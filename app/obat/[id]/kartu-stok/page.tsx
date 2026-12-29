import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import AlertBanner from "../../../components/AlertBanner";
import { getObatById } from "../../../../src/lib/repositories/obat.repository";
import { listTransaksiByObatId } from "../../../../src/lib/repositories/transaksi.repository";
import { computeStockStatus } from "../../../../src/lib/stock";
import { env } from "../../../../src/lib/env";
import type { StockStatus } from "../../../../src/lib/types";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function parseId(raw: string): number {
  const id = Number.parseInt(raw, 10);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }
  return id;
}

function statusBadge(status: StockStatus): { label: string; color: string; background: string; border: string } {
  if (status.kedaluwarsa) {
    return { label: "Kedaluwarsa", color: "#B42318", background: "#FEE4E2", border: "#FDA29B" };
  }
  if (status.stokKritis) {
    return { label: "Stok Kritis", color: "#B54708", background: "#FFFAEB", border: "#FEC84B" };
  }
  if (status.hampirKedaluwarsa) {
    return { label: "Hampir Kedaluwarsa", color: "#854D0E", background: "#FEFBE8", border: "#FDE272" };
  }
  return { label: "Aman", color: "#067647", background: "#ECFDF3", border: "#ABEFC6" };
}

const styles: Record<string, CSSProperties> = {
  page: { padding: "24px", maxWidth: "1100px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "16px" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" },
  titleGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  title: { fontFamily: "var(--font-plus-jakarta-sans)", fontSize: "24px", fontWeight: 700, color: "#122534", margin: 0 },
  subtitle: { fontFamily: "var(--font-noto-sans)", fontSize: "14px", color: "#4C6271", margin: 0 },
  badge: {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: 600,
    fontFamily: "var(--font-noto-sans)",
    width: "fit-content",
  },
  primaryButton: {
    background: "#1B4E78",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "4px",
    padding: "10px 16px",
    fontFamily: "var(--font-plus-jakarta-sans)",
    fontWeight: 600,
    fontSize: "14px",
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  card: { background: "#FFFFFF", border: "1px solid #CFDAE1", borderRadius: "4px", padding: "20px" },
  detailGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px 24px", margin: 0 },
  detailItem: { display: "flex", flexDirection: "column", gap: "4px" },
  detailLabel: {
    margin: 0,
    fontSize: "12px",
    color: "#4C6271",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    fontFamily: "var(--font-noto-sans)",
  },
  detailValue: { margin: 0, fontSize: "15px", color: "#122534", fontFamily: "var(--font-noto-sans)", fontWeight: 600 },
  mono: { fontFamily: "var(--font-jetbrains-mono)" },
  tableCard: { background: "#FFFFFF", border: "1px solid #CFDAE1", borderRadius: "4px", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-noto-sans)", fontSize: "14px" },
  th: {
    textAlign: "left",
    padding: "10px 12px",
    borderBottom: "2px solid #CFDAE1",
    color: "#4C6271",
    fontWeight: 600,
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  thRight: {
    textAlign: "right",
    padding: "10px 12px",
    borderBottom: "2px solid #CFDAE1",
    color: "#4C6271",
    fontWeight: 600,
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  td: { padding: "10px 12px", borderBottom: "1px solid #CFDAE1", color: "#122534" },
  tdRight: { padding: "10px 12px", borderBottom: "1px solid #CFDAE1", color: "#122534", textAlign: "right" },
  emptyCell: { textAlign: "center", padding: "24px 12px", color: "#4C6271", fontFamily: "var(--font-noto-sans)" },
};

export default function KartuStokPage({ params }: { params: { id: string } }) {
  const id = parseId(params.id);
  const obat = getObatById(id);
  if (!obat) {
    notFound();
  }

  const transaksi = listTransaksiByObatId(id);
  const status = computeStockStatus(obat, {
    nearExpiryDays: env.nearExpiryDays,
    stokKritisRatio: env.stokKritisRatio,
  });
  const badge = statusBadge(status);

  return (
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <div style={styles.titleGroup}>
          <h1 style={styles.title}>Kartu Stok</h1>
          <p style={styles.subtitle}>{obat.namaObat}</p>
          <span
            style={{
              ...styles.badge,
              color: badge.color,
              background: badge.background,
              border: `1px solid ${badge.border}`,
            }}
          >
            {badge.label}
          </span>
        </div>
        <Link href={`/obat/${obat.id}/transaksi/baru`} style={styles.primaryButton}>
          + Catat Transaksi
        </Link>
      </div>

      <AlertBanner statuses={[status]} />

      <section style={styles.card}>
        <dl style={styles.detailGrid}>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Nama Obat</dt>
            <dd style={styles.detailValue}>{obat.namaObat}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Kode Obat</dt>
            <dd style={{ ...styles.detailValue, ...styles.mono }}>{obat.kodeObat}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Satuan</dt>
            <dd style={styles.detailValue}>{obat.satuan}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Satuan Kemasan</dt>
            <dd style={styles.detailValue}>{obat.satuanKemasan}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>No. Batch</dt>
            <dd style={{ ...styles.detailValue, ...styles.mono }}>{obat.batch}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Tanggal Kedaluwarsa</dt>
            <dd style={{ ...styles.detailValue, ...styles.mono }}>{formatTanggal(obat.tanggalKedaluwarsa)}</dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Stok Minimum</dt>
            <dd style={{ ...styles.detailValue, ...styles.mono }}>
              {obat.stokMinimum} {obat.satuan}
            </dd>
          </div>
          <div style={styles.detailItem}>
            <dt style={styles.detailLabel}>Sisa Stok Saat Ini</dt>
            <dd style={{ ...styles.detailValue, ...styles.mono }}>
              {obat.sisaStok} {obat.satuan}
            </dd>
          </div>
        </dl>
      </section>

      <section style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Tanggal</th>
              <th style={styles.th}>Keterangan</th>
              <th style={styles.thRight}>Jumlah Masuk</th>
              <th style={styles.thRight}>Jumlah Keluar</th>
              <th style={styles.thRight}>Sisa Stok</th>
              <th style={styles.th}>Paraf</th>
            </tr>
          </thead>
          <tbody>
            {transaksi.length === 0 ? (
              <tr>
                <td colSpan={6} style={styles.emptyCell}>
                  Belum ada transaksi tercatat.
                </td>
              </tr>
            ) : (
              transaksi.map((item) => (
                <tr key={item.id}>
                  <td style={{ ...styles.td, ...styles.mono }}>{formatTanggal(item.tanggal)}</td>
                  <td style={styles.td}>{item.keterangan}</td>
                  <td style={{ ...styles.tdRight, ...styles.mono }}>{item.jumlahMasuk > 0 ? item.jumlahMasuk : "-"}</td>
                  <td style={{ ...styles.tdRight, ...styles.mono }}>{item.jumlahKeluar > 0 ? item.jumlahKeluar : "-"}</td>
                  <td style={{ ...styles.tdRight, ...styles.mono }}>{item.sisaStok}</td>
                  <td style={styles.td}>{item.paraf}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
