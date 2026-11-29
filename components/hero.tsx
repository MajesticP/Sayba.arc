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
 * Empat fakta. Susunan dan teks mengikuti referensi persis: dua departemen,
 * tahun berdiri, berkas sumber, satu lead engineer.
 */
const FAKTA = [
  {
    nilai: "02",
    label: "Departemen Teknis",
    ket: "Software Architecture & Engineering Consulting",
  },
  {
    nilai: "2025",
    label: "Tahun Berdiri",
    ket: "Legalitas resmi terdaftar OSS & standar KAK",
  },
  {
    nilai: "100%",
    label: "Berkas Sumber",
    ket: "Akses penuh kode program & file mentah CAD/GIS",
    aksen: true,
  },
  {
    nilai: "01",
    label: "Lead Engineer",
    ket: "Satu penanggung jawab teknis tiap proyek",
  },
]

/**
 * Hero — struktur persis referensi (code.html baris 48-125):
 *
 *   grid 12 kolom, teks 7 kolom kiri / visual 5 kolom kanan, items-center.
 *   Di dalam visual: gambar + overlay gradien dari bawah + chip koordinat
 *   kanan-atas + label kiri-bawah + grafik garis kanan-bawah.
 *   Di bawah grid: bilah empat kartu, dipisah garis atas.
 *
 * Yang berbeda dari referensi hanya isi: gambarnya bangunan isometrik yang
 * digambar dari geometri Rust/WASM (bukan foto), supaya tajam di semua ukuran
 * dan ikut tema tanpa aset biner.
 */
export default function Hero({ data }: { data: HeroData }) {
  return (
    <Section id="beranda" className="pt-24 md:pt-28">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* ── Teks: 7 kolom ── */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0"
              style={{ backgroundColor: "var(--copper)", borderRadius: "var(--r-mikro)" }}
              aria-hidden="true"
            />
            <span className="label-mono uppercase tracking-wider" style={{ color: "var(--copper-teks)" }}>
              {data.badge ?? "IT Engineering & Geospatial Solutions"}
            </span>
          </div>

          <h1 className="max-w-[20ch] text-[length:var(--teks-judul-raksasa)] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--tinta)]">
            {data.title}
          </h1>

          <p className="max-w-2xl text-[length:var(--teks-badan-besar)] leading-relaxed text-[var(--tinta-redup)]">
            {data.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link href={data.primaryButton.href} className="btn-utama">
              {data.primaryButton.text}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link href={data.secondaryButton.href} className="btn-sekunder">
              {data.secondaryButton.text}
            </Link>
          </div>
        </div>

        {/* ── Visual: 5 kolom ── */}
        <div className="lg:col-span-5">
          <div
            className="relative overflow-hidden rounded-[var(--r-besar)] border"
            style={{ borderColor: "var(--garis)", backgroundColor: "var(--naik)" }}
          >
            <BangunanIsometrik />

            {/* Chip koordinat kanan-atas, persis referensi. */}
            <div className="pointer-events-none absolute right-3 top-3">
              <span
                className="label-mono inline-flex items-center px-2 py-1"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--kanvas) 80%, transparent)",
                  border: "1px solid var(--garis)",
                  borderRadius: "var(--r-kecil)",
                }}
              >
                0°01′S, 109°20′E
              </span>
            </div>

            {/* Label kiri-bawah + grafik garis kanan-bawah, persis referensi. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
              <div className="flex flex-col gap-1">
                <span className="label-mono uppercase" style={{ color: "var(--copper-teks)" }}>
                  Sistem &amp; Geospasial Terintegrasi
                </span>
                <span className="label-mono" style={{ color: "var(--tinta)" }}>
                  IT Systems · Spatial GIS · CAD/BIM
                </span>
              </div>
              <svg width="64" height="32" viewBox="0 0 64 32" fill="none" aria-hidden="true" style={{ color: "var(--copper)" }}>
                <path d="M2 28L18 14L30 20L46 6L62 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                <circle cx="18" cy="14" r="2" fill="currentColor" />
                <circle cx="46" cy="6" r="2" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bilah fakta: 4 kartu, dipisah garis atas ── */}
      <div className="mt-12 grid grid-cols-2 gap-4 border-t pt-10 lg:grid-cols-4" style={{ borderColor: "var(--garis)" }}>
        {FAKTA.map((f) => (
          <div
            key={f.label}
            className="flex flex-col justify-between gap-2 rounded-[var(--r-besar)] border p-5"
            style={{ borderColor: "var(--garis)", backgroundColor: "var(--naik)" }}
          >
            <div className="flex flex-col gap-1">
              <span
                className="angka text-[length:var(--teks-judul-besar)] font-semibold leading-none"
                style={{ color: f.aksen ? "var(--copper-teks)" : "var(--tinta)" }}
              >
                {f.nilai}
              </span>
              <span className="label-mono uppercase" style={{ color: f.aksen ? "var(--copper-teks)" : "var(--tinta-redup)" }}>
                {f.label}
              </span>
            </div>
            <p className="text-[0.75rem] leading-relaxed text-[var(--tinta-redup)]">{f.ket}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}
