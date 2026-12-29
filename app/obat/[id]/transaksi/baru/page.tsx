"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import type { Obat } from "../../../../../src/lib/types";

function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const styles: Record<string, CSSProperties> = {
  page: { padding: "24px", maxWidth: "560px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "16px" },
  headerRow: { display: "flex", flexDirection: "column", gap: "4px" },
  title: { fontFamily: "var(--font-plus-jakarta-sans)", fontSize: "22px", fontWeight: 700, color: "#122534", margin: 0 },
  subtitle: { fontFamily: "var(--font-noto-sans)", fontSize: "14px", color: "#4C6271", margin: 0 },
  mono: { fontFamily: "var(--font-jetbrains-mono)" },
  card: { background: "#FFFFFF", border: "1px solid #CFDAE1", borderRadius: "4px", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontFamily: "var(--font-noto-sans)", fontSize: "13px", fontWeight: 600, color: "#122534" },
  input: {
    padding: "12px",
    border: "1px solid #CFDAE1",
    borderRadius: "4px",
    fontFamily: "var(--font-noto-sans)",
    fontSize: "15px",
    color: "#122534",
    width: "100%",
    boxSizing: "border-box",
    background: "#FFFFFF",
  },
  row: { display: "flex", gap: "12px" },
  primaryButton: {
    background: "#1B4E78",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "4px",
    padding: "14px 16px",
    fontFamily: "var(--font-plus-jakarta-sans)",
    fontWeight: 600,
    fontSize: "15px",
    cursor: "pointer",
    width: "100%",
  },
  cancelLink: { color: "#4C6271", fontFamily: "var(--font-noto-sans)", fontSize: "14px", textAlign: "center", textDecoration: "underline" },
  errorBanner: { background: "#FEE4E2", border: "1px solid #FDA29B", color: "#B42318", padding: "12px 16px", borderRadius: "4px", fontFamily: "var(--font-noto-sans)", fontSize: "14px" },
  successBanner: { background: "#ECFDF3", border: "1px solid #ABEFC6", color: "#067647", padding: "12px 16px", borderRadius: "4px", fontFamily: "var(--font-noto-sans)", fontSize: "14px" },
  infoBanner: { background: "#FFFAEB", border: "1px solid #FEC84B", color: "#B54708", padding: "12px 16px", borderRadius: "4px", fontFamily: "var(--font-noto-sans)", fontSize: "14px" },
};

export default function TransaksiBaruPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const obatId = params.id;

  const [obat, setObat] = useState<Obat | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tanggal, setTanggal] = useState(todayIso);
  const [keterangan, setKeterangan] = useState("");
  const [jumlahMasuk, setJumlahMasuk] = useState("");
  const [jumlahKeluar, setJumlahKeluar] = useState("");
  const [paraf, setParaf] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "info"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/obat/${obatId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Data obat tidak dapat dimuat");
        }
        return response.json();
      })
      .then((body) => {
        if (!cancelled) {
          setObat(body.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Data obat tidak dapat dimuat. Periksa koneksi, lalu coba lagi.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [obatId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);

    const masuk = jumlahMasuk.trim() ? Number.parseInt(jumlahMasuk, 10) : 0;
    const keluar = jumlahKeluar.trim() ? Number.parseInt(jumlahKeluar, 10) : 0;

    if (!keterangan.trim()) {
      setError("Keterangan wajib diisi");
      return;
    }
    if (Number.isNaN(masuk) || masuk < 0 || Number.isNaN(keluar) || keluar < 0) {
      setError("Jumlah masuk dan jumlah keluar harus berupa bilangan bulat tidak negatif");
      return;
    }
    if (masuk === 0 && keluar === 0) {
      setError("Isi jumlah masuk atau jumlah keluar");
      return;
    }
    if (!paraf.trim()) {
      setError("Paraf wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/obat/${obatId}/transaksi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal,
          keterangan: keterangan.trim(),
          jumlahMasuk: masuk,
          jumlahKeluar: keluar,
          paraf: paraf.trim(),
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error ?? "Gagal menyimpan transaksi");
        setSubmitting(false);
        return;
      }

      const body = await response.json().catch(() => null);
      if (body?.queued) {
        setFeedback({
          tone: "info",
          message: "Koneksi tidak tersedia. Transaksi disimpan di perangkat dan akan dikirim otomatis saat online.",
        });
        setSubmitting(false);
        return;
      }

      router.push(`/obat/${obatId}/kartu-stok`);
      router.refresh();
    } catch {
      setFeedback({
        tone: "info",
        message: "Koneksi tidak tersedia. Transaksi disimpan di perangkat dan akan dikirim otomatis saat online.",
      });
      setSubmitting(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <h1 style={styles.title}>Catat Transaksi</h1>
        {obat ? (
          <p style={styles.subtitle}>
            {obat.namaObat} <span style={styles.mono}>&middot; {obat.kodeObat}</span> &middot; Sisa saat ini {obat.sisaStok}{" "}
            {obat.satuan}
          </p>
        ) : loadError ? (
          <p style={styles.subtitle}>{loadError}</p>
        ) : (
          <p style={styles.subtitle}>Memuat data obat&hellip;</p>
        )}
      </div>

      {error ? <div style={styles.errorBanner}>{error}</div> : null}
      {feedback ? (
        <div style={feedback.tone === "success" ? styles.successBanner : styles.infoBanner}>{feedback.message}</div>
      ) : null}

      <form style={styles.card} onSubmit={handleSubmit}>
        <div style={styles.field}>
          <label style={styles.label} htmlFor="tanggal">
            Tanggal
          </label>
          <input
            id="tanggal"
            type="date"
            value={tanggal}
            onChange={(event) => setTanggal(event.target.value)}
            style={styles.input}
            required
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label} htmlFor="keterangan">
            Keterangan
          </label>
          <input
            id="keterangan"
            type="text"
            value={keterangan}
            onChange={(event) => setKeterangan(event.target.value)}
            placeholder="Contoh: Penerimaan dari Gudang Farmasi / Pemakaian Poli Umum"
            style={styles.input}
            required
          />
        </div>

        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="jumlahMasuk">
              Jumlah Masuk{obat ? ` (${obat.satuan})` : ""}
            </label>
            <input
              id="jumlahMasuk"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={jumlahMasuk}
              onChange={(event) => setJumlahMasuk(event.target.value)}
              placeholder="0"
              style={styles.input}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="jumlahKeluar">
              Jumlah Keluar{obat ? ` (${obat.satuan})` : ""}
            </label>
            <input
              id="jumlahKeluar"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={jumlahKeluar}
              onChange={(event) => setJumlahKeluar(event.target.value)}
              placeholder="0"
              style={styles.input}
            />
          </div>
        </div>

        <div style={styles.field}>
          <label style={styles.label} htmlFor="paraf">
            Paraf Petugas
          </label>
          <input
            id="paraf"
            type="text"
            value={paraf}
            onChange={(event) => setParaf(event.target.value)}
            placeholder="Inisial petugas"
            style={styles.input}
            required
          />
        </div>

        <button type="submit" style={styles.primaryButton} disabled={submitting}>
          {submitting ? "Menyimpan\u2026" : "Simpan Transaksi"}
        </button>

        <Link href={`/obat/${obatId}/kartu-stok`} style={styles.cancelLink}>
          Batal, kembali ke Kartu Stok
        </Link>
      </form>
    </div>
  );
}
