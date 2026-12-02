"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import Reveal from "@/components/reveal"

interface AboutData {
  title: string; description: string
  stats: Array<{ value: string; label: string }>
  buttonText: string; buttonHref: string
}

/**
 * About: dua departemen, satu standar kerja — section di beranda.
 *
 * TATA LETAK
 *
 * Sebelumnya kolom kiri berisi narasi + peta SVG, kolom kanan tabel ringkasan.
 * Peta itu dihapus: gambar kontur yang digambar tangan tidak bisa diperbesar,
 * tidak memberi alamat, dan tidak menambah apa pun yang belum dikatakan
 * teksnya. Peta yang sebenarnya sekarang ada di halaman Kontak, tempat orang
 * memang mencarinya.
 *
 * Susunan baru memakai tiga baris yang masing-masing punya tugas:
 *
 *   1. Judul + narasi di kiri, tabel ringkasan di kanan — pembaca yang hanya
 *      ingin tahu "ini siapa" selesai di sini.
 *   2. Tiga poin nilai di bawahnya, dipisah garis rambut — menjawab "kenapa
 *      memilih mereka" tanpa paragraf tambahan.
 *   3. Satu baris penutup dengan dua tautan — langkah berikutnya.
 *
 * Ruang kosong di kolom kanan diisi oleh tabel ringkasan yang tingginya
 * mengikuti isi, bukan ditarik setinggi narasi.
 */
export default function About({ data }: { data: AboutData }) {
  // Tiga poin yang bisa diperiksa, bukan klaim pemasaran. Setiap poin
  // menyebut sesuatu yang benar-benar dilakukan, bukan sifat yang diklaim.
  const poin = [
    {
      judul: "Satu penanggung jawab",
      isi: "Pekerjaan IT dan pemetaan ditangani orang yang sama, jadi Anda tidak perlu mengoordinasi dua vendor terpisah.",
    },
    {
      judul: "Berkas sumber diserahkan",
      isi: "DWG/DXF, SHP/GDB, atau repositori kode ikut diserahkan. Pekerjaan Anda tidak terkunci pada kami.",
    },
    {
      judul: "Lingkup tertulis di awal",
      isi: "Kerangka Acuan Kerja menyebut apa yang dikerjakan, kapan selesai, dan berapa biayanya, sebelum mulai.",
    },
  ]

  return (
    <section id="about" className="relative border-t border-line-dark bg-ink-800" aria-labelledby="about-heading">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        {/* ── Baris 1: narasi + ringkasan ── */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <span className="eyebrow mb-4">Tentang Kami</span>
            <h2
              id="about-heading"
              className="display mt-4 max-w-[19ch] text-[32px] text-paper sm:text-[40px] lg:text-[48px]"
            >
              {data.title}
            </h2>
            <hr className="brass-rule mt-6 mb-6 max-w-[160px]" />
            <p className="max-w-[62ch] text-[14.5px] leading-[1.75] text-body-dark md:text-[16px]">
              {data.description}
            </p>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={120}>
            <div className="overflow-hidden rounded-xl border border-line-dark">
              <div className="flex items-center justify-between border-b border-line-dark bg-ink-700 px-5 py-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-dark">
                  Ringkasan
                </span>
                <span className="font-mono text-[10px] tabular-nums text-dim-dark">SAYBA ARC</span>
              </div>
              <dl className="divide-y divide-line-dark">
                {data.stats.map((stat) => (
                  <div key={stat.label} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[12.5px] text-muted-dark">{stat.label}</dt>
                    <dd className="figure-display text-[22px] tabular-nums text-paper">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>

        {/* ── Baris 2: tiga poin nilai ── */}
        <div className="mt-12 grid grid-cols-1 gap-0 border-t border-line-dark sm:grid-cols-3 md:mt-16">
          {poin.map((p, i) => (
            <Reveal
              key={p.judul}
              delay={i * 80}
              className={
                // Garis pemisah vertikal antar kolom di layar lebar; di ponsel
                // cukup garis atas tiap butir supaya tidak berdesakan.
                "border-b border-line-dark py-6 sm:border-b-0 sm:border-l sm:pl-6 sm:first:border-l-0 sm:first:pl-0 md:py-7"
              }
            >
              <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-paper md:text-[15px]">
                {p.judul}
              </h3>
              <p className="mt-2 max-w-[36ch] text-[12.5px] leading-relaxed text-body-dark md:text-[13px]">
                {p.isi}
              </p>
            </Reveal>
          ))}
        </div>

        {/* ── Baris 3: penutup ── */}
        <Reveal delay={200}>
          <div className="mt-10 flex flex-col gap-4 border-t border-line-dark pt-6 sm:flex-row sm:items-center sm:justify-between md:mt-12">
            <p className="max-w-[52ch] text-[13px] leading-relaxed text-muted-dark md:text-[13.5px]">
              Ingin tahu lebih jauh soal cara kerja kami?
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link href={data.buttonHref} className="btn-solid">
                {data.buttonText}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link href="/services" className="btn-quiet">
                Layanan kami
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
