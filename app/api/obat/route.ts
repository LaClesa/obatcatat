import { NextResponse } from "next/server";
import { createObat, listObat, DuplicateKodeObatError } from "../../../src/lib/repositories/obat.repository";
import { computeStockStatuses } from "../../../src/lib/stock";
import { env } from "../../../src/lib/env";
import type { ObatInput } from "../../../src/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? undefined;

  const obatList = listObat(search);
  const statuses = computeStockStatuses(obatList, {
    nearExpiryDays: env.nearExpiryDays,
    stokKritisRatio: env.stokKritisRatio,
  });
  const statusByObatId = new Map(statuses.map((status) => [status.obatId, status]));

  const data = obatList.map((obat) => ({
    ...obat,
    status: statusByObatId.get(obat.id) ?? null,
  }));

  return NextResponse.json({ data });
}

function parseObatInput(body: unknown): ObatInput {
  if (typeof body !== "object" || body === null) {
    throw new Error("Data obat tidak valid");
  }
  const b = body as Record<string, unknown>;

  const kodeObat = typeof b.kodeObat === "string" ? b.kodeObat.trim() : "";
  const namaObat = typeof b.namaObat === "string" ? b.namaObat.trim() : "";
  const satuan = typeof b.satuan === "string" ? b.satuan.trim() : "";
  const satuanKemasan = typeof b.satuanKemasan === "string" ? b.satuanKemasan.trim() : "";
  const batch = typeof b.batch === "string" ? b.batch.trim() : "";
  const tanggalKedaluwarsa = typeof b.tanggalKedaluwarsa === "string" ? b.tanggalKedaluwarsa : "";
  const stokMinimum = typeof b.stokMinimum === "number" ? b.stokMinimum : Number.NaN;

  if (!kodeObat) throw new Error("Kode obat wajib diisi");
  if (!namaObat) throw new Error("Nama obat wajib diisi");
  if (!satuan) throw new Error("Satuan wajib diisi");
  if (!satuanKemasan) throw new Error("Satuan kemasan wajib diisi");
  if (!batch) throw new Error("Nomor batch wajib diisi");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalKedaluwarsa)) {
    throw new Error("Tanggal kedaluwarsa harus berformat YYYY-MM-DD");
  }
  if (!Number.isInteger(stokMinimum) || stokMinimum < 0) {
    throw new Error("Stok minimum harus berupa bilangan bulat tidak negatif");
  }

  return { kodeObat, namaObat, satuan, satuanKemasan, batch, tanggalKedaluwarsa, stokMinimum };
}

export async function POST(request: Request) {
  let input: ObatInput;
  try {
    const body = await request.json();
    input = parseObatInput(body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Data obat tidak valid";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const created = createObat(input);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateKodeObatError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
