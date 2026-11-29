/**
 * Geometri bangunan isometrik: Rust/WASM dengan fallback JavaScript.
 *
 * Kenapa dua jalur:
 *   - WASM 1,2 KB, nol glue. Lebih kecil dari pustaka 3D JS mana pun.
 *   - Tapi situs tidak boleh bergantung padanya. Kalau fetch gagal, CSP
 *     memblokir `wasm-unsafe-eval`, atau browser tidak mendukung, jalur JS
 *     menghasilkan geometri yang IDENTIK. Bukan versi "kurang": angka yang
 *     sama, karena rumus proyeksinya memang sama.
 *
 * Kontrak data (dipakai visual hero):
 *   Float32Array berisi titik bertiga-tiga: [x, y, kedalaman].
 *   x,y = koordinat layar (piksel, titik 0,0 di tengah).
 *   kedalaman = makin besar makin dekat kamera; dipakai untuk mengurutkan
 *   bidang dari belakang ke depan.
 */

/** Skala proyeksi isometrik: cos 30°, sin 30°. */
const C = 0.8660254
const S = 0.5

const KAPASITAS = 48 * 8 * 3

function proyeksi(x: number, y: number, z: number, skala: number): [number, number, number] {
  return [(x - y) * C * skala, (x + y) * S * skala - z * skala, x + y - z * 0.5]
}

function tambahBalok(
  out: Float32Array,
  n: number,
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  skala: number
): number {
  if (n + 8 > KAPASITAS / 3) return n
  const sudut: Array<[number, number, number]> = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ]
  for (let i = 0; i < 8; i++) {
    const [x, y, z] = sudut[i]
    const [sx, sy, d] = proyeksi(x, y, z, skala)
    const idx = (n + i) * 3
    out[idx] = sx
    out[idx + 1] = sy
    out[idx + 2] = d
  }
  return n + 8
}

/**
 * Fallback JavaScript. Harus menghasilkan angka yang sama persis dengan
 * `bangun()` di rust/src/lib.rs. Kalau salah satunya diubah, keduanya harus
 * diubah — itu sebabnya rumus dan urutan baloknya ditulis identik.
 */
export function bangunJs(skala: number, rapat: number): Float32Array {
  const out = new Float32Array(KAPASITAS)
  let n = 0

  n = tambahBalok(out, n, -2.4, -1.8, 0.0, 2.4, 1.8, 0.35, skala)
  n = tambahBalok(out, n, -2.0, -1.5, 1.6, 2.0, 1.5, 0.28, skala)

  const kolom: Array<[number, number]> = [
    [-2.2, -1.6], [2.2, -1.6], [2.2, 1.6], [-2.2, 1.6],
    [-1.85, -1.35], [1.85, -1.35], [1.85, 1.35], [-1.85, 1.35],
  ]
  for (let i = 0; i < kolom.length; i++) {
    const [cx, cy] = kolom[i]
    const z0 = i < 4 ? 0.0 : 1.6
    n = tambahBalok(out, n, cx - 0.09, cy - 0.09, z0, cx + 0.09, cy + 0.09, z0 + 1.6, skala)
  }

  if (rapat > 0) {
    for (let x = -2.1; x <= 2.1 + 1e-6; x += 0.7) {
      n = tambahBalok(out, n, x - 0.02, 1.55, 0.35, x + 0.02, 1.62, 1.55, skala)
      n = tambahBalok(out, n, x - 0.02, -1.62, 0.35, x + 0.02, -1.55, 1.55, skala)
    }
    n = tambahBalok(out, n, -2.1, -1.6, 3.2, 2.1, 1.6, 3.34, skala)
    n = tambahBalok(out, n, -0.35, -0.35, 0.35, 0.35, 0.35, 3.9, skala)
  }

  return out.subarray(0, n * 3)
}

interface WasmGeo {
  versi(): number
  bangun(skala: number, rapat: number): number
  buffer_ptr(): number
  buffer_len(): number
  memory: WebAssembly.Memory
}

let modul: Promise<WasmGeo | null> | null = null

/** Muat WASM sekali per sesi. Gagal = null, tidak pernah melempar. */
export function muatWasm(): Promise<WasmGeo | null> {
  if (modul) return modul
  modul = (async () => {
    try {
      if (typeof WebAssembly === "undefined") return null
      const res = await fetch("/sayba-geo.wasm")
      if (!res.ok) return null
      const buf = await res.arrayBuffer()
      const { instance } = await WebAssembly.instantiate(buf, {})
      const e = instance.exports as unknown as WasmGeo
      // Penjaga versi: build lama tidak pernah dipakai dengan harapan baru.
      if (typeof e.versi !== "function" || e.versi() !== 1) return null
      return e
    } catch {
      return null
    }
  })()
  return modul
}

/**
 * Ambil geometri. Jalur WASM dicoba lebih dulu; kalau tidak tersedia,
 * fallback JS langsung dipakai tanpa menunggu jaringan.
 */
export async function geometriBangunan(
  skala: number,
  rapat: number
): Promise<Float32Array> {
  const w = await muatWasm()
  if (!w) return bangunJs(skala, rapat)
  const n = w.bangun(skala, rapat)
  const mem = new Float32Array(w.memory.buffer, w.buffer_ptr(), w.buffer_len())
  // Salin: memori WASM bisa ditumbuhkan ulang dan membuat view ini basi.
  return mem.slice(0, n * 3)
}
