import { describe, expect, it } from "vitest";
import { computeStockStatus } from "./stock";
import type { Obat } from "./types";

function buildObat(overrides: Partial<Obat> = {}): Obat {
  return {
    id: 1,
    kodeObat: "OB-001",
    namaObat: "Paracetamol 500mg",
    satuan: "tablet",
    satuanKemasan: "box",
    batch: "B2026001",
    tanggalKedaluwarsa: "2026-12-29",
    stokMinimum: 100,
    sisaStok: 50,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const NOW = new Date("2026-12-29T00:00:00.000Z");

describe("computeStockStatus - kedaluwarsa", () => {
  it("menandai kedaluwarsa saat tanggal kedaluwarsa sudah lewat", () => {
    const obat = buildObat({ tanggalKedaluwarsa: "2026-01-01" });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.kedaluwarsa).toBe(true);
    expect(status.hampirKedaluwarsa).toBe(false);
    expect(status.hariMenujuKedaluwarsa).toBeLessThan(0);
  });

  it("menandai kedaluwarsa saat tanggal kedaluwarsa adalah hari ini", () => {
    const obat = buildObat({ tanggalKedaluwarsa: "2026-12-29" });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.kedaluwarsa).toBe(true);
    expect(status.hariMenujuKedaluwarsa).toBe(0);
  });

  it("menandai hampir kedaluwarsa tepat pada batas ambang", () => {
    const obat = buildObat({ tanggalKedaluwarsa: "2027-03-29" });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.hariMenujuKedaluwarsa).toBe(90);
    expect(status.hampirKedaluwarsa).toBe(true);
    expect(status.kedaluwarsa).toBe(false);
  });

  it("tidak menandai hampir kedaluwarsa saat satu hari di luar ambang", () => {
    const obat = buildObat({ tanggalKedaluwarsa: "2027-03-30" });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.hariMenujuKedaluwarsa).toBe(91);
    expect(status.hampirKedaluwarsa).toBe(false);
  });

  it("tidak menandai hampir kedaluwarsa saat tanggal kedaluwarsa masih jauh", () => {
    const obat = buildObat({ tanggalKedaluwarsa: "2028-01-01" });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.hampirKedaluwarsa).toBe(false);
    expect(status.kedaluwarsa).toBe(false);
  });
});

describe("computeStockStatus - stok kritis", () => {
  it("menandai stok kritis saat sisa stok di bawah ambang rasio", () => {
    const obat = buildObat({ stokMinimum: 100, sisaStok: 15 });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.stokKritis).toBe(true);
  });

  it("tidak menandai stok kritis saat sisa stok di atas ambang rasio", () => {
    const obat = buildObat({ stokMinimum: 100, sisaStok: 25 });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.stokKritis).toBe(false);
  });

  it("menandai stok kritis tepat pada ambang rasio", () => {
    const obat = buildObat({ stokMinimum: 100, sisaStok: 20 });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.stokKritis).toBe(true);
  });

  it("menandai stok kritis saat stok minimum nol dan sisa stok habis", () => {
    const obat = buildObat({ stokMinimum: 0, sisaStok: 0 });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.stokKritis).toBe(true);
  });

  it("tidak menandai stok kritis saat stok minimum nol dan masih ada sisa stok", () => {
    const obat = buildObat({ stokMinimum: 0, sisaStok: 5 });
    const status = computeStockStatus(obat, { nearExpiryDays: 90, stokKritisRatio: 0.2, now: NOW });
    expect(status.stokKritis).toBe(false);
  });
});
