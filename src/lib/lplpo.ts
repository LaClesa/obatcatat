import type { Obat, Transaksi, LaporanLPLPO, LaporanLPLPOItem } from "./types";

export interface ObatTransaksi {
  obat: Obat;
  transaksi: Transaksi[];
}

function sortByTanggal(transaksi: Transaksi[]): Transaksi[] {
  return [...transaksi].sort((a, b) => {
    // tanggal is stored as ISO "YYYY-MM-DD" so lexicographic compare sorts
    // chronologically; id breaks ties between same-day entries in insertion order.
    if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? -1 : 1;
    return a.id - b.id;
  });
}

export function computeLaporanLPLPOItem(
  obat: Obat,
  transaksi: Transaksi[],
  periodeMulai: string,
  periodeSelesai: string
): LaporanLPLPOItem {
  const sorted = sortByTanggal(transaksi);

  const sebelumPeriode = sorted.filter((t) => t.tanggal < periodeMulai);
  const dalamPeriode = sorted.filter((t) => t.tanggal >= periodeMulai && t.tanggal <= periodeSelesai);

  // saldoAwal is the running balance recorded on the last transaksi before
  // the period; if there is none yet, the obat had no stock before this period.
  const transaksiTerakhirSebelumPeriode = sebelumPeriode[sebelumPeriode.length - 1];
  const saldoAwal = transaksiTerakhirSebelumPeriode ? transaksiTerakhirSebelumPeriode.sisaStok : 0;

  const jumlahMasuk = dalamPeriode.reduce((sum, t) => sum + t.jumlahMasuk, 0);
  const jumlahKeluar = dalamPeriode.reduce((sum, t) => sum + t.jumlahKeluar, 0);

  // saldoAkhir comes from the ledger's own recorded running balance rather
  // than saldoAwal + masuk - keluar, so the report stays consistent even if
  // the ledger ever contains a manual stock-opname correction entry.
  const transaksiTerakhirDalamPeriode = dalamPeriode[dalamPeriode.length - 1];
  const saldoAkhir = transaksiTerakhirDalamPeriode ? transaksiTerakhirDalamPeriode.sisaStok : saldoAwal;

  return {
    obatId: obat.id,
    kodeObat: obat.kodeObat,
    namaObat: obat.namaObat,
    satuan: obat.satuan,
    saldoAwal,
    jumlahMasuk,
    jumlahKeluar,
    saldoAkhir,
  };
}

export function computeLaporanLPLPO(
  data: ObatTransaksi[],
  periodeMulai: string,
  periodeSelesai: string
): LaporanLPLPO {
  if (periodeMulai > periodeSelesai) {
    throw new Error("periodeMulai harus sebelum atau sama dengan periodeSelesai");
  }

  return {
    periodeMulai,
    periodeSelesai,
    items: data.map(({ obat, transaksi }) => computeLaporanLPLPOItem(obat, transaksi, periodeMulai, periodeSelesai)),
  };
}
