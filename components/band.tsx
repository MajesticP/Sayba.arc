/**
 * Pita dan kepala section — primitif wajah baru (v3.0, "Editorial Bands").
 *
 * Menggantikan wajah v2.0 (panel melayang + titik jendela + bilah judul).
 * Yang berubah adalah ARSITEKTUR halaman, bukan warnanya:
 *
 *   v2.0  tiap section = lembar kerja yang mengambang di atas meja, punya
 *         celah kiri-kanan, sudut membulat, titik jendela, dan bilah judul.
 *         Akibatnya tiap section terbaca sebagai kartu terpisah.
 *
 *   v3.0  section = PITA selebar layar yang menempel ke tepi kiri-kanan.
 *         Tidak ada celah, tidak ada titik jendela, tidak ada bilah judul.
 *         Section dipisahkan GARIS RAMBUT, bukan jarak dan bayangan.
 *         Akibatnya halaman terbaca sebagai satu dokumen panjang, seperti
 *         laporan teknik — bukan tumpukan kartu.
 *
 * Kenapa ini wajah baru dan bukan poles: bentuk, irama jarak, dan penanda
 * navigasi berubah. Yang dipertahankan hanya palet dan kaca, karena itu
 * identitas merek yang sudah disetujui.
 *
 * Kaca tetap dipakai, tapi perannya berubah: bukan lagi wadah section,
 * melainkan latar pita tipis yang membiarkan meja terlihat menembusnya.
 */

import type React from "react"

/** Nada pita. */
type Nada = "terang" | "gelap" | "kaca"

/**
 * Band: satu pita penuh selebar layar.
 *
 * Tidak ada celah kiri-kanan, tidak ada bayangan melayang: pita menempel ke
 * tepi. Pemisah antar pita adalah garis rambut 1px, sama seperti garis pada
 * gambar teknik.
 */
export function Band({
  children,
  className = "",
  id,
  nada = "terang",
  labelledBy,
  as: Tag = "section",
  garisAtas = true,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  nada?: Nada
  labelledBy?: string
  as?: "section" | "div" | "article"
  /** Garis rambut di tepi atas pita. Matikan untuk pita pertama. */
  garisAtas?: boolean
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      data-nada={nada}
      className={`band ${garisAtas ? "band-garis" : ""} ${className}`}
    >
      {children}
    </Tag>
  )
}

/**
 * SectionHead: kepala section bernomor.
 *
 * Nomor besar di kiri (01, 02, ...) adalah penanda posisi pembaca — pola
 * yang dipakai laporan teknik dan majalah, dan yang paling membedakan wajah
 * ini dari versi panel. Nomornya dekoratif (aria-hidden), tapi teksnya
 * memberi urutan visual yang jelas tanpa perlu ikon.
 *
 * Garis rambut di bawah kepala section memisahkan judul dari isinya, seperti
 * garis di bawah kepala bab.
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
  /** Nomor urut section, mis. "01". */
  nomor: string
  /** Label kecil di atas judul, mis. "Layanan". */
  label: string
  /** Judul section. */
  judul: string
  /** Satu kalimat penjelas. */
  keterangan?: string
  /** Tautan atau tombol di kanan. */
  aksi?: React.ReactNode
  /** id untuk elemen judul, dipakai aria-labelledby. */
  id?: string
  /** Teks terang untuk pita gelap. */
  terang?: boolean
}) {
  return (
    <div className="section-head">
      <div className="section-head-nomor" aria-hidden="true">
        {nomor}
      </div>
      <div className="section-head-isi">
        <p className={`section-head-label ${terang ? "text-orange-soft" : "text-orange-text"}`}>{label}</p>
        <div className="section-head-baris">
          <div className="min-w-0">
            <h2
              id={id}
              className={`section-head-judul ${terang ? "text-ice" : "text-navy"}`}
            >
              {judul}
            </h2>
            {keterangan && (
              <p className={`section-head-ket ${terang ? "text-ice/70" : "text-slate-brand"}`}>{keterangan}</p>
            )}
          </div>
          {aksi && <div className="section-head-aksi">{aksi}</div>}
        </div>
      </div>
    </div>
  )
}

/**
 * Latar meja halaman.
 *
 * Dipertahankan dari v2.0 karena ia sumber tekstur yang dibiaskan kaca.
 * Yang dihapus: tanda registrasi sudut layar — itu milik bahasa "lembar
 * kertas di atas meja" yang sudah tidak dipakai.
 */
export default function CuttingBoardBackground({
  variant = "section",
  tone = "dark",
  className = "",
}: {
  variant?: "page" | "section"
  tone?: "dark" | "light"
  className?: string
}) {
  if (variant === "page") {
    return <div aria-hidden="true" className={`board-page ${className}`} />
  }

  const lineColor = tone === "dark" ? "rgba(244,246,249,0.30)" : "rgba(17,42,70,0.30)"

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className={`absolute inset-0 ${tone === "dark" ? "cutting-grid-dark" : "cutting-grid"}`} />
      <div className="absolute inset-x-0 top-1/3 h-px overflow-hidden">
        <div
          className="h-full w-1/3 animate-sweep"
          style={{
            background: `linear-gradient(90deg, transparent, ${lineColor}, transparent)`,
            opacity: 0.35,
          }}
        />
      </div>
    </div>
  )
}
