"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, Mail } from "lucide-react"
import { Band } from "@/components/band"

interface CTAData { title: string; subtitle: string; buttonText: string; buttonHref: string }

/**
 * CTA v3.0 — penutup halaman, asimetris.
 *
 * v2.0  teks dan tombol rata TENGAH di dalam panel terang.
 * v3.0  judul di kolom kiri, tombol di kolom kanan, dipisah ruang kosong.
 *       Tidak ada garis hias di tengah, tidak ada teks rata tengah.
 *
 * Alasan: seluruh halaman v3.0 memakai satu sumbu kiri. Penutup yang rata
 * tengah memaksa mata berpindah sumbu di bagian terakhir halaman — tepat di
 * titik pembaca memutuskan menghubungi atau tidak.
 *
 * Pita ini bernada gelap, bukan terang. Footer di bawahnya juga gelap, jadi
 * pemisahnya adalah garis rambut pita, bukan selisih warna. Itu konsisten
 * dengan cara seluruh halaman v3.0 memisahkan bagian.
 */
export default function CTA({ data }: { data: CTAData }) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { threshold: 0.2 })
    obs.observe(el); return () => obs.disconnect()
  }, [])

  return (
    <Band id="cta" nada="gelap" aria-labelledby="cta-heading">
      <div ref={ref} className="band-isi">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <div>
            <p className="mb-4 text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.18em] text-orange-soft">
              Mulai dari sini
            </p>
            <h2
              id="cta-heading"
 className={`max-w-[24ch] font-bold leading-[1.12] tracking-[-0.025em] text-ice transition-all duration-700 text-[length:var(--teks-judul-1)] ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: "120ms" }}
            >
              {data.title}
            </h2>
            <p
 className={`mt-5 max-w-[52ch] leading-relaxed text-ice/65 transition-all duration-700 text-[length:var(--teks-badan)] ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: "240ms" }}
            >
              {data.subtitle}
            </p>
          </div>

          <div
            className={`flex flex-col gap-2.5 transition-all duration-700 sm:flex-row lg:flex-col lg:items-stretch ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            style={{ transitionDelay: "360ms" }}
          >
            <Link href={data.buttonHref} className="btn-solid justify-center">
              {data.buttonText}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="btn-quiet justify-center">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              Kirim email
            </Link>
          </div>
        </div>
      </div>
    </Band>
  )
}
