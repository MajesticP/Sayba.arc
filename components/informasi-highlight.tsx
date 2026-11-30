"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import Reveal from "@/components/reveal"
import CarouselGulir from "@/components/carousel-gulir"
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

  return (
    <section id="informasi" className="relative bg-paper" aria-labelledby="informasi-heading">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <Reveal className="mb-8 md:mb-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4">Informasi</span>
              <h2
                id="informasi-heading"
                className="display mt-4 max-w-[18ch] text-[32px] text-ink sm:text-[44px] lg:text-[52px]"
              >
                Panduan <span className="display-dim">&amp; standar kerja</span>
              </h2>
              <p className="mt-4 max-w-[50ch] text-[14px] leading-relaxed text-body md:text-[15px]">
                Acuan yang kami pakai sehari-hari, terbuka untuk Anda baca.
              </p>
            </div>
            <Link
              href="/informasi"
              className="group link-underline inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start text-[13px] font-semibold text-ink transition-colors hover:text-accent-text md:self-auto"
            >
              Semua informasi
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="border-t border-paper-line">
            <CarouselGulir jumlah={articles.length} minItem={2} label="Dokumen informasi">
              {articles.map((article) => (
                <div key={article.id} data-item>
                  <Link
                    href={`/informasi/${article.slug}`}
                    className="group relative grid grid-cols-[1fr_auto] items-center gap-4 border-b border-paper-line py-4 transition-colors md:grid-cols-[1fr_auto_auto] md:gap-8 md:py-5"
                  >
                    {/* Garis aksen kiri yang tumbuh saat baris disorot:
                        penanda baris aktif tanpa menggeser teks. */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1 left-0 w-[2px] origin-top scale-y-0 bg-brass transition-transform duration-300 ease-out group-hover:scale-y-100"
                    />
                    {/* Judul + kategori */}
                    <div className="min-w-0 pl-0 transition-[padding] duration-300 group-hover:pl-3">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-text">
                          {labelOf(article.category)}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-accent-text md:text-[17px]">
                        {article.title}
                      </h3>
                      {article.excerpt && (
                        <p className="mt-1 line-clamp-1 max-w-[68ch] text-[12.5px] leading-relaxed text-muted-brand md:text-[13px]">
                          {article.excerpt}
                        </p>
                      )}
                    </div>

                    {/* Tanggal + waktu baca: hanya di layar lebar */}
                    <div className="hidden shrink-0 items-center gap-3 text-[11.5px] tabular-nums text-dim md:flex">
                      <span>{formatInformasiDate(article.published_at)}</span>
                      <span aria-hidden="true" className="text-paper-line">·</span>
                      <span>{article.read_minutes} mnt</span>
                    </div>

                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-muted-brand transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ))}
            </CarouselGulir>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-muted-brand">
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
