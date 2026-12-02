"use client"

import Link from "next/link"
import { ArrowRight, Mail } from "lucide-react"
import Reveal from "@/components/reveal"
import ArcEmblem from "@/components/arc-emblem"
import { useScene } from "@/hooks/use-scene"

interface CTAData { title: string; subtitle: string; buttonText: string; buttonHref: string }

/**
 * CTA: ajakan terakhir sebelum footer.
 *
 * Bidang tinta penuh dengan teks porselen dan judul serif. Ini satu-satunya
 * blok gelap besar di halaman setelah section proses, jadi ia berfungsi
 * sebagai penutup yang tegas: pembaca tahu halaman sudah habis dan satu
 * tindakan tersisa.
 *
 * Ornamen emblem di kanan sengaja sangat redup (opasitas 0.14): ia mengisi
 * ruang kosong tanpa menarik perhatian dari tombol. Emblemnya bergeser
 * pelan mengikuti gulir — satu lapis kedalaman terakhir sebelum halaman
 * habis.
 */
export default function CTA({ data }: { data: CTAData }) {
  const { ref } = useScene(
    (p, el) => {
      const emblem = el.querySelector<HTMLElement>("[data-layer='emblem']")
      if (emblem) emblem.style.setProperty("--py", `${(p * -70).toFixed(1)}px`)
    },
    { mode: "through" }
  )

  return (
    <section ref={ref} id="cta" className="relative bg-ink grain overflow-hidden" aria-labelledby="cta-heading">
      {/* Emblem samar di kanan */}
      <div
        data-layer="emblem"
        aria-hidden="true"
        className="parallax-layer pointer-events-none absolute -right-40 top-1/2 -translate-y-1/2 w-[640px] h-[640px] opacity-[0.14]"
      >
        <ArcEmblem className="w-full h-full" tone="paper" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-20 md:py-28">
        <Reveal className="max-w-2xl">
          <span className="eyebrow eyebrow-on-dark mb-5">Langkah berikutnya</span>
          <h2
            id="cta-heading"
            className="display t-hero text-paper max-w-[18ch] mt-5"
          >
            {data.title}
          </h2>
          <hr className="brass-rule-dark max-w-[180px] mt-7 mb-6" />
          <p className="text-[14.5px] md:text-[16px] leading-[1.7] text-paper/60 max-w-[52ch]">
            {data.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-9 md:mt-10">
            <Link
              href={data.buttonHref}
              className="group inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-xl text-[14.5px] font-semibold bg-accent-brand text-white hover:bg-[#94471f] transition-[background-color,transform,box-shadow] duration-200 active:translate-y-px w-full sm:w-auto shadow-[0_1px_2px_rgba(0,0,0,0.18)] hover:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)]"
            >
              {data.buttonText}
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-xl text-[14.5px] font-semibold border border-brass/40 text-paper hover:bg-brass/10 hover:border-brass/60 transition-colors active:translate-y-px w-full sm:w-auto"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              Kirim email
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
