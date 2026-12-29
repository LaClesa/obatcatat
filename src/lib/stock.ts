import type { Obat, StockStatus } from "./types";

export interface StockStatusOptions {
  nearExpiryDays: number;
  stokKritisRatio: number;
  now?: Date;
}

function diffInDays(from: Date, to: Date): number {
  const MS_PER_DAY = 86_400_000;
  // Compare at UTC midnight so time-of-day on `now` never shifts the day count.
  const fromUTC = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUTC = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUTC - fromUTC) / MS_PER_DAY);
}

export function computeStockStatus(obat: Obat, options: StockStatusOptions): StockStatus {
  const now = options.now ?? new Date();
  const kedaluwarsaDate = new Date(obat.tanggalKedaluwarsa);
  const hariMenujuKedaluwarsa = diffInDays(now, kedaluwarsaDate);

  // stokMinimum is the reorder point; stokKritisRatio narrows that down to
  // a harder "act now" threshold (e.g. 20% of the reorder point), so an
  // obat with stokMinimum 0 is only flagged once it actually hits zero.
  const ambangKritis = obat.stokMinimum * options.stokKritisRatio;

  return {
    obatId: obat.id,
    kodeObat: obat.kodeObat,
    namaObat: obat.namaObat,
    satuan: obat.satuan,
    sisaStok: obat.sisaStok,
    stokMinimum: obat.stokMinimum,
    tanggalKedaluwarsa: obat.tanggalKedaluwarsa,
    hariMenujuKedaluwarsa,
    stokKritis: obat.sisaStok <= ambangKritis,
    hampirKedaluwarsa: hariMenujuKedaluwarsa > 0 && hariMenujuKedaluwarsa <= options.nearExpiryDays,
    kedaluwarsa: hariMenujuKedaluwarsa <= 0,
  };
}

export function computeStockStatuses(obatList: Obat[], options: StockStatusOptions): StockStatus[] {
  // Freeze `now` once so every item in the same dashboard render is
  // evaluated against the same instant.
  const now = options.now ?? new Date();
  return obatList.map((obat) => computeStockStatus(obat, { ...options, now }));
}
