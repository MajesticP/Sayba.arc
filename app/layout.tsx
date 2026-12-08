import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter_Tight } from "next/font/google"
import { headers } from "next/headers"
import { ogImage } from "@/lib/data"
import CuttingBoardBackground from "@/components/cutting-board-bg"
import KartuSorot from "@/components/kartu-sorot"
import "./globals.css"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

// Satu keluarga huruf untuk seluruh situs: Inter Tight.
//
// Sebelumnya badan teks memakai Geist dan judul memakai Inter Tight. Dua
// grotesque yang mirip tapi tidak sama membuat halaman terasa disusun dari
// dua sistem: bobot huruf "a" dan "g" berbeda antar bagian, dan garis dasar
// judul tidak sejajar dengan paragraf di bawahnya.
//
// Inter Tight dipilih karena pada ukuran judul ia bisa ditarik rapat
// (-0.03em) tanpa huruf saling menempel, sementara pada ukuran badan ia
// tetap terbaca. Empat bobot: 400 badan, 500 penekanan ringan, 600 judul,
// 700 angka tebal.
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter-tight",
})

export const metadata: Metadata = {
  title: "SAYBA ARC: Layanan IT dan Pemetaan Pontianak",
  description:
    "SAYBA ARC mengerjakan perangkat lunak, sistem informasi, pemetaan GIS, dan gambar teknik untuk bisnis dan instansi di Pontianak, Kalimantan Barat.",
  applicationName: "SAYBA ARC",
  keywords: [
    "jasa pembuatan sistem informasi Pontianak",
    "jasa pemetaan spasial Kalimantan Barat",
    "jasa pembuatan aplikasi Pontianak",
    "jasa pemetaan GIS Kalimantan Barat",
    "jasa gambar teknik AutoCAD",
    "pengembangan web Pontianak",
    "sistem informasi instansi",
    "jasa survei dan pemetaan Pontianak",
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
    title: "SAYBA ARC: Layanan IT dan Pemetaan Pontianak",
    description:
      "Perangkat lunak, sistem informasi, peta spasial, dan dokumen teknik untuk bisnis dan instansi di Kalimantan Barat.",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAYBA ARC: Layanan IT dan Pemetaan Pontianak",
    description:
      "Perangkat lunak, sistem informasi, peta spasial, dan dokumen teknik di Kalimantan Barat.",
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    languages: { "id-ID": "https://sayba.id" },
    types: { "application/rss+xml": "/berita/feed.xml" },
  },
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
    <html lang="id">
      <head>
        {/* Exposes nonce to Next.js runtime so it stamps all its inline scripts */}
        {nonce && <meta property="csp-nonce" content={nonce} />}
        <meta name="theme-color" content="#1a1917" />
        <link rel="alternate" type="application/rss+xml" title="Berita SAYBA ARC" href="/berita/feed.xml" />
      </head>
      <body className={`${interTight.className} ${interTight.variable} antialiased bg-ink text-body-dark`}>
        <KartuSorot />
        <CuttingBoardBackground variant="page" />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  )
}
