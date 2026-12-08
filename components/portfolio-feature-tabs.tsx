"use client"

import { useState } from "react"
import { CheckCircle2, Cpu } from "lucide-react"

interface Props {
  features: string[]
  techStack: string[]
  /** Warna departemen. Dipakai sebagai GARIS dan TINT saja, bukan warna teks:
      sebagian warna departemen gagal kontras bila dipakai menulis di latar
      terang (accent-brand mentah 2.79:1). Teks selalu memakai warna palet. */
  accent: string
}

/**
 * FeatureTabs: daftar fitur dan teknologi sebuah proyek, dipisah dua tab.
 *
 * Warna departemen hanya muncul pada garis bawah tab aktif, tint lingkaran
 * ikon, dan warna ikonnya. Label tab dan isi daftar memakai navy, sehingga
 * kontrasnya tetap lolos berapa pun warna departemennya.
 */
/**
 * Tarik warna departemen ke arah terang sampai ikonnya terbaca di atas panel
 * gelap. Beberapa warna departemen hanya 2:1 terhadap ink.
 */
function warnaIkon(hex: string): string {
  const m = hex.replace("#", "")
  if (m.length !== 6) return "#e3a17a"
  const asal = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16))
  const sasaran = [243, 238, 229]
  const lum = (c: number[]) => {
    const f = (v: number) => {
      v /= 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
  }
  for (let t = 0; t <= 1.001; t += 0.1) {
    const campur = asal.map((v, i) => Math.round(v + (sasaran[i] - v) * t))
    if (lum(campur) >= 0.42) {
      return `rgb(${campur.join(",")})`
    }
  }
  return "#f3eee5"
}

export default function FeatureTabs({ features, techStack, accent }: Props) {
  const tabs = [
    ...(features.length > 0 ? [{ id: "features", label: "Fitur" }] : []),
    ...(techStack.length > 0 ? [{ id: "tech", label: "Teknologi" }] : []),
  ]

  const [active, setActive] = useState(tabs[0]?.id ?? "features")

  if (tabs.length === 0) return null

  const ikonWarna = warnaIkon(accent)

  return (
    <div>
      {/* Tab: label selalu navy, penanda aktif adalah garis bawah berwarna
          departemen. Menandai posisi dengan garis lebih jelas daripada
          mengubah warna teks, dan tidak mengorbankan kontras. */}
      <div className="flex gap-1 border-b border-line-dark mb-6" role="tablist">
        {tabs.map((tab) => {
          const aktif = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setActive(tab.id)}
              className={`relative min-h-[44px] px-5 md:px-7 py-3 font-bold text-[13.5px] md:text-sm transition-colors duration-200 ${
                aktif ? "text-paper" : "text-muted-dark hover:text-paper"
              }`}
            >
              {tab.label}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t transition-transform duration-300"
                style={{
                  backgroundColor: accent,
                  transform: aktif ? "scaleX(1)" : "scaleX(0)",
                  transformOrigin: "left",
                }}
              />
            </button>
          )
        })}
      </div>

      {/* Isi: satu komponen untuk kedua tab supaya tidak ada kode kembar. */}
      {tabs.map((tab) => {
        if (active !== tab.id) return null
        const items = tab.id === "features" ? features : techStack
        const Ikon = tab.id === "features" ? CheckCircle2 : Cpu
        return (
          <div key={tab.id} className="flex flex-col gap-2.5 animate-fade-in">
            {items.map((item, i) => (
              <div
                key={i}
                // Kartu item tab: efek sorot disamakan dengan kartu lain.
                className="kartu-sorot flex items-center gap-3.5 rounded-xl px-4 md:px-5 py-3.5 md:py-4 bg-ink-700 border border-line-dark hover:border-accent-brand/40 transition-colors duration-150"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${accent}1f` }}
                >
                  <Ikon size={15} style={{ color: ikonWarna }} aria-hidden="true" />
                </div>
                <span className="text-paper font-medium text-[13px] md:text-[14.5px] leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
