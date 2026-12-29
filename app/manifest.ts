import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Obatcatat \u2014 Kartu Stok Obat Puskesmas",
    short_name: "Obatcatat",
    description: "Pencatatan kartu stok dan peringatan kedaluwarsa obat puskesmas",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#EEF3F6",
    theme_color: "#1B4E78",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
