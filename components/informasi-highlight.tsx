"use client"

import Link from "next/link"
import { ArrowRight, Clock } from "lucide-react"
import { Band, SectionHead } from "@/components/band"
import { useInView } from "@/hooks/use-in-view"
import type { Informasi } from "@/lib/database.types"
import type { KategoriItem } from "@/lib/kategori"
import { formatInformasiDate } from "@/lib/informasi-data"

/**
 * InformasiHighlight: section Informasi di beranda.
 *
 * Bentuknya daftar dokumen bernomor yang digulir vertikal: kartunya benar-benar
 * digulir (bukan digeser satu langkah dengan lompatan), bisa diseret manual,
 * dan bergulir otomatis. Jendelanya setinggi DUA kartu, jadi tinggi section
 * tetap sama berapa pun jumlah dokumennya.
 *
 * Kenapa daftar, bukan kartu bergambar: dokumen teknis dibaca karena judulnya,
 * bukan karena fotonya. Bentuk daftar juga memberi variasi komposisi di
 * beranda sehingga tidak terasa kembar dengan section Berita.
 *
 * Gulirannya aktif hanya kalau dokumennya lebih dari dua. Dengan dua dokumen
 * atau kurang, semuanya tampil sekaligus dan tidak ada guliran sama sekali.
 */
export default function InformasiHighlight({
  articles,
  kategori,
}: {
  articles: Informasi[]
  kategori: KategoriItem[]
}) {
  const header = useInView()

  // Belum ada dokumen: section tidak ditampilkan sama sekali.
  if (!articles.length) return null

  const labelOf = (slug: string) =>
    kategori.find((k) => k.slug.toLowerCase() === slug.toLowerCase())?.label ?? slug

  return (
    <Band id="informasi" labelledBy="informasi-heading">
      <div className="band-isi">
        <SectionHead
          nomor="02"
          label="Informasi"
          judul="Panduan & Standar Kerja"
          keterangan="Acuan yang kami pakai sehari-hari, terbuka untuk Anda baca."
          id="informasi-heading"
          aksi={
            <Link
              href="/informasi"
              className="inline-flex items-center gap-1.5 text-[length:var(--teks-meta)] font-semibold text-slate-brand hover:text-navy transition-colors group shrink-0"
            >
              Lihat semua informasi
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          }
        />

        {/* v3.0: daftar isi bernomor, bukan carousel kartu.
            Dokumen dibaca karena judulnya, jadi bentuk yang benar adalah
            daftar — bukan kartu yang harus digeser satu per satu. Semua
            dokumen terlihat sekaligus; tidak ada isi yang tersembunyi di
            luar jendela gulir. */}
        <div ref={header.ref}>
          {articles.map((article, i) => (
            <Link
              key={article.id}
              href={`/informasi/${article.slug}`}
              className="doc-row group"
            >
              <span className="doc-row-nomor">{String(i + 1).padStart(2, "0")}</span>

              <span className="min-w-0">
                <span className="mb-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.1em] text-orange-text">
                    {labelOf(article.category)}
                  </span>
                  <span aria-hidden="true" className="text-slate-brand/60">·</span>
                  <span className="inline-flex items-center gap-1 text-[length:var(--teks-kecil)] text-slate-brand">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {article.read_minutes} mnt baca
                  </span>
                  <span aria-hidden="true" className="text-slate-brand/60">·</span>
                  <span className="text-[length:var(--teks-kecil)] text-slate-brand">
                    {formatInformasiDate(article.published_at)}
                  </span>
                </span>
 <span className="block font-bold leading-snug text-navy transition-colors group-hover:text-orange-text text-[length:var(--teks-pimpin)]">
                  {article.title}
                </span>
                {article.excerpt && (
 <span className="mt-1 block leading-relaxed text-slate-brand line-clamp-1 text-[length:var(--teks-meta)]">
                    {article.excerpt}
                  </span>
                )}
              </span>

              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-brand/70 transition-all group-hover:translate-x-1 group-hover:text-orange-text"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-ice-line">
          <p className="text-slate-brand text-[length:var(--teks-meta)] text-center sm:text-left leading-relaxed">
            Butuh dokumen yang belum ada di daftar?
          </p>
          <Link href="/contact" className="btn-outline w-full sm:w-auto shrink-0">
            Tanyakan ke tim kami
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Band>
  )
}
