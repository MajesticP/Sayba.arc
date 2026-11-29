import type React from "react"
import PageTransition from "@/components/page-transition"
import { Band } from "@/components/band"

interface PageHeroProps {
  eyebrow?: string
  title: string
  subtitle?: string
  /** Konten tambahan di bawah subtitle (tombol, statistik, breadcrumb, dll.) */
  children?: React.ReactNode
}

/**
 * PageHero v3.0: kepala halaman untuk halaman daftar.
 *
 * Perubahan wajah dari v2.0:
 *
 *   v2.0  panel gelap mengambang, isinya rata TENGAH, tinggi minimum tetap,
 *         dan judulnya diapit eyebrow kecil di atasnya.
 *   v3.0  pita gelap penuh selebar layar, isinya rata KIRI, dan judulnya
 *         diberi nomor bagian di kiri seperti kepala bab.
 *
 * Rata kiri dipilih karena seluruh halaman di bawahnya rata kiri. Kepala
 * halaman yang rata tengah membuat sumbu baca berpindah dua kali dalam satu
 * layar; rata kiri menjaga satu sumbu dari atas ke bawah.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: PageHeroProps) {
  return (
    <Band
      id="page-hero"
      nada="kanvas"
      garisAtas={false}
      className="pt-24 pb-10 md:pt-28 md:pb-14"
    >
      <div className="band-isi">
        <PageTransition>
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="mb-4 text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.18em] text-orange-soft">
                {eyebrow}
              </p>
            )}
 <h1 className="max-w-[22ch] font-bold leading-[1.1] tracking-[-0.025em] text-ice text-[length:var(--teks-judul-raksasa)]">
              {title}
            </h1>
            {subtitle && (
 <p className="mt-5 max-w-[54ch] leading-relaxed text-ice/70 text-[length:var(--teks-badan)]">
                {subtitle}
              </p>
            )}
            {children}
          </div>
        </PageTransition>
      </div>
    </Band>
  )
}
