import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Section } from "@/components/band"
import BangunanIsometrik from "@/components/bangunan-isometrik"

interface HeroData {
  title: string
  subtitle: string
  primaryButton: { text: string; href: string }
  secondaryButton: { text: string; href: string }
  badge?: string
}

/**
 * Empat fakta. Angka dan teks mengikuti referensi; yang berubah hanya
 * penyajiannya — kini sel tabel, bukan kartu terpisah.
 */
const FAKTA = [
  { nilai: "02", label: "Departemen teknis", ket: "Perangkat lunak & rekayasa" },
  { nilai: "2025", label: "Tahun berdiri", ket: "Terdaftar OSS, standar KAK" },
  { nilai: "100%", label: "Berkas sumber", ket: "Kode & berkas CAD/GIS" },
  { nilai: "01", label: "Lead engineer", ket: "Satu penanggung jawab" },
]

/**
 * Hero — Architectural Editorial.
 *
 * Perbedaan dari versi sebelumnya:
 *
 *   - Judul memakai serif display, bukan sans tebal. Serif besar dengan
 *     tracking rapat adalah tanda tangan bahasa editorial arsitektural;
 *     sans tebal terbaca seperti judul iklan.
 *   - Teks memakai `text-wrap: balance` supaya baris terakhir tidak
 *     menggantung satu kata.
 *   - Visual 3D di kanan dengan bingkai tipis — bukan kartu berbayang.
 *   - Bilah fakta berupa SEL TABEL dengan garis pemisah 1px, bukan empat
 *     kartu terpisah. Lebih tenang, dan tidak mengulang bentuk kartu yang
 *     sudah dipakai di section lain.
 */
export default function Hero({ data }: { data: HeroData }) {
  return (
    <Section id="beranda" className="pt-28 md:pt-32">
      <div className="hero-grid">
        {/* ── Teks ── */}
        <div className="flex flex-col gap-6">
          <p className="eyebrow">{data.badge ?? "IT Engineering & Geospatial"}</p>

          <h1 className="hero-judul">{data.title}</h1>

          <p className="hero-ket">{data.subtitle}</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={data.primaryButton.href} className="btn-utama">
              {data.primaryButton.text}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link href={data.secondaryButton.href} className="btn-garis">
              {data.secondaryButton.text}
            </Link>
          </div>
        </div>

        {/* ── Visual ── */}
        <div>
          <div
            className="relative overflow-hidden rounded-[var(--r-panel)] border"
            style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-kartu)" }}
          >
            <BangunanIsometrik />

            {/* Keterangan visual: satu baris, di bawah gambar. */}
            <div
              className="flex items-center justify-between gap-3 border-t px-4 py-3"
              style={{ borderColor: "var(--garis)" }}
            >
              <span className="label-mono">Sistem · Spasial · CAD/BIM</span>
              <span className="label-mono angka">0°01′S 109°20′E</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bilah fakta: sel tabel ── */}
      <dl className="stat-grid">
        {FAKTA.map((f) => (
          <div key={f.label} className="stat-sel">
            <dt className="label-mono order-2">{f.label}</dt>
            <dd
              className="angka order-1 text-[var(--teks-judul-kecil)] leading-none"
              style={{ fontFamily: "var(--font-judul)", color: "var(--tinta)" }}
            >
              {f.nilai}
            </dd>
            <p className="order-3 mt-1 text-[var(--teks-mikro)] leading-relaxed" style={{ color: "var(--tinta-hantu)" }}>
              {f.ket}
            </p>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex justify-end">
        <Link
          href="/portfolio"
          className="label-mono inline-flex items-center gap-1.5 transition-colors hover:text-[var(--copper-teks)]"
        >
          Lihat pekerjaan kami
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  )
}
