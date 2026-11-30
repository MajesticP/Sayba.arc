"use client"

import { useEffect, useRef, useState } from "react"
import { useMotionEngine, type MotionEngine } from "@/lib/motion-engine"

/**
 * useScrollScene: satu driver scroll untuk semua scene gerak.
 *
 * Pola yang dipakai di seluruh landing page:
 *
 *   1. Satu `requestAnimationFrame` per frame saat ada event scroll/resize.
 *   2. Di dalamnya, progres dihitung dari posisi elemen terhadap viewport.
 *   3. Hasilnya ditulis ke variabel CSS atau transform elemen — BUKAN state
 *      React. Dengan begitu React tidak pernah dirender ulang saat gulir,
 *      dan tidak ada ratusan komponen yang disusun ulang tiap frame.
 *
 * Saat halaman diam, tidak ada loop yang berjalan: rAF hanya dijadwalkan
 * ketika ada event scroll atau resize.
 *
 * Saat `prefers-reduced-motion: reduce`, semua transformasi dimatikan dan
 * halaman tampil dalam keadaan akhirnya. Ini bukan sekadar kosmetik: orang
 * dengan gangguan vestibular bisa mual karena parallax, jadi kita benar-benar
 * berhenti, bukan memperlambat.
 */

export interface SceneApi {
  /** Progres 0..1 dari elemen terhadap viewport, dihitung saat scroll. */
  progress: React.RefObject<number>
  engine: MotionEngine | null
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return reduced
}

/**
 * Menjalankan callback tiap frame saat elemen target terlihat.
 *
 * `onFrame(progress, el)` dipanggil dengan progres 0..1. Callback boleh
 * menulis CSS variable / transform langsung ke DOM.
 *
 * Tiga mode progres:
 *
 *   "cover"  — untuk elemen yang sudah terlihat sejak awal (hero). Progres 0
 *              saat elemen di posisi alaminya, 1 setelah elemen tergulir naik
 *              sejauh 85% tingginya. Tanpa mode ini, hero yang tinggi penuh
 *              layar langsung terbaca 50% di halaman atas, dan isinya tampil
 *              setengah pudar saat baru dibuka.
 *   "through"— untuk elemen yang masuk dari bawah lalu keluar ke atas.
 *              Progres 0 saat tepi atas menyentuh 88% tinggi layar, 1 saat
 *              tepi bawahnya menyentuh 12%.
 *   "pinned" — untuk scene sticky: progres dari jarak wrapper melewati
 *              viewport, bukan tinggi stage.
 */
export function useScene(
  onFrame: (progress: number, el: HTMLElement) => void,
  options: { mode?: "cover" | "through" | "pinned" } = {}
) {
  const ref = useRef<HTMLDivElement>(null)
  const mode = options.mode ?? "through"
  const engine = useMotionEngine()
  const reduced = useReducedMotion()

  // Callback disimpan di ref supaya perubahan identitas fungsi tidak memicu
  // pemasangan ulang listener scroll.
  const cb = useRef(onFrame)
  cb.current = onFrame

  useEffect(() => {
    const el = ref.current
    if (!el || !engine) return
    if (reduced) {
      cb.current(1, el)
      return
    }

    let frame = 0
    // Scene yang jauh di luar layar tidak perlu dihitung sama sekali.
    // Tanpa gerbang ini, setiap event scroll menghitung rect untuk SEMUA
    // scene di halaman (hero, produk, proses, CTA) — empat getBoundingClientRect
    // plus tulis DOM per frame, padahal paling banyak satu yang terlihat.
    // Di ponsel, biaya itu yang membuat gulir tersendat.
    let terlihat = true

    const measure = () => {
      frame = 0
      if (!terlihat) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight

      let p: number
      if (mode === "pinned") {
        const total = rect.height - vh
        p = engine.scroll_progress(-rect.top, 0, total)
      } else if (mode === "cover") {
        // Elemen di posisi alami (rect.top = 0) → p = 0. Setelah tergulir
        // naik sejauh 85% tingginya → p = 1.
        p = engine.scroll_progress(-rect.top, 0, rect.height * 0.85)
      } else {
        const start = vh * 0.88
        const end = vh * 0.12
        p = engine.scroll_progress(start - rect.top, 0, start - end + rect.height)
      }
      cb.current(p, el)
    }

    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(measure)
    }

    // Saat scene masuk layar, nilainya dihitung ulang sekali supaya posisinya
    // tidak tertinggal di nilai terakhir sebelum keluar layar.
    const obs = new IntersectionObserver(
      ([entry]) => {
        terlihat = entry.isIntersecting
        if (terlihat) schedule()
      },
      { rootMargin: "25% 0px 25% 0px" }
    )
    obs.observe(el)

    measure()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      obs.disconnect()
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [engine, reduced, mode])

  return { ref, engine, reduced }
}


