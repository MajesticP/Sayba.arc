import Link from "next/link"
import { ArrowUpRight, Mail, MessageCircle, Lock, FolderArchive, Headset } from "lucide-react"
import { Section } from "@/components/band"

interface CTAData { title: string; subtitle: string; buttonText: string; buttonHref: string }

/**
 * CTA — struktur persis referensi (code.html baris 396-450).
 *
 * Dua kartu sejajar dalam grid 12 kolom:
 *   kiri 7 kolom: label mono copper, judul, paragraf, tiga baris jaminan
 *                 (ikon + teks), lalu dua tombol (WhatsApp + Email).
 *   kanan 5 kolom: panel peta dengan chip "Wilayah Kerja" di kanan-atas,
 *                 lalu baris koordinat + "PROFIL →" di bawahnya.
 *
 * Peta digambar sebagai SVG garis (bukan iframe Google Maps): nol permintaan
 * jaringan pihak ketiga, nol cookie, dan tetap tajam di semua ukuran.
 */
export default function CTA({ data }: { data: CTAData }) {
  return (
    <Section id="cta" labelledBy="cta-heading">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* ── Kiri: 7 kolom ── */}
        <div
          className="flex flex-col justify-between gap-6 rounded-[var(--r-besar)] border p-6 lg:col-span-7 lg:p-10"
          style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-naik)" }}
        >
          <div className="flex flex-col gap-4">
            <span className="label-mono uppercase" style={{ color: "var(--copper-teks)" }}>
              Komitmen &amp; Mulai Diskusi
            </span>

            <h2
              id="cta-heading"
              className="text-[length:var(--teks-judul-besar)] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--tinta)]"
            >
              {data.title}
            </h2>

            <p className="text-[length:var(--teks-badan)] leading-relaxed text-[var(--tinta-redup)]">
              {data.subtitle}
            </p>

            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
              {[
                { Icon: Lock, teks: "Tanpa Vendor Lock-in" },
                { Icon: FolderArchive, teks: "100% Raw Data Handover" },
                { Icon: Headset, teks: "Langsung ke Engineer" },
              ].map(({ Icon, teks }) => (
                <div key={teks} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" style={{ color: "var(--copper-teks)" }} aria-hidden="true" />
                  <span className="text-[0.75rem] text-[var(--tinta)]">{teks}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link href={data.buttonHref} className="btn-utama">
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {data.buttonText}
            </Link>
            <Link href="/contact" className="btn-sekunder">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              Kirim Email Penugasan
            </Link>
          </div>
        </div>

        {/* ── Kanan: 5 kolom ── */}
        <div
          className="flex flex-col justify-between gap-4 rounded-[var(--r-besar)] border p-6 lg:col-span-5"
          style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-kartu)" }}
        >
          <div
            className="relative h-52 w-full overflow-hidden rounded-[var(--r-besar)] border"
            style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas)" }}
          >
            <PetaRingkas />
            <span
              className="label-mono absolute right-2 top-2 px-2 py-0.5 uppercase"
              style={{
                backgroundColor: "color-mix(in srgb, var(--kertas) 85%, transparent)",
                color: "var(--copper-teks)",
                border: "1px solid var(--garis)",
                borderRadius: "var(--r-kecil)",
              }}
            >
              Wilayah Kerja
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[length:var(--teks-badan)] font-medium text-[var(--tinta)]">
                Pontianak, Kalimantan Barat
              </span>
              <span className="label-mono angka">
                NIB 6105010402050002 · OSS Terverifikasi
              </span>
            </div>
            <Link
              href="/portfolio"
              className="label-mono inline-flex shrink-0 items-center gap-1 uppercase tracking-wider transition-colors hover:text-[var(--tinta)]"
              style={{ color: "var(--copper-teks)" }}
            >
              Profil
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

/**
 * Peta ringkas Kalimantan Barat sebagai garis.
 *
 * Bukan iframe peta: nol permintaan jaringan, nol cookie pihak ketiga, dan
 * tajam di semua ukuran. Bentuknya cukup untuk memberi konteks lokasi —
 * bukan peta navigasi, dan tidak diklaim sebagai peta navigasi.
 */
function PetaRingkas() {
  return (
    <svg
      viewBox="0 0 320 200"
      className="h-full w-full"
      role="img"
      aria-label="Peta ringkas Kalimantan Barat dengan penanda Pontianak."
    >
      <g stroke="var(--garis)" strokeWidth="1" opacity="0.55">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 25} x2="320" y2={i * 25} />
        ))}
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 26.6} y1="0" x2={i * 26.6} y2="200" />
        ))}
      </g>
      <path
        d="M20 78 L64 62 L96 74 L128 58 L170 66 L206 52 L246 62 L286 54"
        fill="none"
        stroke="var(--garis-terang)"
        strokeWidth="1.5"
      />
      <path
        d="M20 78 L36 112 L72 132 L104 150 L148 142 L182 118 L214 96 L246 62"
        fill="none"
        stroke="var(--garis-terang)"
        strokeWidth="1"
        opacity="0.7"
      />
      <circle cx="150" cy="112" r="4" fill="var(--copper)" />
      <circle cx="150" cy="112" r="9" fill="none" stroke="var(--copper)" strokeWidth="1" opacity="0.45" />
      <text x="162" y="116" fill="var(--tinta-redup)" fontSize="9" fontFamily="var(--font-mono)">
        Pontianak
      </text>
    </svg>
  )
}
