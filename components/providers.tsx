"use client"

import { ThemeProvider } from "next-themes"
import type React from "react"

/**
 * Penyedia mode terang/gelap.
 *
 * Kenapa `next-themes` dan bukan implementasi sendiri:
 *   - Sudah menjadi dependensi proyek (tidak menambah paket).
 *   - Menangani kasus yang mudah salah kalau ditulis manual: kilatan tema
 *     salah sebelum hidrasi (FOUC), menghormati `prefers-color-scheme` saat
 *     pilihan masih "system", dan menyinkronkan antar-tab.
 *
 * `attribute="class"` menaruh `.dark` di `<html>`, yang cocok dengan selector
 * di app/tema.css. `disableTransitionOnChange` mencegah semua transisi
 * berjalan bersamaan saat tema berganti — itu terlihat seperti kedip.
 *
 * `nonce` WAJIB diteruskan: next-themes menyuntikkan skrip inline kecil
 * untuk menetapkan tema sebelum halaman dilukis (mencegah kilatan tema
 * salah). CSP situs ini memakai nonce per-request, dan tanpa nonce itu skrip
 * tersebut DIBLOKIR browser — terbukti di konsol: "Executing inline script
 * violates the following Content Security Policy directive".
 */
export default function Providers({ children, nonce }: { children: React.ReactNode; nonce?: string }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="sayba-tema"
      nonce={nonce}
    >
      {children}
    </ThemeProvider>
  )
}
