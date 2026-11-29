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
 * Hero v3.0 — asimetris.
 *
 * Perubahan wajah dari v2.0:
 *
 *   v2.0  teks rata TENGAH, bola dunia di belakangnya sebagai latar, strip
 *         fakta di bawah dalam satu baris rata tengah.
 *   v3.0  teks rata KIRI di kolom 7/12, panel data di kolom kanan sebagai
 *         blok terpisah, bola dunia pindah ke sisi kanan sebagai penanda
 *         lokasi yang berdampingan dengan data — bukan latar di belakang teks.
 *
 * Alasan: hero rata tengah adalah bentuk paling umum dan paling tidak
 * berkarakter. Rata kiri dengan panel data di kanan membaca seperti halaman
 * judul laporan teknik: judul, keterangan, lalu spesifikasi di kolom kanan.
 *
 * Bola dunia tetap ada (ia membawa keterangan: dari mana kami bekerja), tapi
 * sekarang ia tidak lagi berada di belakang huruf, jadi kontras teks tidak
 * lagi bergantung pada opasitasnya.
 */
export default function Hero({ data }: { data: HeroData }) {
  return (
    <Band id="beranda" nada="gelap" garisAtas={false} className="pt-28 md:pt-36">
      <div className="band-isi">
        <div className="hero-grid">
          {/* ── Kolom kiri: judul dan aksi ── */}
          <div>
            {data.badge && (
              <p className="animate-fade-in stagger-1 mb-6 inline-flex items-center gap-2 rounded-full border border-ice/20 bg-navy/55 px-3 py-1.5 text-[11.5px] font-medium text-ice">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-soft" aria-hidden="true" />
                {data.badge}
              </p>
            )}

            <h1 className="animate-blur-in stagger-2 max-w-[19ch] text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-ice sm:text-[42px] lg:text-[54px]">
              {data.title}
            </h1>

            <p className="animate-fade-in-up stagger-3 mt-6 max-w-[54ch] text-[14px] leading-relaxed text-ice/70 md:text-[16.5px]">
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

            {/* Garis ukur: penanda bahwa bagian judul selesai dan spesifikasi
                dimulai. Bukan dekorasi — ia satu-satunya garis di kolom ini. */}
            <div className="hero-rule mt-10 md:mt-14" aria-hidden="true" />
          </div>

          {/* ── Kolom kanan: spesifikasi ──
              Di v2.0 kolom ini berisi bola dunia berputar di belakang judul.
              Bola itu dihapus: DESIGN.md melarang orb dan lingkaran berputar,
              dan di wajah editorial ia terbaca sebagai hiasan, bukan
              keterangan. Yang tersisa hanya data — dan data itu sendiri sudah
              cukup mengisi kolom kanan.

              Spesifikasi disusun sebagai tabel gambar teknik: label di kiri,
              angka di kanan, garis rambut sebagai baris. */}
          <div className="animate-fade-in stagger-5 lg:pt-14">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-soft">
              Spesifikasi
            </p>
            <dl className="border-t border-white/12">
              {FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-4 border-b border-white/12 py-3.5"
                >
                  <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ice/70">
                    {fact.label}
                  </dt>
                  <dd className="text-[20px] font-bold leading-none tracking-tight text-ice tabular-nums md:text-[23px]">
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
