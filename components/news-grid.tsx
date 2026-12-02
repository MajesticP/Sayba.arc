"use client"

import Link from "next/link"
import { isGambarContoh } from "@/lib/image-path"
import { gambarAmanAtau } from "@/lib/gambar"
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react"
import Reveal from "@/components/reveal"
import type { Berita } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatNewsDate } from "@/lib/news-data"

const FALLBACK_IMG = ""

function gdriveToImg(url: string | null): string {
  if (!url || isGambarContoh(url)) return FALLBACK_IMG
  return gambarAmanAtau(url, FALLBACK_IMG)
}

/**
 * NewsGrid: berita sebagai grid editorial.
 *
 * Bentuknya: satu berita UNGGULAN besar di kiri (mengisi dua kolom dan dua
 * baris), sisanya dalam grid tiga kolom di kanan. Ini pola halaman depan
 * surat kabar: satu berita diberi bobot, sisanya jadi indeks yang bisa
 * dipindai.
 *
 * Kenapa bukan gulir mendatar: berita dibaca dengan memilih, bukan dengan
 * menggeser. Pada daftar mendatar, pengunjung hanya melihat dua-tiga judul
 * sekaligus dan harus menggeser untuk tahu apa lagi yang ada. Grid
 * memperlihatkan enam judul dalam satu pandang — itu yang dibutuhkan pembaca
 * yang sedang mencari topik.
 *
 * DUA BENTUK KARTU, sesuai ada tidaknya foto:
 *
 *   - Berfoto: gambar mengisi kartu, judul menumpang di gradien tinta.
 *   - Tanpa foto: bidang porselen dengan nomor besar dan garis kuningan.
 *     Bidang kosong tidak dibiarkan, dan kedua bentuk punya bobot visual
 *     yang setara sehingga grid tidak terlihat berlubang.
 */
export default function NewsGrid({
  articles,
  kategori,
}: {
  articles: Berita[]
  kategori: KategoriItem[]
}) {
  if (!articles.length) return null

  const kategoriOf = (slug: string) =>
    kategori.find((k) => k.slug.toLowerCase() === slug.toLowerCase())

  const [featured, ...rest] = articles
  const sekunder = rest.slice(0, 4)

  return (
    <section id="berita" className="relative bg-ink-800 border-t border-line-dark" aria-labelledby="berita-heading">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-16 md:py-24">
        {/* ── Kepala section ── */}
        <Reveal className="mb-9 md:mb-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div>
              <span className="eyebrow mb-4">Berita</span>
              <h2
                id="berita-heading"
                className="display t-section text-paper max-w-[17ch] mt-4"
              >
                Catatan kerja <span className="display-dim">&amp; kabar tim</span>
              </h2>
              <p className="text-[14px] md:text-[15px] text-body-dark mt-4 max-w-[46ch] leading-relaxed">
                Ditulis dari pengalaman lapangan, bukan dari brosur.
              </p>
            </div>
            <Link
              href="/berita"
              className="group link-underline inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-paper hover:text-accent-text transition-colors self-start md:self-auto shrink-0"
            >
              Semua berita
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {/* ── Grid editorial: unggulan + sekunder ──
            Di ponsel semuanya menumpuk satu kolom; unggulan tetap di atas.
            Di layar lebar: unggulan mengisi 7 dari 12 kolom dan setinggi
            seluruh baris, sekunder mengisi 5 kolom dalam empat baris tipis.
            `auto-rows-fr` membuat keempat kartu sekunder sama tinggi, jadi
            kolom kanan rata dari atas ke bawah. */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12 lg:grid-rows-4">
          {/* ── Berita unggulan ── */}
          <Reveal className="lg:col-span-7 lg:row-span-4 h-full">
            <FeaturedCard article={featured} index={0} kategoriOf={kategoriOf} />
          </Reveal>

          {/* ── Berita sekunder ── */}
          {sekunder.map((article, i) => (
            <Reveal key={article.id} delay={70 + i * 60} className="lg:col-span-5 h-full">
              <CompactCard article={article} index={i + 1} kategoriOf={kategoriOf} />
            </Reveal>
          ))}
        </div>

        {/* ── Kaki section ── */}
        <Reveal delay={200}>
          <div className="mt-9 md:mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-line-dark bg-ink px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brass/40 text-brass-soft">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
              <p className="text-[13px] md:text-[13.5px] text-body-dark leading-relaxed max-w-lg">
                Ada pertanyaan tentang cara kami bekerja? Kami balas lewat
                WhatsApp atau email.
              </p>
            </div>
            <Link href="/contact" className="btn-outline w-full sm:w-auto shrink-0">
              Hubungi kami
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   Kartu unggulan: satu berita, bobot paling besar.
   ══════════════════════════════════════════════════════════════════════════ */
function FeaturedCard({
  article,
  index,
  kategoriOf,
}: {
  article: Berita
  index: number
  kategoriOf: (slug: string) => KategoriItem | undefined
}) {
  const kat = kategoriOf(article.category)
  const warna = kat?.color ?? "#6b6660"
  const label = kat?.label ?? article.category
  const img = gdriveToImg(article.image_url)

  return (
    <Link
      href={`/berita/${article.slug}`}
      className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-2xl bg-ink lg:min-h-[520px] transition-transform duration-500 hover:-translate-y-1"
    >
      {img ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
          {/* Tabir: bagian atas foto dibiarkan bersih, kaki digelapkan
              supaya judul terbaca. */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-transparent"
            style={{ backgroundPosition: "0 0" }}
            aria-hidden="true"
          />
          {/* Sapuan cahaya tipis saat disorot: satu lintasan diagonal,
              hanya di perangkat berpenunjuk. Memberi kesan permukaan
              kaca, bukan efek dekoratif yang berjalan terus. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-paper/10 to-transparent transition-transform duration-[1100ms] ease-out group-hover:translate-x-full"
          />
        </>
      ) : (
        <>
          {/* Tanpa foto: bidang tinta dengan kisi ukur dan nomor besar.
              Bidang gelap dipilih, bukan porselen, supaya kartu unggulan
              tetap punya bobot yang sama dengan kartu berfoto. */}
          <div className="cutting-grid-dark absolute inset-0 opacity-60" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="figure-display pointer-events-none absolute right-4 top-6 text-[190px] leading-none text-paper/[0.06] select-none"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </>
      )}

      {/* Label kategori */}
      <span className="absolute left-5 top-5 z-10 inline-flex items-center rounded-full border border-paper/20 bg-ink/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper/95 backdrop-blur-sm">
        <span
          className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: warna }}
          aria-hidden="true"
        />
        {label}
      </span>

      {/* Isi */}
      <div className="relative z-10 p-5 sm:p-7 lg:p-8">
        <span className="mb-3 inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-soft">
          Utama
        </span>
        <h3 className="display text-[24px] sm:text-[30px] lg:text-[34px] leading-[1.12] text-paper line-clamp-3 max-w-[22ch]">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-3 max-w-[48ch] text-[13px] sm:text-[14px] leading-relaxed text-paper/60 line-clamp-2">
            {article.excerpt}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-paper/15 pt-4">
          <span className="flex items-center gap-2.5 text-[11.5px] text-paper/55 tabular-nums">
            <span>{formatNewsDate(article.published_at)}</span>
            <span aria-hidden="true" className="text-paper/25">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {article.read_minutes} mnt baca
            </span>
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper/25 text-paper/80 transition-colors duration-300 group-hover:border-brass group-hover:bg-brass group-hover:text-paper">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   Kartu ringkas: judul, kategori, meta. Untuk berita pendamping.

   Tingginya mengikuti isi, dan di grid kolom kanan keempat kartu dibagi rata
   oleh `auto-rows-fr` pada pembungkusnya. Thumbnail diberi tinggi penuh
   (self-stretch) — sebelumnya ia flex item tanpa tinggi intrinsik, sehingga
   tingginya nol dan fotonya tidak pernah terlihat.
   ══════════════════════════════════════════════════════════════════════════ */
function CompactCard({
  article,
  index,
  kategoriOf,
}: {
  article: Berita
  index: number
  kategoriOf: (slug: string) => KategoriItem | undefined
}) {
  const kat = kategoriOf(article.category)
  const warna = kat?.color ?? "#6b6660"
  const label = kat?.label ?? article.category
  const img = gdriveToImg(article.image_url)

  return (
    <Link
      href={`/berita/${article.slug}`}
      className="group flex h-full min-h-[104px] items-stretch gap-4 rounded-2xl border border-line-dark bg-ink-800 p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/60 hover:shadow-[0_1px_2px_rgba(26,25,23,0.04),0_10px_24px_-16px_rgba(26,25,23,0.28)]"
    >
      {/* Thumbnail: `self-stretch` + pembungkus relative membuat gambar
          mengisi tinggi kartu, bukan tinggi nol. */}
      <div className="relative w-[96px] shrink-0 self-stretch overflow-hidden rounded-xl bg-ink-700">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt=""
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <>
            <div className="cutting-grid absolute inset-0 opacity-70" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="figure-display absolute inset-0 flex items-center justify-center text-[30px] text-paper/15 select-none"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </>
        )}
      </div>

      {/* Teks */}
      <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: warna }}
            aria-hidden="true"
          />
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted-dark">
            {label}
          </span>
        </div>

        <h3 className="mt-1.5 text-[14.5px] font-semibold leading-[1.3] tracking-[-0.012em] text-paper line-clamp-2 transition-colors duration-200 group-hover:text-accent-text">
          {article.title}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-[10.5px] text-muted-dark tabular-nums">
          <span>{formatNewsDate(article.published_at)}</span>
          <span aria-hidden="true" className="text-paper-line">·</span>
          <span>{article.read_minutes} mnt</span>
          <ArrowUpRight
            className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-dark/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  )
}
