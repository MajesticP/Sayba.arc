"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import GridMotion from "@/components/grid-motion"
import CardSwap from "@/components/card-swap"
import LogoLoop from "@/components/logo-loop"
import { isGambarContoh } from "@/lib/image-path"
import type { PromoBanner, LogoLoopItem } from "@/lib/database.types"

interface HeroData {
  title: string
  subtitle: string
  badge?: string
  accentPhrase?: string
  facts?: Array<{ value: string; label: string }>
}

function gambar(url: string): string {
  if (!url || isGambarContoh(url)) return ""
  const file = url.match(/\/d\/([\w-]+)/)
  if (file) return `/api/gdrive-img?id=${file[1]}`
  const id = url.match(/[?&]id=([\w-]+)/)
  if (id) return `/api/gdrive-img?id=${id[1]}`
  return url
}

/**
 * Hero: teks di kiri, tumpukan kartu produk di kanan, dinding gambar
 * bergerak di belakang.
 *
 * Latar memakai GridMotion: baris gambar menggeser pelan dengan arah
 * bergantian, dengan tabir gelap di kiri agar teks terbaca.
 *
 * Kartu produk di kanan memakai CardSwap: kartu depan berganti otomatis tiap
 * beberapa detik, bisa diseret, dan berhenti saat kursor di atasnya.
 *
 * Tanpa pin dan tanpa WebGL.
 */
const MITRA_WARNA = ["#e3a17a", "#c2703f", "#d4b483", "#9fbfa8", "#c9a0a8", "#b9a48f"]

export default function Hero({ data, items, logos = [] }: { data: HeroData; items: PromoBanner[]; logos?: LogoLoopItem[] }) {
  const [ringan, setRingan] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const up = () => setRingan(mq.matches)
    up()
    mq.addEventListener("change", up)
    return () => mq.removeEventListener("change", up)
  }, [])

  const words = data.title.trim().split(/\s+/)
  const cut = Math.ceil(words.length * 0.55)
  const barisSatu = words.slice(0, cut).join(" ")
  const barisDua = words.slice(cut).join(" ")

  const sah = items.filter((it) => gambar(it.image_url) !== "")
  const urls = sah.map((it) => gambar(it.image_url))

  return (
    <section
      id="beranda"
      className="grain relative overflow-hidden bg-ink"
      aria-labelledby="hero-heading"
    >
      {/* Latar: dinding gambar bergerak. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {urls.length > 0 && (
          <div className="absolute inset-0">
            <GridMotion
              items={urls}
              rows={3}
              aspectRatio={1.2}
              gap={18}
              radius={10}
              angle={-8}
              tilt={0}
              speed={14}
              direction="alternate"
              parallax={0}
              spotlight={0}
            />
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(26,25,23,0.95) 0%, rgba(26,25,23,0.9) 34%, rgba(26,25,23,0.6) 58%, rgba(26,25,23,0.22) 80%, rgba(26,25,23,0.08) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(26,25,23,0.92) 0%, rgba(26,25,23,0.78) 55%, rgba(26,25,23,0.5) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40"
          style={{ background: "linear-gradient(to top, rgba(26,25,23,0.85), transparent)" }}
        />
      </div>

      <div className={`relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 px-5 pb-16 pt-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8 lg:pb-10 lg:pt-[8.5rem] min-h-[100svh]`}>
        {/* Kiri: teks */}
        <div className="lg:pr-2">
          {data.badge && (
            <p className="animate-fade-in stagger-1 mb-6 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#e3a17a]">
              {data.badge}
            </p>
          )}

          <h1 id="hero-heading" className="display t-hero max-w-[19ch] text-paper">
            <span className="animate-mask-in stagger-2 block font-semibold">{barisSatu}</span>
            {barisDua && (
              <span className="display-dim animate-mask-in stagger-3 block">
                {data.accentPhrase && barisDua.includes(data.accentPhrase) ? (
                  <>
                    {barisDua.replace(data.accentPhrase, "").trim()}{" "}
                    <span className="text-[#e3a17a]">{data.accentPhrase}</span>
                  </>
                ) : (
                  barisDua
                )}
              </span>
            )}
          </h1>

          <p className="animate-fade-in-up stagger-4 mt-6 max-w-[46ch] text-[14.5px] leading-[1.72] text-paper/70 md:text-[16px]">
            {data.subtitle}
          </p>

          <div className="animate-fade-in-up stagger-5 mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/services"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-accent-brand px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#94471f]"
            >
              Lihat layanan
            </Link>
            <Link
              href="/contact"
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-semibold text-paper transition-colors hover:text-accent-text"
            >
              Mulai diskusi
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          {data.facts && data.facts.length > 0 && (
            <p className="animate-fade-in-up stagger-6 mt-7 text-[11px] font-medium uppercase tracking-[0.14em] text-paper/45">
              {data.facts.map((f) => `${f.value} ${f.label}`).join(" · ")}
            </p>
          )}

          {logos.length > 0 && (
            <div className="animate-fade-in-up stagger-6 mt-9 max-w-[360px]">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/40">
                Partnership
              </p>
              <LogoLoop
                logos={logos.map((l, i) => ({
                  src: gambar(l.image_url) || l.image_url,
                  alt: l.name,
                  title: l.name,
                  href: l.href ?? undefined,
                  hoverColor: MITRA_WARNA[i % MITRA_WARNA.length],
                }))}
                speed={26}
                direction="left"
                logoHeight={30}
                gap={36}
                labels="below"
                focus={0}
                magnify={0}
                muted={0.6}
                step
                hoverSpeed={0}
                draggable
                fadeOut
                fadeOutWidth={0.29}
                ariaLabel="Partnership SAYBA ARC"
              />
            </div>
          )}
        </div>

        {/* Kanan: tumpukan kartu produk */}
        {sah.length > 0 && (
          <div className="relative h-[380px] w-full sm:h-[480px]">
            <CardSwap
              items={sah.map((it) => ({
                title: it.title ?? it.eyebrow ?? "",
                image: gambar(it.image_url),
                alt: it.alt,
                href: it.cta_href || "/services",
                cta: it.cta_text || "Lihat",
              }))}
              width={ringan ? 344 : 560}
              height={ringan ? 215 : 350}
              cardDistance={0}
              verticalDistance={ringan ? 32 : 42}
              depth={5}
              skewAmount={0}
              visibleCards={3}
              delay={4000}
              autoplay
              pauseOnHover
              draggable
              speed={0.6}
              bounce={0.75}
              parallax={1}
              hoverSpread={0.4}
              dim={1}
              cardRadius={6}
              intro={false}
              theme="dark"
            />
          </div>
        )}
      </div>
    </section>
  )
}
