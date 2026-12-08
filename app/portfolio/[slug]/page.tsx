import type { Metadata } from "next"
import { isGambarContoh } from "@/lib/image-path"
import Container from "@/components/container"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { siteConfig, navItems, footerLinks, socialLinks } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import PageTransition from "@/components/page-transition"
import FeatureTabs from "@/components/portfolio-feature-tabs"
import { ArrowLeft, ChevronRight, ExternalLink, Globe, Map } from "lucide-react"
import { generatePortfolioSchema, generateBreadcrumbSchema } from "@/lib/structured-data"
import { buildSeoMetadata, metadataTidakDitemukan } from "@/lib/seo"

function resolveThumbnail(url: string | null): string | null {
  // Path gambar contoh dari versi lama diperlakukan sebagai "belum ada gambar",
  // karena berkasnya sudah dihapus dari /public.
  if (!url || url === "-" || isGambarContoh(url)) return null
  return url
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { data } = await supabase
    .from("portfolio")
    .select("title, description, meta_title, meta_description, meta_keywords, image_url, og_image, canonical_url")
    .eq("slug", slug)
    .single()

  if (!data) return metadataTidakDitemukan(`Portofolio: ${siteConfig.name}`)

  return buildSeoMetadata({
    title: data.title,
    metaTitle: data.meta_title,
    description: data.description,
    metaDescription: data.meta_description,
    metaKeywords: data.meta_keywords,
    image: resolveThumbnail(data.og_image) || resolveThumbnail(data.image_url),
    path: `/portfolio/${slug}`,
    canonicalUrl: data.canonical_url,
    type: "article",
    departemen: data.dept,
  })
}

export default async function PortfolioSlugPage({ params }: Props) {
  const { slug } = await params
  const { data: item, error } = await supabase
    .from("portfolio")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .single()

  if (error || !item) notFound()

  const portfolioSchema = generatePortfolioSchema({
    name: item.title,
    description: item.description ?? siteConfig.description,
    url: `${siteConfig.url}/portfolio/${slug}`,
    image: (item as any).og_image || item.image_url || undefined,
  })

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Portofolio", url: `${siteConfig.url}/portfolio` },
    { name: item.title, url: `${siteConfig.url}/portfolio/${slug}` },
  ])

  const thumbnail = resolveThumbnail(item.image_url)
  // Warna departemen dipakai sebagai FILL dan garis saja. Sebagai teks di
  // latar terang ia bisa gagal kontras (accent-brand 2.79:1), jadi teks selalu
  // memakai warna palet yang aman. Dept lama 'arcgis' tidak dipakai lagi;
  // dua departemen yang berlaku adalah it_konsulting dan engineering_konsulting.
  const isEngineering = item.dept === "engineering_konsulting"
  const accent = isEngineering ? "#c2703f" : "#d4b483"
  const features: string[] = item.features ?? []
  const techStack: string[] = item.tech_stack ?? []

  return (
    <main className="board-area min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header navItems={navItems} />

      {/* ══ KEPALA PROYEK ══
          Memakai pola yang sama dengan detail Berita dan Informasi: kontainer
          `wide`, grid 12 kolom, judul di 8 kolom kiri, ringkasan di 4 kolom
          kanan. Sebelumnya halaman ini memakai beberapa `BoardSection`
          bertumpuk dengan `panel-pad` yang tidak punya batas lebar, sehingga
          tepi kirinya berbeda dari kepala halaman lain. */}
      <section className="relative border-b border-line-dark bg-ink">
        <Container size="wide" className="pb-10 pt-8 md:pb-14 md:pt-12">
          <nav
            className="animate-fade-in stagger-1 mb-6 flex flex-wrap items-center gap-1 text-[11.5px] text-muted-dark"
            aria-label="Remah roti"
          >
            <Link href="/" className="link-underline transition-colors hover:text-paper">Beranda</Link>
            <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
            <Link href="/portfolio" className="link-underline transition-colors hover:text-paper">Portofolio</Link>
            <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
            <span aria-current="page" className="line-clamp-1 text-paper">{item.title}</span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* ── Kiri: judul & keterangan (8 kolom) ── */}
            <div className="min-w-0 lg:col-span-8">
              {item.category && (
                <span
                  className="animate-fade-in stagger-2 inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-paper"
                  style={{ borderColor: accent }}
                >
                  <span
                    className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  {item.category}
                </span>
              )}

              <h1 className="display animate-mask-in stagger-2 mt-4 max-w-[26ch] t-page text-paper">
                {item.title}
              </h1>

              <p className="animate-fade-in-up stagger-3 mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-body-dark md:text-[16.5px]">
                {item.description ?? "Detail proyek tidak tersedia."}
              </p>

              <div className="animate-fade-in stagger-4 mt-6 flex flex-wrap items-center gap-2.5 border-t border-line-dark pt-4">
                {item.result_url && item.result_url !== "-" && (
                  <a
                    href={item.result_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent-brand px-4 text-[13px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#94471f] active:translate-y-px"
                  >
                    Lihat hasil proyek
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
                <Link
                  href="/contact"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-dark px-4 text-[13px] font-semibold text-paper transition-colors hover:border-accent-brand hover:text-accent-text"
                >
                  Diskusikan proyek serupa
                </Link>
                <Link
                  href="/portfolio"
                  className="group inline-flex h-10 items-center gap-1.5 px-1 text-[12.5px] font-medium text-muted-dark transition-colors hover:text-paper"
                >
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  Semua portofolio
                </Link>
              </div>
            </div>

            {/* ── Kanan: gambar proyek (4 kolom) ── */}
            <div className="order-first lg:order-last lg:col-span-4">
              <div className="overflow-hidden rounded-xl border border-line-dark bg-ink-700">
                <div className="relative aspect-[16/10] w-full">
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={item.title}
                      fill
                      className="object-cover"
                      unoptimized
                      priority
                    />
                  ) : (
                    <>
                      <div className="cutting-grid absolute inset-0" aria-hidden="true" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                        {isEngineering
                          ? <Map className="h-7 w-7 text-muted-dark/50" aria-hidden="true" />
                          : <Globe className="h-7 w-7 text-muted-dark/50" aria-hidden="true" />}
                        <span className="text-[11px] text-muted-dark">Belum ada gambar</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
      {(features.length > 0 || techStack.length > 0) && (
        <section className="bg-ink-800">
          <Container size="wide" className="py-10 md:py-14">
            <PageTransition delay={150}>
              <FeatureTabs features={features} techStack={techStack} accent={accent} />
            </PageTransition>
          </Container>
        </section>
      )}

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
