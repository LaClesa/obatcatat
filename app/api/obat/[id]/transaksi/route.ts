import { NextResponse } from "next/server";
import { getObatById } from "../../../../../src/lib/repositories/obat.repository";
import {
  createTransaksi,
  listTransaksiByObatId,
  StokTidakCukupError,
} from "../../../../../src/lib/repositories/transaksi.repository";
import type { TransaksiInput } from "../../../../../src/lib/types";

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

  const transaksi = listTransaksiByObatId(id);
  return NextResponse.json({ data: { obat, transaksi } });
}

function parseTransaksiInput(body: unknown, obatId: number): TransaksiInput {
  if (typeof body !== "object" || body === null) {
    throw new Error("Data transaksi tidak valid");
  }
  const b = body as Record<string, unknown>;

  const tanggal = typeof b.tanggal === "string" ? b.tanggal : "";
  const keterangan = typeof b.keterangan === "string" ? b.keterangan.trim() : "";
  const jumlahMasuk = typeof b.jumlahMasuk === "number" ? b.jumlahMasuk : 0;
  const jumlahKeluar = typeof b.jumlahKeluar === "number" ? b.jumlahKeluar : 0;
  const paraf = typeof b.paraf === "string" ? b.paraf.trim() : "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    throw new Error("Tanggal harus berformat YYYY-MM-DD");
  }
  if (!keterangan) {
    throw new Error("Keterangan wajib diisi");
  }
  if (!Number.isInteger(jumlahMasuk) || jumlahMasuk < 0) {
    throw new Error("Jumlah masuk harus berupa bilangan bulat tidak negatif");
  }
  if (!Number.isInteger(jumlahKeluar) || jumlahKeluar < 0) {
    throw new Error("Jumlah keluar harus berupa bilangan bulat tidak negatif");
  }
  if (jumlahMasuk === 0 && jumlahKeluar === 0) {
    throw new Error("Isi jumlah masuk atau jumlah keluar");
  }
  if (!paraf) {
    throw new Error("Paraf wajib diisi");
  }

  return { obatId, tanggal, keterangan, jumlahMasuk, jumlahKeluar, paraf };
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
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

  let input: TransaksiInput;
  try {
    const body = await request.json();
    input = parseTransaksiInput(body, id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Data transaksi tidak valid";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const created = createTransaksi(input);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof StokTidakCukupError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
