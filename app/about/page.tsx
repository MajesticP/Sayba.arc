import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { siteConfig, aboutPage, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import PageHeader from "@/components/page-header"
import Container from "@/components/container"
import PageTransition from "@/components/page-transition"
import { generateBreadcrumbSchema } from "@/lib/structured-data"

const judul = "Tentang SAYBA ARC, Studio IT dan Pemetaan Pontianak"

export const metadata: Metadata = {
  title: judul,
  description: aboutPage.hero.subtitle,
  keywords: ["SAYBA ARC", "studio IT Pontianak", "jasa pemetaan Kalimantan Barat", "profil perusahaan"],
  alternates: { canonical: `${siteConfig.url}/about` },
  openGraph: {
    title: judul,
    description: aboutPage.hero.subtitle,
    url: `${siteConfig.url}/about`,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: judul,
    description: aboutPage.hero.subtitle,
    images: [ogImage.url],
  },
}

export const revalidate = 60

export default function AboutPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Tentang Kami", url: `${siteConfig.url}/about` },
  ])

  return (
    <main className="board-area flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header navItems={navItems} />

      {/* ══ KEPALA HALAMAN ══
          Memakai PageHeader yang sama dengan Berita, Layanan, Informasi, dan
          Portofolio. Sebelumnya halaman ini masih memakai PageHero — panel
          tinta selebar layar dengan judul rata tengah — sehingga terbaca
          sebagai situs lain saat berpindah dari halaman daftar. */}
      <PageHeader
        eyebrow="Siapa Kami"
        title={aboutPage.hero.title}
        description={aboutPage.hero.subtitle}
      />

      {/* ══ ARAH KERJA: misi & visi ══
          Dua kartu sejajar. Keduanya sederajat, jadi tidak ada yang diberi
          bidang gelap. Yang membedakan hanya label kecil di atas isinya. */}
      <section className="bg-ink-800">
        <Container size="wide" className="py-12 md:py-16">
          <PageTransition>
            <div className="mb-7 md:mb-9">
              <span className="eyebrow mb-3">Arah Kerja</span>
              <h2 className="display mt-3 max-w-[24ch] t-sub text-paper">
                Apa yang kami kejar, <span className="display-dim">dan bagaimana</span>
              </h2>
            </div>
          </PageTransition>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            <PageTransition delay={80}>
              <div className="h-full rounded-2xl border border-line-dark bg-ink-800 p-5 md:p-7">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-soft">
                  Misi
                </span>
                <p className="mt-3 max-w-[58ch] text-[14px] leading-[1.75] text-body-dark md:text-[15px]">
                  {aboutPage.mission}
                </p>
              </div>
            </PageTransition>

            <PageTransition delay={160}>
              <div className="h-full rounded-2xl border border-line-dark bg-ink-800 p-5 md:p-7">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-soft">
                  Visi
                </span>
                <p className="mt-3 max-w-[58ch] text-[14px] leading-[1.75] text-body-dark md:text-[15px]">
                  {aboutPage.vision}
                </p>
              </div>
            </PageTransition>
          </div>
        </Container>
      </section>

      {/* ══ PRINSIP KERJA ══ */}
      <section className="border-t border-line-dark bg-ink">
        <Container size="wide" className="py-12 md:py-16">
          <PageTransition delay={100}>
            <div className="mb-7 md:mb-9">
              <span className="eyebrow mb-3">Prinsip Kerja</span>
              <h2 className="display mt-3 max-w-[20ch] t-sub text-paper">
                Tiga hal yang <span className="display-dim">bisa Anda periksa</span>
              </h2>
              <p className="mt-3 max-w-[56ch] text-[13.5px] leading-relaxed text-body-dark md:text-[15px]">
                Bukan janji tentang hasil, melainkan aturan main yang berlaku di
                setiap proyek, dan bisa Anda cek sendiri di dokumennya.
              </p>
            </div>
          </PageTransition>

          <ol className="space-y-0">
            {aboutPage.principles.map((pr, i) => (
              <PageTransition key={pr.title} delay={150 + i * 80}>
                <li className="grid grid-cols-[auto_1fr] gap-4 border-t border-line-dark py-6 md:gap-7 md:py-7">
                  <span
                    className="figure-display w-9 shrink-0 text-[26px] text-brass-soft/60 tabular-nums md:text-[34px]"
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="display text-[19px] text-paper md:text-[23px]">{pr.title}</h3>
                    <p className="mt-2 max-w-[62ch] text-[13.5px] leading-[1.75] text-body-dark md:text-[15px]">
                      {pr.body}
                    </p>
                  </div>
                </li>
              </PageTransition>
            ))}
          </ol>
        </Container>
      </section>

      {/* ══ RINGKASAN ══
          Peta DIHAPUS dari halaman ini. Peta yang sebenarnya ada di halaman
          Kontak — tempat orang mencarinya — dan menampilkannya dua kali hanya
          membuat dua halaman bersaing untuk informasi yang sama.

          Yang tersisa adalah ringkasan angka dan alamat dalam satu baris
          lebar penuh, memakai kontainer yang sama dengan section lain. */}
      <section className="bg-ink-800">
        <Container size="wide" className="py-12 md:py-16">
          <PageTransition delay={120}>
            <div className="mb-7 md:mb-9">
              <span className="eyebrow mb-3">Ringkasan</span>
              <h2 className="display t-sub mt-3 max-w-[22ch] text-paper">
                SAYBA ARC <span className="display-dim">dalam angka</span>
              </h2>
            </div>
          </PageTransition>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Angka: empat kolom sejajar, dipisah garis kuningan tipis.
                Di ponsel menumpuk dua-dua supaya tidak berdesakan. */}
            <PageTransition delay={160} className="lg:col-span-7">
              <dl className="grid grid-cols-2 gap-x-5 gap-y-6 sm:gap-x-8">
                {aboutPage.facts.map((f) => (
                  <div key={f.label} className="border-l border-brass/30 pl-3.5 md:pl-4">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-dim-dark">
                      {f.label}
                    </dt>
                    <dd className="mt-1.5 text-[15px] font-semibold leading-tight text-paper md:text-[17px]">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </PageTransition>

            {/* Alamat & kontak: kolom kanan, bukan di bawah peta. */}
            <PageTransition delay={220} className="lg:col-span-5">
              <div className="rounded-2xl border border-line-dark bg-ink p-5 md:p-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim-dark">
                  Alamat
                </span>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-body-dark">
                  {siteConfig.address}
                </p>
                <div className="mt-4 flex flex-col gap-1.5 border-t border-line-dark pt-4">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-paper transition-colors hover:text-accent-text"
                  >
                    {siteConfig.email}
                  </a>
                  <a
                    href={siteConfig.phone ? `tel:${siteConfig.phone.replace(/[^+\d]/g, "")}` : "/contact"}
                    className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-paper transition-colors hover:text-accent-text"
                  >
                    {siteConfig.phone}
                  </a>
                </div>
                <Link
                  href="/contact"
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-semibold text-paper transition-colors hover:text-accent-text md:mt-4"
                >
                  Lihat peta di halaman Kontak
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </PageTransition>
          </div>
        </Container>
      </section>

      {/* ══ CTA ══ */}
      <section className="border-t border-line-dark bg-ink">
        <Container size="narrow" className="py-14 text-center md:py-20">
          <PageTransition delay={200}>
            <h2 className="display t-sub leading-tight text-paper">
              Ada pekerjaan yang <span className="display-dim">sedang direncanakan?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[48ch] text-[13.5px] leading-relaxed text-body-dark md:text-[15.5px]">
              Ceritakan lingkupnya. Kami bantu petakan kebutuhan datanya dan
              langkah pertama yang perlu disiapkan.
            </p>
            <div className="btn-row mt-7 justify-center">
              <Link href="/contact" className="btn-solid">Hubungi Kami</Link>
              <Link href="/services" className="btn-quiet">Lihat layanan</Link>
            </div>
          </PageTransition>
        </Container>
      </section>

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
