import Link from "next/link";
import { AlertTriangle, PackageX, Clock } from "lucide-react";
import type { StockStatus } from "../../src/lib/types";

export default function AlertBanner({ statuses }: { statuses: StockStatus[] }) {
  const kedaluwarsa = statuses.filter((s) => s.kedaluwarsa);
  // Items already expired are reported above, not duplicated in these lists.
  const stokKritis = statuses.filter((s) => s.stokKritis && !s.kedaluwarsa);
  const hampirKedaluwarsa = statuses.filter((s) => s.hampirKedaluwarsa && !s.kedaluwarsa);

  if (kedaluwarsa.length === 0 && stokKritis.length === 0 && hampirKedaluwarsa.length === 0) {
    return null;
  }

  return (
    <div className="alert-stack">
      {kedaluwarsa.length > 0 && (
        <section className="alert-banner alert-banner--danger" role="alert">
          <h2 className="alert-banner__title">
            <AlertTriangle size={18} aria-hidden="true" />
            Obat Kedaluwarsa
          </h2>
          <p className="alert-banner__summary">
            {kedaluwarsa.length} item sudah melewati tanggal kedaluwarsa dan harus segera ditarik dari rak.
          </p>
          <ul className="alert-banner__list">
            {kedaluwarsa.map((item) => (
              <li key={item.obatId}>
                <Link href={`/obat/${item.obatId}/kartu-stok`}>
                  <span className="alert-banner__nama">{item.namaObat}</span>
                  <span className="alert-banner__kode">{item.kodeObat}</span>
                  <span className="status-pill status-pill--danger">
                    <AlertTriangle size={14} aria-hidden="true" />
                    Kedaluwarsa {Math.abs(item.hariMenujuKedaluwarsa)} hari lalu
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {stokKritis.length > 0 && (
        <section className="alert-banner alert-banner--danger" role="alert">
          <h2 className="alert-banner__title">
            <PackageX size={18} aria-hidden="true" />
            Stok Kritis
          </h2>
          <p className="alert-banner__summary">
            {stokKritis.length} item berada di bawah ambang batas aman dan perlu segera diadakan.
          </p>
          <ul className="alert-banner__list">
            {stokKritis.map((item) => (
              <li key={item.obatId}>
                <Link href={`/obat/${item.obatId}/kartu-stok`}>
                  <span className="alert-banner__nama">{item.namaObat}</span>
                  <span className="alert-banner__kode">{item.kodeObat}</span>
                  <span className="status-pill status-pill--danger">
                    <PackageX size={14} aria-hidden="true" />
                    Sisa {item.sisaStok} {item.satuan} (minimum {item.stokMinimum})
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {hampirKedaluwarsa.length > 0 && (
        <section className="alert-banner alert-banner--warning" role="alert">
          <h2 className="alert-banner__title">
            <Clock size={18} aria-hidden="true" />
            Hampir Kedaluwarsa
          </h2>
          <p className="alert-banner__summary">{hampirKedaluwarsa.length} item akan kedaluwarsa dalam waktu dekat.</p>
          <ul className="alert-banner__list">
            {hampirKedaluwarsa.map((item) => (
              <li key={item.obatId}>
                <Link href={`/obat/${item.obatId}/kartu-stok`}>
                  <span className="alert-banner__nama">{item.namaObat}</span>
                  <span className="alert-banner__kode">{item.kodeObat}</span>
                  <span className="status-pill status-pill--warning">
                    <Clock size={14} aria-hidden="true" />
                    {item.hariMenujuKedaluwarsa} hari lagi
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
