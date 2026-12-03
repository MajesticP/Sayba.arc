"use client"

import { useEffect, useState } from "react"
import { Bookmark, Eye, Heart, Share2 } from "lucide-react"
import ClickSpark from "@/components/click-spark"

type Kunci = "simpan" | "suka" | "share"

const baca = (k: string, url: string, fallback: number) => {
  try {
    const v = localStorage.getItem(`sayba:${k}:${url}`)
    return v === null ? fallback : Number(v) || 0
  } catch {
    return fallback
  }
}

const tulis = (k: string, url: string, nilai: number) => {
  try {
    localStorage.setItem(`sayba:${k}:${url}`, String(nilai))
  } catch {}
}

/**
 * Aksi artikel: simpan, suka, share, dan jumlah dibaca.
 *
 * Hitungan aksi disimpan di peramban pembaca per artikel, jadi angka berubah
 * saat tombol ditekan dan tetap ada saat halaman dibuka lagi. Jumlah dibaca
 * diambil dari penghitung server yang sudah berjalan.
 */
export default function ArticleActions({
  title,
  url,
  views = 0,
}: {
  title: string
  url: string
  views?: number
}) {
  const [simpan, setSimpan] = useState(false)
  const [suka, setSuka] = useState(false)
  const [jumlah, setJumlah] = useState<Record<Kunci, number>>({ simpan: 0, suka: 0, share: 0 })
  const [statusShare, setStatusShare] = useState<"idle" | "ok" | "gagal">("idle")

  useEffect(() => {
    setSimpan(baca("aktif:simpan", url, 0) === 1)
    setSuka(baca("aktif:suka", url, 0) === 1)
    setJumlah({
      simpan: baca("n:simpan", url, 0),
      suka: baca("n:suka", url, 0),
      share: baca("n:share", url, 0),
    })
  }, [url])

  const ubahHitungan = (k: Kunci, delta: number) => {
    setJumlah((prev) => {
      const next = Math.max(0, prev[k] + delta)
      tulis(`n:${k}`, url, next)
      return { ...prev, [k]: next }
    })
  }

  const toggle = (k: "simpan" | "suka") => {
    const aktifSekarang = k === "simpan" ? simpan : suka
    const setAktif = k === "simpan" ? setSimpan : setSuka
    const next = !aktifSekarang
    setAktif(next)
    try {
      if (next) localStorage.setItem(`sayba:aktif:${k}:${url}`, "1")
      else localStorage.removeItem(`sayba:aktif:${k}:${url}`)
    } catch {}
    ubahHitungan(k, next ? 1 : -1)
  }

  const bagikan = async () => {
    const tautan = url.startsWith("http") ? url : `https://sayba.id${url}`
    ubahHitungan("share", 1)
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url: tautan })
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${tautan}`)}`, "_blank", "noopener,noreferrer")
      }
      setStatusShare("ok")
    } catch {
      setStatusShare("gagal")
    } finally {
      setTimeout(() => setStatusShare("idle"), 2200)
    }
  }

  const dasar =
    "inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-line-dark bg-ink-800 px-2 text-[11px] font-semibold text-paper transition-colors hover:border-accent-brand hover:text-accent-text sm:flex-none sm:gap-2 sm:px-3.5 sm:text-[12.5px]"
  const angka = "text-[11.5px] font-medium tabular-nums text-muted-dark"

  return (
    <ClickSpark
      sparkColor={["#e3a17a", "#f3eee5", "#b45a2a"]}
      shape="line"
      sparkCount={10}
      sparkSize={12}
      sparkWidth={1.6}
      sparkRadius={34}
      duration={460}
      randomness={0.35}
      glow={0.25}
      className="w-full sm:w-auto"
      style={{ height: "auto" }}
    >
      <div className="flex flex-nowrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggle("simpan")}
          aria-pressed={simpan}
          aria-label={`Simpan artikel, ${jumlah.simpan} simpanan`}
          className={`${dasar} ${simpan ? "border-accent-brand bg-accent-brand/10 text-accent-text" : ""}`}
        >
          <Bookmark className={`h-4 w-4 shrink-0 ${simpan ? "fill-current" : ""}`} aria-hidden="true" />
          <span>Simpan</span>
          <span className={`${angka} ${simpan ? "text-accent-text" : ""}`}>{jumlah.simpan}</span>
        </button>

        <button
          type="button"
          onClick={() => toggle("suka")}
          aria-pressed={suka}
          aria-label={`Sukai artikel, ${jumlah.suka} suka`}
          className={`${dasar} ${suka ? "border-[#c2703f] bg-[#c2703f]/12 text-[#e3a17a]" : ""}`}
        >
          <Heart className={`h-4 w-4 shrink-0 ${suka ? "fill-current" : ""}`} aria-hidden="true" />
          <span>Suka</span>
          <span className={`${angka} ${suka ? "text-[#e3a17a]" : ""}`}>{jumlah.suka}</span>
        </button>

        <button
          type="button"
          onClick={bagikan}
          aria-label={`Bagikan artikel, ${jumlah.share} kali dibagikan`}
          className={dasar}
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusShare === "ok" ? "Terbagi" : statusShare === "gagal" ? "Gagal" : "Share"}</span>
          <span className={`${angka} ${statusShare === "ok" ? "text-accent-text" : ""}`}>{jumlah.share}</span>
        </button>

        <span
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-line-dark bg-ink-800 px-2 text-[11px] font-semibold text-muted-dark sm:flex-none sm:gap-2 sm:px-3.5 sm:text-[12.5px]"
          aria-label={`${views.toLocaleString("id-ID")} kali dibaca`}
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Dibaca</span>
          <span className={`${angka}`}>{views.toLocaleString("id-ID")}</span>
        </span>
      </div>
    </ClickSpark>
  )
}
