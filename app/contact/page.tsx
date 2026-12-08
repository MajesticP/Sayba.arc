import type { Metadata } from "next"
import { siteConfig, contactPage, navItems, footerLinks, socialLinks, ogImage } from "@/lib/data"
import Header from "@/components/header"
import Footer from "@/components/footer"
import PageHero from "@/components/page-hero"
import Container from "@/components/container"
import PageTransition from "@/components/page-transition"
import { DynamicIcon } from "@/lib/dynamic-icon"
import TiltCard from "@/components/tilt-card"
import { generateBreadcrumbSchema } from "@/lib/structured-data"

const judul = "Kontak SAYBA ARC, Konsultasi IT dan Pemetaan"

export const metadata: Metadata = {
  title: judul,
  description: contactPage.subtitle,
  keywords: ["kontak SAYBA ARC", "konsultasi IT Pontianak", "konsultasi pemetaan", "WhatsApp SAYBA ARC"],
  alternates: { canonical: `${siteConfig.url}/contact` },
  openGraph: {
    title: judul,
    description: contactPage.subtitle,
    url: `${siteConfig.url}/contact`,
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: judul,
    description: contactPage.subtitle,
    images: [ogImage.url],
  },
}

export default function ContactPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: siteConfig.url },
    { name: "Kontak", url: `${siteConfig.url}/contact` },
  ])

  return (
    <main className="board-area min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header navItems={navItems} />

      {/* Hero */}
      <PageHero
        eyebrow="Ayo Bicara"
        title={contactPage.title}
        subtitle={contactPage.subtitle}
      />

      <section className="bg-ink-800">
        <Container size="wide" className="py-10 md:py-14">
          <PageTransition delay={100}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">

              {/* Info */}
              <div className="space-y-2.5 md:space-y-5">
                <h2 className="display text-[19px] md:text-[24px] text-paper mb-3 md:mb-6">Informasi Kontak</h2>
                {contactPage.info.map((item, index) => (
                  /* Efek kartu disamakan dengan kartu di section lain:
                     sorot kursor (.kartu-sorot) plus kemiringan (TiltCard). */
                  <TiltCard key={index} max={4} lift={3}>
                    <a href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="kartu-sorot kartu-putih flex items-center justify-start gap-3.5 p-4 md:p-5 hover:border-accent-brand/45 transition-all duration-300 group">
                      <div className="w-8 h-8 md:w-11 md:h-11 rounded-lg md:rounded-xl bg-ink-700 flex items-center justify-center flex-shrink-0 group-hover:bg-accent-brand/20 transition-colors">
                        <DynamicIcon name={item.icon} color="#e3a17a" size={16} />
                      </div>
                      <div>
                        <div className="text-[10.5px] font-bold text-muted-dark uppercase tracking-wider">{item.label}</div>
                        <div className="text-paper font-semibold text-[13.5px] md:text-[15.5px] break-words">{item.value}</div>
                      </div>
                    </a>
                  </TiltCard>
                ))}

                <div className="p-4 md:p-6 bg-ink rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-accent-brand" />
                  <p className="text-accent-soft text-[12.5px] md:text-sm leading-relaxed pl-3">
                    Kami membalas pada hari kerja, lewat WhatsApp atau email. Untuk kebutuhan mendesak, WhatsApp adalah jalur tercepat.
                  </p>
                </div>
              </div>

              {/* WhatsApp CTA */}
              <div className="bg-ink-700 rounded-2xl p-6 md:p-10 border border-line-dark flex flex-col items-center justify-center text-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#0d6b38]/20 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="#3f9c63" className="w-7 h-7" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div>
                  <h2 className="display text-[18px] md:text-[21px] text-paper mb-1.5">Langsung lewat WhatsApp</h2>
                  <p className="text-body-dark text-[12px] md:text-sm leading-relaxed max-w-xs">
                    Cara tercepat menghubungi kami. Ceritakan kebutuhan Anda, kami balas pada hari kerja.
                  </p>
                </div>
                <a
                  href={contactPage.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-solid w-full !bg-[#0d6b38] !text-white hover:!bg-[#0a5c30]"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 flex-shrink-0">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          </PageTransition>
        </Container>
      </section>

      {/* ══ LOKASI ══
          Peta dipindahkan dari section Tentang Kami di beranda ke sini.
          Halaman Kontak adalah tempat orang mencari alamat, dan peta di sini
          bisa diperbesar, digeser, serta dibuka rutenya — sesuatu yang tidak
          bisa diberikan gambar kontur yang digambar tangan.

          Bingkainya memakai kontainer `wide` yang sama, jadi tepi kirinya
          sejajar dengan kartu kontak di atasnya. */}
      <section className="border-t border-line-dark bg-ink">
        <Container size="wide" className="py-12 md:py-16">
          <PageTransition delay={140}>
            <div className="mb-6 md:mb-8">
              <span className="eyebrow mb-3">Lokasi</span>
              <h2 className="display mt-3 max-w-[22ch] t-sub text-paper">
                Temukan kami <span className="display-dim">di Pontianak</span>
              </h2>
              <p className="mt-3 max-w-[56ch] text-[13.5px] leading-relaxed text-body-dark md:text-[15px]">
                Khusus kebutuhan yang perlu ditempuh langsung, silakan atur
                waktu kunjungan lebih dulu lewat WhatsApp.
              </p>
            </div>
          </PageTransition>

          <PageTransition delay={180}>
            <div className="overflow-hidden rounded-2xl border border-line-dark bg-ink-800">
              <div className="relative aspect-[16/9] w-full md:aspect-[21/9]">
                <iframe
                  src="https://www.google.com/maps?q=-0.0263,109.3425&hl=id&z=13&output=embed"
                  title="Peta lokasi SAYBA ARC di Pontianak, Kalimantan Barat"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0"
                  allowFullScreen
                />
              </div>

              {/* Kaki peta: alamat dan dua tindakan. Alamat diulang di sini
                  karena peta sendiri tidak selalu terbaca oleh pembaca layar
                  maupun saat iframe gagal dimuat. */}
              <div className="flex flex-col gap-3 border-t border-line-dark px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:px-5">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-paper">{siteConfig.address}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] tabular-nums text-muted-dark">
                    00.00° S · 109.34° E
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=-0.0263,109.3425"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-dark px-3 text-[12px] font-semibold text-paper transition-colors hover:border-accent-brand hover:text-accent-text"
                  >
                    Buka di Google Maps
                  </a>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=-0.0263,109.3425"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent-brand px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#94471f]"
                  >
                    Rute perjalanan
                  </a>
                </div>
              </div>
            </div>
          </PageTransition>
        </Container>
      </section>

      <div className="h-4 md:h-6" aria-hidden="true" />
      <Footer footerLinks={footerLinks} socialLinks={socialLinks} />
    </main>
  )
}
