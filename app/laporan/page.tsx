import type { CSSProperties } from "react";
import { listObat } from "../../src/lib/repositories/obat.repository";
import { listTransaksiByObatId } from "../../src/lib/repositories/transaksi.repository";
import { computeLaporanLPLPO, type ObatTransaksi } from "../../src/lib/lplpo";
import type { LaporanLPLPO } from "../../src/lib/types";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function toIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultPeriode(): { mulai: string; selesai: string } {
  const now = new Date();
  const mulai = new Date(now.getFullYear(), now.getMonth(), 1);
  const selesai = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { mulai: toIso(mulai), selesai: toIso(selesai) };
}

function pickDateParam(value: string | string[] | undefined, fallback: string): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return fallback;
}

const styles: Record<string, CSSProperties> = {
  page: { padding: "24px", maxWidth: "1100px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "16px" },
  title: { fontFamily: "var(--font-plus-jakarta-sans)", fontSize: "24px", fontWeight: 700, color: "#122534", margin: 0 },
  subtitle: { fontFamily: "var(--font-noto-sans)", fontSize: "14px", color: "#4C6271", margin: 0 },
  filterForm: { display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" },
  filterField: { display: "flex", flexDirection: "column", gap: "6px" },
  filterLabel: { fontFamily: "var(--font-noto-sans)", fontSize: "13px", fontWeight: 600, color: "#122534" },
  input: {
    padding: "10px 12px",
    border: "1px solid #CFDAE1",
    borderRadius: "4px",
    fontFamily: "var(--font-noto-sans)",
    fontSize: "14px",
    color: "#122534",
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
  errorBanner: { background: "#FEE4E2", border: "1px solid #FDA29B", color: "#B42318", padding: "12px 16px", borderRadius: "4px", fontFamily: "var(--font-noto-sans)", fontSize: "14px" },
  card: { background: "#FFFFFF", border: "1px solid #CFDAE1", borderRadius: "4px", padding: "20px" },
  periodeLabel: { fontFamily: "var(--font-noto-sans)", fontSize: "13px", color: "#4C6271", margin: "0 0 12px" },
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
};

export default function LaporanPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const defaults = defaultPeriode();
  const periodeMulai = pickDateParam(searchParams.periodeMulai, defaults.mulai);
  const periodeSelesai = pickDateParam(searchParams.periodeSelesai, defaults.selesai);

  const obatList = listObat();
  const data: ObatTransaksi[] = obatList.map((obat) => ({
    obat,
    transaksi: listTransaksiByObatId(obat.id),
  }));

  let laporan: LaporanLPLPO | null = null;
  let error: string | null = null;
  try {
    laporan = computeLaporanLPLPO(data, periodeMulai, periodeSelesai);
  } catch (err) {
    error = err instanceof Error ? err.message : "Gagal menyusun laporan";
  }

  return (
    <div style={styles.page}>
      <div>
        <h1 style={styles.title}>Laporan LPLPO</h1>
        <p style={styles.subtitle}>Rekapitulasi pemakaian dan lembar permintaan obat periodik untuk Dinas Kesehatan</p>
      </div>

      <form action="/laporan" method="GET" style={styles.filterForm}>
        <label style={styles.filterField}>
          <span style={styles.filterLabel}>Periode Mulai</span>
          <input type="date" name="periodeMulai" defaultValue={periodeMulai} style={styles.input} />
        </label>
        <label style={styles.filterField}>
          <span style={styles.filterLabel}>Periode Selesai</span>
          <input type="date" name="periodeSelesai" defaultValue={periodeSelesai} style={styles.input} />
        </label>
        <button type="submit" style={styles.primaryButton}>
          Tampilkan
        </button>
      </form>

      {error ? (
        <div style={styles.errorBanner}>{error}</div>
      ) : (
        <section style={styles.card}>
          <p style={styles.periodeLabel}>
            Periode {formatTanggal(periodeMulai)} &ndash; {formatTanggal(periodeSelesai)}
          </p>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Kode Obat</th>
                <th style={styles.th}>Nama Obat</th>
                <th style={styles.th}>Satuan</th>
                <th style={styles.thRight}>Saldo Awal</th>
                <th style={styles.thRight}>Jumlah Masuk</th>
                <th style={styles.thRight}>Jumlah Keluar</th>
                <th style={styles.thRight}>Saldo Akhir</th>
              </tr>
            </thead>
            <tbody>
              {laporan && laporan.items.length > 0 ? (
                laporan.items.map((item) => (
                  <tr key={item.obatId}>
                    <td style={{ ...styles.td, ...styles.mono }}>{item.kodeObat}</td>
                    <td style={styles.td}>{item.namaObat}</td>
                    <td style={styles.td}>{item.satuan}</td>
                    <td style={{ ...styles.tdRight, ...styles.mono }}>{item.saldoAwal}</td>
                    <td style={{ ...styles.tdRight, ...styles.mono }}>{item.jumlahMasuk}</td>
                    <td style={{ ...styles.tdRight, ...styles.mono }}>{item.jumlahKeluar}</td>
                    <td style={{ ...styles.tdRight, ...styles.mono }}>{item.saldoAkhir}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={styles.emptyCell}>
                    Belum ada data obat untuk periode ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
