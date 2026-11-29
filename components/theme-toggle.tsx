"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

/**
 * Tombol ganti mode terang/gelap.
 *
 * Tiga keadaan, bukan dua: "system" adalah default, jadi tombol pertama kali
 * harus menunjukkan mode YANG SEDANG TAMPIL, bukan menebak pilihan pengguna.
 * Karena tema sebenarnya baru diketahui setelah hidrasi, tombol merender
 * kerangka kosong dulu — kalau tidak, React akan mengeluh soal ketidakcocokan
 * hidrasi, dan ikon bisa berkedip dari terang ke gelap.
 *
 * Target sentuh 44x44 (checklist ui-ux-pro-max), dan label aksesibel
 * menyebut mode tujuan, bukan mode sekarang — pembaca layar perlu tahu apa
 * yang akan terjadi saat ditekan.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [siap, setSiap] = useState(false)

  useEffect(() => setSiap(true), [])

  const gelap = resolvedTheme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(gelap ? "light" : "dark")}
      aria-label={gelap ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={gelap ? "Mode terang" : "Mode gelap"}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--r-kecil)] border transition-colors ${className}`}
      style={{
        borderColor: "var(--garis)",
        color: "var(--tinta-redup)",
        backgroundColor: "transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--garis-kuat)"
        e.currentTarget.style.color = "var(--tinta)"
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--garis)"
        e.currentTarget.style.color = "var(--tinta-redup)"
      }}
    >
      {siap ? (
        gelap ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )
      ) : (
        // Kerangka kosong berukuran sama: tidak ada pergeseran tata letak
        // saat ikon muncul setelah hidrasi.
        <span className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  )
}
