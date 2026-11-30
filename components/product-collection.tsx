"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import { useScene, useReducedMotion } from "@/hooks/use-scene"
import { isGambarContoh } from "@/lib/image-path"
import type { PromoBanner } from "@/lib/database.types"

function gdriveToImg(url: string): string {
  if (!url || isGambarContoh(url)) return ""
  if (url.startsWith("/api/gdrive-img")) return url
  const fileMatch = url.match(/\/d\/([\w-]+)/)
  if (fileMatch) return `/api/gdrive-img?id=${fileMatch[1]}`
  const idMatch = url.match(/[?&]id=([\w-]+)/)
  if (idMatch) return `/api/gdrive-img?id=${idMatch[1]}`
  return url
}

/**
 * ProductCollection: koleksi produk SAYBA ARC sebagai section tertahan (pinned).
 *
 * CARA KERJANYA
 *
 * Wrapper setinggi `n × 100svh`. Di dalamnya stage `position: sticky` setinggi
 * layar. Selama wrapper masih melewati viewport, stage tetap di tempat dan
 * produk yang aktif berganti mengikuti progres gulir.
 *
 * Kenapa sticky, bukan mengunci gulir: mengunci gulir merusak navigasi
 * keyboard, Page Down, dan scrollbar. Sticky memberi efek yang sama tanpa
 * mengambil kendali dari pengguna.
 *
 * SAMA DI SEMUA LAYAR
 *
 * Pin aktif di ponsel maupun desktop. Yang berbeda hanya susunan di dalam
 * stage: di layar lebar foto dan penjelasan berdampingan, di ponsel
 * bertumpuk (foto di atas, penjelasan di bawah). Efek dan urutan produknya
 * identik, jadi pengunjung ponsel tidak mendapat versi yang lebih miskin.
 *
 * Tinggi stage memakai `100svh` (small viewport height) supaya tidak terpotong
 * saat bilah alamat peramban ponsel muncul dan menghilang.
 *
 * PANEL PENJELASAN
 *
 * Eyebrow, judul, subjudul, deskripsi, dan tautan dibaca dari tabel
 * `promo_banner` dan dikelola admin — menambah produk tidak perlu deploy.
 *
 * AKSESIBILITAS
 *
 *   - Produk bisa dipilih lewat tombol panah, nomor indeks, dan panah kiri/
 *     kanan di papan ketik.
 *   - Memilih manual menahan penggantian otomatis selama 3,5 detik, supaya
 *     pilihan pengguna tidak langsung direbut oleh posisi gulir.
 *   - `prefers-reduced-motion`: pin dimatikan, produk disajikan sebagai daftar
 *     bertumpuk yang bisa digulir biasa.
 */
export default function ProductCollection({ items }: { items: PromoBanner[] }) {
  const sah = items.filter((it) => gdriveToImg(it.image_url) !== "")
  const total = sah.length
  const reduced = useReducedMotion()

  const [aktif, setAktif] = useState(0)
  // Saat pengguna memilih manual, gulir berhenti mengganti produk selama
  // beberapa detik. Tanpa ini, pilihan yang baru ditekan langsung tertimpa
  // oleh posisi gulir dan terasa seperti tombolnya tidak bekerja.
  const tahanSampai = useRef(0)

  const { ref } = useScene(
    (p, el) => {
      if (total === 0) return
      const idx = Math.min(total - 1, Math.floor(p * total * 0.999))
      if (Date.now() > tahanSampai.current) setAktif(idx)

      const fill = el.querySelector<HTMLElement>("[data-rail]")
      if (fill) fill.style.transform = `scaleX(${p})`
    },
    { mode: "pinned" }
  )

  // Satu tempat untuk menyamakan tampilan dengan `aktif`, baik yang datang
  // dari gulir maupun dari klik. Sebelumnya logika ini ditulis dua kali dan
  // keduanya bisa berbeda pendapat soal produk mana yang aktif.
  useEffect(() => {
    const el = ref.current
    if (!el) return

    el.querySelectorAll<HTMLElement>("[data-panel]").forEach((node) => {
      const on = Number(node.dataset.panel) === aktif
      node.style.opacity = on ? "1" : "0"
      node.style.transform = on ? "translateY(0)" : "translateY(12px)"
      node.style.visibility = on ? "visible" : "hidden"
      node.style.pointerEvents = on ? "auto" : "none"
      node.setAttribute("aria-hidden", on ? "false" : "true")
    })

    el.querySelectorAll<HTMLElement>("[data-photo]").forEach((node) => {
      const on = Number(node.dataset.photo) === aktif
      node.style.opacity = on ? "1" : "0"
      node.style.transform = on ? "scale(1)" : "scale(1.03)"
      node.setAttribute("aria-hidden", on ? "false" : "true")
    })

    el.querySelectorAll<HTMLElement>("[data-dot]").forEach((node) => {
      const i = Number(node.dataset.dot)
      node.dataset.state = i === aktif ? "on" : i < aktif ? "done" : "off"
      node.setAttribute("aria-selected", i === aktif ? "true" : "false")
    })

    const counter = el.querySelector<HTMLElement>("[data-counter]")
    if (counter) counter.textContent = String(aktif + 1).padStart(2, "0")
  }, [aktif, ref])
  const pilih = (i: number) => {
    tahanSampai.current = Date.now() + 3500
    setAktif(Math.max(0, Math.min(total - 1, i)))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      pilih(aktif + 1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      pilih(aktif - 1)
    }
  }

  if (total === 0) return null

  return (
    <section
      id="produk"
      className="relative bg-ink grain"
      aria-labelledby="produk-heading"
      onKeyDown={onKeyDown}
    >
      <h2 id="produk-heading" className="sr-only">
        Produk SAYBA ARC
      </h2>

      {/* ── Reduced motion: daftar bertumpuk, tanpa pin ──
          Satu-satunya kasus yang tidak memakai stage tertahan, karena gerak
          gulir memang diminta untuk dimatikan. */}
      {reduced ? (
        <div className="px-5 sm:px-8 lg:px-10 py-16 md:py-24">
          <span className="eyebrow eyebrow-on-dark mb-4">Produk</span>
          <p className="display text-[30px] sm:text-[38px] text-paper max-w-[16ch] mt-4 mb-10">
            Yang kami bangun <span className="display-dim-on-dark">&amp; pakai sendiri</span>
          </p>
          <ul className="space-y-12 max-w-3xl">
            {sah.map((item) => (
              <li key={item.id}>
                <div className="overflow-hidden rounded-xl border border-paper/12">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={gdriveToImg(item.image_url)} alt={item.alt} loading="lazy" className="block h-auto w-full" />
                </div>
                <div className="mt-4">
                  {item.eyebrow && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brass-soft">
                      {item.eyebrow}
                    </span>
                  )}
                  {item.title && <h3 className="display text-[24px] text-paper mt-2">{item.title}</h3>}
                  {item.subtitle && (
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-paper/60">{item.subtitle}</p>
                  )}
                  {item.description && (
                    <p className="mt-3 text-[13px] leading-relaxed text-paper/50">{item.description}</p>
                  )}
                  {item.cta_href && (
                    <Link
                      href={item.cta_href}
                      target={/^https?:\/\//i.test(item.cta_href) ? "_blank" : undefined}
                      rel={/^https?:\/\//i.test(item.cta_href) ? "noopener noreferrer" : undefined}
                      className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brass-soft transition-colors hover:text-paper"
                    >
                      {item.cta_text || "Selengkapnya"}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        /* ── Stage tertahan: dipakai di semua lebar layar ── */
        <div ref={ref} className="relative" style={{ height: `${total * 90}svh` }}>
          <div className="pin-stage">
            <div className="produk-pin relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col px-5 pb-5 pt-[76px] sm:px-8 sm:pb-7 sm:pt-[84px] lg:px-10 lg:pb-8 lg:pt-24">
              {/* ── Kepala ── */}
              <div className="produk-head mb-4 shrink-0 sm:mb-6 lg:mb-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span className="produk-head-eyebrow eyebrow eyebrow-on-dark mb-2 text-[9.5px] sm:mb-3 sm:text-[11px]">Produk</span>
                    <p className="produk-head-title display mt-2 max-w-[20ch] text-[21px] leading-[1.1] text-paper sm:mt-3 sm:text-[28px] lg:text-[38px]">
                      Yang kami bangun <span className="display-dim-on-dark">&amp; pakai sendiri</span>
                    </p>
                  </div>
                  <span className="shrink-0 pb-1 font-mono text-[10.5px] tabular-nums tracking-[0.12em] text-paper/40 sm:text-[11px]">
                    <span data-counter>01</span> / {String(total).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* ── Isi: bertumpuk di ponsel, berdampingan di layar lebar ──
                  Baris pertama `minmax(0, 1fr)`: foto mengambil sisa ruang dan
                  boleh mengecil sampai nol, sehingga tidak pernah meluber ke
                  baris panel di bawahnya. Baris kedua `auto`: tinggi kotak
                  panel mengikuti isi terpanjang, bukan angka tetap. */}
              <div className="produk-grid grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 sm:gap-6 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-1 lg:items-center lg:gap-14">
                {/* Foto produk. `overflow-hidden` pada pembungkus ini wajib:
                    foto-foto lain ditumpuk absolut di dalamnya, dan tanpa
                    pemotongan mereka mengintip di tepi kanan sebagai garis
                    tipis yang terlihat seperti gambar rusak. */}
                <div className="produk-photo relative h-full min-h-[clamp(140px,26svh,320px)] w-full overflow-hidden rounded-xl border border-paper/12 bg-ink-800 sm:rounded-2xl lg:aspect-[4/3] lg:h-auto lg:min-h-0 lg:max-h-full">
                  {sah.map((item, i) => (
                    <div
                      key={item.id}
                      data-photo={i}
                      className="absolute inset-0 overflow-hidden transition-[opacity,transform] duration-700 ease-out"
                      style={{ opacity: i === 0 ? 1 : 0, transform: i === 0 ? "scale(1)" : "scale(1.03)" }}
                      aria-hidden={i !== 0}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={gdriveToImg(item.image_url)}
                        alt={item.alt}
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : "auto"}
                        decoding="async"
                        sizes="(max-width: 1023px) 100vw, 55vw"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                  {/* Kilau sekali per pergantian produk: menandai bahwa
                      gambarnya baru, bukan sekadar berubah diam-diam. */}
                  {aktif > 0 && <span key={aktif} className="produk-sheen" aria-hidden="true" />}
                  <span
                    className="pointer-events-none absolute inset-2 rounded-sm border border-paper/10 sm:inset-3"
                    aria-hidden="true"
                  />
                  {/* Label sudut: nomor produk dalam monospace, seperti
                      keterangan pelat pada gambar teknik. */}
                  <span className="pointer-events-none absolute bottom-3 left-3 z-10 font-mono text-[10px] tabular-nums tracking-[0.16em] text-paper/55 sm:bottom-4 sm:left-4">
                    {String(aktif + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                </div>

                {/* Panel penjelasan. Semua panel ditumpuk di sel grid yang
                    sama, jadi tinggi kotak otomatis mengikuti panel terpanjang
                    dan tidak ada panel yang bisa meluber keluar. Panel pendek
                    dirapatkan ke atas di ponsel dan ke tengah di layar lebar. */}
                <div className="produk-panel grid min-h-0 lg:content-center">
                  {sah.map((item, i) => {
                    const luar = /^https?:\/\//i.test(item.cta_href ?? "")
                    return (
                      <div
                        key={item.id}
                        data-panel={i}
                        className="col-start-1 row-start-1 flex flex-col justify-start overflow-hidden transition-[opacity,transform] duration-500 ease-out lg:justify-center"
                        style={{ opacity: i === 0 ? 1 : 0, transform: i === 0 ? "none" : "translateY(12px)", visibility: i === 0 ? "visible" : "hidden" }}
                        aria-hidden={i !== 0}
                      >
                        {item.eyebrow && (
                          <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-brass-soft sm:text-[10px]">
                            {item.eyebrow}
                          </span>
                        )}
                        {item.title && (
                          <h3 className="produk-panel-title display mt-1.5 text-[24px] text-paper sm:mt-2 sm:text-[30px] lg:mt-3 lg:text-[42px]">
                            {item.title}
                          </h3>
                        )}
                        {item.subtitle && (
                          <p className="produk-panel-sub mt-1.5 max-w-[36ch] text-[12.5px] leading-snug text-paper/70 sm:mt-2 sm:text-[14px] lg:mt-3 lg:text-[16px] lg:leading-relaxed">
                            {item.subtitle}
                          </p>
                        )}
                        {/* Garis kuningan: pemisah yang juga penanda tingkat */}
                        <hr className="produk-panel-rule brass-rule-dark my-2.5 max-w-[90px] sm:my-3 lg:my-5 lg:max-w-[120px]" />
                        {item.description && (
                          <p className="produk-panel-desc line-clamp-4 max-w-[46ch] text-[11.5px] leading-relaxed text-paper/60 sm:text-[12.5px] lg:line-clamp-none lg:text-[14px] lg:leading-[1.75]">
                            {item.description}
                          </p>
                        )}

                        {item.cta_href && (
                          <Link
                            href={item.cta_href}
                            target={luar ? "_blank" : undefined}
                            rel={luar ? "noopener noreferrer" : undefined}
                            className="produk-panel-cta mt-3 inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-brass/45 px-3.5 py-2 text-[12px] font-semibold text-paper transition-colors hover:border-brass hover:bg-brass/10 sm:mt-4 sm:px-4 sm:py-2.5 sm:text-[13px] lg:mt-7 lg:gap-2 lg:rounded-xl lg:px-5 lg:py-3 lg:text-[13.5px]"
                          >
                            {item.cta_text || "Selengkapnya"}
                            <ArrowUpRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* ── Navigasi ── */}
              <div className="produk-nav mt-4 flex shrink-0 items-center justify-between gap-4 border-t border-paper/10 pt-3 sm:mt-6 sm:pt-4 lg:mt-10 lg:pt-5">
                <div className="flex items-center gap-0.5" role="tablist" aria-label="Pilih produk">
                  {sah.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      onClick={() => pilih(i)}
                      aria-selected={i === aktif}
                      aria-label={`Produk ${i + 1}${item.title ? `: ${item.title}` : ""}`}
                      data-dot={i}
                      data-state={i === 0 ? "on" : "off"}
                      // Area tekan minimal 40×40 di ponsel: garisnya hanya
                      // 2px, jadi tanpa padding besar tombolnya mustahil
                      // ditekan dengan jari. Padding vertikal menyusut di
                      // layar pendek agar baris navigasi tidak memakan
                      // ruang panel.
                      className="inline-flex min-h-[40px] min-w-[36px] items-center justify-center px-1 py-2 sm:min-w-[40px]"
                    >
                      <span
                        className="block h-[2px] rounded-full transition-all duration-400 data-[state=on]:w-7 data-[state=on]:bg-brass data-[state=off]:w-3 data-[state=off]:bg-paper/25 data-[state=done]:w-3 data-[state=done]:bg-brass/50 lg:data-[state=on]:w-8 lg:data-[state=off]:w-3.5 lg:data-[state=done]:w-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => pilih(aktif - 1)}
                    disabled={aktif === 0}
                    aria-label="Produk sebelumnya"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/20 text-paper/70 transition-[color,border-color,background-color,transform] duration-200 hover:border-brass hover:bg-brass/10 hover:text-paper active:scale-95 disabled:opacity-30 disabled:hover:border-paper/20 disabled:hover:bg-transparent disabled:active:scale-100"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => pilih(aktif + 1)}
                    disabled={aktif >= total - 1}
                    aria-label="Produk berikutnya"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/20 text-paper/70 transition-[color,border-color,background-color,transform] duration-200 hover:border-brass hover:bg-brass/10 hover:text-paper active:scale-95 disabled:opacity-30 disabled:hover:border-paper/20 disabled:hover:bg-transparent disabled:active:scale-100"
                  >
                    <ChevronRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Rail kemajuan gulir */}
              <div className="mt-2 h-px w-full shrink-0 bg-paper/10 lg:mt-4" aria-hidden="true">
                <div data-rail className="h-px w-full origin-left bg-brass" style={{ transform: "scaleX(0)" }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
