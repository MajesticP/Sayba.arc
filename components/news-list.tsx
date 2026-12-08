"use client"

import { useMemo, useState } from "react"
import { isGambarContoh } from "@/lib/image-path"
import { gambarAman } from "@/lib/gambar"
import Link from "next/link"
import { ArrowRight, Clock, Eye, Search, X } from "lucide-react"
import PageTransition from "@/components/page-transition"
import TiltCard from "@/components/tilt-card"
import { BoardSection } from "@/components/cutting-board-bg"
import type { Berita } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatNewsDate } from "@/lib/news-data"

/**
 * NewsList: daftar berita.
 *
 * Kategori datang dari prop (tabel `kategori`), bukan daftar hardcode, jadi
 * admin bisa menambah kategori tanpa deploy. Hanya kategori yang benar-benar
 * dipakai artikel yang ditampilkan sebagai filter.
 */

function gdriveToImg(url: string | null): string | null {
  // Path gambar contoh dari versi lama diperlakukan sebagai "belum ada gambar".
  if (url && isGambarContoh(url)) return null
  return gambarAman(url)
}

export default function NewsList({
  initialArticles,
  kategori,
}: {
  initialArticles: Berita[]
  kategori: KategoriItem[]
}) {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState("semua")

  const catMap = useMemo(() => {
    const m = new Map<string, KategoriItem>()
    kategori.forEach((c) => m.set(c.slug.toLowerCase(), c))
    return m
  }, [kategori])

  const catOf = (slug: string): KategoriItem =>
    catMap.get(slug.toLowerCase()) ?? { slug, label: slug, color: "#6b6660" }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialArticles.filter((item) => {
      if (activeCategory !== "semua" && item.category.toLowerCase() !== activeCategory.toLowerCase())
        return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        (item.excerpt ?? "").toLowerCase().includes(q) ||
        (item.body ?? "").toLowerCase().includes(q) ||
        (item.tags ?? []).some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [initialArticles, activeCategory, search])

  /**
   * Sorotan: berita bernomor `featured_order` 1, 2, 3.
   *
   * Berita dengan nomor lebih kecil tampil lebih dulu, dan nomor 1 selalu
   * paling atas. Urutan ini sama dengan yang dipakai beranda, jadi apa yang
   * disorot admin di satu tempat sama di tempat lain.
   *
   * Berita yang ditandai `featured = true` TAPI belum punya nomor tetap ikut
   * tampil sebagai cadangan, supaya penanda sorotan versi lama tidak hilang
   * sebelum admin memberi nomornya.
   */
  const sorotan = useMemo(() => {
    const bernomor = initialArticles
      .filter((a) => a.featured_order !== null && a.featured_order !== undefined)
      .sort((a, b) => (a.featured_order ?? 99) - (b.featured_order ?? 99))
    const cadangan = initialArticles.filter(
      (a) => a.featured && (a.featured_order === null || a.featured_order === undefined)
    )
    return [...bernomor, ...cadangan].slice(0, 3)
  }, [initialArticles])

  const sorotanIds = useMemo(() => new Set(sorotan.map((a) => a.id)), [sorotan])

  // Hanya tampilkan kategori yang benar-benar dipakai artikel
  const usedCategories = useMemo(() => {
    const used = new Set(initialArticles.map((a) => a.category.toLowerCase()))
    return kategori.filter((c) => used.has(c.slug.toLowerCase()))
  }, [kategori, initialArticles])

  const counts = useMemo(() => {
    const map: Record<string, number> = { semua: initialArticles.length }
    usedCategories.forEach((cat) => {
      map[cat.slug] = initialArticles.filter(
        (i) => i.category.toLowerCase() === cat.slug.toLowerCase()
      ).length
    })
    return map
  }, [initialArticles, usedCategories])

  const isFiltering = activeCategory !== "semua" || search.trim() !== ""
  const showSorotan = sorotan.length > 0 && !isFiltering

  return (
    <>
      {/* ══ HERO ══
          Terang, bukan panel gelap. Halaman daftar dulu memakai blok tinta
          penuh; dibandingkan beranda yang porselen, halaman ini jadi terasa
          seperti situs lain. Sekarang tipografinya sama dengan beranda:
          eyebrow kecil, judul dua nada, satu baris keterangan. */}
      <section className="relative border-b border-line-dark bg-ink">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:px-8 md:pb-14 md:pt-14 lg:px-10">
          <p className="animate-fade-in stagger-1 eyebrow mb-4">Berita</p>
          <h1 className="display animate-blur-in stagger-2 mt-4 max-w-[20ch] text-[34px] text-paper sm:text-[46px] lg:text-[56px]">
            Catatan kerja <span className="display-dim">&amp; kabar tim</span>
          </h1>
          <p className="animate-fade-in-up stagger-3 mt-4 max-w-[52ch] text-[14px] leading-relaxed text-body-dark md:text-[16px]">
            Hal yang kami temui di lapangan, dan hal yang kami pelajari darinya.
          </p>

          <div className="animate-fade-in-up stagger-4 relative mt-7 max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-dark"
              aria-hidden="true"
            />
            <input
              type="text" inputMode="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berita atau topik…"
              aria-label="Cari berita"
              className="search-no-native-clear w-full rounded-xl border border-line-dark bg-ink-800 py-3 pl-11 pr-11 text-[14px] text-paper outline-none transition-all placeholder:text-muted-dark focus:border-accent-brand focus:ring-2 focus:ring-accent-brand/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Bersihkan pencarian"
                className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-dark transition-colors hover:bg-ink-700 hover:text-paper"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ══ ISI ══ */}
      <BoardSection id="berita-list">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-10 md:py-14">

          {/* ── Belum ada berita ── */}
          {initialArticles.length === 0 && (
            <div className="py-20 text-center">
              <h2 className="text-[17px] font-bold text-paper mb-2">Belum ada berita</h2>
              <p className="text-[13.5px] text-body-dark max-w-md mx-auto mb-6 leading-relaxed">
                Kabar dan catatan proyek akan muncul di sini. Sementara itu, Anda bisa
                membaca panduan kerja kami.
              </p>
              <Link
                href="/informasi"
                className="btn-outline"
              >
                Buka Informasi
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          {/* ── Filter kategori ── */}
          {initialArticles.length > 0 && usedCategories.length > 0 && (
            <div className="mb-8 md:mb-12">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
                <FilterChip
                  label="Semua"
                  count={counts.semua ?? 0}
                  active={activeCategory === "semua"}
                  onClick={() => setActiveCategory("semua")}
                />
                {usedCategories.map((cat) => (
                  <FilterChip
                    key={cat.slug}
                    label={cat.label}
                    count={counts[cat.slug] ?? 0}
                    active={activeCategory === cat.slug}
                    onClick={() => setActiveCategory(cat.slug)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Sorotan 1, 2, 3 ──
              Nomor 1 jadi kartu besar paling atas; 2 dan 3 jadi kartu kecil di
              bawahnya. Nomor diambil dari kolom `featured_order` di admin, jadi
              urutannya ditentukan admin, bukan tanggal terbit. */}
          {showSorotan && (
            <PageTransition>
              <section aria-label="Sorotan" className="mb-10 md:mb-14">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-text mb-3.5">
                  Sorotan
                </p>

                {/* Sorotan #1: kartu utama */}
                {(() => {
                  const utama = sorotan[0]
                  const kat = catOf(utama.category)
                  const img = gdriveToImg(utama.image_url)
                  return (
                    <Link
                      href={`/berita/${utama.slug}`}
                      className="kartu-angkat-gelap group block bg-ink rounded-2xl md:rounded-3xl overflow-hidden mb-3.5 transition-all duration-200"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]">
                        {img && (
                          <span className="relative w-full aspect-[16/9] md:aspect-auto md:min-h-[260px] overflow-hidden bg-ink-800 order-first md:order-last">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img}
                              alt={utama.title}
                              className="card-img-fill transition-transform duration-500 group-hover:scale-105"
                            />
                          </span>
                        )}
                        <span className="block p-6 md:p-9">
                          <span className="inline-flex items-center gap-2 mb-3">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-accent-brand text-paper text-[11px] font-black tabular-nums shrink-0">
                              1
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-accent-soft">
                              Sorotan Utama
                            </span>
                          </span>
                          <h2 className="block display text-[22px] md:text-[28px] text-paper leading-snug mb-3 group-hover:text-accent-soft transition-colors">
                            {utama.title}
                          </h2>
                          {utama.excerpt && (
                            <p className="text-paper/75 text-[13.5px] md:text-[15px] leading-relaxed line-clamp-3 mb-5">
                              {utama.excerpt}
                            </p>
                          )}
                          <span className="flex items-center flex-wrap gap-x-3 gap-y-1.5 text-[11.5px] text-paper/70">
                            <span className="text-accent-soft font-semibold">{kat.label}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatNewsDate(utama.published_at)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{utama.read_minutes} menit baca</span>
                          </span>
                        </span>
                      </div>
                    </Link>
                  )
                })()}

                {/* Sorotan #2 dan #3: kartu kecil berdampingan */}
                {sorotan.length > 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {sorotan.slice(1).map((item, i) => {
                      const kat = catOf(item.category)
                      const img = gdriveToImg(item.image_url)
                      return (
                        <Link
                          key={item.id}
                          href={`/berita/${item.slug}`}
                          className="kartu-sorot kartu-angkat kartu-putih group flex gap-3.5 overflow-hidden hover:border-accent-brand transition-all duration-200 p-3"
                        >
                          {img ? (
                            <span className="relative w-24 sm:w-28 aspect-square rounded-xl overflow-hidden bg-ink-700 shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img} alt={item.title} loading="lazy" className="card-img-fill transition-transform duration-500 group-hover:scale-105" />
                            </span>
                          ) : (
                            <span className="relative w-24 sm:w-28 aspect-square rounded-xl overflow-hidden bg-ink-700 shrink-0 flex items-center justify-center">
                              <span className="text-[28px] font-bold text-paper/25 select-none" aria-hidden="true">
                                {item.title.charAt(0)}
                              </span>
                            </span>
                          )}
                          <span className="flex flex-col flex-1 min-w-0 justify-center">
                            <span className="flex items-center gap-2 mb-1.5">
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-accent-brand/15 text-accent-text text-[10px] font-black tabular-nums shrink-0">
                                {i + 2}
                              </span>
                              <span className="text-[10.5px] font-bold text-accent-text truncate">{kat.label}</span>
                            </span>
                            <span className="block text-[13.5px] md:text-[14.5px] font-bold text-paper leading-snug line-clamp-2 group-hover:text-accent-text transition-colors">
                              {item.title}
                            </span>
                            <span className="text-[11px] text-muted-dark mt-1.5">
                              {formatNewsDate(item.published_at)} · {item.read_minutes} mnt
                            </span>
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </section>
            </PageTransition>
          )}

          {/* ── Toolbar ── */}
          {initialArticles.length > 0 && (
            <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-line-dark">
              <h2 className="display text-[19px] md:text-[24px] text-paper">
                {activeCategory === "semua" ? "Semua Berita" : catOf(activeCategory).label}
                <span className="ml-2 text-[12.5px] font-medium text-muted-dark align-middle tabular-nums">
                  {filtered.length} artikel
                </span>
              </h2>
            </div>
          )}

          {/* ── Kosong karena filter ── */}
          {initialArticles.length > 0 && filtered.length === 0 && (
            <div className="py-16 text-center">
              <h3 className="text-[15px] font-bold text-paper mb-1.5">Tidak ada berita yang cocok</h3>
              <p className="text-[13.5px] text-muted-dark max-w-md mx-auto mb-5">
                {search
                  ? `Tidak ada hasil untuk "${search}". Coba kata kunci lain.`
                  : "Belum ada berita pada kategori ini."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setActiveCategory("semua")
                }}
                className="btn-outline"
              >
                Tampilkan semua berita
              </button>
            </div>
          )}

          {/* ── Daftar ── */}
          {filtered.length > 0 && (
            <div className="space-y-4 md:space-y-5">
              {filtered
                // Berita yang sudah tampil di blok Sorotan tidak diulang di
                // daftar: pembaca tidak perlu melihat artikel yang sama dua kali.
                // Saat sedang memfilter, sorotan tidak ditampilkan, jadi
                // daftarnya tetap lengkap.
                .filter((a) => isFiltering || !sorotanIds.has(a.id))
                .map((article, i) => {
                const img = gdriveToImg(article.image_url)
                const cat = catOf(article.category)
                return (
                  <PageTransition key={article.id} delay={Math.min(i, 6) * 60}>
                    {/* Kartu berita miring mengikuti kursor, efek TiltedCard
                        dari React Bits. Bentuk dan isinya tidak berubah. */}
                    <TiltCard max={4} lift={3}>
                    <Link
                      href={`/berita/${article.slug}`}
                      className="kartu-sorot kartu-angkat kartu-putih group flex flex-col sm:flex-row gap-4 md:gap-5 overflow-hidden hover:border-accent-brand transition-all duration-200 p-3 sm:p-4"
                    >
                      {/* Foto 4:3 di kiri pada layar lebar */}
                      {img && (
                        <span className="relative w-full sm:w-48 md:w-56 aspect-[4/3] rounded-xl overflow-hidden bg-ink-700 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={article.title}
                            loading="lazy"
                            className="card-img-fill transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                      )}

                      <span className="flex flex-col flex-1 min-w-0 py-1">
                        <span className="flex items-center gap-2.5 flex-wrap mb-1.5">
                          <span className="text-[11.5px] font-semibold text-accent-text">
                            {cat.label}
                          </span>
                          <span aria-hidden="true" className="text-muted-dark">·</span>
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-dark">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {article.read_minutes} mnt
                          </span>
                          {article.views > 0 && (
                            <>
                              <span aria-hidden="true" className="text-muted-dark">·</span>
                              <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-dark">
                                <Eye className="w-3 h-3" aria-hidden="true" />
                                {article.views.toLocaleString("id-ID")}
                              </span>
                            </>
                          )}
                        </span>

                        <span className="block text-[16px] md:text-[18px] font-bold text-paper leading-snug mb-1.5 line-clamp-2 group-hover:text-accent-text transition-colors">
                          {article.title}
                        </span>

                        {article.excerpt && (
                          <span className="block text-[13.5px] text-body-dark leading-relaxed line-clamp-2 mb-3">
                            {article.excerpt}
                          </span>
                        )}

                        <span className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-line-dark">
                          <span className="text-[11.5px] text-muted-dark">
                            {formatNewsDate(article.published_at)}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 text-muted-dark group-hover:text-accent-text group-hover:translate-x-1 transition-all"
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </Link>
                    </TiltCard>
                  </PageTransition>
                )
              })}
            </div>
          )}
        </div>
      </BoardSection>
    </>
  )
}

/* ── Chip filter kategori ───────────────────────────────────────────────── */
function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold border transition-colors ${
        active
          ? "bg-accent-brand text-white border-accent-brand"
          : "bg-ink-800 text-muted-dark border-line-dark hover:border-accent-brand hover:text-paper"
      }`}
    >
      {label}
      <span className={`text-[11px] tabular-nums ${active ? "text-white/75" : "text-muted-dark"}`}>
        {count}
      </span>
    </button>
  )
}
