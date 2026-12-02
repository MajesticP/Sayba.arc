import type React from "react"
import PageTransition from "@/components/page-transition"
import Container from "@/components/container"

interface PageHeroProps {
  eyebrow?: string
  title: string
  subtitle?: string
  /** Konten tambahan di bawah subtitle (tombol, statistik, breadcrumb, dll.) */
  children?: React.ReactNode
}

/**
 * PageHero: kepala halaman generik.
 *
 * Bentuknya sekarang SAMA dengan PageHeader dan kepala section di beranda:
 * latar porselen, eyebrow ber-garis kuningan, judul rata kiri, satu baris
 * keterangan. Sebelumnya ia panel tinta selebar layar dengan judul rata
 * tengah — sehingga halaman Kontak dan halaman legal terbaca sebagai situs
 * yang berbeda dari Berita, Layanan, Informasi, dan Portofolio.
 *
 * Komponen ini dipertahankan (bukan diganti PageHeader di semua tempat)
 * karena halaman legal memakai `children` untuk remah roti di dalam kepalanya.
 * Dengan bentuk yang disamakan, keduanya kini tampil identik.
 *
 * `children` dirender rata kiri mengikuti judul, bukan di tengah — satu tepi
 * kiri yang lurus dari judul sampai isi tambahan di bawahnya.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: PageHeroProps) {
  return (
    <section className="relative border-b border-line-dark bg-ink">
      <Container size="wide" className="pb-10 pt-10 md:pb-14 md:pt-14">
        <PageTransition>
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="display mt-4 max-w-[22ch] text-[34px] text-paper sm:text-[46px] lg:text-[56px]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 max-w-[62ch] text-[14px] leading-relaxed text-body-dark md:text-[16px]">
              {subtitle}
            </p>
          )}
          {children}
        </PageTransition>
      </Container>
    </section>
  )
}
