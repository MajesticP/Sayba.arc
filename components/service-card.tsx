"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight } from "lucide-react"
import TiltCard from "@/components/tilt-card"
import { isGambarContoh } from "@/lib/image-path"
import { gambarAman } from "@/lib/gambar"
import type { Layanan } from "@/lib/database.types"

/**
 * ServiceCard: kartu layanan memanjang, dipakai BERSAMA oleh beranda dan
 * halaman Layanan.
 *
 * Ini satu-satunya definisi bentuk kartu layanan di seluruh situs. Sebelumnya
 * beranda dan halaman Layanan punya kartunya masing-masing, dan keduanya
 * pelan-pelan berbeda ukuran. Dengan satu komponen, perbedaan itu mustahil
 * terjadi lagi: ubah di sini, kedua halaman ikut berubah.
 *
 * Tinggi kartu diambil dari `--kartu-h` di globals.css, bukan angka di dalam
 * komponen. Carousel di beranda memakai variabel yang sama untuk menghitung
 * tinggi jendelanya, jadi jendela selalu pas berisi tepat dua kartu.
 *
 * Isi kartu sengaja ramping: gambar 1:1 di kiri, judul satu baris, keterangan
 * satu baris, panah di kanan.
 *
 * Lencana departemen ditampilkan sebagai baris kecil DI ATAS judul. Dulu
 * departemen terbaca dari judul kolom di atas daftar, karena daftarnya memang
 * dipisah per departemen. Sekarang daftarnya satu, jadi tanpa lencana ini
 * pembaca kehilangan keterangan bidang tiap layanan. Lencananya setinggi
 * barisnya sendiri dan teksnya satu baris, jadi tinggi kartu tetap sama untuk
 * semua item dan jendela carousel tetap pas berisi dua kartu.
 */

/** Gambar kartu → URL yang pasti bisa ditampilkan, lewat modul bersama. */
export function gdriveToImg(url: string | null): string | null {
  // Path gambar contoh dari versi lama diperlakukan sebagai "belum ada gambar".
  if (url && isGambarContoh(url)) return null
  return gambarAman(url)
}

export default function ServiceCard({
  item,
  /** Aksen warna departemen, dipakai sebagai garis tepi kiri dan titik lencana. */
  accent,
  /** Nama departemen untuk lencana di atas judul. Kosong = lencana tidak tampil. */
  deptLabel,
}: {
  item: Layanan
  accent?: string
  deptLabel?: string
}) {
  // `gagal` menangani berkas yang tautannya ada di database tapi filenya
  // sudah tidak ada di storage (404). Tanpa ini, browser menampilkan ikon
  // gambar rusak — dan itu terbaca sebagai situs yang belum selesai.
  const [gagal, setGagal] = useState(false)
  const img = gagal ? null : gdriveToImg(item.image_url)

  return (
    // Efek kartu disamakan dengan kartu Informasi dan Berita: sorot kursor
    // (.kartu-sorot) plus kemiringan mengikuti kursor (TiltCard). Sebelumnya
    // kartu layanan hanya punya sorot, jadi di beranda terasa berbeda padahal
    // sederajat.
    <TiltCard max={4} lift={3}>
      <Link
        href={`/services/${item.slug}`}
        className="kartu-sorot kartu-angkat kartu-putih group flex flex-row items-stretch overflow-hidden hover:border-accent-brand transition-all duration-200"
        style={{ height: "var(--kartu-h)" }}
      >
        {/* Garis aksen departemen di tepi kiri. Tipis saja: penanda, bukan hiasan. */}
        {accent && <span className="w-1 shrink-0" style={{ backgroundColor: accent }} aria-hidden="true" />}

        {/* Foto 1:1 di kiri, setinggi kartu. */}
        <div className="relative aspect-square shrink-0 self-stretch bg-paper-dim overflow-hidden">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt=""
              loading="lazy"
              onError={() => setGagal(true)}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            /* Tanpa foto: bidang porselen dengan monogram huruf pertama.
               Ikon gambar kosong terbaca sebagai "gambar rusak"; huruf
               terbaca sebagai penanda yang disengaja. */
            <>
              <span className="cutting-grid absolute inset-0" aria-hidden="true" />
              <span className="absolute inset-0 flex items-center justify-center text-[18px] font-semibold text-ink/25 select-none" aria-hidden="true">
                {(item.title || "·").charAt(0)}
              </span>
            </>
          )}
        </div>

        {/* Isi: lencana departemen, judul, keterangan. Masing-masing satu baris
            supaya tinggi kartu identik untuk semua item. */}
        <div className="flex flex-col justify-center flex-1 min-w-0 px-3.5 md:px-4 py-2.5">
          {deptLabel && (
            <span className="flex items-center gap-1.5 mb-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: accent ?? "#6b6660" }}
                aria-hidden="true"
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-brand truncate">
                {deptLabel}
              </span>
            </span>
          )}
          <h3 className="text-[14px] md:text-[15.5px] font-bold text-ink leading-snug group-hover:text-accent-text transition-colors line-clamp-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[12px] md:text-[13px] text-muted-brand leading-snug line-clamp-1 mt-0.5">
              {item.description}
            </p>
          )}
        </div>

        <span className="flex items-center pr-3.5 md:pr-4 shrink-0">
          <ArrowRight
            className="w-4 h-4 text-muted-brand group-hover:text-accent-text group-hover:translate-x-0.5 transition-all"
            aria-hidden="true"
          />
        </span>
      </Link>
    </TiltCard>
  )
}
