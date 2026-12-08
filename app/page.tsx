import type { Metadata } from "next"
import { siteConfig, hero, about, cta, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Hero from "@/components/hero"
import ProcessPinned from "@/components/process-pinned"
import NewsGrid from "@/components/news-grid"
import InformasiHighlight from "@/components/informasi-highlight"
import About from "@/components/about"
import CTA from "@/components/cta"
import Footer from "@/components/footer"
import { supabase } from "@/lib/supabase"
import type { PromoBanner, Berita, Informasi, LogoLoopItem } from "@/lib/database.types"
import { getKategori, kategoriDariDokumen } from "@/lib/kategori"
import { generateOrganizationSchema, generateLocalBusinessSchema, generateWebSiteSchema } from "@/lib/structured-data"

const judulBeranda = "SAYBA ARC: Jasa IT dan Pemetaan Pontianak"
const deskripsiBeranda =
  "SAYBA ARC mengerjakan perangkat lunak, sistem informasi, pemetaan GIS, dan gambar teknik untuk bisnis dan instansi di Pontianak, Kalimantan Barat."

export const metadata: Metadata = {
  title: judulBeranda,
  description: deskripsiBeranda,
  keywords: [
    "jasa IT Pontianak",
    "jasa pemetaan Pontianak",
    "jasa GIS Kalimantan Barat",
    "pembuatan sistem informasi Pontianak",
    "pembuatan website Pontianak",
    "jasa gambar teknik AutoCAD",
    "survei dan pemetaan Kalimantan Barat",
    "studio IT dan pemetaan",
    "SAYBA ARC",
  ],
  alternates: { canonical: siteConfig.url, languages: { "id-ID": siteConfig.url } },
  openGraph: {
    title: judulBeranda,
    description: deskripsiBeranda,
    url: siteConfig.url,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: judulBeranda,
    description: deskripsiBeranda,
    images: [ogImage.url],
  },
}

export const revalidate = 60

/**
 * Ambil berita untuk beranda.
 *
 * Percobaan pertama memakai urutan sorotan (`featured_order`). Kolom itu baru
 * ada setelah migrasi `migrasi-berita-featured-order.sql` dijalankan. Kalau
 * belum, PostgREST menolak seluruh query dan daftar beritanya kosong — dan
 * section Berita di beranda ikut hilang tanpa penjelasan.
 *
 * Karena itu ada percobaan kedua tanpa kolom tersebut. Hasilnya sama-sama
 * tiga berita terbaru, hanya urutan sorotannya yang belum berlaku. Situs tetap
 * tampil utuh walau migrasi belum dijalankan.
 */
async function ambilBeritaBeranda(): Promise<{ data: Berita[] | null; error: { message: string } | null }> {
  const kolomDasar = "id, title, slug, excerpt, category, image_url, published_at, read_minutes, views, featured"

  const denganSorotan = await supabase
    .from("berita")
    .select(`${kolomDasar}, featured_order`)
    .eq("status", "active")
    .order("featured_order", { ascending: true, nullsFirst: false })
    .order("published_at", { ascending: false })
    .limit(6)

  if (!denganSorotan.error) {
    return { data: (denganSorotan.data ?? []) as Berita[], error: null }
  }

  // Kolom `featured_order` belum ada: ulangi tanpa kolom itu supaya berita
  // tetap tampil di beranda.
  const tanpaSorotan = await supabase
    .from("berita")
    .select(kolomDasar)
    .eq("status", "active")
    .order("published_at", { ascending: false })
    .limit(6)

  return {
    data: (tanpaSorotan.data ?? []) as Berita[],
    error: tanpaSorotan.error ?? denganSorotan.error,
  }
}

export default async function Home() {
  // Urutan section di beranda: Hero (dengan galeri), Layanan, Informasi, Berita.
  // Semua data diambil paralel supaya waktu render tidak menumpuk.
  const [promoRes, logoRes, beritaRes, informasiRes, kategoriInformasi, kategoriBerita] =
    await Promise.all([
    supabase
      .from("promo_banner")
      .select("*")
      .eq("status", "active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("logo_loop")
      .select("*")
      .eq("status", "active")
      .order("sort_order", { ascending: true }),
    // Berita untuk beranda.
    //
    // Urutannya SOROTAN dulu (featured_order 1, 2, 3), lalu sisanya menurut
    // tanggal terbit. Kalau kolom `featured_order` belum ada (migrasi belum
    // dijalankan), query-nya gagal dan berita di beranda ikut hilang; karena
    // itu ada percobaan kedua tanpa kolom itu.
    ambilBeritaBeranda(),
    supabase
      .from("informasi")
      .select("id, title, slug, excerpt, category, published_at, read_minutes, views")
      .eq("status", "active")
      .order("published_at", { ascending: false })
      .limit(5),
    getKategori("informasi"),
    getKategori("berita"),
  ])

  if (beritaRes.error) console.error("Error fetching berita:", beritaRes.error.message)
  if (informasiRes.error) console.error("Error fetching informasi:", informasiRes.error.message)

  const promoBanners: PromoBanner[] = promoRes.data ?? []
  const logoLoop = (logoRes.data ?? []) as LogoLoopItem[]
  const beritaTerbaru = (beritaRes.data ?? []) as Berita[]
  const informasiTerbaru = (informasiRes.data ?? []) as Informasi[]

  // Kategori Informasi: dari tabel `kategori`; kalau masih kosong, susun dari
  // dokumen yang benar-benar ada supaya labelnya tetap tampil.
  const kategoriInfo =
    kategoriInformasi.length > 0
      ? kategoriInformasi
      : kategoriDariDokumen(informasiTerbaru.map((a) => a.category))

  // Kategori Berita: dari tabel `kategori`; kalau kosong, susun dari artikel
  // yang ada supaya labelnya tetap tampil.
  const kategoriBeritaList =
    kategoriBerita.length > 0
      ? kategoriBerita
      : kategoriDariDokumen(beritaTerbaru.map((a) => a.category))

  const organizationSchema = generateOrganizationSchema()
  const localBusinessSchema = generateLocalBusinessSchema()
  const webSiteSchema = generateWebSiteSchema()

  return (
    <main className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />

      <Header navItems={navItems} />

      {/* Urutan komposisi landing page — disusun ulang supaya efek gerak jatuh
          di tempat yang memang cocok, bukan tersebar rata:

          1. Hero terbelah        — teks kiri, dinding cetakan kanan, tanpa pin
          2. Layanan (POLOS)      — daftar yang dipindai, tanpa gerak gulir
          3. Informasi            — daftar dokumen, tenang
          4. Berita editorial     — satu unggulan, sisanya indeks
          5. Tentang & CTA        — penutup sebelum footer

          Efek tidak dipasang di Layanan dan Informasi karena keduanya dibaca
          untuk mengambil keputusan; gerak di sana hanya memperlambat. */}
      <Hero data={hero} items={promoBanners} logos={logoLoop} />
      <ProcessPinned />
      <InformasiHighlight articles={informasiTerbaru} kategori={kategoriInfo} />
      <NewsGrid articles={beritaTerbaru} kategori={kategoriBeritaList} />
      <About data={about} />
      <CTA data={cta} />
      <div className="h-4 md:h-6" aria-hidden="true" />

      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
