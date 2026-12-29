import Link from "next/link";
import AlertBanner from "../components/AlertBanner";
import { listObat } from "../../src/lib/repositories/obat.repository";
import { computeStockStatuses } from "../../src/lib/stock";
import { env } from "../../src/lib/env";

export const dynamic = "force-dynamic";

function formatTanggal(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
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

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="form-hint">
        Ringkasan stok obat puskesmas per {formatTanggal(new Date().toISOString().slice(0, 10))}.
      </p>

      <AlertBanner statuses={statuses} />

      <section>
        <h2>Ringkasan Stok</h2>
        <table className="register-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Jumlah Item</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Kedaluwarsa</td>
              <td className="figure">{jumlahKedaluwarsa}</td>
            </tr>
            <tr>
              <td>Stok Kritis</td>
              <td className="figure">{jumlahStokKritis}</td>
            </tr>
            <tr>
              <td>Hampir Kedaluwarsa</td>
              <td className="figure">{jumlahHampirKedaluwarsa}</td>
            </tr>
            <tr>
              <td>Aman</td>
              <td className="figure">{jumlahAman}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>Semua Obat</h2>
        {statuses.length === 0 ? (
          <p className="form-hint">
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
