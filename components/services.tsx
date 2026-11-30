"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react"
import Reveal from "@/components/reveal"
import { findDeptColor, findDeptLabel, type LayananDept } from "@/lib/layanan-config"
import type { Layanan } from "@/lib/database.types"

/**
 * Services: daftar layanan, POLOS tanpa efek gerak.
 *
 * Section ini sengaja tidak diberi parallax, pin, atau track mendatar. Ia
 * dibaca untuk memutuskan, jadi yang dibutuhkan adalah daftar yang tenang
 * dan bisa dipindai cepat.
 *
 * TANPA PENOMORAN
 *
 * Sebelumnya setiap departemen diberi nomor besar (01/02) dan setiap baris
 * lingkup kerja diberi nomor kecil. Nomor-nomor itu tidak membawa informasi
 * apa pun: tidak ada urutan yang harus dibaca berurutan, dan tidak ada
 * rujukan ke "lingkup nomor 3" di tempat lain. Yang tersisa hanya derau
 * visual yang membuat daftar terasa lebih ramai daripada isinya.
 *
 * Sekarang hierarki dibangun dari hal yang memang membedakan: nama
 * departemen yang besar, judul lingkup yang tegas, dan jarak antar kelompok.
 * Titik berwarna di kiri setiap baris tetap ada karena ia membawa keterangan
 * — warna departemen.
 */
export default function Services({
  allLayanan,
  depts,
}: {
  allLayanan: Layanan[]
  depts: LayananDept[]
}) {
  return (
    <section id="layanan" className="relative border-y border-paper-line bg-white" aria-labelledby="layanan-heading">
      {/* Garis ukur di batas atas: tanda skala tiap 64px, menggemakan
          penggaris pada emblem. Satu elemen, tanpa biaya render. */}
      <div className="rule-ticks" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <Reveal className="mb-10 md:mb-14">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4">Layanan</span>
              <h2
                id="layanan-heading"
                className="display mt-4 max-w-[17ch] text-[32px] text-ink sm:text-[44px] lg:text-[52px]"
              >
                Yang bisa <span className="display-dim">kami kerjakan</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[14px] leading-relaxed text-body md:text-[15px]">
                Setiap pekerjaan disusun per proyek: lingkup, jadwal, dan biaya
                disepakati tertulis sebelum mulai.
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
          {depts.map((dept, di) => {
            const service = allLayanan.find((l) => l.dept === dept.value)
            const accent = findDeptColor(depts, dept.value)

            return (
              <Reveal key={dept.value} delay={di * 90}>
                <article className="kartu-sorot kartu-angkat group/dept relative flex h-full flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-[border-color] duration-500 hover:border-brass/60">
                  {/* ── Kepala departemen ── */}
                  <div className="relative border-b border-paper-line px-5 py-5 md:px-7 md:py-6">
                    {/* Garis aksen kiri: muncul saat kartu disorot, menandai
                        departemen yang sedang dibaca tanpa memindahkan isi. */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 transition-transform duration-400 ease-out group-hover/dept:scale-y-100"
                      style={{ backgroundColor: accent }}
                    />
                    <div className="mb-2.5 flex items-center gap-2.5">
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full transition-transform duration-300 group-hover/dept:scale-125"
                        style={{ backgroundColor: accent }}
                        aria-hidden="true"
                      />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brand">
                        Departemen
                      </span>
                    </div>
                    <h3 className="display text-[24px] text-ink md:text-[28px]">
                      {findDeptLabel(depts, dept.value)}
                    </h3>
                    <p className="mt-2.5 max-w-[46ch] text-[13px] leading-relaxed text-body md:text-[13.5px]">
                      {dept.description}
                    </p>
                  </div>

                  {/* ── Lingkup kerja ──
                      Tanpa nomor. Setiap baris hanya titik berwarna + nama,
                      dipisah garis rambut tipis. Saat kartu disorot, titik
                      dan teks baris bergeser 2px — cukup untuk terasa hidup,
                      tidak cukup untuk mengganggu pembacaan. */}
                  <div className="flex flex-1 flex-col px-5 py-4 md:px-7 md:py-5">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-dim">
                      Lingkup kerja
                    </p>
                    <ul className="flex flex-1 flex-col">
                      {dept.scope.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-3 border-b border-paper-line/70 py-2.5 last:border-b-0"
                        >
                          <span
                            className="h-1 w-1 shrink-0 rounded-full transition-transform duration-300 group-hover/dept:translate-x-0.5"
                            style={{ backgroundColor: accent }}
                            aria-hidden="true"
                          />
                          <span className="text-[13.5px] leading-snug text-ink/90 transition-transform duration-300 group-hover/dept:translate-x-0.5 md:text-[14px]">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* ── Kaki ── */}
                  <div className="border-t border-paper-line bg-paper/60 px-5 py-3.5 md:px-7">
                    <Link
                      href={service ? `/services/${service.slug}` : "/services"}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-accent-text"
                    >
                      {service ? `Detail ${service.title}` : "Lihat layanan"}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-muted-brand transition-all duration-300 group-hover/dept:-translate-y-0.5 group-hover/dept:translate-x-0.5 group-hover/dept:text-accent-text"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              </Reveal>
            )
          })}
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
