"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Jembatan ke mesin gerak Rust (WebAssembly).
 *
 * Modulnya dikompilasi dari `rust-engine/` dengan
 * `cargo build --release --target wasm32-unknown-unknown` dan disalin ke
 * `public/wasm/sayba_motion.wasm`. Berkas itu berukuran ±1.4 KB dan tanpa
 * glue: semua fungsi diekspor dengan nama `#[no_mangle]`.
 *
 * Kenapa WASM, bukan JavaScript biasa:
 *   1. Hitungan posisi gulir terjadi tiap frame; fungsi Rust yang dikompilasi
 *      ke WASM memakai register, bukan objek, jadi biayanya bisa diabaikan.
 *   2. Fungsi easing dan parabola yang sama dipakai di banyak komponen. Satu
 *      implementasi Rust berarti satu perilaku, tidak ada salinan yang
 *      pelan-pelan berbeda.
 *
 * Bila WASM gagal dimuat (browser tua, CSP, jaringan), dipakai fallback
 * JavaScript dengan rumus yang identik. Halaman tidak boleh rusak hanya karena
 * mesin geraknya tidak tersedia.
 */

export interface MotionEngine {
  scroll_progress(pos: number, start: number, end: number): number
  ease_out_cubic(t: number): number
  ease_in_out_cubic(t: number): number
  ease_out_expo(t: number): number
  parallax_offset(progress: number, distance: number): number
  scale_at(progress: number, from: number, to: number): number
  opacity_window(progress: number, fadeIn: number, fadeOut: number): number
  horizontal_x(progress: number, trackWidth: number, viewWidth: number): number
  rotate_at(progress: number, degrees: number): number
  wave_at(progress: number, amplitude: number, cycles: number): number
  active_index(progress: number, count: number): number
  segment_fill(progress: number, index: number, total: number): number
  /** "wasm" bila mesin Rust aktif, "js" bila fallback. */
  readonly kind: "wasm" | "js"
}

// ── Fallback JavaScript: rumus identik dengan rust-engine/src/lib.rs ──────
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

const jsEngine: MotionEngine = {
  kind: "js",
  scroll_progress(pos, start, end) {
    if (end <= start) return 0
    return clamp01((pos - start) / (end - start))
  },
  ease_out_cubic(t) {
    const x = clamp01(t)
    const inv = 1 - x
    return 1 - inv * inv * inv
  },
  ease_in_out_cubic(t) {
    const x = clamp01(t)
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
  },
  ease_out_expo(t) {
    const x = clamp01(t)
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)
  },
  parallax_offset(progress, distance) {
    return -distance * clamp01(progress)
  },
  scale_at(progress, from, to) {
    const t = jsEngine.ease_out_cubic(progress)
    return from + (to - from) * t
  },
  opacity_window(progress, fadeIn, fadeOut) {
    const p = clamp01(progress)
    const masuk = fadeIn <= 0 ? 1 : clamp01(p / fadeIn)
    const keluar = fadeOut <= 0 ? 1 : clamp01((1 - p) / fadeOut)
    return Math.min(masuk, keluar)
  },
  horizontal_x(progress, trackWidth, viewWidth) {
    const max = trackWidth - viewWidth
    if (max <= 0) return 0
    return -max * clamp01(progress)
  },
  rotate_at(progress, degrees) {
    return degrees * clamp01(progress)
  },
  wave_at(progress, amplitude, cycles) {
    return Math.sin(clamp01(progress) * cycles * 2 * Math.PI) * amplitude
  },
  active_index(progress, count) {
    if (count === 0) return 0
    const idx = Math.floor(clamp01(progress) * count)
    return idx >= count ? count - 1 : idx
  },
  segment_fill(progress, index, total) {
    if (total === 0) return 0
    const step = 1 / total
    const start = index * step
    return clamp01((clamp01(progress) - start) / step)
  },
}

type WasmExports = Record<string, (...args: number[]) => number>

function wrapWasm(exports: WasmExports): MotionEngine {
  const call = (name: string) => (a: number, b?: number, c?: number) => {
    const fn = exports[name]
    if (typeof fn !== "function") return 0
    return fn(a, b ?? 0, c ?? 0)
  }
  return {
    kind: "wasm",
    scroll_progress: (a, b, c) => call("scroll_progress")(a, b, c),
    ease_out_cubic: (t) => call("ease_out_cubic")(t),
    ease_in_out_cubic: (t) => call("ease_in_out_cubic")(t),
    ease_out_expo: (t) => call("ease_out_expo")(t),
    parallax_offset: (p, d) => call("parallax_offset")(p, d),
    scale_at: (p, f, t) => call("scale_at")(p, f, t),
    opacity_window: (p, i, o) => call("opacity_window")(p, i, o),
    horizontal_x: (p, tw, vw) => call("horizontal_x")(p, tw, vw),
    rotate_at: (p, deg) => call("rotate_at")(p, deg),
    wave_at: (p, amp, cyc) => call("wave_at")(p, amp, cyc),
    active_index: (p, c) => Math.round(call("active_index")(p, c)),
    segment_fill: (p, i, t) => call("segment_fill")(p, i, t),
  }
}

let cached: MotionEngine | null = null
let pending: Promise<MotionEngine> | null = null

/** Muat mesin sekali untuk seluruh aplikasi. */
export function loadMotionEngine(): Promise<MotionEngine> {
  if (cached) return Promise.resolve(cached)
  if (pending) return pending

  pending = (async () => {
    if (typeof window === "undefined" || typeof WebAssembly === "undefined") {
      cached = jsEngine
      return jsEngine
    }
    try {
      const res = await fetch("/wasm/sayba_motion.wasm")
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const bytes = await res.arrayBuffer()
      const { instance } = await WebAssembly.instantiate(bytes)
      cached = wrapWasm(instance.exports as unknown as WasmExports)
      return cached
    } catch {
      // Fallback sengaja tanpa log keras: kegagalan WASM bukan kegagalan
      // halaman, dan console yang bising membuat masalah nyata tenggelam.
      cached = jsEngine
      return jsEngine
    }
  })()

  return pending
}

/**
 * Hook: mesin gerak siap pakai.
 *
 * Mengembalikan `null` pada render pertama (SSR dan sebelum WASM selesai),
 * lalu objek mesin. Komponen yang membutuhkannya cukup melewati efek bila
 * nilainya masih `null`.
 */
export function useMotionEngine(): MotionEngine | null {
  const [engine, setEngine] = useState<MotionEngine | null>(cached)
  useEffect(() => {
    let alive = true
    loadMotionEngine().then((e) => {
      if (alive) setEngine(e)
    })
    return () => {
      alive = false
    }
  }, [])
  return engine
}

