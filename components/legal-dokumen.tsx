"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUp, ChevronRight, Clock, FileText, Mail, MessageSquare } from "lucide-react"
import PageTransition from "@/components/page-transition"
import { Band } from "@/components/band"
import { renderSebaris } from "@/lib/markdown"
import { siteConfig } from "@/lib/data"
import type { LegalBlok, LegalDokumen } from "@/lib/legal-data"

/**
 * LegalDokumenView: perender isi dokumen legal (Kebijakan Privasi, Syarat &
 * Ketentuan, Sanggahan).
 *
 * Satu komponen dipakai tiga halaman, jadi ketiganya mustahil tampil berbeda.
 * Isinya sendiri ada di `lib/legal-data.ts` sebagai data terstruktur, bukan
 * ditulis sebagai JSX di tiap halaman: menambah satu pasal cukup dilakukan di
 * satu tempat, dan nomor pasalnya ikut menyesuaikan sendiri.
 *
 * Nomor bagian sengaja DIHITUNG dari urutan data, bukan ditulis manual di
 * dalam teks. Kalau sebuah pasal disisipkan atau dihapus, penomoran di judul
 * dan di daftar isi tetap sinkron — tidak ada risiko ada "Pasal 7" dua kali.
 */

const ORANGE = "#f07a26"
const SLATE = "#5a5c62"
const ICE_LINE = "#d8e0ea"

/** id anchor bagian, dipakai daftar isi. Berbasis urutan supaya stabil. */
const idBagian = (i: number) => `bagian-${i + 1}`

/* ── Satu blok isi ─────────────────────────────────────────────────────────
 * Warnanya disamakan dengan perender isi artikel (components/isi-artikel.tsx)
 * supaya halaman legal terbaca sebagai bagian dari situs yang sama, bukan
 * halaman terpisah dengan gaya sendiri.
 */
function Blok({ blok, aksen }: { blok: LegalBlok; aksen: string }) {
  if (blok.jenis === "paragraf") {
    return (
 <p className=" text-[length:var(--teks-badan)] leading-[1.75] my-4 max-w-[70ch] text-navy">
        {renderSebaris(blok.teks, "#112a46")}
      </p>
    )
  }

  if (blok.jenis === "daftar") {
    const Tag = blok.bernomor ? "ol" : "ul"
    return (
      <Tag className={`my-5 space-y-2.5 pl-1 max-w-[70ch] ${blok.bernomor ? "list-none" : ""}`}>
        {blok.butir.map((butir, i) => (
 <li key={i} className="flex items-start gap-2.5 text-[length:var(--teks-badan)] leading-[1.75] text-navy">
            {blok.bernomor ? (
              <span
                className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center text-[length:var(--teks-mikro)] font-bold shrink-0 tabular-nums text-navy"
                style={{ backgroundColor: `${aksen}1f` }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
            ) : (
              <span
                className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: aksen }}
                aria-hidden="true"
              />
            )}
            <span>{renderSebaris(butir, "#112a46")}</span>
          </li>
        ))}
      </Tag>
    )
  }

  // Tabel: dibungkus wadah bergulir mendatar, karena tabel dua kolom pun
  // terpotong di layar ponsel sempit.
  return (
    <div className="my-6">
      <p className="sm:hidden text-[length:var(--teks-mikro)] mb-2" style={{ color: "var(--slate)" }}>
        Geser tabel ke samping untuk melihat semua kolom →
      </p>
      <div className="-mx-1 px-1 overflow-x-auto">
        <table className="w-full min-w-[380px] border-collapse text-left">
          <thead>
            <tr>
              {blok.kepala.map((sel, j) => (
                <th
                  key={j}
 className=" text-[length:var(--teks-badan)] font-bold uppercase tracking-wide pb-2.5 px-3 first:pl-0 border-b-2 text-navy"
                  style={{ borderColor: aksen }}
                >
                  {renderSebaris(sel, "#112a46")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {blok.baris.map((row, j) => (
              <tr key={j} className="align-top">
                {row.map((sel, k) => (
                  <td
                    key={k}
 className=" text-[length:var(--teks-badan)] py-2.5 px-3 first:pl-0 border-b leading-relaxed text-navy"
                    style={{ borderColor: "#e4eaf1" }}
                  >
                    {renderSebaris(sel, "#112a46")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

interface Props {
  dok: LegalDokumen
  /** Seluruh dokumen legal, untuk tautan silang di bilah samping. */
  semua: LegalDokumen[]
}

export default function LegalDokumenView({ dok, semua }: Props) {
  const [aktif, setAktif] = useState<string | null>(null)
  const lain = semua.filter((d) => d.slug !== dok.slug)

  // Sorot bagian yang sedang dibaca. Hanya mengubah warna, tidak mengubah
  // ukuran huruf, supaya tata letak tidak bergeser saat menggulir.
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll("[data-legal-heading]"))
    if (headings.length === 0) return
    const obs = new IntersectionObserver(
      (entries) => {
        const terlihat = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (terlihat[0]) setAktif(terlihat[0].target.id)
      },
      { rootMargin: "-110px 0px -70% 0px", threshold: 0 }
    )
    headings.forEach((h) => obs.observe(h))
    return () => obs.disconnect()
  }, [dok.slug])

  return (
    <Band id="isi-legal">
      <div className="band-isi">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* ── Isi dokumen ── */}
          <div className="lg:col-span-8 min-w-0">
            <PageTransition>
              <article>
                {/* Paragraf pembuka: huruf lebih besar, seperti lead di majalah.
                    Fungsinya memberi tahu pembaca dalam satu tarikan napas
                    dokumen ini mengatur apa. */}
 <p className=" text-[length:var(--teks-judul-kecil)] leading-[1.7] mb-8 max-w-[68ch] font-medium text-navy">
                  {renderSebaris(dok.pengantar, "#112a46")}
                </p>

                {dok.bagian.map((bagian, i) => (
                  <section key={bagian.judul} className="scroll-mt-28">
                    <h2
                      id={idBagian(i)}
                      data-legal-heading
 className=" text-[length:var(--teks-judul-besar)] font-black mt-10 mb-4 pb-2.5 border-b flex items-start gap-2.5 scroll-mt-28 leading-snug text-navy"
                      style={{ borderColor: ICE_LINE }}
                    >
                      <span
                        className="w-1 self-stretch rounded-full shrink-0"
                        style={{ backgroundColor: ORANGE }}
                        aria-hidden="true"
                      />
                      <span>
                        <span className="tabular-nums mr-1.5" style={{ color: "var(--orange-text)" }}>
                          {i + 1}.
                        </span>
                        {bagian.judul}
                      </span>
                    </h2>

                    {bagian.blok.map((blok, j) => (
                      <Blok key={j} blok={blok} aksen={ORANGE} />
                    ))}
                  </section>
                ))}

                {/* Catatan penutup: menegaskan tanggal berlaku, supaya pembaca
                    tidak memakai versi lama yang mungkin masih tersimpan di
                    hasil pencarian atau salinan orang lain. */}
                <div
                  className="mt-10 rounded-2xl border p-5 md:p-6"
                  style={{ borderColor: ICE_LINE, backgroundColor: "#f7f9fc" }}
                >
                  <p className="text-[length:var(--teks-badan)] leading-relaxed" style={{ color: SLATE }}>
                    Dokumen ini terakhir diperbarui pada{" "}
                    <strong className="text-navy">{dok.diperbarui}</strong> dan berlaku untuk situs{" "}
                    <strong className="text-navy">sayba.id</strong>. Bila Anda menyimpan salinan
                    dokumen ini, pastikan salinan tersebut merujuk versi terbaru di halaman ini.
                  </p>
                </div>
              </article>
            </PageTransition>
          </div>

          {/* ── Bilah samping ──
              Di layar lebar bilah ini menempel (sticky) sementara isi dokumen
              digulir, karena dokumen legal panjang dan daftar isi yang ikut
              hilang saat menggulir tidak ada gunanya. Di ponsel bilah ini jatuh
              ke bawah isi dokumen. */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-4">

              {/* Daftar isi */}
              <nav
                aria-label="Daftar isi dokumen"
                className="kartu p-5"
              >
                <h2 className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-wider mb-3" style={{ color: SLATE }}>
                  Daftar Isi
                </h2>
                {/* Di ponsel daftar isi diletakkan dalam lipatan yang tertutup
                    lebih dulu: 12-14 judul bagian yang terbuka penuh akan
                    mendorong isi dokumen jauh ke bawah, padahal yang dicari
                    pembaca justru isinya. */}
                <details className="lg:hidden">
                  <summary
                    className="cursor-pointer text-[length:var(--teks-badan)] font-semibold py-1.5 select-none"
                    style={{ color: "var(--orange-text)" }}
                  >
                    Lihat daftar isi
                  </summary>
                  <ol className="space-y-0.5 mt-1">
                    {dok.bagian.map((bagian, i) => (
                      <li key={bagian.judul}>
                        <a
                          href={`#${idBagian(i)}`}
                          className="flex items-start gap-2 py-1.5 text-[length:var(--teks-badan)] leading-snug"
                          style={{ color: SLATE }}
                        >
                          <span className="tabular-nums shrink-0 opacity-60">{i + 1}.</span>
                          <span>{bagian.judul}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>

                <ol className="hidden lg:block space-y-0.5">
                  {dok.bagian.map((bagian, i) => {
                    const id = idBagian(i)
                    const sedang = aktif === id
                    return (
                      <li key={bagian.judul}>
                        <a
                          href={`#${id}`}
                          aria-current={sedang ? "true" : undefined}
                          className={`flex items-start gap-2 py-1.5 text-[length:var(--teks-badan)] leading-snug transition-colors ${
                            sedang ? "font-semibold" : ""
                          }`}
                          style={{ color: sedang ? "var(--orange-text)" : SLATE }}
                        >
                          <span className="tabular-nums shrink-0 opacity-60">{i + 1}.</span>
                          <span>{bagian.judul}</span>
                        </a>
                      </li>
                    )
                  })}
                </ol>
              </nav>

              {/* Tautan dokumen legal lain */}
              <div className="kartu p-5">
                <h2 className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-wider mb-3" style={{ color: SLATE }}>
                  Dokumen Lain
                </h2>
                <ul className="space-y-2">
                  {lain.map((d) => (
                    <li key={d.slug}>
                      <Link
                        href={`/${d.slug}`}
                        className="group flex items-start gap-2.5 text-[length:var(--teks-badan)] font-semibold text-navy hover:text-orange-text transition-colors"
                      >
                        <FileText className="w-4 h-4 mt-0.5 shrink-0" style={{ color: SLATE }} aria-hidden="true" />
                        <span className="flex-1">{d.judul}</span>
                        <ChevronRight
                          className="w-4 h-4 mt-0.5 shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Jalur bertanya: dokumen legal selalu memunculkan pertanyaan,
                  jadi jalan menghubungi kami ditaruh tepat di sebelahnya. */}
              <div className="rounded-2xl p-5 relative overflow-hidden" style={{ backgroundColor: "#112a46" }}>
                <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: ORANGE }} />
                <div className="relative z-10 pl-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: "rgba(240,122,38,0.15)", border: "1px solid rgba(240,122,38,0.3)" }}
                  >
                    <MessageSquare className="w-4 h-4" style={{ color: ORANGE }} aria-hidden="true" />
                  </div>
                  <h2 className="text-[length:var(--teks-badan)] font-bold text-ice mb-1.5">Ada yang perlu dijelaskan?</h2>
                  <p className="text-[length:var(--teks-mikro)] leading-relaxed mb-4" style={{ color: "rgba(244,246,249,0.72)" }}>
                    Pertanyaan soal dokumen ini, atau permintaan terkait data pribadi Anda, bisa
                    disampaikan langsung ke tim kami.
                  </p>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-1.5 text-[length:var(--teks-mikro)] font-semibold text-orange-soft hover:text-ice transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {siteConfig.email}
                  </a>
                </div>
              </div>

              {/* Kembali ke atas: dokumen ini panjang, dan setelah membaca
                  bagian terakhir pembaca perlu jalan kembali tanpa menggulir
                  jauh. Tautan biasa (bukan tombol JS) supaya tetap bekerja
                  walau skrip gagal dimuat. */}
              <a
                href="#atas"
                className="hidden lg:flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border text-[length:var(--teks-mikro)] font-semibold transition-colors"
                style={{ borderColor: ICE_LINE, color: SLATE }}
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                Kembali ke atas
              </a>
            </div>
          </aside>
        </div>
      </div>
    </Band>
  )
}

/** Keterangan tanggal berlaku di kepala halaman dokumen legal. */
export function LegalMeta({ diperbarui }: { diperbarui: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[length:var(--teks-mikro)]" style={{ color: "rgba(244,246,249,0.72)" }}>
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      Terakhir diperbarui: {diperbarui}
    </span>
  )
}
