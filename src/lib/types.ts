export interface Obat {
  id: number;
  kodeObat: string;
  namaObat: string;
  satuan: string;
  satuanKemasan: string;
  batch: string;
  tanggalKedaluwarsa: string;
  stokMinimum: number;
  sisaStok: number;
  createdAt: string;
  updatedAt: string;
}

export type ObatInput = Omit<Obat, "id" | "sisaStok" | "createdAt" | "updatedAt">;

export interface Transaksi {
  id: number;
  obatId: number;
  tanggal: string;
  keterangan: string;
  jumlahMasuk: number;
  jumlahKeluar: number;
  sisaStok: number;
  paraf: string;
  createdAt: string;
}

export type TransaksiInput = Pick<
  Transaksi,
  "obatId" | "tanggal" | "keterangan" | "jumlahMasuk" | "jumlahKeluar" | "paraf"
>;

export interface StockStatus {
  obatId: number;
  kodeObat: string;
  namaObat: string;
  satuan: string;
  sisaStok: number;
  stokMinimum: number;
  tanggalKedaluwarsa: string;
  hariMenujuKedaluwarsa: number;
  stokKritis: boolean;
  hampirKedaluwarsa: boolean;
  kedaluwarsa: boolean;
}

export interface LaporanLPLPOItem {
  obatId: number;
  kodeObat: string;
  namaObat: string;
  satuan: string;
  saldoAwal: number;
  jumlahMasuk: number;
  jumlahKeluar: number;
  saldoAkhir: number;
}

export interface LaporanLPLPO {
  periodeMulai: string;
  periodeSelesai: string;
  items: LaporanLPLPOItem[];
}
