"use client"

import Link from "next/link"
import { ArrowRight, Check, FileText } from "lucide-react"
import Reveal from "@/components/reveal"
import type { LayananDept } from "@/lib/layanan-config"

/**
 * Services: ringkasan dua lingkup kerja di beranda.
 *
 * Section ini sengaja tenang: tanpa parallax, pin, atau gerak gulir. Ia dibaca
 * untuk memutuskan, jadi yang dibutuhkan daftar yang bisa dipindai cepat.
 *
 * SATU HAL, DUA LINGKUP
 *
 * Dulu section ini menampilkan kartu per departemen, masing-masing menuju
 * halaman layanan tersendiri. Sekarang layanan adalah satu halaman dengan dua
 * lingkup. Di sini yang ditampilkan hanya ringkasannya: IT dan Pemetaan,
 * masing-masing dengan beberapa contoh pekerjaan. Tidak ada istilah departemen.
 */
export default function Services({ depts }: { depts: LayananDept[] }) {
  return (
    <section id="layanan" className="relative border-y border-paper-line bg-white" aria-labelledby="layanan-heading">
      <div className="rule-ticks" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <Reveal className="mb-10 md:mb-14">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4">Jasa</span>
              <h2
                id="layanan-heading"
                className="display mt-4 max-w-[18ch] text-[32px] text-ink sm:text-[44px] lg:text-[52px]"
              >
                Satu meja kerja, <span className="display-dim">semua jasa</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[14px] leading-relaxed text-body md:text-[15px]">
                Perangkat lunak, sistem informasi, peta spasial, dan dokumen
                teknik. Dikerjakan satu tim, dari perancangan sampai serah
                terima.
              </p>
            </div>
            <Link
              href="/services"
              className="group link-underline inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start text-[13px] font-semibold text-ink transition-colors hover:text-accent-text md:self-auto"
            >
              Semua layanan
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          {depts.map((dept, di) => (
            <Reveal key={dept.value} delay={di * 90}>
              <article className="kartu-sorot kartu-angkat group/scope relative flex h-full flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-[border-color] duration-500 hover:border-brass/60">
                <div className="relative border-b border-paper-line px-5 py-5 md:px-7 md:py-6">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 transition-transform duration-400 ease-out group-hover/scope:scale-y-100"
                    style={{ backgroundColor: dept.color }}
                  />
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full transition-transform duration-300 group-hover/scope:scale-125"
                      style={{ backgroundColor: dept.color }}
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brand">
                      Jasa
                    </span>
                  </div>
                  <h3 className="display text-[24px] text-ink md:text-[28px]">{dept.label}</h3>
                  <p className="mt-2.5 max-w-[46ch] text-[13px] leading-relaxed text-body md:text-[13.5px]">
                    {dept.description}
                  </p>
                </div>

                <div className="flex flex-1 flex-col px-5 py-4 md:px-7 md:py-5">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-dim">
                    Contoh pekerjaan
                  </p>
                  <ul className="flex flex-1 flex-col">
                    {dept.scope.slice(0, 4).map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 border-b border-paper-line/70 py-2.5 last:border-b-0"
                      >
                        <Check
                          className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/scope:translate-x-0.5"
                          style={{ color: dept.color }}
                          aria-hidden="true"
                        />
                        <span className="text-[13.5px] leading-snug text-ink/90 transition-transform duration-300 group-hover/scope:translate-x-0.5 md:text-[14px]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-paper-line bg-paper/60 px-5 py-3.5 md:px-7">
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-accent-text"
                  >
                    Lihat jasa
                    <ArrowRight
                      className="h-3.5 w-3.5 text-muted-brand transition-all duration-300 group-hover/scope:translate-x-0.5 group-hover/scope:text-accent-text"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* ── Penutup ── */}
        <Reveal delay={180}>
          <div className="mt-8 flex flex-col gap-4 rounded-xl border border-paper-line bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:mt-10 md:px-6 md:py-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brass/40 text-brass-deep sm:flex">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="max-w-lg text-[13px] leading-relaxed text-body md:text-[13.5px]">
                Belum yakin lingkupnya? Kirim kebutuhan Anda, kami susun
                Kerangka Acuan Kerja beserta rincian biaya.
              </p>
            </div>
            <Link href="/contact" className="btn-solid w-full shrink-0 sm:w-auto">
              Minta penawaran
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
