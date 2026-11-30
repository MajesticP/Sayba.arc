"use client"

import { useEffect, useRef, type ReactNode } from "react"

/**
 * Reveal: munculkan isi saat masuk viewport.
 *
 * Memakai satu IntersectionObserver per elemen dan kelas `.reveal` di CSS.
 * Saat `prefers-reduced-motion`, CSS langsung menampilkan isinya tanpa
 * transisi — lihat aturan `.reveal` di globals.css.
 *
 * `delay` dalam milidetik, dipakai untuk stagger antar kartu. Batasnya 8
 * langkah (sesuai pedoman gerak): lebih dari itu, daftar panjang akan terasa
 * lambat muncul.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in")
      return
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in")
          obs.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${Math.min(delay, 8 * 70)}ms` } : undefined}
    >
      {children}
    </div>
  )
}

