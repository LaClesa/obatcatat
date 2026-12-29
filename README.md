# obatcatat

![obatcatat](docs/screenshot.png)

Pencatatan kartu stok dan LPLPO digital untuk apotek puskesmas.

## Masalah

Petugas farmasi di puskesmas mencatat mutasi obat secara manual di kartu stok kertas, lalu mencocokkannya secara berkala dengan laporan LPLPO untuk Dinas Kesehatan. Pencatatan manual ini rawan tidak diperbarui (lupa dicatat saat barang masuk/keluar) dan tidak memberi peringatan dini, sehingga obat mendekati kedaluwarsa atau stok kritis mudah terlewat. Dampaknya nyata: laporan menyebutkan 1.815 tablet kedaluwarsa ditemukan di satu puskesmas pada awal 2022, selain kasus overstock dan stockout di tempat lain.

## Pendekatan

obatcatat mempertahankan format register yang sudah dikenal petugas farmasi (satu baris per transaksi: tanggal, keterangan, jumlah masuk, jumlah keluar, sisa stok, paraf) agar alur kerja di rak obat tidak berubah drastis. Yang ditambahkan adalah:

- **Dashboard peringatan** yang memisahkan tegas obat kedaluwarsa, stok kritis, dan hampir kedaluwarsa dari tabel data rutin, bukan menguburnya di baris-baris kartu stok.
- **Kartu Stok digital** per obat yang menghitung sisa stok secara otomatis setiap transaksi dicatat, menghindari galat hitung manual.
- **Laporan LPLPO** yang menyusun saldo awal, jumlah masuk, jumlah keluar, dan saldo akhir per periode secara otomatis dari riwayat transaksi, untuk pelaporan berkala ke Dinas Kesehatan.
- **Dukungan luring (PWA)** karena petugas sering bekerja di perangkat Android dasar atau komputer bersama dengan koneksi tidak stabil; transaksi baru tetap bisa disimpan lalu disinkronkan saat koneksi kembali tersedia.

Tampilan menggunakan palet biru klinis resmi (merujuk konvensi platform kesehatan pemerintah seperti SATUSEHAT) dengan layout sidebar-workspace yang konsisten di semua layar, agar mudah dibaca di layar murah dan terasa tepercaya bagi petugas farmasi.

## Menjalankan proyek

### Prasyarat

- Node.js >= 22

### Instalasi

```bash
npm install
cp .env.example .env
```

Sesuaikan isi `.env` bila perlu (lokasi file database, ambang hari hampir kedaluwarsa, rasio stok kritis).

### Inisialisasi database

```bash
npm run migrate
```

Perintah ini membuat file SQLite lokal (sesuai `DB_PATH` di `.env`), menjalankan skema, dan mengisi beberapa contoh data obat bila database masih kosong. Aplikasi juga mengisi contoh data yang sama saat pertama dibuka dengan database kosong, agar layar tidak kosong. Untuk memulai tanpa contoh data, isi `DEMO_DATA=off` di `.env`.

### Menjalankan server pengembangan

```bash
npm run dev
```

Buka `http://localhost:3000/dashboard` di peramban.

### Pengujian dan build

```bash
npm run typecheck
npm run test
npm run build
```

## Struktur singkat

- `src/lib` — domain logic murni (status stok, agregasi LPLPO) dan akses database SQLite, tidak bergantung pada Next.js.
- `app/api` — route handler REST untuk obat, transaksi kartu stok, dan laporan LPLPO.
- `app/(halaman)` — Dashboard, Daftar Obat, Kartu Stok, dan Laporan, semuanya dibungkus `AppShell` dengan sidebar-workspace yang sama.
- `public/sw.js` — service worker yang menyimpan app shell dan mengantre transaksi yang dikirim saat luring.

## Lisensi

MIT, lihat `LICENSE`.
