"use client"

import { useState } from "react"
import { isGambarContoh } from "@/lib/image-path"
import { gambarAman } from "@/lib/gambar"
import Link from "next/link"
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  MessageSquare,
} from "lucide-react"
import Container from "@/components/container"
import DetailHeader from "@/components/detail-header"
import ProcessFlow from "@/components/process-flow"
import type { ContentBlock, Layanan } from "@/lib/database.types"

/** Link Google Drive → proxy gambar lokal */
function gdriveToImg(url: string | null): string | null {
  // Path gambar contoh dari versi lama diperlakukan sebagai "belum ada gambar".
  if (url && isGambarContoh(url)) return null
  return gambarAman(url)
}

interface Props {
  service: Layanan
  deptLabel: string
  /** Label kategori dari tabel `kategori`; null bila layanan belum berkategori */
  categoryLabel: string | null
  others: Pick<Layanan, "id" | "title" | "slug" | "description" | "image_url" | "dept">[]
}

export default function ServiceDetailClient({ service, deptLabel, categoryLabel, others }: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const heroImg = gdriveToImg(service.image_url)
  const gallery = (service.gallery ?? []).map(gdriveToImg).filter((u): u is string => !!u)
  const blocks = service.content_blocks ?? []
  const faqs = service.faqs ?? []
  const waText = encodeURIComponent(
    `Halo SAYBA ARC, saya ingin mendiskusikan layanan "${service.title}".\n\nLingkup yang saya butuhkan: `
  )

  return (
    <>
      {/* ══ KEPALA LAYANAN ══
          Pola yang sama dengan detail Berita, Informasi, dan Portofolio:
          kontainer `wide`, grid 12 kolom, judul di 8 kolom kiri, ringkasan
          di 4 kolom kanan. Sebelumnya halaman ini memakai panel tinta
          selebar layar dengan kolom `max-w-4xl` di tengah, sehingga tepi
          kirinya berbeda dari halaman detail lain. */}
      <DetailHeader
        crumbs={[
          { label: "Beranda", href: "/" },
          { label: "Layanan", href: "/services" },
          { label: service.title, href: `/services/${service.slug}` },
        ]}
        badge={deptLabel}
        title={service.title}
        summary={service.description}
        actions={
          <>
            <a
              href={`https://wa.me/6287721916495?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-[13px] font-semibold text-paper transition-[background-color,transform] duration-200 hover:bg-ink-700 active:translate-y-px"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Diskusikan layanan ini
            </a>
            <Link
              href="/services"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-paper-line px-4 text-[13px] font-semibold text-ink transition-colors hover:border-accent-brand hover:text-accent-text"
            >
              Layanan lain
            </Link>
          </>
        }
        aside={
          <div className="rounded-xl border border-paper-line bg-white p-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim">
              Ringkasan layanan
            </span>
            <dl className="mt-3 space-y-0">
              <div className="flex items-baseline justify-between gap-3 border-b border-paper-line py-2">
                <dt className="text-[11.5px] text-muted-brand">Departemen</dt>
                <dd className="text-right text-[12px] font-medium text-ink">{deptLabel}</dd>
              </div>
              {categoryLabel && (
                <div className="flex items-baseline justify-between gap-3 border-b border-paper-line py-2">
                  <dt className="text-[11.5px] text-muted-brand">Kategori</dt>
                  <dd className="text-right text-[12px] font-medium text-ink">{categoryLabel}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[11.5px] text-muted-brand">Penyusunan</dt>
                <dd className="text-right text-[12px] font-medium text-ink">Per proyek (KAK)</dd>
              </div>
            </dl>
          </div>
        }
      />

      {/* ══ ISI ══
          Kontainer `wide` yang sama dengan kepala, jadi tepi kirinya sejajar.
          Isi teks dibatasi `prose` di dalamnya supaya barisnya tidak panjang. */}
      <section className="bg-white">
        <Container size="wide" className="py-10 md:py-14">
          {/* Gambar utama: hanya bila ada */}
          {heroImg && (
            <figure className="relative mb-10 w-full overflow-hidden rounded-xl border border-paper-line bg-paper-dim md:mb-12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImg} alt="" className="block h-auto w-full" />
            </figure>
          )}

          <div className="max-w-[72ch]">
            {/* ── Diagram alir proses kerja ── */}
            <ProcessFlow steps={service.process_steps ?? undefined} />

            {/* ── Isi yang disusun admin ── */}
            {blocks.length > 0 && (
              <div className="mt-12 md:mt-14">
                {blocks.map((block, i) => (
                  <ContentBlockView key={i} block={block} />
                ))}
              </div>
            )}
          </div>

          {/* ── Galeri ── */}
          {gallery.length > 0 && (
            <section className="mt-12 md:mt-14">
              <h2 className="display t-sub text-ink">
                Contoh <span className="display-dim">hasil pekerjaan</span>
              </h2>
              <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-body">
                Cuplikan keluaran dari layanan ini.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
                {gallery.map((url, i) => (
                  <figure
                    key={i}
                    className="relative aspect-square overflow-hidden rounded-xl border border-paper-line bg-paper-dim"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Contoh hasil pekerjaan ${service.title} ${i + 1}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* ── FAQ ── */}
          {faqs.length > 0 && (
            <section className="mt-12 md:mt-14">
              <h2 className="display t-sub text-ink">
                Pertanyaan yang <span className="display-dim">sering diajukan</span>
              </h2>
              <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-body">
                Hal yang paling sering ditanyakan klien tentang layanan ini.
              </p>

              <div className="mt-5 max-w-[72ch] space-y-2.5">
                {faqs.map((faq, i) => {
                  const isOpen = openFaq === i
                  return (
                    <div
                      key={i}
                      className={`rounded-xl border bg-white transition-colors ${
                        isOpen ? "border-accent-brand" : "border-paper-line"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-4 p-4 text-left"
                      >
                        <span className="text-[14px] font-semibold leading-snug text-ink">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${
                            isOpen ? "rotate-180 text-accent-text" : "text-muted-brand"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="-mt-1 px-4 pb-4 text-[13.5px] leading-relaxed text-body">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* ── Ajakan ── */}
          <div className="mt-12 rounded-2xl bg-ink p-6 md:mt-14 md:p-8">
            <h2 className="display text-[20px] text-paper md:text-[24px]">
              Siap mendiskusikan <span className="display-dim-on-dark">layanan ini?</span>
            </h2>
            <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-paper/60 md:text-[14.5px]">
              Kirimkan lingkup pekerjaan Anda. Kami balas dengan langkah teknis
              dan kebutuhan data yang perlu disiapkan.
            </p>
            <a
              href={`https://wa.me/6287721916495?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-paper px-5 py-3 text-[13.5px] font-semibold text-ink transition-colors hover:bg-white"
            >
              Hubungi via WhatsApp
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* ── Layanan lain di departemen sama ── */}
          {others.length > 0 && (
            <section className="mt-12 md:mt-14">
              <h2 className="display t-sub text-ink">
                Layanan lain <span className="display-dim">di {deptLabel}</span>
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {others.map((o) => {
                  const img = gdriveToImg(o.image_url)
                  return (
                    <Link
                      key={o.id}
                      href={`/services/${o.slug}`}
                      className="group flex items-center gap-3.5 rounded-xl border border-paper-line bg-white p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/60 hover:shadow-[0_1px_2px_rgba(26,25,23,0.04),0_10px_24px_-16px_rgba(26,25,23,0.28)]"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper-dim">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <span className="cutting-grid absolute inset-0" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold text-ink transition-colors group-hover:text-accent-text">
                          {o.title}
                        </span>
                        {o.description && (
                          <span className="mt-0.5 block line-clamp-1 text-[12px] text-muted-brand">
                            {o.description}
                          </span>
                        )}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-muted-brand transition-all group-hover:translate-x-1 group-hover:text-accent-text"
                        aria-hidden="true"
                      />
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </Container>
      </section>
    </>
  )
}

/* ── Render satu blok isi dari admin ───────────────────────────────────── */
function ContentBlockView({ block }: { block: ContentBlock }) {
  if (block.type === "heading") {
    return (
      <h2 className="display t-sub text-ink mt-10 mb-4 pb-2.5 border-b border-paper-line first:mt-0">
        {block.text}
      </h2>
    )
  }

  if (block.type === "image") {
    const src = gdriveToImg(block.image_url ?? null)
    if (!src) return null
    return (
      <figure className="my-7">
        <span className="relative block w-full aspect-[16/9] rounded-xl overflow-hidden border border-paper-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={block.caption ?? ""} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        </span>
        {block.caption && (
          <figcaption className="text-[13px] text-muted-brand mt-2 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    )
  }

  if (block.type === "list") {
    const items = (block.text ?? "").split("\n").map((s) => s.trim()).filter(Boolean)
    return (
      <ul className="my-5 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-[14px] md:text-[15px] text-ink leading-relaxed">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent-brand shrink-0" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    )
  }

  // paragraph
  return (
    <p className="text-[15px] md:text-[16px] text-ink leading-[1.85] my-4 whitespace-pre-line">
      {block.text}
    </p>
  )
}
