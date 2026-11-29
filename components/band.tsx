/**
 * Primitif tata letak — Tectonic Precision v6.0
 *
 * Struktur ini mengikuti referensi `stitch_sayba_id_website_redesign/code.html`
 * baris demi baris. Perbedaan penting dari v5.0:
 *
 *   v5.0  semua section = pita penuh selebar layar (band), dipisah garis.
 *   v6.0  section = KOLOM TERBATAS `max-w-7xl mx-auto px-6 py-16`, dengan
 *         pita penuh HANYA untuk section berlatar beda (alternating).
 *
 * Itu pola yang dipakai referensi: sebagian besar section duduk di dalam
 * kolom 80rem yang sama, dan hanya section berlatar `surface-container-low`
 * yang melebar penuh dengan garis atas-bawah. Hasilnya halaman punya satu
 * sumbu kiri yang tegas, dengan dua pita penuh sebagai jeda.
 *
 * Tiga primitif:
 *   Section   — kolom terbatas, padding vertikal 4rem (py-16)
 *   Band      — pita penuh, dipakai untuk section berlatar beda
 *   SectionHead — eyebrow bernomor + judul + keterangan + aksi kanan
 */

import type React from "react"

/** Section: kolom terbatas 80rem, padding vertikal seragam. */
export function Section({
  children,
  className = "",
  id,
  labelledBy,
  as: Tag = "section",
  padat = false,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  labelledBy?: string
  as?: "section" | "div" | "article"
  /** Padding vertikal lebih rapat, untuk section yang menempel section lain. */
  padat?: boolean
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={`mx-auto w-full max-w-[var(--lebar-isi)] px-[var(--margin-sisi)] ${padat ? "py-8" : "py-10 md:py-16"} ${className}`}
    >
      {children}
    </Tag>
  )
}

/** Band: pita penuh selebar layar, untuk section berlatar beda. */
export function Band({
  children,
  className = "",
  id,
  labelledBy,
  as: Tag = "section",
  nada = "naik",
  garis = true,
  garisAtas,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  labelledBy?: string
  as?: "section" | "div" | "article"
  /** `naik` = surface-container-low (default referensi), `panel`, `kanvas`. */
  nada?: "naik" | "panel" | "kanvas"
  /** Garis atas dan bawah. Referensi memakai `border-y`. */
  garis?: boolean
  /** Alias lama: `garisAtas={false}` berarti tanpa garis atas. */
  garisAtas?: boolean
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      data-nada={nada}
      className={`w-full ${garis && garisAtas !== false ? "border-y" : garis && garisAtas === false ? "border-b" : ""} ${className}`}
      style={{
        backgroundColor: `var(--${nada})`,
        borderColor: "var(--garis)",
      }}
    >
      {children}
    </Tag>
  )
}

/**
 * SectionHead: kepala section bernomor.
 *
 * Bentuk persis referensi: nomor mono copper, pemisah "—", label huruf besar
 * redup, lalu judul Geist besar, keterangan, dan tautan aksi di kanan yang
 * sejajar dasar dengan judul. Garis 1px di bawah seluruh kepala.
 */
export function SectionHead({
  nomor,
  label,
  judul,
  keterangan,
  aksi,
  id,
}: {
  nomor: string
  label: string
  judul: string
  keterangan?: string
  aksi?: React.ReactNode
  id?: string
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-[var(--garis)] pb-5 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="label-mono" style={{ color: "var(--copper-teks)" }}>{nomor}</span>
          <span className="label-mono" aria-hidden="true">—</span>
          <span className="label-mono uppercase tracking-wider">{label}</span>
        </div>
        <h2
          id={id}
          className="text-[length:var(--teks-judul-besar)] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--tinta)]"
        >
          {judul}
        </h2>
        {keterangan && (
          <p className="max-w-xl text-[length:var(--teks-badan)] leading-relaxed text-[var(--tinta-redup)]">
            {keterangan}
          </p>
        )}
      </div>
      {aksi && <div className="shrink-0">{aksi}</div>}
    </div>
  )
}

/**
 * Tautan aksi bergaya referensi: mono, huruf besar, copper, panah diagonal.
 * Satu komponen supaya seluruh tautan "Lihat semua …" seragam.
 */
export function AksiTautan({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      className="label-mono inline-flex shrink-0 items-center gap-1.5 uppercase tracking-wider transition-colors hover:text-[var(--tinta)]"
      style={{ color: "var(--copper-teks)" }}
    >
      <span>{children}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17L17 7M17 7H8M17 7v9" strokeLinecap="square" />
      </svg>
    </a>
  )
}
