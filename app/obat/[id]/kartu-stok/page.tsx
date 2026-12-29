import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, AlertTriangle, PackageX, Clock, CheckCircle2, Inbox } from "lucide-react";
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

function statusPresentation(status: StockStatus): {
  label: string;
  variant: "danger" | "warning" | "success";
  Icon: typeof AlertTriangle;
} {
  if (status.kedaluwarsa) {
    return { label: "Kedaluwarsa", variant: "danger", Icon: AlertTriangle };
  }
  if (status.stokKritis) {
    return { label: "Stok Kritis", variant: "danger", Icon: PackageX };
  }
  if (status.hampirKedaluwarsa) {
    return { label: "Hampir Kedaluwarsa", variant: "warning", Icon: Clock };
  }
  return { label: "Aman", variant: "success", Icon: CheckCircle2 };
}

const labelStyle: React.CSSProperties = {
  margin: "0 0 var(--space-1)",
  textTransform: "uppercase",
  letterSpacing: "0.02em",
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
  const pill = statusPresentation(status);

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
          <h1>Kartu Stok</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <p className="form-hint" style={{ margin: 0 }}>
              {obat.namaObat}
            </p>
            <span className={`status-pill status-pill--${pill.variant}`} style={{ marginLeft: 0 }}>
              <pill.Icon size={14} aria-hidden="true" />
              {pill.label}
            </span>
          </div>
        </div>
        <Link href={`/obat/${obat.id}/transaksi/baru`} className="btn">
          <Plus size={16} aria-hidden="true" />
          Catat Transaksi
        </Link>
      </div>

      <AlertBanner statuses={[status]} />

      <section
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "var(--space-3)",
          marginBottom: "var(--space-3)",
          display: "flex",
          flexWrap: "wrap",
          gap: "var(--space-4)",
          alignItems: "flex-end",
        }}
      >
        <div>
          <p className="form-hint" style={labelStyle}>
            Sisa Stok Saat Ini
          </p>
          <p className="mono" style={{ margin: 0, fontSize: "var(--text-xl)", fontWeight: 700, color: "var(--text)" }}>
            {obat.sisaStok}{" "}
            <span style={{ fontSize: "var(--text-sm)", color: "var(--muted)", fontWeight: 500 }}>{obat.satuan}</span>
          </p>
        </div>
        <div>
          <p className="form-hint" style={labelStyle}>
            Stok Minimum
          </p>
          <p className="mono" style={{ margin: 0, fontSize: "var(--text-md)", color: "var(--muted)" }}>
            {obat.stokMinimum} {obat.satuan}
          </p>
        </div>
      </section>

      <section
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "var(--space-3)",
          marginBottom: "var(--space-3)",
        }}
      >
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-2) var(--space-3)",
            margin: 0,
          }}
        >
          <div>
            <dt className="form-hint" style={labelStyle}>
              Nama Obat
            </dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{obat.namaObat}</dd>
          </div>
          <div>
            <dt className="form-hint" style={labelStyle}>
              Kode Obat
            </dt>
            <dd className="mono" style={{ margin: 0, fontWeight: 600 }}>
              {obat.kodeObat}
            </dd>
          </div>
          <div>
            <dt className="form-hint" style={labelStyle}>
              Satuan
            </dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{obat.satuan}</dd>
          </div>
          <div>
            <dt className="form-hint" style={labelStyle}>
              Satuan Kemasan
            </dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{obat.satuanKemasan}</dd>
          </div>
          <div>
            <dt className="form-hint" style={labelStyle}>
              No. Batch
            </dt>
            <dd className="mono" style={{ margin: 0, fontWeight: 600 }}>
              {obat.batch}
            </dd>
          </div>
          <div>
            <dt className="form-hint" style={labelStyle}>
              Tanggal Kedaluwarsa
            </dt>
            <dd className="mono" style={{ margin: 0, fontWeight: 600 }}>
              {formatTanggal(obat.tanggalKedaluwarsa)}
            </dd>
          </div>
        </dl>
      </section>

      <section
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: "var(--space-1)",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "var(--text-md)" }}>Riwayat Transaksi</h2>
        <p className="form-hint" style={{ margin: 0 }}>
          {transaksi.length} transaksi
        </p>
      </section>

      <table className="register-table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Keterangan</th>
            <th style={{ textAlign: "right" }}>Jumlah Masuk</th>
            <th style={{ textAlign: "right" }}>Jumlah Keluar</th>
            <th style={{ textAlign: "right" }}>Sisa Stok</th>
            <th>Paraf</th>
          </tr>
        </thead>
        <tbody>
          {transaksi.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                style={{ textAlign: "center", padding: "var(--space-4) var(--space-2)", color: "var(--muted)" }}
              >
                <div
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-1)" }}
                >
                  <Inbox size={24} aria-hidden="true" />
                  Belum ada transaksi tercatat.
                </div>
              </td>
            </tr>
          ) : (
            transaksi.map((item) => (
              <tr key={item.id}>
                <td className="mono">{formatTanggal(item.tanggal)}</td>
                <td>{item.keterangan}</td>
                <td className="mono" style={{ textAlign: "right" }}>
                  {item.jumlahMasuk > 0 ? item.jumlahMasuk : "-"}
                </td>
                <td className="mono" style={{ textAlign: "right" }}>
                  {item.jumlahKeluar > 0 ? item.jumlahKeluar : "-"}
                </td>
                <td className="mono" style={{ textAlign: "right" }}>
                  {item.sisaStok}
                </td>
                <td>{item.paraf}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
