export interface Env {
  dbPath: string;
  nearExpiryDays: number;
  stokKritisRatio: number;
}

function parseIntEnv(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} harus berupa bilangan bulat positif, diterima: "${value}"`);
  }
  return parsed;
}

function parseRatioEnv(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1) {
    throw new Error(`${name} harus berupa angka antara 0 dan 1, diterima: "${value}"`);
  }
  return parsed;
}

export function loadEnv(): Env {
  return {
    dbPath: process.env.DB_PATH?.trim() || "./data/obatcatat.db",
    nearExpiryDays: parseIntEnv(process.env.NEAR_EXPIRY_DAYS, 90, "NEAR_EXPIRY_DAYS"),
    stokKritisRatio: parseRatioEnv(process.env.STOK_KRITIS_RATIO, 0.2, "STOK_KRITIS_RATIO"),
  };
}

export const env = loadEnv();
