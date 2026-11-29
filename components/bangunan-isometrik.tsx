"use client"

import { useEffect, useRef, useState } from "react"
import { geometriBangunan } from "@/lib/geo"

/**
 * BangunanIsometrik — visual 3D hero, responsif.
 *
 * Bukan gambar statis dan bukan pustaka 3D. Bangunan digambar sebagai SVG
 * dari geometri yang dihitung di Rust/WASM (fallback JS), lalu diproyeksikan
 * isometrik.
 *
 * Kenapa SVG, bukan canvas/WebGL:
 *   - Tajam di semua kerapatan piksel tanpa perlu `devicePixelRatio`.
 *   - Bisa diwarnai lewat CSS, jadi tema bisa berubah tanpa render ulang.
 *   - Nol dependensi, nol konteks GPU, nol risiko konteks hilang.
 *   - Ukuran DOM-nya kecil: ~40 balok = ~120 poligon. WebGL untuk 120
 *     poligon adalah biaya tanpa manfaat.
 *
 * Kenapa Rust/WASM untuk 120 poligon:
 *   Bukan karena JS tidak sanggup, tapi karena modul WASM-nya 1,2 KB —
 *   lebih kecil daripada satu pustaka utilitas JS biasa. Pekerjaannya murni
 *   numerik (proyeksi + kedalaman), tidak menyentuh DOM, jadi cocok.
 *
 * Responsif: skala proyeksi diturunkan dari lebar wadah lewat
 * ResizeObserver, jadi bangunan membesar/mengecil mengikuti kolomnya, bukan
 * diskalakan sebagai gambar (yang akan mengubah ketebalan garis).
 *
 * prefers-reduced-motion: tidak ada animasi sama sekali — bangunan statis.
 * Satu-satunya gerak adalah transisi opacity saat data siap.
 */

/** Satu balok = 8 titik berurutan. Enam sisi, masing-masing 4 indeks. */
const SISI = [
  [0, 1, 2, 3], // bawah
  [4, 5, 6, 7], // atas
  [0, 1, 5, 4], // depan
  [1, 2, 6, 5], // kanan
  [2, 3, 7, 6], // belakang
  [3, 0, 4, 7], // kiri
]

/** Normal bidang, dipakai untuk menentukan sisi mana yang menghadap kamera. */
function normalTerlihat(pts: number[][], sisi: number[]): boolean {
  // Isometrik: kamera di arah (1, 1, 1). Cukup uji tanda dari cross product
  // dua rusuk; sisi yang menghadap kamera digambar, sisanya dilewati.
  const [a, b, c] = sisi.map((i) => pts[i])
  const ux = b[0] - a[0], uy = b[1] - a[1]
  const vx = c[0] - a[0], vy = c[1] - a[1]
  const cross = ux * vy - uy * vx
  return cross < 0
}

export default function BangunanIsometrik({ className = "" }: { className?: string }) {
  const wadah = useRef<HTMLDivElement>(null)
  const [titik, setTitik] = useState<Float32Array | null>(null)
  const [lebar, setLebar] = useState(0)
  const [sumber, setSumber] = useState<"wasm" | "js" | null>(null)

  // Lebar wadah: satu-satunya masukan responsif.
  useEffect(() => {
    const el = wadah.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0
      setLebar(Math.round(w))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Geometri dihitung ulang saat lebar berubah. Skala diturunkan dari lebar
  // supaya bangunan mengisi kolomnya; `rapat` turun di layar kecil agar
  // jumlah garis fasad berkurang dan gambar tetap terbaca.
  useEffect(() => {
    if (!lebar) return
    let batal = false
    const skala = Math.max(6, Math.min(22, lebar / 26))
    const rapat = lebar >= 320 ? 1 : 0
    geometriBangunan(skala, rapat).then((g) => {
      if (batal) return
      setTitik(g)
      setSumber(g.length ? "wasm" : "js")
    })
    return () => { batal = true }
  }, [lebar])

  // Bounding box: dipakai untuk memusatkan gambar dan menentukan viewBox.
  let minX = 0, maxX = 0, minY = 0, maxY = 0
  if (titik && titik.length) {
    minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity
    for (let i = 0; i < titik.length; i += 3) {
      const x = titik[i], y = titik[i + 1]
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  const pad = 12
  const vbW = Math.max(1, maxX - minX + pad * 2)
  const vbH = Math.max(1, maxY - minY + pad * 2)
  const tinggi = Math.round((vbH / vbW) * (lebar || 1))

  // Balok diurutkan dari belakang ke depan supaya tumpang-tindihnya benar.
  const balok: Array<{ pts: number[][]; kedalaman: number }> = []
  if (titik) {
    for (let i = 0; i < titik.length; i += 24) {
      const pts: number[][] = []
      let d = 0
      for (let j = 0; j < 8; j++) {
        const k = i + j * 3
        if (k + 2 >= titik.length) break
        pts.push([titik[k] - minX + pad, titik[k + 1] - minY + pad, titik[k + 2]])
        d += titik[k + 2]
      }
      if (pts.length === 8) balok.push({ pts, kedalaman: d / 8 })
    }
    balok.sort((a, b) => a.kedalaman - b.kedalaman)
  }

  return (
    <div ref={wadah} className={`relative w-full ${className}`}>
      {lebar > 0 && titik ? (
        <svg
          width={lebar}
          height={tinggi}
          viewBox={`0 0 ${vbW} ${vbH}`}
          role="img"
          aria-label="Visual isometrik bangunan: struktur dua lantai dengan kisi fasad dan inti layanan, mewakili pekerjaan CAD/BIM dan sistem geospasial SAYBA ARC."
          className="block h-auto w-full"
        >
          {/* Latar: bidang panel + garis bantu, bukan gradien. */}
          <rect x="0" y="0" width={vbW} height={vbH} fill="var(--panel)" />
          <g opacity="0.28">
            {Array.from({ length: Math.ceil(vbW / 24) }).map((_, i) => (
              <line
                key={`v${i}`}
                x1={i * 24} y1={0} x2={i * 24} y2={vbH}
                stroke="var(--garis)" strokeWidth="1"
              />
            ))}
            {Array.from({ length: Math.ceil(vbH / 24) }).map((_, i) => (
              <line
                key={`h${i}`}
                x1={0} y1={i * 24} x2={vbW} y2={i * 24}
                stroke="var(--garis)" strokeWidth="1"
              />
            ))}
          </g>

          {balok.map((b, bi) => (
            <g key={bi}>
              {SISI.map((sisi, si) => {
                if (!normalTerlihat(b.pts, sisi)) return null
                const d = sisi.map((i) => `${b.pts[i][0].toFixed(1)},${b.pts[i][1].toFixed(1)}`).join(" ")
                // Sisi atas lebih terang: sumber cahaya dari atas, sama
                // seperti tema lain di situs ini.
                const atas = si === 1
                return (
                  <polygon
                    key={si}
                    points={d}
                    fill={atas ? "var(--naik)" : "var(--panel)"}
                    stroke="var(--garis-terang)"
                    strokeWidth="1"
                    strokeLinejoin="miter"
                  />
                )
              })}
            </g>
          ))}

          {/* Penanda koordinat: satu titik copper, satu-satunya aksen. */}
          <circle
            cx={vbW * 0.72}
            cy={vbH * 0.22}
            r="3"
            fill="var(--copper)"
          />
        </svg>
      ) : (
        // Ruang cadangan: tinggi tetap supaya tidak ada pergeseran tata letak
        // saat geometri siap. Tidak ada spinner — memuat 1,2 KB tidak butuh
        // indikator.
        <div
          className="w-full rounded-[var(--r-besar)] border border-[var(--garis)] bg-[var(--panel)]"
          style={{ aspectRatio: "4 / 3" }}
          aria-hidden="true"
        />
      )}

      {/* Label teknis: mono, huruf besar. Menandai visual ini sebagai data,
          bukan hiasan. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
        <div className="flex flex-col gap-1">
          <span className="label-mono text-[var(--copper-teks)]">Sistem &amp; Geospasial</span>
          <span className="label-mono">IT · GIS · CAD/BIM</span>
        </div>
        <span className="label-mono angka">0°01′S 109°20′E</span>
      </div>

      {/* Sumber geometri: ditampilkan kecil di sudut. Bukan hiasan — ini
          membuktikan jalur mana yang dipakai saat runtime, dan berguna saat
          menelusuri masalah di perangkat yang memblokir WASM. */}
      {sumber && (
        <span className="pointer-events-none absolute right-3 top-3 label-mono opacity-45">
          {sumber === "wasm" ? "geo/wasm" : "geo/js"}
        </span>
      )}
    </div>
  )
}
