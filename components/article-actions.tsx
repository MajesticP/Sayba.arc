"use client"

import { useEffect, useState } from "react"
import { Bookmark, Eye, Heart, Share2 } from "lucide-react"
import ClickSpark from "@/components/click-spark"

type Kunci = "simpan" | "suka" | "bagikan"

const bacaAktif = (k: string, url: string) => {
  try {
    return localStorage.getItem(`sayba:aktif:${k}:${url}`) === "1"
  } catch {
    return false
  }
}

const simpanAktif = (k: string, url: string, nilai: boolean) => {
  try {
    if (nilai) localStorage.setItem(`sayba:aktif:${k}:${url}`, "1")
    else localStorage.removeItem(`sayba:aktif:${k}:${url}`)
  } catch {}
}

/**
 * Aksi artikel: simpan, suka, share, dan jumlah dibaca.
 *
 * Hitungan disimpan di server (tabel interaksi_artikel) sehingga angka sama
 * untuk semua pembaca. Status aktif per pembaca tetap dicatat di peramban
 * supaya satu orang tidak menambah hitungan berkali-kali.
 */
export default function ArticleActions({
  title,
  url,
  jenis,
  slug,
  views = 0,
}: {
  title: string
  url: string
  jenis: "berita" | "informasi"
  slug: string
  views?: number
}) {
  const [simpan, setSimpan] = useState(false)
  const [suka, setSuka] = useState(false)
  const [jumlah, setJumlah] = useState<Record<Kunci, number>>({ simpan: 0, suka: 0, bagikan: 0 })
  const [jumlahViews, setJumlahViews] = useState(views)
  const [statusShare, setStatusShare] = useState<"idle" | "ok" | "gagal">("idle")

  const ambil = async () => {
    try {
      const res = await fetch(`/api/interaksi?jenis=${jenis}&slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
      if (!res.ok) return
      const d = await res.json()
      setJumlah({ simpan: Number(d.simpan) || 0, suka: Number(d.suka) || 0, bagikan: Number(d.bagikan) || 0 })
      setJumlahViews(Number(d.views) || 0)
    } catch {}
  }

  useEffect(() => {
    setSimpan(bacaAktif("simpan", url))
    setSuka(bacaAktif("suka", url))
    ambil()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  const kirim = async (aksi: Kunci, delta: number) => {
    try {
      const res = await fetch("/api/interaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jenis, slug, aksi, delta }),
      })
      if (!res.ok) return null
      const d = await res.json()
      setJumlah({ simpan: Number(d.simpan) || 0, suka: Number(d.suka) || 0, bagikan: Number(d.bagikan) || 0 })
      setJumlahViews(Number(d.views) || 0)
      return d
    } catch {
      return null
    }
  }

  const toggle = (k: "simpan" | "suka") => {
    const sekarang = k === "simpan" ? simpan : suka
    const setAktif = k === "simpan" ? setSimpan : setSuka
    const next = !sekarang
    setAktif(next)
    simpanAktif(k, url, next)
    setJumlah((prev) => ({ ...prev, [k]: Math.max(0, prev[k] + (next ? 1 : -1)) }))
    kirim(k, next ? 1 : -1)
  }

  const bagikan = async () => {
    const tautan = url.startsWith("http") ? url : `https://sayba.id${url}`
    setJumlah((prev) => ({ ...prev, bagikan: prev.bagikan + 1 }))
    kirim("bagikan", 1)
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

        <button type="button" onClick={bagikan} aria-label={`Bagikan artikel, ${jumlah.bagikan} kali dibagikan`} className={dasar}>
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusShare === "ok" ? "Terbagi" : statusShare === "gagal" ? "Gagal" : "Share"}</span>
          <span className={`${angka} ${statusShare === "ok" ? "text-accent-text" : ""}`}>{jumlah.bagikan}</span>
        </button>

        <span
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-line-dark bg-ink-800 px-2 text-[11px] font-semibold text-muted-dark sm:flex-none sm:gap-2 sm:px-3.5 sm:text-[12.5px]"
          aria-label={`${jumlahViews.toLocaleString("id-ID")} kali dibaca`}
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Dibaca</span>
          <span className={angka}>{jumlahViews.toLocaleString("id-ID")}</span>
        </span>
      </div>
    </ClickSpark>
  )
}
