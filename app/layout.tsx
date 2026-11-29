import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, JetBrains_Mono, Instrument_Serif } from "next/font/google"
import { headers } from "next/headers"
import { ogImage } from "@/lib/data"
import KartuSorot from "@/components/kartu-sorot"
import Providers from "@/components/providers"
import "./globals.css"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["400", "500", "600"] })
// Instrument Serif: satu bobot (400), memang begitu desainnya. Dipakai hanya
// untuk judul; memaksanya tebal akan merusak bentuk hurufnya.
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-instrument", weight: ["400"] })

export const metadata: Metadata = {
  // Template judul: setiap halaman hanya perlu menulis judulnya sendiri,
  // akhiran merek ditambahkan otomatis. Tanpa ini, judul halaman dalam
  // kehilangan konteks saat muncul di hasil pencarian.
  title: {
    default: "SAYBA ARC — Konsultan IT & Engineering Pontianak",
    template: "%s — SAYBA ARC",
  },
  // Deskripsi: menyebut JENIS pekerjaan dan WILAYAH, dua hal yang benar-benar
  // dicari calon klien. Panjang dijaga di bawah 160 karakter supaya tidak
  // terpotong di hasil pencarian.
  description:
    "Konsultan IT dan engineering di Pontianak. Membangun aplikasi, sistem informasi, peta spasial, dan gambar kerja CAD untuk instansi dan perusahaan di Kalimantan Barat.",
  applicationName: "SAYBA ARC",
  keywords: [
    "konsultan IT Pontianak",
    "konsultan engineering Pontianak",
    "jasa pembuatan aplikasi Pontianak",
    "jasa pemetaan GIS Kalimantan Barat",
    "jasa gambar teknik AutoCAD",
    "pengembangan web Pontianak",
    "sistem informasi instansi",
    "SAYBA ARC",
    "Kalimantan Barat",
  ],
  authors: [{ name: "SAYBA ARC", url: "https://sayba.id" }],
  metadataBase: new URL("https://sayba.id"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/logo-256.png", type: "image/png", sizes: "256x256" },
    ],
    apple: "/logo-180.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://sayba.id",
    siteName: "SAYBA ARC",
    title: "SAYBA ARC — Konsultan IT & Engineering Pontianak",
    description:
      "Membangun aplikasi, sistem informasi, peta spasial, dan gambar kerja CAD untuk instansi dan perusahaan di Kalimantan Barat.",
    images: [{ ...ogImage, alt: "SAYBA ARC — konsultan IT dan engineering Pontianak" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAYBA ARC — Konsultan IT & Engineering Pontianak",
    description:
      "Aplikasi, sistem informasi, peta spasial, dan gambar kerja CAD untuk instansi di Kalimantan Barat.",
    images: [ogImage.url],
  },
  // Alternate bahasa tidak ditambahkan: situs ini satu bahasa. Menambah
  // hreflang palsu justru menurunkan kualitas sinyal.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
  other: {
    "facebook-domain-verification": "marr0bprnwfpm0mlot2sixgg29lv36",
  },
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Read the nonce injected by middleware so Next.js can stamp it onto its own
  // inline hydration scripts. Without this, the browser sees a nonce in the CSP
  // and silently ignores 'unsafe-inline', blocking all of Next.js's scripts.
  const nonce = (await headers()).get("x-nonce") ?? undefined

  return (
    <html lang="id" suppressHydrationWarning className={`${geist.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        {/* Exposes nonce to Next.js runtime so it stamps all its inline scripts */}
        {nonce && <meta property="csp-nonce" content={nonce} />}
        <meta name="theme-color" content="#112a46" />
        {/* Tidak ada preconnect ke Google Fonts: next/font/google mengunduh
            Geist saat build dan menyajikannya dari domain sendiri
            (/_next/static/media/*.woff2). Preconnect ke fonts.googleapis.com
            dan fonts.gstatic.com hanya membuka koneksi TLS yang tak pernah
            dipakai, dan itu mengambil jatah koneksi di jalur kritis. */}
      </head>
      {/* Latar body = nada meja. Kalau body memakai ice, tepi layar dan area
          di luar `.board-page` (mis. saat tinggi halaman sangat pendek) akan
          berkedip putih di atas meja navy. */}
      <body className={`${geist.className} antialiased`} style={{ backgroundColor: "var(--kertas)", color: "var(--tinta)" }}>
        <Providers nonce={nonce}>
          <KartuSorot />
          <div className="relative z-10">{children}</div>
        </Providers>
      </body>
    </html>
  )
}
