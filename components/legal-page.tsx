import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { siteConfig, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import { legalDokumen, type LegalDokumen } from "@/lib/legal-data"
import { generateBreadcrumbSchema } from "@/lib/structured-data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import PageHero from "@/components/page-hero"
import LegalDokumenView, { LegalMeta } from "@/components/legal-dokumen"

/**
 * Kerangka halaman dokumen legal.
 *
 * Ketiga halaman legal (Kebijakan Privasi, Syarat & Ketentuan, Sanggahan)
 * memakai fungsi ini, jadi kepala halaman, breadcrumb, metadata SEO, dan
 * data terstrukturnya dijamin sama bentuknya. Yang berbeda hanya isi dokumen
 * yang diambil dari `lib/legal-data.ts`.
 *
 * `alternates.canonical` wajib diisi per halaman: tanpa itu, halaman legal
 * yang isinya mirip bisa terbaca mesin pencari sebagai duplikat.
 */

/** Metadata SEO satu halaman legal. */
export function legalMetadata(dok: LegalDokumen): Metadata {
  const url = `${siteConfig.url}/${dok.slug}`
  const title = `${dok.judul}: ${siteConfig.name}`
  return {
    title,
    description: dok.ringkasan,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: dok.ringkasan,
      url,
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: dok.ringkasan,
      images: [ogImage.url],
    },
  }
}

/** Badan halaman satu dokumen legal, lengkap dengan data terstruktur. */
export default function LegalPage({ dok }: { dok: LegalDokumen }) {
  const url = `${siteConfig.url}/${dok.slug}`

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Legal", url: `${siteConfig.url}/${legalDokumen[0]?.slug ?? "kebijakan-privasi"}` },
    { name: dok.judul, url },
  ])

  return (
    // id="atas" dipakai tautan "Kembali ke atas" di bilah samping. Tanpa
    // elemen bertarget, fragmen #atas tidak menggulirkan halaman ke mana pun.
    <main id="atas" className="board-area min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Header navItems={navItems} />

      <PageHero eyebrow={dok.eyebrow} title={dok.judul} subtitle={dok.ringkasan}>
        {/* Breadcrumb tampil di kepala halaman, bukan disisipkan ke data
            terstruktur saja: pembaca perlu tahu posisinya sekarang, dan
            mesin pencari membaca yang sama. */}
        <nav
          className="flex items-center justify-center gap-1.5 text-[11.5px] mt-5 flex-wrap"
          style={{ color: "rgba(248,247,244,0.65)" }}
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-paper transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3 opacity-50" aria-hidden="true" />
          <span className="font-medium" style={{ color: "#f3eee5" }}>
            {dok.judul}
          </span>
        </nav>

        <div className="mt-4">
          <LegalMeta diperbarui={dok.diperbarui} />
        </div>
      </PageHero>

      <LegalDokumenView dok={dok} semua={legalDokumen} />

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
