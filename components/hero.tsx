import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Band } from "@/components/band"
import BangunanIsometrik from "@/components/bangunan-isometrik"

interface HeroData {
  title: string
  subtitle: string
  primaryButton: { text: string; href: string }
  secondaryButton: { text: string; href: string }
  badge?: string
}

/**
 * Empat fakta yang bisa diverifikasi. Tidak ada angka pemasaran: jumlah
 * departemen, tahun berdiri, dan janji berkas sumber semuanya bisa dicek.
 * Yang keempat (Lead Engineer) adalah janji kerja, bukan statistik.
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
 * Hero v5.0 — Tectonic Precision.
 *
 * Struktur mengikuti referensi: kolom teks 7/12 di kiri, visual 5/12 di
 * kanan, lalu bilah empat fakta di bawah yang dipisah garis atas.
 *
 * Yang berubah dari v4.0:
 *   - Latar kaca diganti nada graphite. Tidak ada blur, tidak ada bayangan.
 *   - Eyebrow jadi mono huruf besar dengan titik copper, bukan badge pill.
 *   - Visual: gambar statis diganti bangunan isometrik yang digambar dari
 *     geometri Rust/WASM, jadi tajam di semua ukuran dan ikut tema.
 *   - Fakta disusun sebagai empat kartu bergaris, bukan tabel spesifikasi.
 */
export default function Hero({ data }: { data: HeroData }) {
  return (
    <Band id="beranda" nada="gelap" garisAtas={false} className="pt-24 md:pt-28">
      <div className="band-isi">
        <div className="hero-grid">
          {/* ── Kolom teks ── */}
          <div className="flex flex-col gap-5">
            <p className="eyebrow animate-fade-in stagger-1">
              {data.badge ?? "IT Engineering & Geospatial Solutions"}
            </p>

            <h1 className="hero-judul animate-blur-in stagger-2">{data.title}</h1>

            <p className="hero-ket animate-fade-in-up stagger-3">{data.subtitle}</p>

            <div className="animate-fade-in-up stagger-4 flex flex-wrap items-center gap-3 pt-1">
              <Link href={data.primaryButton.href} className="btn-utama">
                {data.primaryButton.text}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link href={data.secondaryButton.href} className="btn-sekunder">
                {data.secondaryButton.text}
              </Link>
            </div>
          </div>

          {/* ── Kolom visual ── */}
          <div className="animate-fade-in stagger-5">
            <div className="overflow-hidden rounded-[var(--r-besar)] border border-[var(--garis)] bg-[var(--panel)]">
              <BangunanIsometrik />
            </div>
          </div>
        </div>

        {/* ── Bilah fakta ── */}
        <div className="stat-grid animate-fade-in stagger-6">
          {FAKTA.map((f) => (
            <div
              key={f.label}
              className="kartu flex flex-col justify-between gap-2 p-4 md:p-5"
            >
              <div className="flex flex-col gap-1">
                <span
                  className="angka text-[var(--teks-judul-besar)] font-semibold leading-none"
                  style={{ color: f.aksen ? "var(--copper-teks)" : "var(--tinta)" }}
                >
                  {f.nilai}
                </span>
                <span
                  className="label-mono"
                  style={{ color: f.aksen ? "var(--copper-teks)" : "var(--tinta-redup)" }}
                >
                  {f.label}
                </span>
              </div>
              <p className="text-[var(--teks-mikro)] leading-relaxed text-[var(--tinta-redup)]">
                {f.ket}
              </p>
            </div>
          ))}
        </div>

        {/* Tautan sekunder: satu-satunya tempat panah diagonal dipakai,
            meniru pola referensi. */}
        <div className="mt-6 flex justify-end">
          <Link
            href="/portfolio"
            className="label-mono inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tinta)]"
          >
            Lihat pekerjaan
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Band>
  )
}
