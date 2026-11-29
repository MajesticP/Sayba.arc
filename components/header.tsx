"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { siteConfig } from "@/lib/data"
import ThemeToggle from "@/components/theme-toggle"

interface NavItem { label: string; href: string }
interface HeaderProps { navItems: NavItem[]; ctaText?: string; ctaHref?: string }

/**
 * Header — Architectural Editorial.
 *
 * Bentuk: bar tunggal tanpa kapsul, tanpa sudut membulat, tanpa bayangan.
 * Di atas kertas, header yang "melayang" selalu terasa seperti tempelan;
 * bar yang menempel ke tepi atas terbaca sebagai bagian dari halaman.
 *
 * Dua keadaan, dan hanya itu:
 *   - di puncak halaman: latar transparan, garis bawah transparan
 *   - setelah digulir: latar kertas + garis bawah
 *
 * Tidak ada blur, tidak ada perubahan tinggi. Tinggi tetap 64px di semua
 * layar supaya tidak ada pergeseran tata letak saat status berubah.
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
      className="fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200"
      style={{
        backgroundColor: scrolled ? "var(--kertas)" : "transparent",
        borderBottomColor: scrolled ? "var(--garis)" : "transparent",
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-[var(--lebar-isi)] items-center gap-3 px-[var(--margin-sisi)]">
        {/* Logo + nama. Nama memakai serif: itu suara merek, bukan label UI. */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-256.png"
            alt=""
            width={28}
            height={28}
            fetchPriority="high"
            decoding="async"
            className="h-7 w-7 rounded-[var(--r-kecil)] object-contain"
          />
          <span
            className="text-[1.0625rem] tracking-tight"
            style={{ fontFamily: "var(--font-judul)", color: "var(--tinta)" }}
          >
            {siteConfig.name}
          </span>
        </Link>

        {/* Navigasi desktop */}
        <nav className="ml-auto hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const aktif = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={aktif ? "page" : undefined}
                className="relative py-2 text-[var(--teks-badan)] transition-colors"
                style={{ color: aktif ? "var(--tinta)" : "var(--tinta-redup)" }}
              >
                {item.label}
                {aktif && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-px"
                    style={{ backgroundColor: "var(--copper)" }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-4">
          <ThemeToggle />

          {ctaText && ctaHref && (
            <Link
              href={ctaHref}
              className="hidden shrink-0 items-center gap-1.5 rounded-[var(--r-kecil)] px-3.5 py-2.5 text-[var(--teks-badan)] font-medium transition-colors md:inline-flex"
              style={{ backgroundColor: "var(--copper)", color: "var(--primary-foreground)" }}
            >
              {ctaText}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-[var(--r-kecil)] border transition-colors md:hidden"
            style={{ borderColor: "var(--garis)", color: "var(--tinta)" }}
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
            aria-controls="menu-mobile"
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {isOpen && (
        <div
          id="menu-mobile"
          className="border-t md:hidden"
          style={{ borderColor: "var(--garis)", backgroundColor: "var(--kertas)" }}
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
                  className="flex min-h-[44px] items-center border-b py-3 text-[var(--teks-pimpin)] transition-colors last:border-b-0"
                  style={{
                    borderColor: "var(--garis)",
                    fontFamily: "var(--font-judul)",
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
                className="mt-3 mb-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--r-kecil)] text-[var(--teks-badan)] font-medium"
                style={{ backgroundColor: "var(--copper)", color: "var(--primary-foreground)" }}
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
