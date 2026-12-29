CREATE TABLE IF NOT EXISTS obat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode_obat TEXT NOT NULL UNIQUE,
  nama_obat TEXT NOT NULL,
  satuan TEXT NOT NULL,
  satuan_kemasan TEXT NOT NULL,
  batch TEXT NOT NULL,
  tanggal_kedaluwarsa TEXT NOT NULL,
  stok_minimum INTEGER NOT NULL DEFAULT 0,
  sisa_stok INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS transaksi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  obat_id INTEGER NOT NULL REFERENCES obat(id) ON DELETE CASCADE,
  tanggal TEXT NOT NULL,
  keterangan TEXT NOT NULL,
  jumlah_masuk INTEGER NOT NULL DEFAULT 0,
  jumlah_keluar INTEGER NOT NULL DEFAULT 0,
  sisa_stok INTEGER NOT NULL,
  paraf TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_transaksi_obat_id ON transaksi(obat_id);
CREATE INDEX IF NOT EXISTS idx_transaksi_tanggal ON transaksi(tanggal);
CREATE INDEX IF NOT EXISTS idx_obat_tanggal_kedaluwarsa ON obat(tanggal_kedaluwarsa);
CREATE INDEX IF NOT EXISTS idx_obat_nama_obat ON obat(nama_obat);
