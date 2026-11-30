/**
 * Container: satu ukuran kolom konten untuk SELURUH situs.
 *
 * Sebelumnya setiap halaman menulis sendiri lebar dan paddingnya. Hasilnya
 * tidak seragam: beranda memakai max-w-6xl, halaman detail berita max-w-3xl,
 * dan halaman detail informasi memakai `panel-pad` yang tidak punya batas
 * lebar sama sekali — sehingga isinya melebar sampai tepi layar dan teks
 * panjang jadi sulit dibaca.
 *
 * Sekarang semua halaman memakai komponen ini. Satu sumber berarti tepi kiri
 * konten selalu berada di tempat yang sama, dari beranda sampai halaman
 * detail, pada lebar layar apa pun.
 *
 * Tiga ukuran, dan hanya tiga:
 *
 *   "wide"   (1152px) — beranda, daftar, dan grid kartu
 *   "prose"  (768px)  — halaman baca: detail berita & informasi
 *   "narrow" (640px)  — teks pendek: CTA, halaman legal
 *
 * Padding sampingnya sama untuk ketiganya: 20px di ponsel, 32px di tablet,
 * 40px di desktop. Jadi tepi kiri tetap lurus walau lebar kolomnya berbeda.
 */

type Size = "wide" | "prose" | "narrow"

const WIDTH: Record<Size, string> = {
  wide: "max-w-6xl",
  prose: "max-w-3xl",
  narrow: "max-w-2xl",
}

export default function Container({
  children,
  size = "wide",
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode
  size?: Size
  className?: string
  as?: "div" | "section" | "article" | "header" | "footer"
}) {
  return (
    <Tag className={`mx-auto w-full px-5 sm:px-8 lg:px-10 ${WIDTH[size]} ${className}`}>
      {children}
    </Tag>
  )
}
