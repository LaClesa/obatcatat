import { NextResponse } from "next/server";
import { getObatById, updateObat, DuplicateKodeObatError } from "../../../../src/lib/repositories/obat.repository";
import { computeStockStatus } from "../../../../src/lib/stock";
import { env } from "../../../../src/lib/env";
import type { ObatInput } from "../../../../src/lib/types";

function parseId(raw: string): number {
  const id = Number.parseInt(raw, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID obat tidak valid");
  }
  return id;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  let id: number;
  try {
    id = parseId(params.id);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }

  const obat = getObatById(id);
  if (!obat) {
    return NextResponse.json({ error: "Obat tidak ditemukan" }, { status: 404 });
  }

  const status = computeStockStatus(obat, {
    nearExpiryDays: env.nearExpiryDays,
    stokKritisRatio: env.stokKritisRatio,
  });

  return NextResponse.json({ data: { ...obat, status } });
}

function parseObatPatch(body: unknown): Partial<ObatInput> {
  if (typeof body !== "object" || body === null) {
    throw new Error("Data obat tidak valid");
  }
  const b = body as Record<string, unknown>;
  const patch: Partial<ObatInput> = {};

  if (b.kodeObat !== undefined) {
    if (typeof b.kodeObat !== "string" || b.kodeObat.trim() === "") {
      throw new Error("Kode obat tidak boleh kosong");
    }
    patch.kodeObat = b.kodeObat.trim();
  }
  if (b.namaObat !== undefined) {
    if (typeof b.namaObat !== "string" || b.namaObat.trim() === "") {
      throw new Error("Nama obat tidak boleh kosong");
    }
    patch.namaObat = b.namaObat.trim();
  }
  if (b.satuan !== undefined) {
    if (typeof b.satuan !== "string" || b.satuan.trim() === "") {
      throw new Error("Satuan tidak boleh kosong");
    }
    patch.satuan = b.satuan.trim();
  }
  if (b.satuanKemasan !== undefined) {
    if (typeof b.satuanKemasan !== "string" || b.satuanKemasan.trim() === "") {
      throw new Error("Satuan kemasan tidak boleh kosong");
    }
    patch.satuanKemasan = b.satuanKemasan.trim();
  }
  if (b.batch !== undefined) {
    if (typeof b.batch !== "string" || b.batch.trim() === "") {
      throw new Error("Nomor batch tidak boleh kosong");
    }
    patch.batch = b.batch.trim();
  }
  if (b.tanggalKedaluwarsa !== undefined) {
    if (typeof b.tanggalKedaluwarsa !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.tanggalKedaluwarsa)) {
      throw new Error("Tanggal kedaluwarsa harus berformat YYYY-MM-DD");
    }
    patch.tanggalKedaluwarsa = b.tanggalKedaluwarsa;
  }
  if (b.stokMinimum !== undefined) {
    if (typeof b.stokMinimum !== "number" || !Number.isInteger(b.stokMinimum) || b.stokMinimum < 0) {
      throw new Error("Stok minimum harus berupa bilangan bulat tidak negatif");
    }
    patch.stokMinimum = b.stokMinimum;
  }

  if (Object.keys(patch).length === 0) {
    throw new Error("Tidak ada data yang diperbarui");
  }

  return patch;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  let id: number;
  try {
    id = parseId(params.id);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }

  const existing = getObatById(id);
  if (!existing) {
    return NextResponse.json({ error: "Obat tidak ditemukan" }, { status: 404 });
  }

  let patch: Partial<ObatInput>;
  try {
    const body = await request.json();
    patch = parseObatPatch(body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Data obat tidak valid";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const updated = updateObat(id, patch);
    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof DuplicateKodeObatError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
