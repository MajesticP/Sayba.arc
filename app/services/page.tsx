import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { siteConfig, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import Container from "@/components/container"
import Reveal from "@/components/reveal"
import ArcEmblem from "@/components/arc-emblem"
import FaqAccordion from "@/components/faq-accordion"
import { supabase } from "@/lib/supabase"
import { getDepts } from "@/lib/layanan-config"
import type { ContentBlock, Layanan, LayananFAQ, ProcessStep } from "@/lib/database.types"
import { generateServiceSchema, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/structured-data"

const description =
  "Layanan pembuatan sistem informasi, website, aplikasi, pemetaan GIS, survei lapangan, dan gambar teknik untuk bisnis dan instansi di Kalimantan Barat."

export const metadata: Metadata = {
  title: "Jasa IT dan Pemetaan di Pontianak | SAYBA ARC",
  description,
  keywords: [
    "jasa IT Pontianak",
    "jasa pemetaan Pontianak",
    "jasa GIS Kalimantan Barat",
    "pembuatan sistem informasi Pontianak",
    "pembuatan website dan aplikasi",
    "jasa gambar teknik AutoCAD",
    "survei lapangan Kalimantan Barat",
    "dokumen teknik Kalimantan Barat",
  ],
  alternates: { canonical: `${siteConfig.url}/services` },
  openGraph: {
    title: "Jasa IT dan Pemetaan di Pontianak | SAYBA ARC",
    description,
    url: `${siteConfig.url}/services`,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jasa IT dan Pemetaan di Pontianak | SAYBA ARC",
    description,
    images: [ogImage.url],
  },
}

export const revalidate = 60

/**
 * Halaman Jasa: satu halaman untuk semua layanan.
 *
 * Sebelumnya tiap layanan punya halaman slug sendiri. Isinya sekarang
 * digabung di sini: deskripsi, rincian pekerjaan yang disusun admin, dan
 * pertanyaan yang sering diajukan. Tidak ada pengelompokan bidang atau
 * departemen di halaman publik, hanya daftar jasa.
 */
export default async function ServicesPage() {
  const [layananRes, depts] = await Promise.all([
    supabase
      .from("layanan")
      .select("*")
      .eq("status", "active")
      .order("featured_order", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
    getDepts(),
  ])

  if (layananRes.error) console.error("Error fetching layanan:", layananRes.error.message)

  const layanan = (layananRes.data ?? []) as Layanan[]
  const deptScope = new Map(depts.map((d) => [d.value, d.scope]))

  // Tahap kerja diambil dari layanan pertama yang mengisinya; semua layanan
  // memakai alur yang sama, jadi satu daftar cukup.
  const langkah: ProcessStep[] =
    layanan.find((l) => (l.process_steps?.length ?? 0) > 0)?.process_steps ?? [
      { title: "Lingkup ditulis", description: "Kebutuhan, keluaran, jadwal, dan biaya disepakati tertulis." },
      { title: "Progres dilaporkan", description: "Milestone mingguan dengan keluaran yang bisa diperiksa." },
      { title: "Revisi terkendali", description: "Catatan revisi dalam satu daftar, ditutup satu per satu." },
      { title: "Serah terima berkas", description: "Berkas sumber ikut diserahkan, bukan hanya hasil akhir." },
    ]

  const serviceSchema = generateServiceSchema({
    name: "Layanan IT dan Pemetaan SAYBA ARC",
    description,
    url: `${siteConfig.url}/services`,
    serviceType: "Pengembangan perangkat lunak dan pemetaan spasial",
  })
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Layanan", url: `${siteConfig.url}/services` },
  ])

  // FAQ yang ditulis admin dipertanyakan mesin pencari juga: tanpa FAQPage,
  // accordion di halaman ini tidak menghasilkan apa-apa di hasil pencarian.
  const semuaFaq = layanan.flatMap((l) => (l.faqs ?? []) as LayananFAQ[])
  const faqSchema = semuaFaq.length > 0 ? generateFAQSchema(semuaFaq) : null

  return (
    <main className="board-area flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      <Header navItems={navItems} />

      {/* ══ KEPALA ══ */}
      <section className="grain relative overflow-hidden border-b border-line-dark bg-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/2 h-[620px] w-[620px] -translate-y-1/2 opacity-[0.10]"
        >
          <ArcEmblem className="h-full w-full" tone="brass" />
        </div>

        <Container size="wide" className="relative z-10 pb-14 pt-12 md:pb-20 md:pt-16">
          <p className="eyebrow animate-fade-in stagger-1 mb-6">Layanan</p>
          <h1 className="display t-hero max-w-[16ch] text-paper">
            <span className="animate-mask-in stagger-2 block font-semibold">Satu tim</span>
            <span className="display-dim animate-mask-in stagger-3 block">untuk IT dan pemetaan</span>
          </h1>
          <hr className="brass-rule animate-draw-line stagger-4 mt-7 w-full max-w-[260px] md:mt-9" />
          <p className="animate-fade-in-up stagger-5 mt-6 max-w-[58ch] text-[15px] leading-[1.72] text-body-dark md:text-[16.5px]">
            Perangkat lunak dan pekerjaan lapangan dikerjakan orang yang sama,
            dari perancangan sampai serah terima. Semua daftar di bawah ini ada
            dalam satu halaman, tanpa perlu memilih lebih dulu.
          </p>

          <div className="animate-fade-in-up stagger-5 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 md:mt-10">
            <Link href="/contact" className="btn-solid w-full sm:w-auto">
              Mulai diskusi
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link href="/portfolio" className="btn-quiet w-full sm:w-auto">
              Lihat hasil kerja
            </Link>
          </div>
        </Container>
      </section>

      {/* ══ DAFTAR JASA: isi halaman slug digabung di sini ══ */}
      <section className="border-b border-line-dark bg-ink-800">
        <Container size="wide" className="py-14 md:py-20">
          <Reveal className="mb-10 md:mb-14">
            <span className="eyebrow mb-4">Daftar Layanan</span>
            <h2 className="display mt-4 max-w-[24ch] t-section text-paper">
              Yang kami kerjakan <span className="display-dim">dan serahkan</span>
            </h2>

            {/* Tab ke tiap layanan: lompat ke bagiannya di halaman yang sama.
                Isi keduanya tetap ada di DOM, jadi mesin pencari membaca semua
                dan tidak ada konten yang disembunyikan. */}
            {layanan.length > 1 && (
              <nav
                className="mt-8 flex flex-wrap gap-2 border-t border-line-dark pt-6"
                aria-label="Pilih layanan"
              >
                {layanan.map((l) => (
                  <a
                    key={l.id}
                    href={`#${l.slug}`}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-line-dark bg-ink-800 px-4 text-[12.5px] font-semibold text-paper transition-colors hover:border-brass/60 hover:text-accent-text"
                  >
                    {l.title}
                  </a>
                ))}
              </nav>
            )}
          </Reveal>

          {layanan.length === 0 && (
            <p className="text-[14px] text-body-dark">
              Daftar layanan sedang disiapkan. Hubungi kami untuk mendiskusikan kebutuhan Anda.
            </p>
          )}

          <div className="space-y-14 md:space-y-20">
            {layanan.map((l, i) => {
              const scope = deptScope.get(l.dept) ?? []
              const blocks = (l.content_blocks ?? []) as ContentBlock[]
              const faqs = (l.faqs ?? []) as LayananFAQ[]
              return (
                <Reveal key={l.id} delay={i === 0 ? 0 : 80}>
                  <article id={l.slug} className="scroll-mt-24 border-t border-line-dark pt-10 md:pt-12">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                      {/* Kolom kiri: judul, ringkasan, lingkup */}
                      <div className="lg:col-span-4">
                        <h3 className="display text-[28px] text-paper sm:text-[34px] lg:text-[38px]">
                          {l.title}
                        </h3>
                        {l.description && (
                          <p className="mt-3 max-w-[42ch] text-[14px] leading-[1.7] text-body-dark md:text-[15px]">
                            {l.description}
                          </p>
                        )}
                        {scope.length > 0 && (
                          <ul className="mt-5 flex flex-wrap gap-1.5">
                            {scope.map((s) => (
                              <li
                                key={s}
                                className="rounded-lg border border-line-dark bg-ink-700 px-2.5 py-1 text-[11px] text-muted-dark"
                              >
                                {s}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Kolom kanan: rincian dari admin + FAQ */}
                      <div className="min-w-0 lg:col-span-8">
                        <div className="max-w-[72ch]">
                          {blocks.map((b, bi) => (
                            <BlokIsi key={bi} block={b} />
                          ))}
                        </div>

                        {faqs.length > 0 && (
                          <div className="mt-9 max-w-[72ch]">
                            <h4 className="display mb-3 text-[17px] text-paper md:text-[19px]">
                              Pertanyaan yang sering diajukan
                            </h4>
                            <FaqAccordion items={faqs} />
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </Container>
      </section>

      {/* ══ CARA KERJA ══ */}
      <section className="border-b border-line-dark bg-ink">
        <Container size="wide" className="py-14 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-5">
              <span className="eyebrow mb-4">Cara kerja</span>
              <h2 className="display mt-4 max-w-[18ch] t-section text-paper">
                Dari diskusi <span className="display-dim">sampai berkas</span>
              </h2>
              <p className="mt-4 max-w-[46ch] text-[14px] leading-[1.72] text-body-dark md:text-[15px]">
                Setiap proyek dimulai dari Kerangka Acuan Kerja: apa yang
                dikerjakan, kapan selesai, dan berapa biayanya. Semua tertulis
                sebelum pekerjaan dimulai.
              </p>
              <Link
                href="/about"
                className="link-underline mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-paper transition-colors hover:text-accent-text"
              >
                Baca alur kerja lengkap
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-7">
              <ol className="border-t border-line-dark">
                {langkah.map((s, i) => (
                  <li
                    key={`${s.title}-${i}`}
                    className="grid grid-cols-[auto_1fr] gap-4 border-b border-line-dark py-5 md:gap-6 md:py-6"
                  >
                    <span
                      className="figure-display w-6 shrink-0 text-[15px] text-brass-soft/70 tabular-nums"
                      aria-hidden="true"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-[14.5px] font-semibold text-paper md:text-[15.5px]">{s.title}</h3>
                      {s.description && (
                        <p className="mt-1 max-w-[52ch] text-[13px] leading-relaxed text-body-dark md:text-[13.5px]">
                          {s.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ══ TERUKUR ══ */}
      <section className="border-b border-line-dark bg-ink-800">
        <Container size="wide" className="py-14 md:py-20">
          <Reveal className="mb-8 md:mb-10">
            <span className="eyebrow mb-4">Terukur</span>
            <h2 className="display mt-4 max-w-[20ch] t-section text-paper">
              Angka yang <span className="display-dim">bisa diperiksa</span>
            </h2>
          </Reveal>

          <Reveal delay={80}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-brass/30 pt-8 sm:grid-cols-4 md:gap-x-10">
              {[
                { value: "2025", label: "Berdiri di Pontianak" },
                { value: String(layanan.length || 2), label: "Layanan dikerjakan" },
                { value: "1", label: "Titik kontak per proyek" },
                { value: "100%", label: "Berkas sumber diserahkan" },
              ].map((f, i) => (
                <div key={f.label} className={i > 0 ? "sm:border-l sm:border-brass/25 sm:pl-6 md:pl-8" : ""}>
                  <dt className="sr-only">{f.label}</dt>
                  <dd>
                    <span
                      aria-hidden="true"
                      className="mb-2 block h-[5px] w-8 border-t border-brass/45 bg-[repeating-linear-gradient(to_right,var(--brass)0_1px,transparent_1px_5px)] bg-no-repeat [background-size:100%_3px]"
                    />
                    <span className="figure-display block text-[30px] text-paper sm:text-[38px]">{f.value}</span>
                    <span className="mt-1.5 block text-[10.5px] uppercase tracking-[0.1em] text-muted-dark sm:text-[11px]">
                      {f.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>
      </section>

      {/* ══ AJAKAN ══ */}
      <section className="grain relative overflow-hidden bg-ink" aria-labelledby="layanan-cta">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-1/2 h-[560px] w-[560px] -translate-y-1/2 opacity-[0.12]"
        >
          <ArcEmblem className="h-full w-full" tone="paper" />
        </div>
        <Container size="wide" className="relative z-10 py-16 md:py-24">
          <Reveal className="max-w-2xl">
            <span className="eyebrow eyebrow-on-dark mb-5">Langkah pertama</span>
            <h2 id="layanan-cta" className="display t-hero mt-5 max-w-[18ch] text-paper">
              Ceritakan kebutuhannya, kami petakan langkahnya.
            </h2>
            <hr className="brass-rule-dark mt-7 mb-6 max-w-[180px]" />
            <p className="max-w-[52ch] text-[14.5px] leading-[1.7] text-paper/60 md:text-[16px]">
              Kirim kebutuhan Anda lewat WhatsApp atau email. Kami balas dengan
              langkah teknis dan berkas yang perlu disiapkan, tanpa janji yang
              tidak bisa dibuktikan.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 md:mt-10">
              <Link
                href="/contact"
                className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-accent-brand px-6 text-[14.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#94471f] hover:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)] active:translate-y-px sm:w-auto"
              >
                Hubungi kami
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-brass/40 px-6 text-[14.5px] font-semibold text-paper transition-colors hover:border-brass/60 hover:bg-brass/10 active:translate-y-px sm:w-auto"
              >
                Lihat portofolio
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>

      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}

/** Satu blok isi yang disusun admin: sub-judul, paragraf, atau daftar. */
function BlokIsi({ block }: { block: ContentBlock }) {
  if (block.type === "heading") {
    return (
      <h4 className="display mt-8 mb-3 text-[19px] text-paper first:mt-0 md:text-[21px]">
        {block.text}
      </h4>
    )
  }

  if (block.type === "list") {
    const items = (block.text ?? "").split("\n").map((s) => s.trim()).filter(Boolean)
    return (
      <ul className="my-4 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-body-dark md:text-[15px]">
            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-text" aria-hidden="true" />
            <span>{item.replace(/^[-–—]s*/, "")}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (block.type === "image") {
    if (!block.image_url) return null
    return (
      <figure className="my-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.image_url}
          alt={block.caption ?? ""}
          loading="lazy"
          className="w-full rounded-xl border border-line-dark"
        />
        {block.caption && (
          <figcaption className="mt-2 text-center text-[12px] text-muted-dark">
            {block.caption}
          </figcaption>
        )}
      </figure>
    )
  }

  return (
    <p className="my-3 max-w-[72ch] whitespace-pre-line text-[14.5px] leading-[1.8] text-body-dark md:text-[15.5px]">
      {block.text}
    </p>
  )
}
