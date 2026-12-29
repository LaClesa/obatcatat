import Link from "next/link";
import type { CSSProperties } from "react";
import { listObat } from "../../src/lib/repositories/obat.repository";
import { computeStockStatuses } from "../../src/lib/stock";
import { env } from "../../src/lib/env";
import type { StockStatus } from "../../src/lib/types";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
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
  page: { padding: "24px", maxWidth: "1100px", margin: "0 auto", width: "100%" },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  title: { fontFamily: "var(--font-plus-jakarta-sans)", fontSize: "24px", fontWeight: 700, color: "#122534", margin: 0 },
  subtitle: { fontFamily: "var(--font-noto-sans)", fontSize: "14px", color: "#4C6271", margin: "4px 0 0" },
  searchForm: { display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" },
  input: {
    padding: "10px 12px",
    border: "1px solid #CFDAE1",
    borderRadius: "4px",
    fontFamily: "var(--font-noto-sans)",
    fontSize: "14px",
    color: "#122534",
    minWidth: "240px",
    background: "#FFFFFF",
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
    cursor: "pointer",
  },
  resetLink: { color: "#4C6271", fontFamily: "var(--font-noto-sans)", fontSize: "14px", textDecoration: "underline" },
  card: { background: "#FFFFFF", border: "1px solid #CFDAE1", borderRadius: "4px", overflow: "hidden" },
  resultCount: { fontFamily: "var(--font-noto-sans)", fontSize: "13px", color: "#4C6271", margin: "0 0 12px" },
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
  mono: { fontFamily: "var(--font-jetbrains-mono)" },
  emptyCell: { textAlign: "center", padding: "24px 12px", color: "#4C6271", fontFamily: "var(--font-noto-sans)" },
  actionLink: { color: "#1B4E78", textDecoration: "underline", fontFamily: "var(--font-noto-sans)", fontSize: "13px" },
  badge: {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: 600,
    fontFamily: "var(--font-noto-sans)",
  },
};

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
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Daftar Obat</h1>
          <p style={styles.subtitle}>Data induk obat beserta status stok dan kedaluwarsa</p>
        </div>
      </div>

      <form action="/obat" method="GET" style={styles.searchForm}>
        <input
          type="search"
          name="search"
          defaultValue={search ?? ""}
          placeholder="Cari nama atau kode obat"
          style={styles.input}
        />
        <button type="submit" style={styles.primaryButton}>
          Cari
        </button>
        {search ? (
          <Link href="/obat" style={styles.resetLink}>
            Reset
          </Link>
        ) : null}
      </form>

      <p style={styles.resultCount}>
        {search
          ? `Menampilkan ${obatList.length} obat untuk pencarian "${search}"`
          : `Menampilkan ${obatList.length} obat`}
      </p>

      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Kode Obat</th>
              <th style={styles.th}>Nama Obat</th>
              <th style={styles.th}>Satuan</th>
              <th style={styles.th}>Batch</th>
              <th style={styles.th}>Kedaluwarsa</th>
              <th style={styles.thRight}>Sisa Stok</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {obatList.length === 0 ? (
              <tr>
                <td colSpan={8} style={styles.emptyCell}>
                  {search ? "Tidak ada obat yang cocok dengan pencarian." : "Belum ada data obat."}
                </td>
              </tr>
            ) : (
              obatList.map((obat) => {
                const status = statusByObatId.get(obat.id);
                const badge = status ? statusBadge(status) : null;
                return (
                  <tr key={obat.id}>
                    <td style={{ ...styles.td, ...styles.mono }}>{obat.kodeObat}</td>
                    <td style={styles.td}>{obat.namaObat}</td>
                    <td style={styles.td}>{obat.satuan}</td>
                    <td style={{ ...styles.td, ...styles.mono }}>{obat.batch}</td>
                    <td style={{ ...styles.td, ...styles.mono }}>{formatTanggal(obat.tanggalKedaluwarsa)}</td>
                    <td style={{ ...styles.tdRight, ...styles.mono }}>{obat.sisaStok}</td>
                    <td style={styles.td}>
                      {badge ? (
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
                      ) : null}
                    </td>
                    <td style={styles.td}>
                      <Link href={`/obat/${obat.id}/kartu-stok`} style={styles.actionLink}>
                        Kartu Stok
                      </Link>
                      {" \u00b7 "}
                      <Link href={`/obat/${obat.id}/transaksi/baru`} style={styles.actionLink}>
                        Catat Transaksi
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
