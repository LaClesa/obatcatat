import { describe, expect, it } from "vitest";
import { computeLaporanLPLPO, computeLaporanLPLPOItem, type ObatTransaksi } from "./lplpo";
import type { Obat, Transaksi } from "./types";

function buildObat(overrides: Partial<Obat> = {}): Obat {
  return {
    id: 1,
    kodeObat: "PCT-500",
    namaObat: "Paracetamol 500 mg",
    satuan: "Tablet",
    satuanKemasan: "Botol isi 100",
    batch: "B2301A",
    tanggalKedaluwarsa: "2027-03-01",
    stokMinimum: 100,
    sisaStok: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

let nextTransaksiId = 1;

function buildTransaksi(overrides: Partial<Transaksi> = {}): Transaksi {
  return {
    id: nextTransaksiId++,
    obatId: 1,
    tanggal: "2026-01-01",
    keterangan: "Penerimaan",
    jumlahMasuk: 0,
    jumlahKeluar: 0,
    sisaStok: 0,
    paraf: "AE",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("computeLaporanLPLPOItem", () => {
  it("menggunakan sisa stok transaksi terakhir sebelum periode sebagai saldo awal", () => {
    const obat = buildObat();
    const transaksi = [
      buildTransaksi({ tanggal: "2025-12-15", jumlahMasuk: 100, sisaStok: 100 }),
      buildTransaksi({ tanggal: "2025-12-28", jumlahKeluar: 30, sisaStok: 70 }),
    ];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.saldoAwal).toBe(70);
  });

  it("mengembalikan saldo awal 0 bila belum ada transaksi sebelum periode", () => {
    const obat = buildObat();
    const transaksi = [buildTransaksi({ tanggal: "2026-01-05", jumlahMasuk: 50, sisaStok: 50 })];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.saldoAwal).toBe(0);
  });

  it("menjumlahkan jumlah masuk dan keluar hanya dalam rentang periode", () => {
    const obat = buildObat();
    const transaksi = [
      buildTransaksi({ tanggal: "2025-12-20", jumlahMasuk: 100, sisaStok: 100 }),
      buildTransaksi({ tanggal: "2026-01-05", jumlahMasuk: 50, sisaStok: 150 }),
      buildTransaksi({ tanggal: "2026-01-10", jumlahKeluar: 40, sisaStok: 110 }),
      buildTransaksi({ tanggal: "2026-02-01", jumlahKeluar: 20, sisaStok: 90 }),
    ];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.jumlahMasuk).toBe(50);
    expect(item.jumlahKeluar).toBe(40);
  });

  it("mengambil saldo akhir dari sisa stok transaksi terakhir dalam periode, bukan hasil hitungan masuk-keluar", () => {
    const obat = buildObat();
    const transaksi = [
      buildTransaksi({ tanggal: "2025-12-31", jumlahMasuk: 100, sisaStok: 100 }),
      buildTransaksi({ tanggal: "2026-01-10", jumlahKeluar: 10, sisaStok: 90 }),
      buildTransaksi({ tanggal: "2026-01-20", keterangan: "Stok opname", sisaStok: 95 }),
    ];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.saldoAkhir).toBe(95);
  });

  it("saldo akhir sama dengan saldo awal bila tidak ada transaksi dalam periode", () => {
    const obat = buildObat();
    const transaksi = [buildTransaksi({ tanggal: "2025-12-15", jumlahMasuk: 100, sisaStok: 100 })];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.saldoAkhir).toBe(100);
    expect(item.saldoAwal).toBe(100);
  });

  it("menyertakan transaksi pada tanggal batas awal dan akhir periode", () => {
    const obat = buildObat();
    const transaksi = [
      buildTransaksi({ tanggal: "2026-01-01", jumlahMasuk: 10, sisaStok: 10 }),
      buildTransaksi({ tanggal: "2026-01-31", jumlahMasuk: 5, sisaStok: 15 }),
    ];

    const item = computeLaporanLPLPOItem(obat, transaksi, "2026-01-01", "2026-01-31");

    expect(item.jumlahMasuk).toBe(15);
    expect(item.saldoAkhir).toBe(15);
  });

  it("menyalin identitas obat ke baris laporan", () => {
    const obat = buildObat({ id: 7, kodeObat: "AMOX-500", namaObat: "Amoxicillin 500 mg", satuan: "Kapsul" });

    const item = computeLaporanLPLPOItem(obat, [], "2026-01-01", "2026-01-31");

    expect(item.obatId).toBe(7);
    expect(item.kodeObat).toBe("AMOX-500");
    expect(item.namaObat).toBe("Amoxicillin 500 mg");
    expect(item.satuan).toBe("Kapsul");
  });
});

describe("computeLaporanLPLPO", () => {
  it("mengagregasi beberapa obat menjadi satu laporan periode", () => {
    const obatA = buildObat({ id: 1, kodeObat: "PCT-500" });
    const obatB = buildObat({ id: 2, kodeObat: "AMOX-500", namaObat: "Amoxicillin 500 mg" });

    const data: ObatTransaksi[] = [
      {
        obat: obatA,
        transaksi: [buildTransaksi({ obatId: 1, tanggal: "2026-01-10", jumlahMasuk: 20, sisaStok: 20 })],
      },
      {
        obat: obatB,
        transaksi: [buildTransaksi({ obatId: 2, tanggal: "2026-01-12", jumlahKeluar: 5, sisaStok: -5 })],
      },
    ];

    const laporan = computeLaporanLPLPO(data, "2026-01-01", "2026-01-31");

    expect(laporan.periodeMulai).toBe("2026-01-01");
    expect(laporan.periodeSelesai).toBe("2026-01-31");
    expect(laporan.items).toHaveLength(2);
    const [itemA, itemB] = laporan.items;
    expect(itemA?.kodeObat).toBe("PCT-500");
    expect(itemB?.kodeObat).toBe("AMOX-500");
  });

  it("melempar error bila periodeMulai setelah periodeSelesai", () => {
    expect(() => computeLaporanLPLPO([], "2026-02-01", "2026-01-01")).toThrow();
  });
});
