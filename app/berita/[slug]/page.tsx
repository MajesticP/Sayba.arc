import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react"
import Container from "@/components/container"
import { isGambarContoh } from "@/lib/image-path"
import Link from "next/link"
import { notFound } from "next/navigation"
import { siteConfig, navItems, footerLinks, socialLinks } from "@/lib/data"
import { formatNewsDate } from "@/lib/news-data"
import { getKategori, resolveKategori } from "@/lib/kategori"
import Header from "@/components/header"
import Footer from "@/components/footer"
import ViewCounter from "@/components/view-counter"
import ArticleActions from "@/components/article-actions"
import IsiArtikel from "@/components/isi-artikel"
import { generateBreadcrumbSchema } from "@/lib/structured-data"
import { buildSeoMetadata, gdriveToProxy, metadataTidakDitemukan } from "@/lib/seo"
import { gambarAmanAtau } from "@/lib/gambar"
import { supabase } from "@/lib/supabase"
import type { Berita } from "@/lib/database.types"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

/**
 * Halaman detail berita: gambar utama artikel.
 *
 * Dulu ada gambar contoh di /public/berita yang dipakai sebagai cadangan.
 * Berkas contoh itu sudah dihapus, dan memakai foto contoh sebagai cadangan
 * menyesatkan pembaca (foto proyek lain tampil seolah milik berita ini).
 * Kalau artikel belum punya foto, bidang gambarnya tidak ditampilkan sama
 * sekali: judul dan isi tetap terbaca, dan tidak ada gambar palsu.
 */

/**
 * Gambar utama → URL yang pasti bisa ditampilkan.
 *
 * Lewat gambarAmanAtau(): tautan Drive maupun tautan dari situs lain
 * diarahkan ke proksi situs ini. Tanpa itu, gambar dari domain luar diblokir
 * kebijakan keamanan dan yang terlihat hanya bidang kosong.
 */
function gdriveToImg(url: string | null): string {
  if (url && isGambarContoh(url)) return ""
  return gambarAmanAtau(url, "")
}

function absoluteUrl(url: string): string {
  return url.startsWith("http") ? url : `${siteConfig.url}${url}`
}

async function getArticle(slug: string): Promise<Berita | null> {
  const { data, error } = await supabase
    .from("berita")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle()

  if (error) console.error("Error fetching berita detail:", error)
  return data ?? null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) return metadataTidakDitemukan(`Berita: ${siteConfig.name}`)

  // Label kategori ikut dikirim supaya masuk ke keyword otomatis.
  const kategori = await getKategori("berita")
  const label = resolveKategori(article.category, kategori).label

  return buildSeoMetadata({
    title: article.title,
    metaTitle: article.meta_title,
    excerpt: article.excerpt,
    description: article.body,
    metaDescription: article.meta_description,
    metaKeywords: article.meta_keywords,
    image: gdriveToProxy(article.og_image) || gdriveToProxy(article.image_url) || "",
    path: `/berita/${article.slug}`,
    canonicalUrl: article.canonical_url,
    type: "article",
    publishedTime: article.published_at,
    kategori: label,
  })
}

export default async function BeritaDetailPage({ params }: PageProps) {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) notFound()

  const kategoriBerita = await getKategori("berita")
  const cat = resolveKategori(article.category, kategoriBerita)
  const color = cat.color
  const catLabel = cat.label
  const heroImg = gdriveToImg(article.image_url)

  // Artikel lain: kategori sama lebih dulu, lalu sisanya
  const { data: othersData } = await supabase
    .from("berita")
    .select("id, title, slug, category, image_url, published_at, read_minutes")
    .eq("status", "active")
    .neq("slug", article.slug)
    .order("published_at", { ascending: false })
    .limit(12)

  const others = (othersData ?? []) as Array<{
    id: string
    title: string
    slug: string
    category: string
    image_url: string | null
    published_at: string
    read_minutes: number
  }>
  const related = [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category),
  ].slice(0, 3)

  // Gambar untuk data terstruktur: URL yang benar-benar bisa diambil Google.
  // Tautan Drive langsung gagal diambil (butuh izin), jadi dipakai proksi
  // situs ini; bila tidak ada gambar sama sekali, og-image situs.
  const gambarAsli = gdriveToProxy(article.og_image || article.image_url)
  const gambarSchema = gambarAsli
    ? absoluteUrl(gambarAsli)
    : `${siteConfig.url}/og-image.png`

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt ?? undefined,
    image: [gambarSchema],
    datePublished: article.published_at,
    author: { "@type": "Organization", name: article.author },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/logo-256.png` },
    },
    mainEntityOfPage: `${siteConfig.url}/berita/${article.slug}`,
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Berita", url: `${siteConfig.url}/berita` },
    { name: article.title, url: `${siteConfig.url}/berita/${article.slug}` },
  ])

  // Tanpa bg-ink: latar halaman ini harus meja potong dari layout, sama seperti
  // halaman lain. Dengan bg-ink, permukaan meja tertutup bidang putih sehingga
  // halaman ini terbaca berbeda dari yang lain.
  return (
    <main className="board-area min-h-screen flex flex-col">
      {/* Penghitung tampilan: naik saat halaman dibuka atau di-refresh */}
      <ViewCounter table="berita" slug={article.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Header navItems={navItems} />

      {/* ══ KEPALA ARTIKEL ══
          Terang, bukan panel tinta. Halaman daftar berita sudah memakai kepala
          terang; kalau halaman detailnya kembali ke blok gelap, membaca satu
          artikel terasa seperti berpindah situs.

          Kepala memakai kolom selebar halaman (wide), bukan kolom baca.
          Sebelumnya seluruh kepala dikunci 768px di tengah, jadi di layar
          lebar ada ~340px kosong di kiri dan kanan sementara teksnya sendiri
          berdesakan. Sekarang judul memakai lebar yang tersedia; yang dibatasi
          hanya panjang barisnya lewat max-w-[24ch]. */}
      <section className="relative border-b border-line-dark bg-ink">
        <Container size="wide" className="pb-10 pt-8 md:pb-14 md:pt-12">
          <nav
            className="animate-fade-in stagger-1 mb-6 flex flex-wrap items-center gap-1 text-[11.5px] text-muted-dark"
            aria-label="Remah roti"
          >
            <Link href="/" className="link-underline transition-colors hover:text-paper">Beranda</Link>
            <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
            <Link href="/berita" className="link-underline transition-colors hover:text-paper">Berita</Link>
            <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
            <span aria-current="page" className="line-clamp-1 text-paper">{article.title}</span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Judul: 8 kolom, sejajar dengan kolom isi di bawahnya */}
            <div className="min-w-0 lg:col-span-8">
              <span
                className="animate-fade-in stagger-2 inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-paper"
                style={{ borderColor: color }}
              >
                <span
                  className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                {catLabel}
              </span>

              <h1 className="display animate-mask-in stagger-2 mt-4 max-w-[24ch] t-page text-paper">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="animate-fade-in-up stagger-3 mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-body-dark md:text-[16.5px]">
                  {article.excerpt}
                </p>
              )}

              <div className="animate-fade-in stagger-4 mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-line-dark pt-4 text-[12px] text-muted-dark tabular-nums">
                <span className="font-medium text-paper">{article.author}</span>
                <span aria-hidden="true" className="text-paper-line">·</span>
                <span>{formatNewsDate(article.published_at)}</span>
                <span aria-hidden="true" className="text-paper-line">·</span>
                <span>{article.read_minutes} menit baca</span>
              </div>

              <div className="mt-5">
                <ArticleActions title={article.title} url={`https://sayba.id/berita/${article.slug}`} jenis="berita" slug={article.slug} views={article.views} />
              </div>
            </div>

            {/* Kolom kanan kepala: diisi fakta ringkas, bukan dibiarkan kosong.
                Ini yang menghilangkan kesan "terlalu penuh di tengah": ruang
                kanan sekarang membawa keterangan yang berguna. */}
            <div className="hidden lg:col-span-4 lg:block">
              <div className="rounded-xl border border-line-dark bg-ink-800 p-4">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim-dark">
                  Tentang artikel ini
                </span>
                <dl className="mt-3 space-y-0">
                  <div className="flex items-baseline justify-between gap-3 border-b border-line-dark py-2">
                    <dt className="text-[11.5px] text-muted-dark">Kategori</dt>
                    <dd className="text-[12px] font-medium text-paper">{catLabel}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-line-dark py-2">
                    <dt className="text-[11.5px] text-muted-dark">Terbit</dt>
                    <dd className="text-[12px] font-medium text-paper tabular-nums">
                      {formatNewsDate(article.published_at)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-line-dark py-2">
                    <dt className="text-[11.5px] text-muted-dark">Waktu baca</dt>
                    <dd className="text-[12px] font-medium text-paper tabular-nums">
                      {article.read_minutes} menit
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-[11.5px] text-muted-dark">Penulis</dt>
                    <dd className="text-right text-[12px] font-medium text-paper">{article.author}</dd>
                  </div>
                </dl>
              </div>

              <Link
                href="/berita"
                className="group mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-semibold text-paper transition-colors hover:text-accent-text"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                Semua berita
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ══ ISI ARTIKEL ══
          Dua kolom: isi di kiri (8), kolom bantu di kanan (4). Isi dibatasi
          sendiri ke lebar baca supaya barisnya tidak memanjang, sementara
          kolom kanan mengisi ruang yang tadinya kosong. */}
      <article className="bg-ink-800">
        <Container size="wide" className="py-10 md:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* ── Kiri: isi ── */}
            <div className="min-w-0 lg:col-span-8">
              {heroImg && (
                <figure className="relative mb-8 w-full overflow-hidden rounded-xl border border-line-dark bg-ink-700 md:mb-10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={heroImg} alt="" className="block h-auto w-full" />
                </figure>
              )}

              <div className="max-w-[70ch]">
                <IsiArtikel body={article.body} warnaTeks="#c7bfb2" />
              </div>

              {article.tags && article.tags.length > 0 && (
                <div className="mt-10 flex max-w-[70ch] flex-wrap items-center gap-2 border-t border-line-dark pt-6">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-line-dark bg-ink-700 px-2.5 py-1 text-[11px] font-medium text-muted-dark"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* ── Kanan: kolom bantu, menempel saat digulir ── */}
            <aside className="lg:col-span-4">
              <div className="space-y-4 lg:sticky lg:top-24">
                {/* Ajakan singkat: menggantikan ruang kosong dengan satu
                    tindakan yang jelas. */}
                <div className="rounded-xl bg-ink p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-soft">
                    Butuh bantuan teknis?
                  </p>
                  <h2 className="display mt-2.5 text-[20px] leading-[1.15] text-paper">
                    Kami bantu petakan <span className="display-dim-on-dark">kebutuhannya.</span>
                  </h2>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-paper/55">
                    Ceritakan lingkup pekerjaan Anda, kami susun langkah pertamanya.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent-brand px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#94471f]"
                  >
                    Hubungi kami
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {/* Artikel lain: daftar judul, bukan kartu bergambar. Di kolom
                    sempit, gambar hanya akan memakan ruang tanpa menambah
                    keterangan. */}
                {related.length > 0 && (
                  <div className="rounded-xl border border-line-dark bg-ink-800 p-4">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim-dark">
                      Artikel lainnya
                    </span>
                    <ul className="mt-3 space-y-0">
                      {related.map((item) => (
                        <li key={item.id} className="border-b border-line-dark last:border-b-0">
                          <Link
                            href={`/berita/${item.slug}`}
                            className="group block py-2.5"
                          >
                            <span className="block text-[13px] font-medium leading-snug text-paper transition-colors group-hover:text-accent-text line-clamp-2">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-[10.5px] tabular-nums text-muted-dark">
                              {formatNewsDate(item.published_at)} · {item.read_minutes} mnt
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/berita"
                      className="group mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[12px] font-semibold text-paper transition-colors hover:text-accent-text"
                    >
                      Lihat semua
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </Container>
      </article>

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
