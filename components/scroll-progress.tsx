"use client"

/**
 * ScrollProgress: garis kemajuan gulir di tepi atas halaman.
 *
 * Memakai CSS Scroll-Driven Animation (`animation-timeline: scroll(root)`)
 * sehingga tidak ada listener scroll sama sekali — browser menghitungnya di
 * thread kompositor. Di peramban yang belum mendukung, komponen ini tidak
 * menampilkan apa pun: garisnya hiasan, bukan informasi yang hilang kalau
 * tidak ada.
 *
 * Garisnya baru muncul setelah halaman bergulir melewati satu layar penuh,
 * supaya di atas halaman tidak ada garis yang belum punya arti.
 */
export default function ScrollProgress() {
  return <div className="scroll-progress" data-scroll-progress aria-hidden="true" />
}
