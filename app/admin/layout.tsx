import type { Metadata } from "next"

/**
 * Panel admin bukan halaman publik. robots.txt sudah menutup /admin/, tapi
 * tanpa larangan di halaman itu sendiri, mesin pencari yang menemukan tautan
 * dari tempat lain tetap bisa memasukkannya ke indeks. Layout akar juga belum
 * memberi judul khusus, sehingga halaman masuk pernah tampil di peramban
 * dengan judul beranda.
 */
export const metadata: Metadata = {
  title: "Panel Admin | SAYBA ARC",
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
