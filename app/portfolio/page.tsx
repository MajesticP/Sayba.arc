import type { Metadata } from "next"
import { isGambarContoh } from "@/lib/image-path"
import Link from "next/link"
import { siteConfig, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import PageHeader from "@/components/page-header"
import Container from "@/components/container"
import PageTransition from "@/components/page-transition"
import { supabase } from "@/lib/supabase"
import type { Portfolio } from "@/lib/database.types"
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/structured-data"
import { ArrowRight, ArrowUpRight, FolderOpen } from "lucide-react"
import { getDepts } from "@/lib/layanan-config"
import TiltCard from "@/components/tilt-card"

const judulPortofolio = "Portofolio Proyek IT dan Pemetaan | SAYBA ARC"
const deskripsiPortofolio =
  "Kumpulan proyek SAYBA ARC: sistem informasi, website, pemetaan GIS, dan gambar teknik untuk klien di Pontianak dan Kalimantan Barat."

export const metadata: Metadata = {
  title: judulPortofolio,
  description: deskripsiPortofolio,
  keywords: [
    "portofolio sistem informasi",
    "portofolio pemetaan GIS",
    "proyek IT Kalimantan Barat",
    "proyek gambar teknik",
    "SAYBA ARC",
  ],
  alternates: { canonical: `${siteConfig.url}/portfolio` },
  openGraph: {
    title: judulPortofolio,
    description: deskripsiPortofolio,
    url: `${siteConfig.url}/portfolio`,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: judulPortofolio,
    description: deskripsiPortofolio,
    images: [ogImage.url],
  },
}

interface DeptConfig { value: string; label: string; color: string }

function convertDriveUrl(url: string | null): string | null {
  if (!url || url === "-" || isGambarContoh(url)) return null
  if (url.startsWith("/api/gdrive-img")) return url
  const match1 = url.match(/\/file\/d\/([\w-]+)/)
  if (match1) return `/api/gdrive-img?id=${match1[1]}`
  const match2 = url.match(/[?&]id=([\w-]+)/)
  if (match2) return `/api/gdrive-img?id=${match2[1]}`
  return url
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export const revalidate = 60

export default async function PortfolioPage() {
  const [{ data: portfolioItems, error }, deptRows] = await Promise.all([
    supabase.from("portfolio").select("*").eq("status", "active").order("created_at", { ascending: false }),
    getDepts(),
  ])
  if (error) console.error("Error fetching portfolio:", error)
  const items: Portfolio[] = portfolioItems ?? []

  // Departemen dibaca dari tabel `layanan_depts` lewat helper getDepts(),
  // jadi departemen yang ditambah dari admin langsung tampil di sini.
  const deptMap = new Map<string, DeptConfig>()
  for (const row of deptRows) {
    deptMap.set(row.value, { value: row.value, label: row.label, color: row.color ?? "#b45a2a" })
  }
  const fallback: DeptConfig = { value: "unknown", label: "Proyek", color: "#b45a2a" }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Portofolio", url: `${siteConfig.url}/portfolio` },
  ])
  const itemListSchema = generateItemListSchema(
    "Portofolio SAYBA ARC",
    items.map((item) => ({ name: item.title, url: `${siteConfig.url}/portfolio/${item.slug}` }))
  )

  return (
    <main className="board-area min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <Header navItems={navItems} />

      {/* ══ KEPALA HALAMAN ══
          Memakai PageHeader yang sama dengan Berita, Layanan, dan Informasi:
          eyebrow ber-garis kuningan, judul dua nada, satu baris keterangan.
          Sebelumnya halaman ini memakai PageHero — panel tinta selebar layar
          dengan judul rata tengah — sehingga terbaca sebagai situs lain. */}
      <PageHeader
        eyebrow="Karya Kami"
        title="Portofolio"
        description="Proyek IT dan pemetaan yang kami kerjakan, masing-masing dengan lingkup, keluaran, dan berkas yang diserahkan."
      />

      {/* ══ ISI ══
          Kontainer `wide` yang sama dengan halaman daftar lain, jadi tepi
          kirinya sejajar dengan kepala halaman di atasnya. */}
      <section className="bg-ink-800">
        <Container size="wide" className="py-10 md:py-14">
          <PageTransition delay={100}>
            {items.length === 0 ? (
              /* Keadaan kosong: sebutkan sebabnya, beri satu tindakan. */
              <div className="rounded-2xl border border-line-dark bg-ink-800 px-6 py-14 text-center md:py-20">
                <div className="mx-auto max-w-md">
                  <span className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-brass/40 text-brass-soft">
                    <FolderOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="display text-[22px] text-paper md:text-[26px]">
                    Portofolio <span className="display-dim">sedang disiapkan</span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-[46ch] text-[13.5px] leading-relaxed text-body-dark md:text-[14.5px]">
                    Katalog proyek belum kami tampilkan di sini. Sementara itu, Anda bisa
                    melihat lingkup pekerjaan kami atau langsung menanyakan proyek serupa.
                  </p>
                  <div className="btn-row mt-7 justify-center">
                    <Link href="/services" className="btn-solid">Lihat layanan</Link>
                    <Link href="/contact" className="btn-quiet">Tanya proyek serupa</Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
                {items.map((item) => {
                  const thumbnail = convertDriveUrl(item.image_url)
                  const dept = deptMap.get(item.dept) ?? fallback
                  return (
                    <PortfolioCard
                      key={item.id}
                      item={item}
                      thumbnail={thumbnail}
                      dept={dept}
                      hexToRgba={hexToRgba}
                    />
                  )
                })}
              </div>
            )}

            <div className="mt-9 flex flex-col gap-4 border-t border-line-dark pt-6 sm:flex-row sm:items-center sm:justify-between md:mt-12">
              <p className="text-center text-[13px] leading-relaxed text-muted-dark sm:text-left">
                Tertarik dengan proyek serupa?
              </p>
              <Link href="/contact" className="btn-solid w-full shrink-0 sm:w-auto">
                Diskusikan Proyek Anda
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </PageTransition>
        </Container>
      </section>

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}

function PortfolioCard({ item, thumbnail, dept }: {
  item: Portfolio
  thumbnail: string | null
  dept: DeptConfig
  hexToRgba: (hex: string, alpha: number) => string
}) {
  const color = dept.color

  return (
    // Kartu ini memakai bahasa yang sama dengan kartu Berita di beranda:
    // bingkai garis rambut, gambar rasionya tetap, judul sans 600, dan satu
    // panah di kaki. Sebelumnya kartu portofolio memakai tinggi gambar
    // terpatok 180px, badge putih dengan cincin warna, dan garis warna di
    // tepi bawah — tiga gaya yang tidak dipakai di tempat lain.
    <TiltCard max={3} lift={3} className="h-full w-full">
      <Link
        href={`/portfolio/${item.slug}`}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-line-dark bg-ink-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/60"
      >
        {/* Gambar: rasio 16:10, sama dengan kartu berita. Tanpa gambar, bidang
            kisi ukur dengan label departemen — bukan kotak warna kosong. */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-700">
          {thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <>
              <div className="cutting-grid absolute inset-0" aria-hidden="true" />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-dark">
                {dept.label}
              </span>
            </>
          )}

          {/* Label departemen: garis berwarna + kaca terang, sama seperti
              label kategori di kartu berita. */}
          <span
            className="absolute left-2.5 top-2.5 inline-flex items-center rounded-full border border-line-dark bg-ink-800/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper"
            style={{ boxShadow: `inset 0 0 0 1.5px ${color}` }}
          >
            {dept.label}
          </span>
        </div>

        {/* Isi */}
        <div className="flex flex-1 flex-col p-4">
          {item.category && (
            <span className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-text">
              {item.category}
            </span>
          )}

          <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug tracking-[-0.01em] text-paper transition-colors group-hover:text-accent-text">
            {item.title}
          </h3>

          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-body-dark">
              {item.description}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-line-dark pt-3">
            <span className="text-[11.5px] font-semibold text-paper">Lihat detail</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-muted-dark transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </TiltCard>
  )
}
