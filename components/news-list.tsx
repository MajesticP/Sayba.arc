"use client"

import { useMemo, useState } from "react"
import { isGambarContoh } from "@/lib/image-path"
import { gambarAman } from "@/lib/gambar"
import Link from "next/link"
import { ArrowRight, Clock, Eye, Search, X } from "lucide-react"
import PageTransition from "@/components/page-transition"
import TiltCard from "@/components/tilt-card"
import { Band } from "@/components/band"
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
    catMap.get(slug.toLowerCase()) ?? { slug, label: slug, color: "#5a5c62" }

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
      {/* ══ HERO: rata kiri, sumbu sama dengan sisa halaman ══ */}
      <Band nada="kanvas" id="berita-hero" garisAtas={false} className="pt-24 pb-10 md:pt-28 md:pb-14">
        <div className="band-isi">
          <div className="max-w-3xl">
            <p className="animate-fade-in stagger-1 mb-4 text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.18em] text-orange-soft">
              Berita
            </p>
 <h1 className="animate-blur-in stagger-2 max-w-[22ch] font-bold leading-[1.1] tracking-[-0.025em] text-ice text-[length:var(--teks-judul-raksasa)]">
              Catatan Kerja &amp; Kabar Tim
            </h1>
 <p className="animate-fade-in-up stagger-3 mt-5 max-w-[54ch] leading-relaxed text-ice/70 text-[length:var(--teks-badan)]">
              Hal yang kami temui di lapangan, dan hal yang kami pelajari darinya.
            </p>

            <div className="animate-fade-in-up stagger-4 relative mt-7 max-w-xl">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/65"
                aria-hidden="true"
              />
            <input
              type="text" inputMode="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berita atau topik…"
              aria-label="Cari berita"
              className="search-no-native-clear w-full pl-11 pr-11 py-3.5 rounded-2xl bg-ice text-[length:var(--teks-badan)] text-ink placeholder:text-ink/70 outline-none focus:ring-2 focus:ring-orange transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Bersihkan pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-ink/70 hover:text-ink hover:bg-ink/5 transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            </div>
          </div>
        </div>
      </Band>

      {/* ══ ISI ══ */}
      <Band id="berita-list">
        <div className="band-isi">

          {/* ── Belum ada berita ── */}
          {initialArticles.length === 0 && (
            <div className="py-20 text-center">
              <h2 className="text-[length:var(--teks-judul-kecil)] font-bold text-navy mb-2">Belum ada berita</h2>
              <p className="text-[length:var(--teks-badan)] text-slate-brand max-w-md mx-auto mb-6 leading-relaxed">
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
                <p className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-wider text-orange-text mb-3.5">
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
                      className="kartu-angkat-gelap kartu kartu-padat group block rounded-2xl md:rounded-3xl overflow-hidden mb-3.5 transition-all duration-200"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]">
                        {img && (
                          <span className="relative w-full aspect-[16/9] md:aspect-auto md:min-h-[260px] overflow-hidden bg-navy-800 order-first md:order-last">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img}
                              alt=""
                              className="card-img-fill transition-transform duration-500 group-hover:scale-105"
                            />
                          </span>
                        )}
                        <span className="block p-6 md:p-9">
                          <span className="inline-flex items-center gap-2 mb-3">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-orange text-navy text-[length:var(--teks-mikro)] font-black tabular-nums shrink-0">
                              1
                            </span>
                            <span className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-wider text-orange-soft">
                              Sorotan Utama
                            </span>
                          </span>
 <h2 className="block text-[length:var(--teks-judul-besar)] font-bold text-ice leading-snug mb-3 group-hover:text-orange-soft transition-colors">
                            {utama.title}
                          </h2>
                          {utama.excerpt && (
 <p className="text-ice/75 text-[length:var(--teks-badan)] leading-relaxed line-clamp-3 mb-5">
                              {utama.excerpt}
                            </p>
                          )}
                          <span className="flex items-center flex-wrap gap-x-3 gap-y-1.5 text-[length:var(--teks-mikro)] text-ice/70">
                            <span className="text-orange-soft font-semibold">{kat.label}</span>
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
                          className="kartu-sorot kartu-angkat kartu group flex gap-3.5 overflow-hidden hover:border-orange transition-all duration-200 p-3"
                        >
                          {img ? (
                            <span className="relative w-24 sm:w-28 aspect-square rounded-xl overflow-hidden bg-ice-dim shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img} alt="" loading="lazy" className="card-img-fill transition-transform duration-500 group-hover:scale-105" />
                            </span>
                          ) : (
                            <span className="relative w-24 sm:w-28 aspect-square rounded-xl overflow-hidden bg-ice-dim shrink-0 flex items-center justify-center">
                              <span className="text-[length:var(--teks-judul-besar)] font-bold text-navy/25 select-none" aria-hidden="true">
                                {item.title.charAt(0)}
                              </span>
                            </span>
                          )}
                          <span className="flex flex-col flex-1 min-w-0 justify-center">
                            <span className="flex items-center gap-2 mb-1.5">
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-orange/15 text-orange-text text-[length:var(--teks-mikro)] font-black tabular-nums shrink-0">
                                {i + 2}
                              </span>
                              <span className="text-[length:var(--teks-mikro)] font-bold text-orange-text truncate">{kat.label}</span>
                            </span>
 <span className="block text-[length:var(--teks-badan)] font-bold text-navy leading-snug line-clamp-2 group-hover:text-orange-text transition-colors">
                              {item.title}
                            </span>
                            <span className="text-[length:var(--teks-mikro)] text-slate-brand mt-1.5">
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
            <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-ice-line">
              <h2 className="text-[length:var(--teks-judul-kecil)] md:text-2xl font-bold text-navy">
                {activeCategory === "semua" ? "Semua Berita" : catOf(activeCategory).label}
                <span className="ml-2 text-[length:var(--teks-mikro)] font-medium text-slate-brand align-middle tabular-nums">
                  {filtered.length} artikel
                </span>
              </h2>
            </div>
          )}

          {/* ── Kosong karena filter ── */}
          {initialArticles.length > 0 && filtered.length === 0 && (
            <div className="py-16 text-center">
              <h3 className="text-[length:var(--teks-badan)] font-bold text-navy mb-1.5">Tidak ada berita yang cocok</h3>
              <p className="text-[length:var(--teks-badan)] text-slate-brand max-w-md mx-auto mb-5">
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
                      className="kartu-sorot kartu-angkat kartu group flex flex-col sm:flex-row gap-4 md:gap-5 overflow-hidden hover:border-orange transition-all duration-200 p-3 sm:p-4"
                    >
                      {/* Foto 4:3 di kiri pada layar lebar */}
                      {img && (
                        <span className="relative w-full sm:w-48 md:w-56 aspect-[4/3] rounded-xl overflow-hidden bg-ice-dim shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt=""
                            loading="lazy"
                            className="card-img-fill transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                      )}

                      <span className="flex flex-col flex-1 min-w-0 py-1">
                        <span className="flex items-center gap-2.5 flex-wrap mb-1.5">
                          <span className="text-[length:var(--teks-mikro)] font-semibold text-orange-text">
                            {cat.label}
                          </span>
                          <span aria-hidden="true" className="text-slate-brand">·</span>
                          <span className="inline-flex items-center gap-1 text-[length:var(--teks-mikro)] text-slate-brand">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {article.read_minutes} mnt
                          </span>
                          {article.views > 0 && (
                            <>
                              <span aria-hidden="true" className="text-slate-brand">·</span>
                              <span className="inline-flex items-center gap-1 text-[length:var(--teks-mikro)] text-slate-brand">
                                <Eye className="w-3 h-3" aria-hidden="true" />
                                {article.views.toLocaleString("id-ID")}
                              </span>
                            </>
                          )}
                        </span>

 <span className="block text-[length:var(--teks-judul-kecil)] font-bold text-navy leading-snug mb-1.5 line-clamp-2 group-hover:text-orange-text transition-colors">
                          {article.title}
                        </span>

                        {article.excerpt && (
                          <span className="block text-[length:var(--teks-badan)] text-slate-brand leading-relaxed line-clamp-2 mb-3">
                            {article.excerpt}
                          </span>
                        )}

                        <span className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-ice-line">
                          <span className="text-[length:var(--teks-mikro)] text-slate-brand">
                            {formatNewsDate(article.published_at)}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 text-slate-brand group-hover:text-orange-text group-hover:translate-x-1 transition-all"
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
      </Band>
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
      className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[length:var(--teks-badan)] font-semibold border transition-colors ${
        active
          ? "bg-navy text-ice border-navy"
          : "bg-panel text-slate-brand border-ice-line hover:border-orange hover:text-navy"
      }`}
    >
      {label}
      <span className={`text-[length:var(--teks-mikro)] tabular-nums ${active ? "text-ice/70" : "text-slate-brand"}`}>
        {count}
      </span>
    </button>
  )
}
