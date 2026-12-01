"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import Reveal from "@/components/reveal"

/**
 * Services: satu pintu menuju halaman layanan.
 *
 * Sebelumnya section ini menampilkan dua kartu terpisah (satu per bidang),
 * masing-masing dengan tautannya sendiri. Akibatnya beranda lebih dulu meminta
 * pengunjung memilih, padahal semua layanan ada di satu halaman yang sama.
 *
 * Sekarang satu blok, satu tautan langsung ke /services. Dua layanan tetap
 * disebut, tapi sebagai keterangan di dalam satu blok, bukan dua pintu.
 *
 * Section ini sengaja tenang: tanpa parallax, pin, atau gerak gulir. Ia dibaca
 * untuk memutuskan, jadi yang dibutuhkan ringkasan yang bisa dipindai cepat.
 */
export default function Services() {
  return (
    <section id="layanan" className="relative border-y border-paper-line bg-white" aria-labelledby="layanan-heading">
      <div className="rule-ticks" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <span className="eyebrow mb-4">Layanan</span>
              <h2
                id="layanan-heading"
                className="display mt-4 max-w-[18ch] text-[32px] text-ink sm:text-[44px] lg:text-[52px]"
              >
                Satu tim untuk <span className="display-dim">IT dan pemetaan</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[14.5px] leading-[1.72] text-body md:text-[15.5px]">
                Perangkat lunak, sistem informasi, peta spasial, dan dokumen
                teknik dikerjakan orang yang sama, dari perancangan sampai
                serah terima. Semua daftar dan rinciannya ada di satu halaman.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <Link href="/services" className="btn-solid w-full sm:w-auto">
                  Lihat layanan
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link href="/contact" className="btn-quiet w-full sm:w-auto">
                  Mulai diskusi
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-paper-line lg:pl-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dim">
                Yang termasuk
              </p>
              <ul className="mt-4 space-y-0">
                {[
                  "Perangkat lunak dan sistem informasi",
                  "Website, aplikasi mobile, dan backend",
                  "Pemetaan spasial dan analisis GIS",
                  "Gambar teknik dan rancang bangun",
                  "Survei lapangan dan dokumen teknis",
                ].map((item) => (
                  <li
                    key={item}
                    className="border-b border-paper-line/70 py-2.5 text-[13.5px] leading-snug text-ink/90 last:border-b-0 md:text-[14px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
