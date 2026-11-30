"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { usePathname } from "next/navigation"

/**
 * PageShell: fade masuk singkat setiap kali rute berganti.
 *
 * `template.tsx` dipasang ulang oleh Next.js pada setiap navigasi, jadi
 * animasinya berjalan sekali per halaman tanpa perlu memantau pathname.
 * Pemantauan pathname di sini hanya untuk menghindari animasi pada render
 * pertama saat hidrasi — halaman pertama sudah tampil utuh dari server, dan
 * memudarkannya kembali membuat situs terasa berkedip saat dibuka.
 *
 * HANYA OPACITY
 *
 * Pembungkus dengan `transform` akan mencabut `position: fixed` dari header:
 * elemen berposisi fixed di dalam elemen bertransformasi diukur terhadap
 * pembungkus itu, bukan viewport, sehingga navbar ikut bergulir. Karena itu
 * transisi ini tidak memakai gerak sama sekali.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const pertama = useRef(true)

  useEffect(() => {
    if (pertama.current) {
      pertama.current = false
      return
    }
    const el = ref.current
    if (!el) return
    el.classList.remove("page-enter")
    // Paksa reflow supaya animasi bisa diputar ulang pada rute berikutnya.
    void el.offsetWidth
    el.classList.add("page-enter")
  }, [pathname])

  return (
    <div ref={ref} className="page-enter">
      {children}
    </div>
  )
}
