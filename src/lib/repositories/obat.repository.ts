import { getDb } from "../db/client";
import type { Obat, ObatInput } from "../types";

interface ObatRow {
  id: number;
  kode_obat: string;
  nama_obat: string;
  satuan: string;
  satuan_kemasan: string;
  batch: string;
  tanggal_kedaluwarsa: string;
  stok_minimum: number;
  sisa_stok: number;
  created_at: string;
  updated_at: string;
}

function rowToObat(row: ObatRow): Obat {
  return {
    id: row.id,
    kodeObat: row.kode_obat,
    namaObat: row.nama_obat,
    satuan: row.satuan,
    satuanKemasan: row.satuan_kemasan,
    batch: row.batch,
    tanggalKedaluwarsa: row.tanggal_kedaluwarsa,
    stokMinimum: row.stok_minimum,
    sisaStok: row.sisa_stok,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class DuplicateKodeObatError extends Error {
  constructor(kodeObat: string) {
    super(`Kode obat "${kodeObat}" sudah digunakan`);
    this.name = "DuplicateKodeObatError";
  }
}

export function listObat(search?: string): Obat[] {
  const db = getDb();
  if (search && search.trim().length > 0) {
    const term = `%${search.trim()}%`;
    const rows = db
      .prepare(`SELECT * FROM obat WHERE nama_obat LIKE ? OR kode_obat LIKE ? ORDER BY nama_obat ASC`)
      .all(term, term) as ObatRow[];
    return rows.map(rowToObat);
  }
  const rows = db.prepare(`SELECT * FROM obat ORDER BY nama_obat ASC`).all() as ObatRow[];
  return rows.map(rowToObat);
}

export function getObatById(id: number): Obat | undefined {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM obat WHERE id = ?`).get(id) as ObatRow | undefined;
  return row ? rowToObat(row) : undefined;
}

export function getObatByKode(kodeObat: string): Obat | undefined {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM obat WHERE kode_obat = ?`).get(kodeObat) as ObatRow | undefined;
  return row ? rowToObat(row) : undefined;
}

export function createObat(input: ObatInput): Obat {
  const db = getDb();
  let insertedId: number;
  try {
    const result = db
      .prepare(
        `INSERT INTO obat (kode_obat, nama_obat, satuan, satuan_kemasan, batch, tanggal_kedaluwarsa, stok_minimum, sisa_stok)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        input.kodeObat,
        input.namaObat,
        input.satuan,
        input.satuanKemasan,
        input.batch,
        input.tanggalKedaluwarsa,
        input.stokMinimum
      );
    insertedId = Number(result.lastInsertRowid);
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      throw new DuplicateKodeObatError(input.kodeObat);
    }
    throw error;
  }

  const created = getObatById(insertedId);
  if (!created) {
    throw new Error("Gagal membaca data obat setelah disimpan");
  }
  return created;
}

export function updateObat(id: number, patch: Partial<ObatInput>): Obat {
  const existing = getObatById(id);
  if (!existing) {
    throw new Error(`Obat dengan id ${id} tidak ditemukan`);
  }

  const next = {
    kodeObat: patch.kodeObat ?? existing.kodeObat,
    namaObat: patch.namaObat ?? existing.namaObat,
    satuan: patch.satuan ?? existing.satuan,
    satuanKemasan: patch.satuanKemasan ?? existing.satuanKemasan,
    batch: patch.batch ?? existing.batch,
    tanggalKedaluwarsa: patch.tanggalKedaluwarsa ?? existing.tanggalKedaluwarsa,
    stokMinimum: patch.stokMinimum ?? existing.stokMinimum,
  };

  const db = getDb();
  try {
    db.prepare(
      `UPDATE obat
       SET kode_obat = ?, nama_obat = ?, satuan = ?, satuan_kemasan = ?, batch = ?, tanggal_kedaluwarsa = ?, stok_minimum = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`
    ).run(
      next.kodeObat,
      next.namaObat,
      next.satuan,
      next.satuanKemasan,
      next.batch,
      next.tanggalKedaluwarsa,
      next.stokMinimum,
      id
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      throw new DuplicateKodeObatError(next.kodeObat);
    }
    throw error;
  }

  const updated = getObatById(id);
  if (!updated) {
    throw new Error(`Obat dengan id ${id} tidak ditemukan setelah diperbarui`);
  }
  return updated;
}
