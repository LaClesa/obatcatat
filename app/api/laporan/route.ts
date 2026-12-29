import { NextResponse } from "next/server";
import { listObat } from "../../../src/lib/repositories/obat.repository";
import { listTransaksiByObatId } from "../../../src/lib/repositories/transaksi.repository";
import { computeLaporanLPLPO, type ObatTransaksi } from "../../../src/lib/lplpo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const periodeMulai = searchParams.get("periodeMulai");
  const periodeSelesai = searchParams.get("periodeSelesai");

  if (!periodeMulai || !/^\d{4}-\d{2}-\d{2}$/.test(periodeMulai)) {
    return NextResponse.json({ error: "periodeMulai wajib diisi dengan format YYYY-MM-DD" }, { status: 400 });
  }
  if (!periodeSelesai || !/^\d{4}-\d{2}-\d{2}$/.test(periodeSelesai)) {
    return NextResponse.json({ error: "periodeSelesai wajib diisi dengan format YYYY-MM-DD" }, { status: 400 });
  }

  const obatList = listObat();
  const data: ObatTransaksi[] = obatList.map((obat) => ({
    obat,
    transaksi: listTransaksiByObatId(obat.id),
  }));

  try {
    const laporan = computeLaporanLPLPO(data, periodeMulai, periodeSelesai);
    return NextResponse.json({ data: laporan });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyusun laporan";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
