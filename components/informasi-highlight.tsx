"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import Reveal from "@/components/reveal"
import AnimatedList from "@/components/animated-list"
import type { Informasi } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatInformasiDate } from "@/lib/informasi-data"

/**
 * InformasiHighlight: dokumen panduan & standar kerja.
 *
 * Bentuknya carousel VERTIKAL: dua dokumen terlihat, sisanya bergulir halus
 * ke atas. Jendelanya setinggi dua baris, jadi tinggi section tetap sama
 * berapa pun jumlah dokumennya — beranda tidak memanjang setiap kali admin
 * menambah satu panduan.
 *
 * MINIMALIS
 *
 * Versi sebelumnya memakai kartu berbingkai, ikon dokumen, nomor urut, chip
 * kategori, dan garis pemisah di kaki tiap baris. Semuanya sekaligus membuat
 * daftar terasa seperti tabel administrasi.
 *
 * Sekarang satu baris hanya memuat empat hal: judul, kategori, tanggal, dan
 * panah. Tidak ada bingkai, tidak ada nomor, tidak ada ikon. Pemisah antar
 * baris adalah satu garis rambut tipis — cukup untuk memisahkan, tidak cukup
 * untuk menarik perhatian.
 */
export default function InformasiHighlight({
  articles,
  kategori,
}: {
  articles: Informasi[]
  kategori: KategoriItem[]
}) {
  if (!articles.length) return null

  const labelOf = (slug: string) =>
    kategori.find((k) => k.slug.toLowerCase() === slug.toLowerCase())?.label ?? slug

  const gandaan = [...articles, ...articles]
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = listRef.current
    if (!root) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let hover = false
    let tahan = 0
    const tunda = () => {
      tahan = performance.now() + 1800
    }
    const masuk = () => {
      hover = true
    }
    const keluar = () => {
      hover = false
      tunda()
    }
    root.addEventListener("pointerenter", masuk)
    root.addEventListener("pointerleave", keluar)
    root.addEventListener("wheel", tunda, { passive: true })
    root.addEventListener("touchstart", tunda, { passive: true })
    root.addEventListener("pointerdown", tunda)

    let raf = 0
    let last = performance.now()
    let pos: number | null = null
    const tick = (now: number) => {
      const dt = Math.min(48, now - last)
      last = now
      const el = listRef.current?.querySelector<HTMLDivElement>(".animated-list__viewport")
      if (el) {
        const jalan = !hover && now >= tahan
        if (jalan) {
          if (pos === null) pos = el.scrollTop
          pos += dt * 0.03
          const separuh = el.scrollHeight / 2
          if (pos >= separuh) pos -= separuh
          el.scrollTop = pos
        } else {
          pos = el.scrollTop
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener("pointerenter", masuk)
      root.removeEventListener("pointerleave", keluar)
      root.removeEventListener("wheel", tunda)
      root.removeEventListener("touchstart", tunda)
      root.removeEventListener("pointerdown", tunda)
    }
  }, [])

  return (
    <section id="informasi" className="relative z-10 bg-ink" aria-labelledby="informasi-heading">
      <div className="parallax-rise mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <Reveal className="mb-8 md:mb-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4">Informasi</span>
              <h2
                id="informasi-heading"
                className="display mt-4 max-w-[18ch] text-[32px] text-paper sm:text-[44px] lg:text-[52px]"
              >
                Panduan <span className="display-dim">&amp; standar kerja</span>
              </h2>
              <p className="mt-4 max-w-[50ch] text-[14px] leading-relaxed text-body-dark md:text-[15px]">
                Acuan yang kami pakai sehari-hari, terbuka untuk Anda baca.
              </p>
            </div>
            <Link
              href="/informasi"
              className="group link-underline inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start text-[13px] font-semibold text-paper transition-colors hover:text-accent-text md:self-auto"
            >
              Semua informasi
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div ref={listRef} className="border-t border-line-dark">
            <AnimatedList
              items={gandaan.map((a, i) => ({ id: `${a.id}-${i}`, title: a.title }))}
              animation="none"
              stagger={0.04}
              showGradients
              fadeSize={40}
              displayScrollbar={false}
              frame={false}
              theme="dark"
              radius={0}
              gap={0}
              width="100%"
              maxHeight={300}
              selectOnHover={false}
              enableArrowNavigation={false}
              itemClassName="!rounded-none !bg-transparent !shadow-none !p-0"
              className="info-animated"
              renderItem={(_, index) => {
                const article = gandaan[index]
                return (
                  <Link
                    href={`/informasi/${article.slug}`}
                    className="group relative grid w-full grid-cols-[1fr_auto] items-center gap-4 border-b border-line-dark px-3 py-3 transition-colors md:grid-cols-[1fr_auto_auto] md:gap-8 md:px-4 md:py-4"
                  >
                    <span aria-hidden="true" className="absolute inset-y-1 left-0 w-[2px] origin-top scale-y-0 bg-brass transition-transform duration-300 ease-out group-hover:scale-y-100" />
                    <div className="min-w-0 transition-[padding] duration-300 group-hover:pl-3">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-text">{labelOf(article.category)}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-paper transition-colors group-hover:text-accent-text md:text-[17px]">{article.title}</h3>
                      {article.excerpt && (
                        <p className="mt-1 line-clamp-1 max-w-[68ch] text-[12.5px] leading-relaxed text-muted-dark md:text-[13px]">{article.excerpt}</p>
                      )}
                    </div>
                    <div className="hidden shrink-0 items-center gap-3 text-[11.5px] tabular-nums text-dim-dark md:flex">
                      <span>{formatInformasiDate(article.published_at)}</span>
                      <span aria-hidden="true" className="text-paper-line">·</span>
                      <span>{article.read_minutes} mnt</span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-dark transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text" aria-hidden="true" />
                  </Link>
                )
              }}
            />
          </div>
        </Reveal>

        <Reveal delay={140}>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-muted-dark">
              Butuh dokumen yang belum ada di daftar?
            </p>
            <Link href="/contact" className="btn-quiet w-full shrink-0 sm:w-auto">
              Tanyakan ke kami
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
