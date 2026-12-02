"use client"

import type React from "react"
import Container from "@/components/container"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Link2,
  ListOrdered,
  MessageSquare,
  Tag,
} from "lucide-react"
import PageTransition from "@/components/page-transition"
import IsiArtikel from "@/components/isi-artikel"
import type { Informasi } from "@/lib/database.types"
import { formatInformasiDate } from "@/lib/informasi-data"
import { resolveKategori, type KategoriItem } from "@/lib/kategori"

interface Props {
  article: Informasi
  related: Informasi[]
  heroImg: string | null
  /**
   * Kategori dari tabel `kategori` (scope "informasi"), dikelola lewat Admin
   * Dashboard. Bila tidak dikirim, label memakai slug apa adanya dan warna
   * memakai aksen netral.
   */
  categories?: KategoriItem[]
}

/* ── Palet (DESIGN.md, Porcelain Studio) ─────────────────────────────────
 * ink         #1a1917  latar gelap, judul, blok penting
 * ink-800     #232220  permukaan terangkat di atas ink
 * accent      #9c4522  AKSEN saja (garis, tombol), maks 10%
 * accent-text #9c4522  cobalt sebagai TEKS di latar terang: 6.3:1 di paper
 * muted       #6b6660  teks sekunder di latar terang, 5.6:1 di paper
 * paper       #f8f7f4  latar terang utama
 * paper-line  #e6e2db  garis pemisah di latar terang
 * ------------------------------------------------------------------------ */
const NAVY = "#f3eee5"
const NAVY_800 = "#1e1c19"
const ORANGE = "#9c4522"
const ORANGE_TEXT = "#9c4522"
const SLATE = "#6b6660"
const ICE = "#1e1c19"
const ICE_LINE = "#302b26"

export default function InformasiDetailClient({ article, related, heroImg, categories }: Props) {
  const [copied, setCopied] = useState(false)
  const [activeHeading, setActiveHeading] = useState<string | null>(null)

  // Label & warna kategori dari tabel `kategori`; fallback netral bila kosong.
  const cat = resolveKategori(article.category, categories ?? [])
  const catLabel = cat.label
  const catColor = cat.color

  /**
   * Daftar isi dibaca dari DOM, bukan dari teks mentah.
   *
   * Alasannya, aturan penulisan hanya boleh ada di satu tempat
   * (lib/markdown.tsx). Kalau halaman ini ikut memecah teks sendiri, aturannya
   * jadi dua dan pelan-pelan berbeda dari halaman Berita.
   *
   * Elemennya dibaca SETELAH isi ter-render, jadi daftarnya selalu cocok
   * dengan yang benar-benar tampil.
   */
  const [toc, setToc] = useState<string[]>([])
  useEffect(() => {
    const el = document.querySelectorAll("[data-info-heading]")
    setToc(Array.from(el).map((n) => n.getAttribute("data-info-heading") ?? "").filter(Boolean))
  }, [article.body])

  // Bilah kemajuan baca
  //
  // Dulu halaman ini punya bilahnya sendiri di `top-0`. Sejak layout global
  // memasang garis kemajuan gulir, dua bilah itu duduk di posisi yang sama
  // dan terbaca sebagai garis ganda yang berkedip. Sekarang satu bilah saja
  // untuk seluruh situs — yang global, digerakkan `scroll()` di CSS tanpa
  // listener. Halaman ini tidak perlu menghitung ulang apa pun.

  // Sorot sub-judul yang sedang terlihat, hanya mengubah WARNA, bukan ukuran huruf.
  useEffect(() => {
    if (toc.length === 0) return
    const headings = Array.from(document.querySelectorAll("[data-info-heading]"))
    if (headings.length === 0) return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveHeading(visible[0].target.getAttribute("data-info-heading"))
      },
      { rootMargin: "-110px 0px -70% 0px", threshold: 0 }
    )
    headings.forEach((h) => obs.observe(h))
    return () => obs.disconnect()
  }, [toc])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* diabaikan, clipboard bisa diblokir browser */
    }
  }

  // Klik daftar isi → tandai seksi aktif lebih dulu (warnanya langsung berubah),
  // lalu gulir ke sub-judul terkait.
  const goToHeading = (heading: string) => {
    setActiveHeading(heading)
    const el = Array.from(document.querySelectorAll("[data-info-heading]")).find(
      (n) => n.getAttribute("data-info-heading") === heading
    )
    el?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <>
      {/* ══ KEPALA DOKUMEN ══
          Memakai grid yang SAMA dengan isi di bawahnya: 12 kolom di dalam
          kontainer `wide`, judul di 8 kolom kiri. Sebelumnya kepala dikunci
          768px di tengah sementara isinya 1152px, sehingga tepi kiri judul
          tidak sejajar dengan tepi kiri paragraf — halaman terlihat "terlalu
          tengah" dan tidak punya satu garis lurus untuk dibaca.

          Kolom kanan (4) diisi ringkasan dokumen, jadi ruang itu tidak
          kosong dan pembaca mendapat keterangan tanpa harus menggulir. */}
      <section className="relative border-b border-line-dark bg-ink">
        <Container size="wide" className="pb-10 pt-8 md:pb-14 md:pt-12">
          <PageTransition>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              {/* ── Kiri: judul & meta (8 kolom) ── */}
              <div className="min-w-0 lg:col-span-8">
                <nav
                  className="mb-6 flex flex-wrap items-center gap-1 text-[11.5px] text-muted-dark"
                  aria-label="Remah roti"
                >
                  <Link href="/" className="link-underline transition-colors hover:text-paper">Beranda</Link>
                  <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
                  <Link href="/informasi" className="link-underline transition-colors hover:text-paper">Informasi</Link>
                  <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
                  <span aria-current="page" className="line-clamp-1 text-paper">{article.title}</span>
                </nav>

                <span
                  className="inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-paper"
                  style={{ borderColor: catColor }}
                >
                  <span
                    className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: catColor }}
                    aria-hidden="true"
                  />
                  {catLabel}
                </span>

                <h1 className="display animate-mask-in mt-4 max-w-[26ch] t-page text-paper">
                  {article.title}
                </h1>

                {article.excerpt && (
                  <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-body-dark md:text-[16.5px]">
                    {article.excerpt}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-4 border-t border-line-dark pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] text-muted-dark tabular-nums">
                    <span className="font-medium text-paper">{article.author}</span>
                    <span aria-hidden="true" className="text-paper-line">·</span>
                    <span>{formatInformasiDate(article.published_at)}</span>
                    <span aria-hidden="true" className="text-paper-line">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {article.read_minutes} menit baca
                    </span>
                    <span aria-hidden="true" className="text-paper-line">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      {article.views.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={copyLink}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-dark px-3 text-[12px] font-semibold text-paper transition-colors hover:border-accent-brand hover:text-accent-text"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Salin tautan
                        </>
                      )}
                    </button>
                    <Link
                      href="/informasi"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-dark px-3 text-[12px] font-semibold text-paper transition-colors hover:border-accent-brand hover:text-accent-text"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Semua
                    </Link>
                  </div>
                </div>
              </div>

              {/* ── Kanan: ringkasan dokumen (4 kolom) ──
                  Mengisi kolom yang tadinya kosong dengan fakta yang memang
                  dicari pembaca sebelum membaca: kategori, terbit, waktu baca. */}
              <div className="hidden lg:col-span-4 lg:block">
                <div className="rounded-xl border border-line-dark bg-ink-800 p-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim-dark">
                    Ringkasan dokumen
                  </span>
                  <dl className="mt-3 space-y-0">
                    <div className="flex items-baseline justify-between gap-3 border-b border-line-dark py-2">
                      <dt className="text-[11.5px] text-muted-dark">Kategori</dt>
                      <dd className="text-right text-[12px] font-medium text-paper">{catLabel}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-line-dark py-2">
                      <dt className="text-[11.5px] text-muted-dark">Terbit</dt>
                      <dd className="text-[12px] font-medium text-paper tabular-nums">
                        {formatInformasiDate(article.published_at)}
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
              </div>
            </div>
          </PageTransition>
        </Container>
      </section>

      {/* ══ ISI: dua kolom di dalam satu kontainer ══
          Kontainer `wide` menjaga margin halaman; kolom baca dibatasi sendiri
          supaya barisnya tidak terlalu panjang. Daftar isi menempel di kanan
          pada layar lebar dan hilang di ponsel. */}
      <section className="bg-ink-800">
        <Container size="wide" className="py-10 md:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">

            {/* ── Kiri: isi dokumen ── */}
            <div className="min-w-0 lg:col-span-8">
              {heroImg && (
                <figure className="relative mb-8 w-full overflow-hidden rounded-xl border border-line-dark bg-ink-700 md:mb-10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={heroImg} alt="" className="block h-auto w-full" />
                </figure>
              )}

              <article className="max-w-[70ch]">
                <IsiArtikel body={article.body} warnaTebal={NAVY} warnaTeks="#c7bfb2" aksen={catColor} />
              </article>

              {article.tags && article.tags.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line-dark pt-6">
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

              {/* Ajakan: bidang tinta, sejalan dengan CTA di beranda. */}
              <div className="mt-10 rounded-2xl bg-ink p-6 md:p-8">
                <h3 className="display text-[20px] text-paper md:text-[24px]">
                  Ada pertanyaan <span className="display-dim-on-dark">tentang dokumen ini?</span>
                </h3>
                <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-paper/60 md:text-[14.5px]">
                  Kami siap menjelaskan detail standar, alur kerja, atau kebutuhan
                  khusus instansi Anda.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href={`https://wa.me/6287721916495?text=${encodeURIComponent(
                      `Halo SAYBA ARC, saya ingin bertanya mengenai dokumen informasi "${article.title}".`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-brand px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#94471f]"
                  >
                    Tanya via WhatsApp
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-paper/25 px-5 py-3 text-[13.5px] font-semibold text-paper transition-colors hover:bg-paper/10"
                  >
                    Halaman kontak
                  </Link>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-28 space-y-4">

                {toc.length > 0 && (
                  <div className="rounded-2xl border p-5" style={{ backgroundColor: ICE, borderColor: ICE_LINE }}>
                    <div className="flex items-center gap-2 mb-3.5">
                      <ListOrdered className="w-4 h-4" style={{ color: SLATE }} aria-hidden="true" />
                      <h3 className="text-[13px] font-semibold" style={{ color: NAVY }}>Daftar Isi</h3>
                    </div>
                    <nav className="space-y-0.5">
                      {toc.map((h, i) => {
                        const active = activeHeading === h
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => goToHeading(h)}
                            aria-current={active ? "true" : undefined}
                            className="block w-full text-left text-[12.5px] leading-snug py-1.5 pl-3 border-l-2 transition-colors duration-200"
                            style={{
                              // Item aktif → WARNA yang berubah (teks navy + penanda
                              // accent-brand + tint kategori). Ukuran & ketebalan huruf tetap
                              // supaya tata letak tidak bergeser saat menelusuri isi.
                              borderColor: active ? ORANGE : ICE_LINE,
                              color: active ? NAVY : SLATE,
                              backgroundColor: active ? `${catColor}1f` : "transparent",
                            }}
                          >
                            {h}
                          </button>
                        )
                      })}
                    </nav>
                  </div>
                )}

                <div className="rounded-2xl border p-5" style={{ backgroundColor: ICE, borderColor: ICE_LINE }}>
                  <div className="flex items-center gap-2 mb-3.5">
                    <BookOpen className="w-4 h-4" style={{ color: SLATE }} aria-hidden="true" />
                    <h3 className="text-[13px] font-semibold" style={{ color: NAVY }}>Detail Dokumen</h3>
                  </div>
                  <dl className="space-y-2.5 text-[12px]">
                    {[
                      { k: "Kategori", v: catLabel },
                      { k: "Penulis", v: article.author },
                      { k: "Terbit", v: formatInformasiDate(article.published_at) },
                      { k: "Waktu Baca", v: `${article.read_minutes} menit` },
                      { k: "Dibaca", v: `${article.views.toLocaleString("id-ID")}x` },
                    ].map((row) => (
                      <div key={row.k} className="flex items-start justify-between gap-3">
                        <dt style={{ color: SLATE }}>{row.k}</dt>
                        <dd className="font-semibold text-right" style={{ color: NAVY }}>{row.v}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={copyLink}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink-800 border text-[12px] font-semibold transition-colors hover:border-accent-brand hover:text-accent-text"
                    style={{ borderColor: ICE_LINE, color: SLATE }}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tautan tersalin</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Bagikan Dokumen</span>
                      </>
                    )}
                  </button>
                </div>

                {related.length > 0 && (
                  <div className="rounded-2xl border p-5" style={{ backgroundColor: ICE, borderColor: ICE_LINE }}>
                    <div className="flex items-center gap-2 mb-3.5">
                      <FileText className="w-4 h-4" style={{ color: SLATE }} aria-hidden="true" />
                      <h3 className="text-[13px] font-semibold" style={{ color: NAVY }}>Dokumen Terkait</h3>
                    </div>
                    <div className="space-y-1">
                      {related.map((r) => {
                        const rc = resolveKategori(r.category, categories ?? [])
                        return (
                          <Link
                            key={r.id}
                            href={`/informasi/${r.slug}`}
                            className="group block p-3 -mx-1 rounded-xl transition-colors hover:bg-black/[0.04]"
                          >
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider mb-1.5"
                              style={{ backgroundColor: `${rc.color}1f`, color: NAVY }}
                            >
                              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: rc.color }} aria-hidden="true" />
                              {rc.label}
                            </span>
                            <span className="block text-[12.5px] font-bold leading-snug line-clamp-2 mb-1 text-paper group-hover:text-accent-text transition-colors">
                              {r.title}
                            </span>
                            <span className="text-[10.5px]" style={{ color: SLATE }}>
                              {formatInformasiDate(r.published_at)} · {r.read_minutes} mnt
                            </span>
                          </Link>
                        )
                      })}
                    </div>
                    <Link
                      href="/informasi"
                      className="mt-3.5 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-colors hover:bg-ink-700"
                      style={{ backgroundColor: NAVY, color: ICE }}
                    >
                      Lihat Semua Informasi
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}
