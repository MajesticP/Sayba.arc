"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { siteConfig } from "@/lib/data"

interface NavItem { label: string; href: string }
interface HeaderProps { navItems: NavItem[]; ctaText?: string; ctaHref?: string }

/**
 * Header: bilah penuh di tepi atas, mengikuti pola navbar ChatGPT.
 *
 * Bentuk sebelumnya adalah kapsul melayang dengan sudut membulat penuh.
 * Kapsul itu menarik perhatian ke dirinya sendiri: ia benda terpisah di atas
 * halaman, dan pada layar sempit ruang yang dipakainya untuk lengkungan
 * lebih banyak daripada untuk menu.
 *
 * Bentuk sekarang: bilah selebar layar, tanpa sudut membulat, hanya garis
 * rambut di bawahnya. Isinya sejajar dengan kolom konten di bawah (max-width
 * yang sama, padding yang sama), jadi mata membaca satu tepi kiri yang lurus
 * dari logo sampai isi halaman.
 *
 * Latarnya mulai transparan dan menjadi porselen pekat setelah halaman
 * digulir. Tanpa ini, garis rambut di bawah bilah akan memotong hero;
 * dengan ini, batasnya baru muncul saat memang dibutuhkan.
 */
export default function Header({ navItems, ctaText, ctaHref }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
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
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? "border-b border-line-dark bg-ink/92 backdrop-blur-lg"
          : "border-b border-transparent bg-ink/60 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:px-8 lg:px-10">
        {/* Logo */}
        <Link href="/" className="flex min-h-[44px] shrink-0 items-center gap-2.5 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-256.png"
            alt={siteConfig.name}
            width={28}
            height={28}
            fetchPriority="high"
            decoding="async"
            className="h-7 w-7 rounded-md object-contain"
          />
          <span className="text-[15px] font-semibold tracking-tight text-paper transition-colors group-hover:text-accent-text">
            {siteConfig.name}
          </span>
        </Link>

        {/* Navigasi desktop */}
        <nav className="ml-4 hidden items-center gap-0.5 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-lg px-2.5 text-[13.5px] font-medium transition-colors ${
                  active
                    ? "bg-ink-700 text-paper"
                    : "text-muted-dark hover:bg-ink-700/70 hover:text-paper"
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={ctaHref ?? "/contact"}
            className="hidden h-9 items-center rounded-lg bg-accent-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#94471f] md:inline-flex"
          >
            {ctaText ?? "Diskusi"}
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-paper/70 transition-colors hover:bg-ink-700 hover:text-paper md:hidden"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
            aria-controls="menu-mobile"
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menu ponsel: panel penuh di bawah bilah, bukan kapsul terpisah */}
      {isOpen && (
        <div
          id="menu-mobile"
          className="border-t border-line-dark bg-ink px-5 pb-4 pt-2 md:hidden"
        >
          <nav className="flex flex-col" aria-label="Navigasi ponsel">
            {navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-11 items-center rounded-lg px-3 text-[14px] font-medium transition-colors ${
                    active ? "bg-ink-700 text-paper" : "text-muted-dark hover:bg-ink-700/70 hover:text-paper"
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              href={ctaHref ?? "/contact"}
              onClick={() => setIsOpen(false)}
              className="mt-2 flex h-11 items-center justify-center rounded-lg bg-accent-brand px-3 text-[14px] font-semibold text-white"
            >
              {ctaText ?? "Diskusi"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
