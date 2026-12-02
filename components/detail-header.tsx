"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import Container from "@/components/container"

export interface Crumb {
  label: string
  href: string
}

/**
 * DetailHeader: kepala halaman untuk semua halaman detail (Layanan, Berita,
 * Informasi, Portofolio).
 *
 * SATU TEMPAT UNTUK SEMUA DETAIL
 *
 * Sebelumnya keempat halaman menulis kepala ini sendiri-sendiri. Markup-nya
 * memang mirip, tapi yang berubah di satu halaman tidak ikut berubah di
 * halaman lain: garis ukur hanya ada di sebagian, animasi masuk hanya di
 * sebagian, dan remah roti punya jarak berbeda. Sekarang satu komponen,
 * jadi perbaikan apa pun langsung berlaku di keempatnya.
 *
 * SUSUNAN
 *
 * Remah roti, lencana kategori, judul, ringkasan, lalu baris aksi. Kolom
 * kanan (4 dari 12) diisi ringkasan — bukan dibiarkan kosong — supaya mata
 * punya tempat berhenti sebelum masuk ke isi.
 *
 * Garis ukur di kaki kepala menggemakan penggaris pada emblem, sama seperti
 * batas section di beranda dan kepala halaman daftar.
 */
export default function DetailHeader({
  crumbs,
  badge,
  badgeColor,
  badgeDot = true,
  title,
  summary,
  actions,
  aside,
}: {
  crumbs: Crumb[]
  /** Lencana di atas judul: kategori, departemen, atau jenis dokumen. */
  badge?: ReactNode
  /** Warna garis dan titik lencana. */
  badgeColor?: string
  badgeDot?: boolean
  title: string
  summary?: string | null
  /** Baris tombol dan tautan di bawah ringkasan. */
  actions?: ReactNode
  /** Kolom kanan: ringkasan fakta. Disembunyikan di ponsel. */
  aside?: ReactNode
}) {
  return (
    <section className="relative border-b border-line-dark bg-ink">
      <Container size="wide" className="pb-10 pt-8 md:pb-14 md:pt-12">
        <nav
          className="animate-fade-in stagger-1 mb-6 flex flex-wrap items-center gap-1 text-[11.5px] text-muted-dark"
          aria-label="Remah roti"
        >
          {crumbs.map((c, i) => (
            <span key={c.href} className="inline-flex items-center gap-1">
              {i > 0 && (
                <ChevronRight className="h-3 w-3 shrink-0 text-paper-line" aria-hidden="true" />
              )}
              {i === crumbs.length - 1 ? (
                <span aria-current="page" className="text-paper">{c.label}</span>
              ) : (
                <Link href={c.href} className="link-underline transition-colors hover:text-paper">
                  {c.label}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-8">
            {badge && (
              <span
                className="animate-fade-in stagger-2 inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-paper"
                style={badgeColor ? { borderColor: badgeColor } : undefined}
              >
                {badgeDot && (
                  <span
                    className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: badgeColor }}
                    aria-hidden="true"
                  />
                )}
                {badge}
              </span>
            )}

            <h1 className="display animate-mask-in stagger-2 mt-4 max-w-[26ch] t-page text-paper">
              {title}
            </h1>

            {summary && (
              <p className="animate-fade-in-up stagger-3 mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-body-dark md:text-[16.5px]">
                {summary}
              </p>
            )}

            {actions && (
              <div className="animate-fade-in stagger-4 mt-6 flex flex-wrap items-center gap-2.5 border-t border-line-dark pt-4">
                {actions}
              </div>
            )}
          </div>

          {aside && (
            <div className="hidden lg:col-span-4 lg:block">
              <div className="animate-fade-in stagger-3">{aside}</div>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
