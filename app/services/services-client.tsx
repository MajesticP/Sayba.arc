"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import ServiceCard from "@/components/service-card"
import PageTransition from "@/components/page-transition"
import { Band } from "@/components/band"
import type { Layanan } from "@/lib/database.types"
import type { LayananDept } from "@/lib/layanan-config"
import { findDeptColor } from "@/lib/layanan-config"
import type { KategoriItem } from "@/lib/kategori"

interface Props {
  allLayanan: Layanan[]
  depts: LayananDept[]
  /** Kategori dari tabel `kategori` (scope "layanan") */
  kategori: KategoriItem[]
}

export default function ServicesClient({ allLayanan, depts, kategori }: Props) {
  const [activeDept, setActiveDept] = useState<string>("semua")
  const [query, setQuery] = useState("")

  // Peta slug kategori ke label, supaya kartu menampilkan label yang Anda
  // atur di admin, bukan slug mentah.
  const kategoriMap = useMemo(() => {
    const m = new Map<string, KategoriItem>()
    kategori.forEach((k) => m.set(k.slug.toLowerCase(), k))
    return m
  }, [kategori])

  const labelKategori = (slug: string | null): string | null => {
    if (!slug) return null
    return kategoriMap.get(slug.toLowerCase())?.label ?? slug
  }

  // Hanya tampilkan departemen yang benar-benar punya layanan aktif
  const usedDepts = useMemo(() => {
    const used = new Set(allLayanan.map((l) => l.dept))
    return depts.filter((d) => used.has(d.value))
  }, [allLayanan, depts])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allLayanan.filter((l) => {
      if (activeDept !== "semua" && l.dept !== activeDept) return false
      if (!q) return true
      return (
        l.title.toLowerCase().includes(q) ||
        (l.description ?? "").toLowerCase().includes(q) ||
        (l.category ?? "").toLowerCase().includes(q) ||
        (labelKategori(l.category) ?? "").toLowerCase().includes(q)
      )
    })
  }, [allLayanan, activeDept, query])

  // Kelompokkan per departemen supaya tiap bidang punya blok sendiri
  const grouped = useMemo(() => {
    const order = activeDept === "semua" ? usedDepts.map((d) => d.value) : [activeDept]
    return order
      .map((value) => ({
        dept: depts.find((d) => d.value === value),
        items: filtered.filter((l) => l.dept === value),
      }))
      .filter((g) => g.items.length > 0)
  }, [filtered, activeDept, usedDepts, depts])

  return (
    <>
      {/* ══ HERO: pita gelap, rata kiri, sumbu sama dengan sisa halaman ══ */}
      <Band nada="kanvas" id="services-hero" garisAtas={false} className="pt-24 pb-10 md:pt-28 md:pb-14">
        <div className="band-isi">
          <div className="max-w-3xl">
            <p className="animate-fade-in stagger-1 mb-4 text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.18em] text-orange-soft">
              Layanan
            </p>
 <h1 className="animate-blur-in stagger-2 max-w-[22ch] font-bold leading-[1.1] tracking-[-0.025em] text-ice text-[length:var(--teks-judul-raksasa)]">
              Dua Departemen, Lingkup Kerja yang Jelas
            </h1>
 <p className="animate-fade-in-up stagger-3 mt-5 max-w-[54ch] leading-relaxed text-ice/70 text-[length:var(--teks-badan)]">
              Pilih bidang yang Anda butuhkan. Kalau pekerjaannya mencakup keduanya, satu tim kami yang
              menangani.
            </p>
          </div>
        </div>
      </Band>

      {/* ══ DAFTAR LAYANAN ══ */}
      <Band id="services-list">
        <div className="band-isi">

          {/* ── Filter departemen + pencarian ── */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 md:mb-12">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
              <FilterChip
                label="Semua"
                active={activeDept === "semua"}
                onClick={() => setActiveDept("semua")}
              />
              {usedDepts.map((d) => (
                <FilterChip
                  key={d.value}
                  label={d.label}
                  active={activeDept === d.value}
                  onClick={() => setActiveDept(d.value)}
                />
              ))}
            </div>

            <div className="relative md:w-72 shrink-0">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/65 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text" inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari layanan…"
                aria-label="Cari layanan"
                className="search-no-native-clear w-full pl-10 pr-4 py-2.5 rounded-xl border border-ice-line bg-panel text-[length:var(--teks-badan)] text-ink placeholder:text-ink/70 outline-none focus:border-orange focus:ring-2 focus:ring-orange/25 transition-all"
              />
            </div>
          </div>

          {/* ── Kosong ── */}
          {grouped.length === 0 && (
            <div className="py-16 text-center">
              <h2 className="text-[length:var(--teks-badan)] font-bold text-navy mb-1.5">
                {query ? "Tidak ada layanan yang cocok" : "Belum ada layanan tersedia"}
              </h2>
              <p className="text-[length:var(--teks-badan)] text-slate-brand max-w-md mx-auto mb-5">
                {query
                  ? `Tidak ada hasil untuk "${query}". Coba kata kunci lain.`
                  : "Layanan sedang disiapkan. Hubungi kami untuk mendiskusikan kebutuhan Anda."}
              </p>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="btn-outline"
                >
                  Tampilkan semua layanan
                </button>
              )}
            </div>
          )}

          {/* ── Blok per departemen ── */}
          {grouped.map(({ dept, items }, gi) => (
            <section key={dept?.value ?? gi} className="mb-12 md:mb-16 last:mb-0">
              {/* Judul departemen */}
              <div className="flex items-baseline justify-between gap-3 mb-5 pb-3 border-b border-ice-line">
                <div>
                  <h2 className="text-[length:var(--teks-judul-kecil)] md:text-2xl font-bold text-navy">
                    {dept?.label ?? "Layanan"}
                  </h2>
                  {dept?.description && (
                    <p className="text-[length:var(--teks-badan)] text-slate-brand mt-1 max-w-2xl leading-relaxed">
                      {dept.description}
                    </p>
                  )}
                </div>
                <span className="text-[length:var(--teks-badan)] text-slate-brand shrink-0 tabular-nums">
                  {items.length} layanan
                </span>
              </div>

              {/* Lingkup kerja departemen */}
              {dept?.scope && (
                <ul className="flex flex-wrap gap-1.5 mb-6">
                  {dept.scope.map((s) => (
                    <li
                      key={s}
                      className="text-[length:var(--teks-mikro)] text-slate-brand bg-panel border border-ice-line px-2.5 py-1 rounded-lg"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              )}

              {/* Kartu memanjang: foto 1:1 di kiri, teks di kanan */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--kartu-jarak)" }}>
                {items.map((item, i) => (
                  <PageTransition key={item.id} delay={Math.min(i, 6) * 60}>
                    {/* Kartu yang SAMA dengan carousel di beranda. Ukurannya
                        tidak mungkin berbeda karena keduanya memakai komponen
                        dan tinggi dari --kartu-h yang sama. */}
                    <ServiceCard item={item} accent={findDeptColor(depts, item.dept)} />
                  </PageTransition>
                ))}
              </div>
            </section>
          ))}

          {/* ── Ajakan ── */}
          <div className="mt-14 md:mt-20">
            <div className="kartu kartu-padat relative rounded-2xl md:rounded-3xl overflow-hidden p-6 md:p-10">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div className="max-w-xl">
                  <h2 className="text-[length:var(--teks-judul-kecil)] md:text-2xl font-bold text-ice mb-2">
                    Lingkupnya belum jelas?
                  </h2>
 <p className="text-ice/75 text-[length:var(--teks-badan)] leading-relaxed">
                    Ceritakan kondisi yang Anda hadapi. Kami bantu petakan kebutuhan teknisnya dan
                    langkah pertama yang perlu disiapkan.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="btn-solid shrink-0"
                >
                  Diskusikan Kebutuhan
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Band>
    </>
  )
}

/* ── Chip filter departemen ─────────────────────────────────────────────── */
function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 px-5 py-2.5 rounded-xl text-[length:var(--teks-badan)] font-semibold border transition-colors ${
        active
          ? "bg-navy text-ice border-navy"
          : "bg-panel text-slate-brand border-ice-line hover:border-orange hover:text-navy"
      }`}
    >
      {label}
    </button>
  )
}
