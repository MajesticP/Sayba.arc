import type { Metadata } from "next"
import { siteConfig, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { supabase } from "@/lib/supabase"
import type { Informasi } from "@/lib/database.types"
import { getKategori, kategoriDariDokumen } from "@/lib/kategori"
import InformasiClient from "./informasi-client"
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/structured-data"

const judul = "Informasi dan Panduan Kerja IT dan Pemetaan | SAYBA ARC"
const description =
  "Panduan kerja, standar berkas, dan pengumuman layanan dari SAYBA ARC, studio IT dan pemetaan di Pontianak."

export const metadata: Metadata = {
  title: judul,
  description,
  keywords: ["panduan GIS", "standar berkas spasial", "panduan kerja IT", "SAYBA ARC", "Pontianak"],
  alternates: { canonical: `${siteConfig.url}/informasi` },
  openGraph: {
    title: judul,
    description,
    url: `${siteConfig.url}/informasi`,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: judul,
    description,
    images: [ogImage.url],
  },
}

export const revalidate = 60

export default async function InformasiPage() {
  const [articlesRes, kategoriDb] = await Promise.all([
    supabase
      .from("informasi")
      .select("*")
      .eq("status", "active")
      .order("published_at", { ascending: false }),
    getKategori("informasi"),
  ])

  if (articlesRes.error) console.error("Error fetching informasi:", articlesRes.error.message)

  // Tidak ada data contoh. Kalau database kosong, halaman menampilkan empty state.
  const articles: Informasi[] = articlesRes.data ?? []

  // Kategori diambil dari tabel `kategori` (scope "informasi") supaya admin bisa
  // menambah/menghapus sendiri. Kalau tabel masih kosong, susun daftar dari
  // kategori yang benar-benar dipakai artikel agar filter tetap berfungsi.
  const kategori =
    kategoriDb.length > 0 ? kategoriDb : kategoriDariDokumen(articles.map((a) => a.category))

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Informasi", url: `${siteConfig.url}/informasi` },
  ])
  const itemListSchema = generateItemListSchema(
    "Informasi SAYBA ARC",
    articles.map((a) => ({ name: a.title, url: `${siteConfig.url}/informasi/${a.slug}` }))
  )

  return (
    <main className="board-area min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <Header navItems={navItems} />
      <InformasiClient initialArticles={articles} kategori={kategori} />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
