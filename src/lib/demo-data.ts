import { createObat, listObat } from "./repositories/obat.repository";
import { createTransaksi } from "./repositories/transaksi.repository";

interface TransaksiSeed {
  offsetDays: number;
  keterangan: string;
  jumlahMasuk: number;
  jumlahKeluar: number;
  paraf: string;
}

interface ObatSeed {
  kodeObat: string;
  namaObat: string;
  satuan: string;
  satuanKemasan: string;
  batch: string;
  expiryOffsetDays: number;
  stokMinimum: number;
  transaksi: TransaksiSeed[];
}

function iso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export const DEMO_OBAT: ObatSeed[] = [
  {
    kodeObat: "PCT-500",
    namaObat: "Paracetamol 500 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2412A",
    expiryOffsetDays: 400,
    stokMinimum: 200,
    transaksi: [
      { offsetDays: -60, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 500, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -40, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 80, paraf: "SM" },
      { offsetDays: -20, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 70, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 50, paraf: "AN" },
    ],
  },
  {
    kodeObat: "AMOX-500",
    namaObat: "Amoxicillin 500 mg",
    satuan: "Kapsul",
    satuanKemasan: "Botol isi 100",
    batch: "B2409C",
    expiryOffsetDays: 300,
    stokMinimum: 150,
    transaksi: [
      { offsetDays: -50, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 200, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -30, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 90, paraf: "SM" },
      { offsetDays: -15, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 80, paraf: "AN" },
      { offsetDays: -3, keterangan: "Pemakaian poli gigi", jumlahMasuk: 0, jumlahKeluar: 15, paraf: "DK" },
    ],
  },
  {
    kodeObat: "ORS-200",
    namaObat: "Oralit",
    satuan: "Sachet",
    satuanKemasan: "Dus isi 50",
    batch: "B2410B",
    expiryOffsetDays: 20,
    stokMinimum: 100,
    transaksi: [
      { offsetDays: -40, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 300, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -20, keterangan: "Pemakaian poli anak", jumlahMasuk: 0, jumlahKeluar: 100, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli anak", jumlahMasuk: 0, jumlahKeluar: 80, paraf: "AN" },
    ],
  },
  {
    kodeObat: "VITC-50",
    namaObat: "Vitamin C 50 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 1000",
    batch: "B2403F",
    expiryOffsetDays: 500,
    stokMinimum: 300,
    transaksi: [
      { offsetDays: -45, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 1000, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -20, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 200, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 150, paraf: "AN" },
    ],
  },
  {
    kodeObat: "VITB-COMP",
    namaObat: "Vitamin B Complex",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2405D",
    expiryOffsetDays: 5,
    stokMinimum: 100,
    transaksi: [
      { offsetDays: -60, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 200, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -30, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 60, paraf: "SM" },
      { offsetDays: -10, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 50, paraf: "AN" },
    ],
  },
  {
    kodeObat: "ANTASIDA-DOEN",
    namaObat: "Antasida DOEN",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 1000",
    batch: "B2408A",
    expiryOffsetDays: 250,
    stokMinimum: 300,
    transaksi: [
      { offsetDays: -50, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 1000, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -25, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 200, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 150, paraf: "AN" },
    ],
  },
  {
    kodeObat: "COTRI-480",
    namaObat: "Cotrimoxazole 480 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2402C",
    expiryOffsetDays: 25,
    stokMinimum: 200,
    transaksi: [
      { offsetDays: -55, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 250, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -35, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 100, paraf: "SM" },
      { offsetDays: -15, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 100, paraf: "AN" },
      { offsetDays: -3, keterangan: "Pemakaian poli gigi", jumlahMasuk: 0, jumlahKeluar: 30, paraf: "DK" },
    ],
  },
  {
    kodeObat: "DEXA-05",
    namaObat: "Dexamethasone 0.5 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 1000",
    batch: "B2407E",
    expiryOffsetDays: 600,
    stokMinimum: 500,
    transaksi: [
      { offsetDays: -40, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 1500, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -20, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 300, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 200, paraf: "AN" },
    ],
  },
  {
    kodeObat: "CTM-4",
    namaObat: "CTM 4 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 1000",
    batch: "B2311B",
    expiryOffsetDays: 10,
    stokMinimum: 300,
    transaksi: [
      { offsetDays: -70, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 800, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -40, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 150, paraf: "SM" },
      { offsetDays: -10, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 100, paraf: "AN" },
    ],
  },
  {
    kodeObat: "AMBROXOL-SIR",
    namaObat: "Ambroxol Sirup",
    satuan: "Botol",
    satuanKemasan: "Botol 60 ml",
    batch: "B2406G",
    expiryOffsetDays: 180,
    stokMinimum: 50,
    transaksi: [
      { offsetDays: -30, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 100, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -15, keterangan: "Pemakaian poli anak", jumlahMasuk: 0, jumlahKeluar: 20, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli anak", jumlahMasuk: 0, jumlahKeluar: 15, paraf: "AN" },
    ],
  },
  {
    kodeObat: "CAPTO-25",
    namaObat: "Captopril 25 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2401D",
    expiryOffsetDays: 200,
    stokMinimum: 150,
    transaksi: [
      { offsetDays: -45, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 150, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -25, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 80, paraf: "SM" },
      { offsetDays: -10, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 55, paraf: "AN" },
    ],
  },
  {
    kodeObat: "METF-500",
    namaObat: "Metformin 500 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2404H",
    expiryOffsetDays: 220,
    stokMinimum: 200,
    transaksi: [
      { offsetDays: -40, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 300, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -20, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 70, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 60, paraf: "AN" },
    ],
  },
  {
    kodeObat: "GLIBEN-5",
    namaObat: "Glibenklamid 5 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2309C",
    expiryOffsetDays: 60,
    stokMinimum: 100,
    transaksi: [
      { offsetDays: -50, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 200, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -25, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 60, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 50, paraf: "AN" },
    ],
  },
  {
    kodeObat: "AMLO-10",
    namaObat: "Amlodipin 10 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2405J",
    expiryOffsetDays: 240,
    stokMinimum: 150,
    transaksi: [
      { offsetDays: -35, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 200, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -15, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 50, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli lansia", jumlahMasuk: 0, jumlahKeluar: 40, paraf: "AN" },
    ],
  },
  {
    kodeObat: "OMEP-20",
    namaObat: "Omeprazole 20 mg",
    satuan: "Kapsul",
    satuanKemasan: "Botol isi 100",
    batch: "B2312E",
    expiryOffsetDays: 2,
    stokMinimum: 100,
    transaksi: [
      { offsetDays: -60, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 150, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -30, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 40, paraf: "SM" },
      { offsetDays: -10, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 30, paraf: "AN" },
    ],
  },
  {
    kodeObat: "RANIT-150",
    namaObat: "Ranitidin 150 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2403K",
    expiryOffsetDays: 150,
    stokMinimum: 120,
    transaksi: [
      { offsetDays: -40, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 120, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -20, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 70, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 40, paraf: "AN" },
    ],
  },
  {
    kodeObat: "LORAT-10",
    namaObat: "Loratadin 10 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2406L",
    expiryOffsetDays: 300,
    stokMinimum: 100,
    transaksi: [
      { offsetDays: -30, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 150, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -15, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 30, paraf: "SM" },
      { offsetDays: -5, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 20, paraf: "AN" },
    ],
  },
  {
    kodeObat: "SALBU-2",
    namaObat: "Salbutamol 2 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2410M",
    expiryOffsetDays: 12,
    stokMinimum: 80,
    transaksi: [
      { offsetDays: -25, keterangan: "Penerimaan dari Dinas Kesehatan", jumlahMasuk: 150, jumlahKeluar: 0, paraf: "RW" },
      { offsetDays: -10, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 50, paraf: "SM" },
      { offsetDays: -3, keterangan: "Pemakaian poli umum", jumlahMasuk: 0, jumlahKeluar: 40, paraf: "AN" },
    ],
  },
];

/** Fills an empty database with sample stock so a new install is not blank. Set DEMO_DATA=off to start empty. */
export function seedDemoData(): void {
  if (process.env.DEMO_DATA === "off") return;
  if (listObat().length > 0) return;

  for (const seed of DEMO_OBAT) {
    const created = createObat({
      kodeObat: seed.kodeObat,
      namaObat: seed.namaObat,
      satuan: seed.satuan,
      satuanKemasan: seed.satuanKemasan,
      batch: seed.batch,
      tanggalKedaluwarsa: iso(seed.expiryOffsetDays),
      stokMinimum: seed.stokMinimum,
    });

    for (const t of seed.transaksi) {
      createTransaksi({
        obatId: created.id,
        tanggal: iso(t.offsetDays),
        keterangan: t.keterangan,
        jumlahMasuk: t.jumlahMasuk,
        jumlahKeluar: t.jumlahKeluar,
        paraf: t.paraf,
      });
    }
  }
}
