import { getDb } from "../src/lib/db/client";
import { createObat, listObat } from "../src/lib/repositories/obat.repository";
import type { ObatInput } from "../src/lib/types";

const CONTOH_OBAT: ObatInput[] = [
  {
    kodeObat: "PCT-500",
    namaObat: "Paracetamol 500 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2301A",
    tanggalKedaluwarsa: "2027-03-01",
    stokMinimum: 200,
  },
  {
    kodeObat: "AMOX-500",
    namaObat: "Amoxicillin 500 mg",
    satuan: "Kapsul",
    satuanKemasan: "Botol isi 100",
    batch: "B2305C",
    tanggalKedaluwarsa: "2027-01-15",
    stokMinimum: 150,
  },
  {
    kodeObat: "ORS-200",
    namaObat: "Oralit",
    satuan: "Sachet",
    satuanKemasan: "Dus isi 50",
    batch: "B2402B",
    tanggalKedaluwarsa: "2027-02-20",
    stokMinimum: 100,
  },
  {
    kodeObat: "VITC-50",
    namaObat: "Vitamin C 50 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 1000",
    batch: "B2210F",
    tanggalKedaluwarsa: "2027-01-10",
    stokMinimum: 300,
  },
];

function main(): void {
  // getDb() creates the SQLite file at DB_PATH (if missing) and runs
  // schema.sql, so this is the only setup step needed before seeding.
  getDb();

  const existing = listObat();
  if (existing.length > 0) {
    console.log(`Database sudah berisi ${existing.length} obat, lewati seeding.`);
    return;
  }

  for (const input of CONTOH_OBAT) {
    const created = createObat(input);
    console.log(`Obat contoh ditambahkan: ${created.kodeObat} - ${created.namaObat}`);
  }

  console.log("Migrasi selesai.");
}

main();
