import { getDb } from "../db/client";
import type { Transaksi, TransaksiInput } from "../types";
import { getObatById } from "./obat.repository";

interface TransaksiRow {
  id: number;
  obat_id: number;
  tanggal: string;
  keterangan: string;
  jumlah_masuk: number;
  jumlah_keluar: number;
  sisa_stok: number;
  paraf: string;
  created_at: string;
}

function rowToTransaksi(row: TransaksiRow): Transaksi {
  return {
    id: row.id,
    obatId: row.obat_id,
    tanggal: row.tanggal,
    keterangan: row.keterangan,
    jumlahMasuk: row.jumlah_masuk,
    jumlahKeluar: row.jumlah_keluar,
    sisaStok: row.sisa_stok,
    paraf: row.paraf,
    createdAt: row.created_at,
  };
}

export class StokTidakCukupError extends Error {
  constructor(tersedia: number, diminta: number) {
    super(`Stok tidak cukup: tersedia ${tersedia}, diminta keluar ${diminta}`);
    this.name = "StokTidakCukupError";
  }
}

export function listTransaksiByObatId(obatId: number): Transaksi[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM transaksi WHERE obat_id = ? ORDER BY tanggal ASC, id ASC`)
    .all(obatId) as TransaksiRow[];
  return rows.map(rowToTransaksi);
}

export function createTransaksi(input: TransaksiInput): Transaksi {
  const obat = getObatById(input.obatId);
  if (!obat) {
    throw new Error(`Obat dengan id ${input.obatId} tidak ditemukan`);
  }
  if (input.jumlahKeluar > obat.sisaStok) {
    throw new StokTidakCukupError(obat.sisaStok, input.jumlahKeluar);
  }

  const sisaStok = obat.sisaStok + input.jumlahMasuk - input.jumlahKeluar;
  const db = getDb();

  // Insert and the obat.sisa_stok sync must commit together, otherwise a
  // crash between the two would leave the kartu-stok ledger and the master
  // record disagreeing on how much stock is actually on the shelf.
  const insertAndSync = db.transaction((): number => {
    const result = db
      .prepare(
        `INSERT INTO transaksi (obat_id, tanggal, keterangan, jumlah_masuk, jumlah_keluar, sisa_stok, paraf)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(input.obatId, input.tanggal, input.keterangan, input.jumlahMasuk, input.jumlahKeluar, sisaStok, input.paraf);

    db.prepare(
      `UPDATE obat SET sisa_stok = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).run(sisaStok, input.obatId);

    return Number(result.lastInsertRowid);
  });

  const insertedId = insertAndSync();
  const row = db.prepare(`SELECT * FROM transaksi WHERE id = ?`).get(insertedId) as TransaksiRow | undefined;
  if (!row) {
    throw new Error("Gagal membaca transaksi setelah disimpan");
  }
  return rowToTransaksi(row);
}
