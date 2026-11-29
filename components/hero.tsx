import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { Band } from "@/components/band"

interface HeroData {
  title: string
  subtitle: string
  primaryButton: { text: string; href: string }
  secondaryButton: { text: string; href: string }
  badge?: string
}

/**
 * Tiga fakta yang bisa diverifikasi. Tidak ada angka pemasaran di sini:
 * jumlah departemen dan tahun berdiri bisa dicek, dan klaim "100% berkas
 * sumber" adalah janji kerja yang tertulis di setiap KAK.
 */
const FACTS = [
  { value: "02", label: "Departemen" },
  { value: "2025", label: "Berdiri sejak" },
  { value: "100%", label: "Berkas sumber" },
]

/**
 * Hero v4.0 — asimetris, tipografi fluid, tanpa globe.
 *
 * Bentuk asimetris (teks kiri, spesifikasi kanan) dipertahankan dari v3.0:
 * itu yang membedakannya dari hero rata tengah yang generik. Yang berubah:
 *
 *   1. Judul memakai `--teks-judul-1` (clamp 28→54px), bukan tiga nilai
 *      `text-[Npx]` bertingkat media query. Ukurannya berubah mulus.
 *   2. Keterangan memakai `--teks-badan` (clamp 14→16px).
 *   3. Badge lokasi memakai `--teks-mikro`, jadi tidak ada `text-[length:var(--teks-kecil)]`.
 *
 * Bola dunia yang dulu berputar di belakang judul sudah dihapus di v3.0:
 * ia melanggar larangan orb dan tidak membawa keterangan yang tidak sudah
 * ada di badge lokasi.
 */
export default function Hero({ data }: { data: HeroData }) {
  return (
    <Band id="beranda" nada="gelap" garisAtas={false} className="pt-28 md:pt-36">
      <div className="band-isi">
        <div className="hero-grid">
          {/* ── Kolom kiri: judul dan aksi ── */}
          <div>
            {data.badge && (
              <p
                className="animate-fade-in stagger-1 mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 font-medium text-ice/85"
                style={{ fontSize: "var(--teks-mikro)" }}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-soft" aria-hidden="true" />
                {data.badge}
              </p>
            )}

            <h1 className="hero-judul animate-blur-in stagger-2 text-ice">
              {data.title}
            </h1>

            <p className="hero-ket animate-fade-in-up stagger-3 mt-6 text-ice/70">
              {data.subtitle}
            </p>

            <div className="animate-fade-in-up stagger-4 btn-row mt-9 max-w-md sm:max-w-none">
              <Link href={data.primaryButton.href} className="btn-solid">
                {data.primaryButton.text}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link href={data.secondaryButton.href} className="btn-quiet">
                {data.secondaryButton.text}
              </Link>
            </div>

            {/* Garis ukur: penanda bahwa bagian judul selesai dan
                spesifikasi dimulai. Bukan dekorasi. */}
            <div className="hero-rule mt-10 md:mt-14" aria-hidden="true" />
          </div>

          {/* ── Kolom kanan: tabel spesifikasi ──
              Disusun seperti tabel spesifikasi gambar teknik: label di kiri,
              angka di kanan, garis rambut sebagai baris. */}
          <div className="animate-fade-in stagger-5 lg:pt-14">
            <p
              className="mb-4 font-bold uppercase tracking-[0.16em] text-orange-soft"
              style={{ fontSize: "var(--teks-mikro)" }}
            >
              Spesifikasi
            </p>
            <dl className="border-t border-white/12">
              {FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-4 border-b border-white/12 py-3.5"
                >
                  <dt
                    className="font-bold uppercase tracking-[0.12em] text-ice/70"
                    style={{ fontSize: "var(--teks-mikro)" }}
                  >
                    {fact.label}
                  </dt>
                  <dd
                    className="font-bold leading-none tracking-tight text-ice tabular-nums"
                    style={{ fontSize: "var(--teks-judul-kartu)" }}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Band>
  )
}
