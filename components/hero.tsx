"use client"

import Link from "next/link"
import { ArrowRight, ArrowDown } from "lucide-react"
import { useScene } from "@/hooks/use-scene"
import ArcEmblem from "@/components/arc-emblem"

interface HeroData {
  title: string
  subtitle: string
  primaryButton: { text: string; href: string }
  secondaryButton: { text: string; href: string }
  badge?: string
  /** Satu frasa di judul yang diberi aksen bata. Opsional. */
  accentPhrase?: string
  facts?: Array<{ value: string; label: string }>
}

/**
 * Hero: layar pertama, disusun seperti halaman judul dokumen teknik.
 *
 * HIERARKI LEWAT BOBOT, BUKAN DUA WARNA
 *
 * Versi sebelumnya memecah judul jadi dua bagian dan meredupkan bagian kedua
 * ke 62% campuran tinta. Hasilnya terbaca seperti teks yang belum selesai
 * dimuat: abu di samping hitam selalu terbaca "kurang selesai", bukan
 * "kurang penting".
 *
 * Sekarang warna judul satu — tinta penuh — dan yang berbeda bobotnya:
 * baris pertama 600, baris kedua 400. Mata membaca perbedaan ketebalan
 * sebagai irama. Kontras tidak turun sama sekali (16.4:1 di kedua bagian).
 *
 * KOMPOSISI
 *
 * Tiga lapis gerak yang mengikuti posisi gulir:
 *   Lapis jauh   — emblem busur, bergeser 90px lalu memudar
 *   Lapis tengah — kisi ukur, bergeser 130px
 *   Lapis dekat  — judul dan isi, bergeser -44px
 *
 * Di atas judul ada garis kuningan pendek dan satu baris keterangan; di
 * bawahnya strip fakta dengan angka. Emblem di kanan membingkai teks tanpa
 * menutupinya.
 */
export default function Hero({ data }: { data: HeroData }) {
  const { ref } = useScene(
    (p, el) => {
      const emblem = el.querySelector<HTMLElement>("[data-layer='emblem']")
      const grid = el.querySelector<HTMLElement>("[data-layer='grid']")
      const content = el.querySelector<HTMLElement>("[data-layer='content']")
      const horizon = el.querySelector<HTMLElement>("[data-layer='horizon']")
      const cue = el.querySelector<HTMLElement>("[data-layer='cue']")

      if (emblem) {
        emblem.style.setProperty("--py", `${(p * 90).toFixed(1)}px`)
        emblem.style.opacity = String(Math.max(0, 1 - p * 0.9))
      }
      if (grid) grid.style.setProperty("--py", `${(p * 130).toFixed(1)}px`)
      if (content) {
        content.style.setProperty("--py", `${(p * -44).toFixed(1)}px`)
        content.style.opacity = String(Math.max(0.12, 1 - Math.max(0, p - 0.3) * 1.05))
      }
      if (horizon) horizon.style.setProperty("--py", `${(p * 22).toFixed(1)}px`)
      if (cue) cue.style.opacity = String(Math.max(0, 1 - p * 3))
    },
    { mode: "cover" }
  )

  // Judul dipecah dua baris dengan bobot berbeda. Titik potongnya di tengah
  // kalimat supaya baris pertama dan kedua seimbang panjangnya.
  const words = data.title.trim().split(/\s+/)
  const cut = Math.ceil(words.length * 0.55)
  const barisSatu = words.slice(0, cut).join(" ")
  const barisDua = words.slice(cut).join(" ")

  const facts = data.facts ?? [
    { value: "02", label: "Bidang kerja" },
    { value: "2025", label: "Berdiri sejak" },
    { value: "100%", label: "Berkas sumber" },
  ]

  return (
    <section
      ref={ref}
      id="beranda"
      className="grain relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-paper"
      aria-labelledby="hero-heading"
    >
      {/* ── Lapis jauh: emblem busur ── */}
      <div
        data-layer="emblem"
        aria-hidden="true"
        className="parallax-layer pointer-events-none absolute right-[-8%] top-1/2 h-[520px] w-[520px] -translate-y-[52%] opacity-90 sm:h-[660px] sm:w-[660px] lg:h-[780px] lg:w-[780px]"
      >
        <ArcEmblem className="h-full w-full" tone="brass" spin />
      </div>

      {/* ── Lapis tengah: kisi ukur ── */}
      <div
        data-layer="grid"
        aria-hidden="true"
        className="parallax-layer pointer-events-none absolute inset-0"
        style={{
          maskImage: "radial-gradient(95% 75% at 24% 34%, #000 10%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(95% 75% at 24% 34%, #000 10%, transparent 72%)",
        }}
      >
        <div className="cutting-grid absolute inset-0" />
      </div>

      {/* ── Lapis dekat: isi ── */}
      <div
        data-layer="content"
        className="parallax-layer relative z-10 mx-auto w-full max-w-6xl px-5 pb-20 pt-14 sm:px-8 md:pb-24 md:pt-20 lg:px-10"
      >
        {/* Keterangan pembuka: lokasi dan bidang, dipisah garis tengah. */}
        {data.badge && (
          <p className="animate-fade-in stagger-1 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-brass-deep md:mb-8">
            <span>{data.badge}</span>
            <span className="h-px w-6 bg-brass/40" aria-hidden="true" />
            <span className="text-muted-brand">IT &amp; Engineering</span>
          </p>
        )}

        {/* Judul: dua baris, satu warna, bobot berbeda.
            Baris kedua memakai mask reveal supaya judul terbaca seperti
            tergambar dari balik garis potong, bukan sekadar muncul. */}
        <h1
          id="hero-heading"
          className="display t-hero max-w-[17ch] text-ink"
        >
          <span className="animate-mask-in stagger-2 block font-semibold">{barisSatu}</span>
          {barisDua && (
            <span className="display-dim animate-mask-in stagger-3 block">
              {data.accentPhrase && barisDua.includes(data.accentPhrase) ? (
                <>
                  {barisDua.replace(data.accentPhrase, "").trim()}{" "}
                  <span className="display-accent">{data.accentPhrase}</span>
                </>
              ) : (
                barisDua
              )}
            </span>
          )}
        </h1>

        {/* Garis kuningan pemisah: menandai akhir pernyataan, awal keterangan. */}
        <hr className="brass-rule animate-draw-line stagger-4 mt-7 w-full max-w-[280px] md:mt-9" />

        <p className="animate-fade-in-up stagger-5 mt-6 max-w-[54ch] text-[14.5px] leading-[1.72] text-body md:mt-7 md:text-[16.5px]">
          {data.subtitle}
        </p>

        <div className="animate-fade-in-up stagger-5 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 md:mt-10">
          <Link href={data.primaryButton.href} className="btn-solid w-full sm:w-auto">
            {data.primaryButton.text}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <Link href={data.secondaryButton.href} className="btn-quiet w-full sm:w-auto">
            {data.secondaryButton.text}
          </Link>
        </div>

        {/* Strip fakta: angka dengan label di bawahnya, dipisah garis
            kuningan vertikal. Angka memakai figure-display supaya sejalan
            dengan judul — ini yang membuat strip terasa bagian dari halaman
            judul, bukan tabel data terpisah. Tiap angka diawali garis ukur
            pendek, menggemakan skala pada emblem. */}
        <div className="animate-fade-in stagger-6 mt-12 max-w-xl border-t border-brass/30 pt-5 md:mt-16 md:pt-6">
          <dl className="grid grid-cols-3 gap-4 sm:gap-8">
            {facts.map((f, i) => (
              <div key={f.label} className={i > 0 ? "border-l border-brass/25 pl-4 sm:pl-8" : ""}>
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span
                    aria-hidden="true"
                    className="mb-2 block h-[5px] w-8 border-t border-brass/45 bg-[repeating-linear-gradient(to_right,var(--brass)0_1px,transparent_1px_5px)] bg-no-repeat [background-size:100%_3px]"
                  />
                  <span className="figure-display block text-[26px] text-ink sm:text-[32px]">
                    {f.value}
                  </span>
                  <span className="mt-1.5 block text-[10px] uppercase tracking-[0.1em] text-muted-brand sm:text-[11px]">
                    {f.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Garis horizon + koordinat ── */}
      <div
        data-layer="horizon"
        className="parallax-layer pointer-events-none absolute inset-x-0 bottom-0 z-0"
        aria-hidden="true"
      >
        <div className="mx-auto max-w-6xl px-5 pb-6 sm:px-8 md:pb-8 lg:px-10">
          <hr className="brass-rule mb-3.5 opacity-60" />
          <div className="flex items-center gap-6">
            <span className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted-brand/80">
              00.00° S · 109.34° E
            </span>
            <span className="flex-1" />
            <span className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted-brand/80">
              PONTIANAK · KALBAR
            </span>
          </div>
        </div>
      </div>

      {/* Petunjuk gulir: panah kecil, bukan tulisan vertikal. Lebih tenang
          dan tidak bersaing dengan garis kuningan di sekitarnya. */}
      <div
        data-layer="cue"
        className="absolute bottom-20 right-8 z-10 hidden flex-col items-center gap-2 lg:right-10 lg:flex"
        aria-hidden="true"
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-brand/60">
          Gulir
        </span>
        <ArrowDown className="h-3.5 w-3.5 text-brass/70" />
      </div>
    </section>
  )
}
