"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Section, SectionHead, AksiTautan } from "@/components/band"
import ServiceCard, { gdriveToImg } from "@/components/service-card"
import CarouselGulir from "@/components/carousel-gulir"
import { findDeptColor, findDeptLabel, type LayananDept } from "@/lib/layanan-config"
import type { Layanan } from "@/lib/database.types"

/**
 * Layanan — struktur persis referensi (code.html baris 126-215).
 *
 * Referensi menampilkan DUA kartu besar bertumpuk, bukan carousel:
 *   grid 12 kolom per kartu, gambar 5 kolom di kiri (min-h 260px),
 *   isi 7 kolom di kanan dengan label "01 · SOFTWARE & CLOUD" + dept,
 *   judul, deskripsi, tiga chip spesialisasi, dan tautan "PELAJARI LAYANAN".
 *
 * v5.0 memakai carousel kartu ramping — itu menyimpang dari referensi.
 * v6.0 kembali ke bentuk referensi, tapi tetap memakai data layanan yang
 * sudah ada (unggulan dari admin) dan tetap mendukung lebih dari dua item:
 * dua kartu pertama tampil besar, sisanya dalam carousel ramping di bawah.
 *
 * Kalau layanan yang ditandai unggulan kurang dari dua, seluruh layanan
 * dipakai supaya section tidak kosong.
 */
export default function Services({
  allLayanan,
  depts,
}: {
  allLayanan: Layanan[]
  depts: LayananDept[]
}) {
  const unggulan = allLayanan.filter((l) => l.featured_order !== null)
  const items = unggulan.length > 0 ? unggulan : allLayanan
  const utama = items.slice(0, 2)
  const sisa = items.slice(2)

  return (
    <Section id="layanan" labelledBy="layanan-heading">
      <SectionHead
        nomor="01"
        label="Layanan Utama"
        judul="Konsultansi & Rekayasa Terpadu"
        keterangan="Dua bidang spesialisasi kami untuk menghasilkan output teknis akurat dan berstandar industri."
        id="layanan-heading"
        aksi={<AksiTautan href="/services">Lihat Seluruh Layanan</AksiTautan>}
      />

      <div className="flex flex-col gap-6">
        {utama.map((item, i) => {
          const accent = findDeptColor(depts, item.dept)
          const deptLabel = findDeptLabel(depts, item.dept)
          const nomor = String(i + 1).padStart(2, "0")
          const ringkas = (item.description ?? "")
            .replace(/[#*_>`]/g, "")
            .split(/\n+/)
            .find((s) => s.trim().length > 20) ?? ""

          return (
            <Link
              key={item.id}
              href={`/services/${item.slug}`}
              className="group grid grid-cols-1 overflow-hidden rounded-[var(--r-besar)] border transition-colors md:grid-cols-12"
              style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-naik)" }}
            >
              {/* Visual 5 kolom kiri. */}
              <div
                className="service-visual relative min-h-[220px] overflow-hidden border-b md:col-span-5 md:min-h-[260px] md:border-b-0 md:border-r"
                style={{ backgroundColor: "var(--kertas-kartu)", borderColor: "var(--garis)" }}
              >
                <ServiceVisual item={item} accent={accent} />
              </div>

              {/* Isi 7 kolom kanan. */}
              <div className="flex flex-col justify-between gap-4 p-6 md:col-span-7 md:p-10">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-mono uppercase tracking-wider" style={{ color: "var(--copper-teks)" }}>
                      {nomor} — {deptLabel ?? "Layanan"}
                    </span>
                    {deptLabel && (
                      <span className="label-mono uppercase tracking-wider">{deptLabel}</span>
                    )}
                  </div>

                  <h3 className="text-[1.125rem] font-semibold leading-[1.3] tracking-tight text-[var(--tinta)] transition-colors group-hover:text-[var(--copper-teks)] md:text-[1.375rem]">
                    {item.title}
                  </h3>

                  {ringkas && (
                    <p className="text-[length:var(--teks-badan)] leading-relaxed text-[var(--tinta-redup)]">
                      {ringkas}
                    </p>
                  )}

                  {(item as Layanan & { tags?: string[] | null }).tags && (item as Layanan & { tags?: string[] | null }).tags!.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(item as Layanan & { tags?: string[] | null }).tags!.slice(0, 3).map((tag, ti) => (
                        <span key={tag} className="flex items-center gap-2">
                          {ti > 0 && <span className="text-[0.75rem] text-[var(--tinta-hantu)]" aria-hidden="true">·</span>}
                          <span
                            className="rounded-[var(--r-kecil)] border px-2 py-0.5 text-[0.75rem] text-[var(--tinta)]"
                            style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas-kartu)" }}
                          >
                            {tag}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-1">
                  <span
                    className="label-mono inline-flex items-center gap-1.5 uppercase tracking-wider transition-colors group-hover:text-[var(--tinta)]"
                    style={{ color: "var(--copper-teks)" }}
                  >
                    Pelajari Layanan
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Sisa layanan (kalau ada lebih dari dua): carousel ramping. */}
      {sisa.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-center gap-2.5">
            <h3 className="text-[0.9375rem] font-semibold text-[var(--tinta)]">Layanan lainnya</h3>
            <span className="label-mono angka rounded-[var(--r-kecil)] px-2 py-0.5" style={{ backgroundColor: "var(--kertas-naik)" }}>
              {sisa.length}
            </span>
          </div>
          <CarouselGulir jumlah={sisa.length} minItem={2} label="Layanan lainnya">
            {sisa.map((item) => (
              <div key={item.id} data-item>
                <ServiceCard
                  item={item}
                  accent={findDeptColor(depts, item.dept)}
                  deptLabel={findDeptLabel(depts, item.dept)}
                />
              </div>
            ))}
          </CarouselGulir>
        </div>
      )}

      <div className="mt-8 flex flex-col justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center" style={{ borderColor: "var(--garis)" }}>
        <p className="max-w-lg text-[length:var(--teks-badan)] leading-relaxed text-[var(--tinta-redup)]">
          Belum yakin lingkupnya? Kirim kebutuhan Anda, kami susun Kerangka Acuan Kerja
          beserta rincian biaya.
        </p>
        <Link href="/contact" className="btn-utama w-full shrink-0 sm:w-auto">
          Minta penawaran
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  )
}

/**
 * Visual kartu layanan. Kalau layanan punya gambar, pakai gambarnya.
 * Kalau tidak, pakai pola garis teknik — bukan kotak kosong bertuliskan "img".
 */
/**
 * Pasangan gambar per mode.
 *
 * Aset gelap dipakai di mode gelap; aset terang (gambar garis di atas kertas)
 * di mode terang. Satu aset gelap di kedua mode membuat kartu terbaca sebagai
 * lubang hitam di tengah halaman terang — terlihat pada render v7.0 pertama.
 *
 * Pemetaan lewat nama berkas, bukan kolom baru di basis data: menambah kolom
 * `image_url_light` berarti migrasi skema untuk hasil yang bisa dicapai
 * dengan konvensi nama.
 */
const PASANGAN_TERANG: Record<string, string> = {
  "/layanan-it-bim.webp": "/layanan-it-bim-light.webp",
  "/layanan-eng-survey.webp": "/layanan-eng-light.webp",
}

function ServiceVisual({ item, accent }: { item: Layanan; accent?: string }) {
  // Lewat modul bersama: URL Drive/Google → proxy same-origin, dan path
  // gambar contoh lama dianggap "belum ada gambar".
  const src = gdriveToImg(item.image_url)
  const terang = src ? PASANGAN_TERANG[src] : undefined

  if (src) {
    // Dua <img>, satu disembunyikan per mode lewat CSS. Mengganti `src`
    // dengan JavaScript akan berkedip saat tema berganti dan menyebabkan
    // ketidakcocokan hidrasi.
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          loading="lazy"
          className="service-img-gelap h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {terang && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={terang}
            alt=""
            loading="lazy"
            className="service-img-terang absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </>
    )
  }
  return (
    <div className="relative h-full w-full" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(243,244,246,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,244,246,0.055) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(60% 50% at 30% 20%, ${accent ?? "var(--copper)"}22, transparent 70%)`,
        }}
      />
      <span className="absolute bottom-4 left-4 label-mono" style={{ color: "var(--tinta-hantu)" }}>
        CAD/BIM
      </span>
    </div>
  )
}
