/**
 * Pita dan kepala section — primitif wajah SAYBA ARC v5.0
 * (Tectonic Precision).
 *
 * Menggantikan primitif kaca v4.0. Bentuk pitanya SAMA (section selebar
 * layar, dipisah garis), karena referensi Tectonic Precision juga memakai
 * pola itu. Yang berubah adalah bahannya: graphite bertingkat, garis 1px,
 * tanpa blur, tanpa bayangan.
 *
 * Nama prop dipertahankan (`nada`, `garisAtas`, `nomor`) supaya 18 call site
 * tidak perlu disunting. Arti `terang` bergeser: dulu "kertas putih", kini
 * "permukaan panel" — satu tingkat di atas kanvas. Tidak ada permukaan putih
 * di tema ini.
 */

import type React from "react"

type Nada = "terang" | "gelap" | "kaca"

/**
 * Band: satu pita penuh selebar layar.
 *
 * `bertanda` menambah garis atas DAN bawah, pola section referensi untuk
 * bagian yang perlu dipisahkan dari tetangganya tanpa mengubah nada.
 */
export function Band({
  children,
  className = "",
  id,
  nada = "terang",
  labelledBy,
  as: Tag = "section",
  garisAtas = true,
  bertanda = false,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  nada?: Nada
  labelledBy?: string
  as?: "section" | "div" | "article"
  garisAtas?: boolean
  bertanda?: boolean
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      data-nada={nada}
      className={`band ${garisAtas ? "band-garis" : ""} ${bertanda ? "band-bertanda" : ""} ${className}`}
    >
      {children}
    </Tag>
  )
}

/**
 * SectionHead: kepala section.
 *
 * Bentuknya mengikuti referensi: eyebrow mono huruf besar (dengan nomor
 * di dalamnya, mis. "01 — LAYANAN"), judul Geist, keterangan redup, aksi di
 * kanan, dan garis 1px selebar pita di bawahnya.
 *
 * Nomor TIDAK lagi berupa angka raksasa di kolom sendiri. Di referensi,
 * nomor hidup di dalam eyebrow sebagai penanda urutan — lebih tenang, dan
 * tidak memakan satu kolom grid yang bisa dipakai isi.
 */
export function SectionHead({
  nomor,
  label,
  judul,
  keterangan,
  aksi,
  id,
  terang = false,
}: {
  nomor: string
  label: string
  judul: string
  keterangan?: string
  aksi?: React.ReactNode
  id?: string
  /** Dipertahankan untuk kompatibilitas; tema ini tidak punya varian terang. */
  terang?: boolean
}) {
  return (
    <div className="section-head">
      <p className="section-head-label">
        {nomor} — {label}
      </p>
      <div className="section-head-baris">
        <div className="min-w-0">
          <h2 id={id} className="section-head-judul">
            {judul}
          </h2>
          {keterangan && <p className="section-head-ket">{keterangan}</p>}
        </div>
        {aksi && <div className="section-head-aksi">{aksi}</div>}
      </div>
    </div>
  )
}

/**
 * Latar meja halaman.
 *
 * Di tema ini tidak ada tekstur meja: latar halaman adalah kanvas graphite
 * polos. Komponen dipertahankan sebagai no-op supaya layout tidak perlu
 * diubah, dan supaya kalau nanti tekstur dibutuhkan lagi, tempatnya jelas.
 */
export default function CuttingBoardBackground({
  variant = "section",
  className = "",
}: {
  variant?: "page" | "section"
  tone?: "dark" | "light"
  className?: string
}) {
  if (variant === "page") {
    return <div aria-hidden="true" className={`fixed inset-0 z-0 bg-[var(--kanvas)] ${className}`} />
  }
  return null
}
