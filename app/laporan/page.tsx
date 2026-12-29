import { AlertTriangle, Search, Inbox } from "lucide-react";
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
    <div>
      <header style={{ marginBottom: "var(--space-3)" }}>
        <h1>Laporan LPLPO</h1>
        <p className="form-hint">
          Rekapitulasi pemakaian dan lembar permintaan obat periodik untuk Dinas Kesehatan
        </p>
      </header>

      <form
        action="/laporan"
        method="GET"
        style={{
          display: "flex",
          gap: "var(--space-2)",
          flexWrap: "wrap",
          alignItems: "flex-end",
          marginBottom: "var(--space-3)",
        }}
      >
        <div className="form-field">
          <label htmlFor="periodeMulai">Periode Mulai</label>
          <input type="date" id="periodeMulai" name="periodeMulai" defaultValue={periodeMulai} />
        </div>
        <div className="form-field">
          <label htmlFor="periodeSelesai">Periode Selesai</label>
          <input type="date" id="periodeSelesai" name="periodeSelesai" defaultValue={periodeSelesai} />
        </div>
        <button type="submit" className="btn">
          <Search size={16} aria-hidden="true" />
          Tampilkan
        </button>
      </form>

      {error ? (
        <section className="alert-banner alert-banner--danger" role="alert">
          <h2 className="alert-banner__title">
            <AlertTriangle size={18} aria-hidden="true" />
            Gagal Menyusun Laporan
          </h2>
          <p className="alert-banner__summary">{error}</p>
        </section>
      ) : (
        <section
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "var(--space-3)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              flexWrap: "wrap",
              gap: "var(--space-1)",
              marginBottom: "var(--space-2)",
            }}
          >
            <p className="form-hint" style={{ margin: 0 }}>
              Periode {formatTanggal(periodeMulai)} &ndash; {formatTanggal(periodeSelesai)}
            </p>
            <p className="form-hint" style={{ margin: 0 }}>
              {laporan?.items.length ?? 0} obat
            </p>
          </div>

          <table className="register-table">
            <thead>
              <tr>
                <th>Kode Obat</th>
                <th>Nama Obat</th>
                <th>Satuan</th>
                <th style={{ textAlign: "right" }}>Saldo Awal</th>
                <th style={{ textAlign: "right" }}>Jumlah Masuk</th>
                <th style={{ textAlign: "right" }}>Jumlah Keluar</th>
                <th style={{ textAlign: "right" }}>Saldo Akhir</th>
              </tr>
            </thead>
            <tbody>
              {laporan && laporan.items.length > 0 ? (
                laporan.items.map((item) => (
                  <tr key={item.obatId}>
                    <td className="mono">{item.kodeObat}</td>
                    <td>{item.namaObat}</td>
                    <td>{item.satuan}</td>
                    <td className="mono" style={{ textAlign: "right" }}>
                      {item.saldoAwal}
                    </td>
                    <td className="mono" style={{ textAlign: "right" }}>
                      {item.jumlahMasuk}
                    </td>
                    <td className="mono" style={{ textAlign: "right" }}>
                      {item.jumlahKeluar}
                    </td>
                    <td className="mono" style={{ textAlign: "right" }}>
                      {item.saldoAkhir}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: "center", padding: "var(--space-4) var(--space-2)", color: "var(--muted)" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "var(--space-1)",
                      }}
                    >
                      <Inbox size={24} aria-hidden="true" />
                      Belum ada data obat untuk periode ini.
                    </div>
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
