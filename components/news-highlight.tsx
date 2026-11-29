"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Section, SectionHead, AksiTautan } from "@/components/band"
import { gambarAmanAtau } from "@/lib/gambar"
import { isGambarContoh } from "@/lib/image-path"
import type { Berita } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatNewsDate } from "@/lib/news-data"

function gdriveToImg(url: string | null): string {
  if (!url || isGambarContoh(url)) return ""
  return gambarAmanAtau(url, "")
}

/**
 * Berita — struktur persis referensi (code.html baris 316-395).
 *
 * Tiga kartu sejajar, masing-masing: gambar h-44 di atas, lalu isi berpadd,
 * lalu baris "Baca selengkapnya" di bawah (di luar blok isi, seperti
 * referensi). Label kategori memakai latar `--tinggi` dengan teks copper —
 * bukan tint warna kategori, karena referensi memakai satu warna aksen saja.
 *
 * Kalau berita belum punya gambar, dipakai pola garis teknik + inisial judul.
 * Bukan foto contoh: itu akan menyesatkan pembaca.
 */
export default function NewsHighlight({
  articles,
  kategori,
}: {
  articles: Berita[]
  kategori: KategoriItem[]
}) {
  if (!articles.length) return null

  const labelOf = (slug: string) =>
    kategori.find((k) => k.slug.toLowerCase() === slug.toLowerCase())?.label ?? slug

  return (
    <Section id="berita" labelledBy="berita-heading">
      <SectionHead
        nomor="03"
        label="Berita"
        judul="Kabar & Pembaruan Teknis"
        keterangan="Catatan proyek, pembaruan standar geospasial, dan perkembangan teknologi SAYBA ARC."
        id="berita-heading"
        aksi={<AksiTautan href="/berita">Lihat Semua Berita</AksiTautan>}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {articles.slice(0, 3).map((article) => {
          const img = gdriveToImg(article.image_url)
          return (
            <Link
              key={article.id}
              href={`/berita/${article.slug}`}
              className="group flex h-full flex-col justify-between overflow-hidden rounded-[var(--r-besar)] border transition-colors"
              style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-naik)" }}
            >
              <div className="flex flex-col">
                <div className="h-44 w-full overflow-hidden" style={{ backgroundColor: "var(--kertas)" }}>
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative h-full w-full" aria-hidden="true">
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage:
                            "linear-gradient(to right, rgba(243,244,246,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,244,246,0.05) 1px, transparent 1px)",
                          backgroundSize: "20px 20px",
                        }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center label-mono" style={{ color: "var(--tinta-hantu)" }}>
                        {article.title.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="label-mono uppercase tracking-wider"
                      style={{ backgroundColor: "var(--garis-kuat)", color: "var(--copper-teks)", padding: "0.125rem 0.5rem", borderRadius: "var(--r-kecil)" }}
                    >
                      {labelOf(article.category)}
                    </span>
                    <span className="label-mono shrink-0">{formatNewsDate(article.published_at)}</span>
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
              </div>

              <div
                className="label-mono flex items-center gap-1.5 px-6 pb-6 uppercase tracking-wider transition-colors group-hover:text-[var(--tinta)]"
                style={{ color: "var(--copper-teks)" }}
              >
                Baca selengkapnya
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </Link>
          )
        })}
      </div>
    </Section>
  )
}
