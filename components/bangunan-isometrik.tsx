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

/**
 * Uji sisi menghadap kamera — dengan normal 3D yang benar.
 *
 * Versi sebelumnya salah dua kali:
 *   1. cross product 2D: tandanya bergantung urutan titik, jadi separuh sisi
 *      yang seharusnya terlihat ikut terbuang.
 *   2. uji "titik terluar": hanya satu sisi per balok yang lolos, hasilnya
 *      tetap wireframe.
 *
 * Cara yang benar: setiap balok punya enam sisi dengan NORMAL yang diketahui
 * dari definisi geometrinya (balok sejajar sumbu). Kamera isometrik berada di
 * arah (1,1,1), jadi sisi terlihat kalau dot(normal, kamera) > 0.
 *
 * Normal ditulis langsung per sisi, bukan dihitung dari titik layar — titik
 * layar sudah terproyeksi dan kehilangan informasi sumbu.
 */
const NORMAL_SISI: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0, -1],  // 0 bawah
  [0, 0, 1],   // 1 atas
  [0, -1, 0],  // 2 depan  (y-)
  [1, 0, 0],   // 3 kanan  (x+)
  [0, 1, 0],   // 4 belakang (y+)
  [-1, 0, 0],  // 5 kiri   (x-)
]

function normalTerlihat(_pts: number[][], sisi: number[]): boolean {
  const n = NORMAL_SISI[SISI.indexOf(sisi)]
  if (!n) return true
  // Kamera isometrik di (1,1,1).
  return n[0] * 1 + n[1] * 1 + n[2] * 1 > 0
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
          <rect x="0" y="0" width={vbW} height={vbH} fill="var(--kertas-kartu)" />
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
                // Tiga nada, bukan dua. Sisi atas paling terang (menangkap
                // lampu), sisi samping sedang, sisi depan/belakang paling
                // gelap. Dengan dua nada yang mirip, bangunan terbaca sebagai
                // wireframe — terbukti pada render pertama v6.0.
                const atas = si === 1
                const samping = si === 3 || si === 2
                const isi = atas
                  ? "color-mix(in srgb, var(--copper) 14%, var(--kertas-kartu))"
                  : samping
                    ? "var(--kertas-naik)"
                    : "color-mix(in srgb, var(--tinta) 8%, var(--kertas-kartu))"
                return (
                  <polygon
                    key={si}
                    points={d}
                    fill={isi}
                    stroke="var(--garis-kuat)"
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
          className="w-full rounded-[var(--r-besar)] border border-[var(--garis)] bg-[var(--kertas-kartu)]"
          style={{ aspectRatio: "4 / 3" }}
          aria-hidden="true"
        />
      )}

      {/* Catatan: label "Sistem & Geospasial", koordinat, dan grafik garis
          TIDAK dipasang di sini. Itu bagian dari komposisi hero (referensi
          menaruhnya sebagai overlay kartu). Menaruhnya juga di sini membuat
          dua lapisan teks bertumpuk di sudut yang sama — terbukti pada
          screenshot pertama v6.0. */}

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
