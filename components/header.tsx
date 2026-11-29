"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { siteConfig } from "@/lib/data"

interface NavItem { label: string; href: string }
interface HeaderProps { navItems: NavItem[]; ctaText?: string; ctaHref?: string }

/**
 * Header — Tectonic Precision.
 *
 * Perubahan dari v4.0:
 *
 *   v4.0  kapsul melayang, sudut penuh (pill), latar kaca navy 86%,
 *         `backdrop-filter`, bayangan kabut.
 *   v5.0  bar penuh selebar layar, menempel ke tepi atas, radius 0, latar
 *         panel solid, garis bawah 1px. Tidak ada blur, tidak ada bayangan.
 *
 * Alasan bentuk bar, bukan kapsul: referensi melarang pill untuk kontrol
 * dan melarang bayangan kabut. Bar penuh juga menyelesaikan masalah lama
 * dengan cara yang lebih jujur — kapsul melayang di atas konten yang
 * menggulir selalu punya risiko teks tenggelam; bar solid dengan garis
 * bawah tidak.
 *
 * Tinggi 64px di semua layar. Saat menggulir, latar naik satu tingkat nada
 * (kanvas → panel) dan garis bawah menguat. Itu satu-satunya perubahan
 * visual saat menggulir: aturan "elevation via edge contrast".
 */
export default function Header({ navItems, ctaText, ctaHref }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => setIsOpen(false), [pathname])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isOpen])

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b transition-colors duration-150"
      style={{
        backgroundColor: scrolled ? "var(--panel)" : "var(--kanvas)",
        borderBottomColor: scrolled ? "var(--garis-terang)" : "var(--garis)",
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-[var(--lebar-isi)] items-center gap-4 px-[var(--margin-sisi)]">
        {/* Logo + nama */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-256.png"
            alt={siteConfig.name}
            width={28}
            height={28}
            fetchPriority="high"
            decoding="async"
            className="h-7 w-7 rounded-[var(--r-kecil)] object-contain"
          />
          <span className="text-[length:var(--teks-judul-kecil)] font-semibold tracking-tight text-[var(--tinta)]">
            {siteConfig.name}
          </span>
        </Link>

        {/* Navigasi desktop */}
        <nav className="ml-auto hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const aktif = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={aktif ? "page" : undefined}
                className="relative py-1 text-[length:var(--teks-badan)] transition-colors"
                style={{ color: aktif ? "var(--copper-teks)" : "var(--tinta-redup)" }}
              >
                {item.label}
                {/* Penanda aktif: garis copper 1px di bawah label. Satu-satunya
                    copper di header selain tombol utama. */}
                {aktif && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px"
                    style={{ backgroundColor: "var(--copper)" }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {ctaText && ctaHref ? (
          <Link
            href={ctaHref}
            className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-[var(--r-kecil)] px-3.5 py-2 text-[length:var(--teks-badan)] font-medium transition-colors md:ml-0 md:inline-flex"
            style={{ backgroundColor: "var(--copper)", color: "var(--tinta-invers)" }}
          >
            {ctaText}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <span className="hidden w-8 md:block" aria-hidden="true" />
        )}

        {/* Tombol menu mobile */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-[var(--r-kecil)] transition-colors md:hidden"
          style={{ color: "var(--tinta)" }}
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isOpen}
          aria-controls="menu-mobile"
        >
          {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Menu mobile: panel penuh, garis atas, tanpa animasi slide. */}
      {isOpen && (
        <div
          id="menu-mobile"
          className="border-t md:hidden"
          style={{ borderColor: "var(--garis)", backgroundColor: "var(--panel)" }}
        >
          <nav className="mx-auto flex w-full max-w-[var(--lebar-isi)] flex-col px-[var(--margin-sisi)] py-2" aria-label="Navigasi mobile">
            {navItems.map((item) => {
              const aktif = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={aktif ? "page" : undefined}
                  className="flex min-h-[44px] items-center border-b py-2.5 text-[length:var(--teks-badan-besar)] transition-colors last:border-b-0"
                  style={{
                    borderColor: "var(--garis-redup)",
                    color: aktif ? "var(--copper-teks)" : "var(--tinta)",
                  }}
                >
                  {item.label}
                </Link>
              )
            })}
            {ctaText && ctaHref && (
              <Link
                href={ctaHref}
                onClick={() => setIsOpen(false)}
                className="mt-3 mb-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--r-kecil)] text-[length:var(--teks-badan)] font-medium"
                style={{ backgroundColor: "var(--copper)", color: "var(--tinta-invers)" }}
              >
                {ctaText}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
