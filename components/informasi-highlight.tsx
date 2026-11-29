"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Band, Section, SectionHead, AksiTautan } from "@/components/band"
import type { Informasi } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatInformasiDate } from "@/lib/informasi-data"

/**
 * Informasi — struktur persis referensi (code.html baris 246-315).
 *
 * Pita penuh berlatar `surface-container-low` dengan garis atas-bawah, isi
 * dibatasi 80rem. Tiga kartu sejajar dalam grid, masing-masing:
 *   baris atas: label "01 · Standar" (copper) + "7 mnt baca" (redup)
 *   judul
 *   ringkasan dua baris
 *   tautan "Baca panduan" di bawah
 *
 * v5.0 memakai daftar baris bernomor — itu menyimpang dari referensi.
 * v6.0 kembali ke grid tiga kartu.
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
    <Band id="informasi" labelledBy="informasi-heading" nada="naik">
      <Section labelledBy="informasi-heading">
        <SectionHead
          nomor="02"
          label="Informasi"
          judul="Panduan & Standar Kerja"
          keterangan="Dokumentasi teknis, standard operating procedure (SOP), dan acuan kerja geospasial."
          id="informasi-heading"
          aksi={<AksiTautan href="/informasi">Lihat Semua Informasi</AksiTautan>}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.slice(0, 3).map((article, i) => (
            <Link
              key={article.id}
              href={`/informasi/${article.slug}`}
              className="group flex flex-col justify-between gap-4 rounded-[var(--r-besar)] border p-6 transition-colors"
              style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-kartu)" }}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="label-mono uppercase" style={{ color: "var(--copper-teks)" }}>
                    {String(i + 1).padStart(2, "0")} — {labelOf(article.category)}
                  </span>
                  <span className="label-mono shrink-0">
                    {article.read_minutes} mnt baca
                  </span>
                </div>

                <h3 className="text-[0.9375rem] font-semibold leading-snug text-[var(--tinta)] transition-colors group-hover:text-[var(--copper-teks)]">
                  {article.title}
                </h3>

                {article.excerpt && (
                  <p className="line-clamp-2 text-[length:var(--teks-badan)] leading-relaxed text-[var(--tinta-redup)]">
                    {article.excerpt}
                  </p>
                )}
              </div>

              <span
                className="label-mono inline-flex items-center gap-1.5 uppercase tracking-wider transition-colors group-hover:text-[var(--tinta)]"
                style={{ color: "var(--copper-teks)" }}
              >
                Baca panduan
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-[length:var(--teks-mikro)] text-[var(--tinta-hantu)]">
          Terakhir diperbarui {articles[0] ? formatInformasiDate(articles[0].published_at) : "—"}
        </p>
      </Section>
    </Band>
  )
}
