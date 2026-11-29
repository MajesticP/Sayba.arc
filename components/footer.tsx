"use client"

import Link from "next/link"
import { siteConfig, legalitas } from "@/lib/data"
import { legalLinks } from "@/lib/legal-links"

interface FooterLink { label: string; href: string }
interface SocialLink { name: string; icon: string; href: string }
interface FooterProps { footerLinks: FooterLink[]; socialLinks: SocialLink[] }

function SocialIcon({ icon, className }: { icon: string; className: string }) {
  switch (icon) {
    case "instagram": return <svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" /></svg>
    case "linkedin": return <svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
    case "whatsapp": return <svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
    case "github": return <svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>
    default: return <span className="text-xs font-bold">{icon[0]?.toUpperCase()}</span>
  }
}

export default function Footer({ footerLinks, socialLinks }: FooterProps) {
  return (
    <footer className="relative bg-mat-kaki text-ice/70 border-t border-white/10">
      {/* Garis cahaya di tepi atas footer: memisahkan kaki halaman dari meja
          navy. Tanpa ini, footer dan meja menyatu karena warnanya sekeluarga. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.22) 30%, rgba(255,255,255,0.22) 70%, transparent)" }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-4 gap-y-6 md:gap-10 mb-5 md:mb-12">

          {/* Brand */}
          <div className="col-span-2 order-1">
            <div className="flex items-center gap-2 mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-256.png" alt={siteConfig.name} width={32} height={32} loading="lazy" decoding="async" className="w-8 h-8 rounded-md object-contain" />
              <span className="font-bold text-ice text-[length:var(--teks-badan)]">{siteConfig.name}</span>
            </div>
            <p className="text-[length:var(--teks-mikro)] leading-relaxed mb-1 max-w-sm text-ice/70">Konsultan IT dan engineering dari Pontianak. Melayani pengembangan perangkat lunak, sistem informasi, pemetaan spasial, dan dokumen rancang bangun.</p>
            <p className="text-[length:var(--teks-mikro)] text-ice/65">{siteConfig.address}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="text-[length:var(--teks-mikro)] px-2 py-0.5 rounded-full border border-orange/40 text-orange-soft">IT Consultant</span>
              <span className="text-[length:var(--teks-mikro)] px-2 py-0.5 rounded-full border border-ice/20 text-ice/70">Engineering Consultant</span>
            </div>
          </div>

          {/* Nav: di ponsel setiap blok melebar penuh dan dipisah garis tipis
              supaya tidak berdesakan dua kolom bersebelahan. Urutan tampil di
              ponsel: Brand, Navigasi, Legalitas, Kontak. Kelas order-* memulihkan
              urutan desktop (Kontak sebelum Legalitas) tanpa mengubah urutan DOM. */}
          <div className="col-span-2 md:col-span-1 order-2 border-t border-ice/12 pt-5 md:border-t-0 md:pt-0">
            <h3 className="text-ice font-semibold text-[length:var(--teks-mikro)] uppercase tracking-wider mb-2 md:mb-4">Navigasi</h3>
            {/* Dua kolom supaya daftarnya tidak memanjang ke bawah. Pembagiannya
                dihitung dari jumlah tautan, jadi tetap seimbang kalau menu
                ditambah atau dikurangi di lib/data.ts. */}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 md:gap-y-1.5">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[length:var(--teks-mikro)] text-ice/75 hover:text-orange-soft transition-colors duration-200">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legalitas */}
          <div className="col-span-2 md:col-span-1 order-3 md:order-4 border-t border-ice/12 pt-5 md:border-t-0 md:pt-0">
            <h3 className="text-ice font-semibold text-[length:var(--teks-mikro)] uppercase tracking-wider mb-2 md:mb-4">Legalitas</h3>

            <p className="text-[length:var(--teks-mikro)] text-ice/85 font-semibold">
              {legalitas.namaUsaha}
              {legalitas.bentukUsaha && (
                <span className="text-ice/65 font-normal"> · {legalitas.bentukUsaha}</span>
              )}
            </p>

            {/* Nomor ditulis dengan angka tabular agar deretnya rata */}
            <dl className="mt-1.5 space-y-0.5 text-[length:var(--teks-mikro)] text-ice/65 tabular-nums">
              {legalitas.nib && (
                <div className="flex gap-1.5">
                  <dt className="text-ice/65">NIB</dt>
                  <dd className="tracking-wide">{legalitas.nib}</dd>
                </div>
              )}
              {legalitas.kbli && (
                <div className="flex gap-1.5">
                  <dt className="text-ice/65">KBLI</dt>
                  <dd className="tracking-wide">
                    {legalitas.kbli}
                    {legalitas.kbliVersi && (
                      <span className="text-ice/65"> · {legalitas.kbliVersi}</span>
                    )}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-ice/15 bg-ice/8 px-2 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={legalitas.ossLogo}
                alt="Logo OSS"
                width={18}
                height={18}
                loading="lazy"
                decoding="async"
                className="w-[18px] h-[18px] rounded object-contain flex-shrink-0"
              />
              <span className="text-[length:var(--teks-mikro)] text-ice/65 leading-tight">{legalitas.ossLabel}</span>
            </div>

            {/* Tautan dokumen legal: di kaki halaman, tempat pembaca
                mencarinya, dan ikut terjangkau dari setiap halaman situs. */}
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[length:var(--teks-mikro)] text-ice/65 hover:text-orange-soft transition-colors duration-200 underline decoration-ice/30 underline-offset-2 hover:decoration-orange-soft"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 md:col-span-1 order-4 md:order-3 border-t border-ice/12 pt-5 md:border-t-0 md:pt-0">
            <h3 className="text-ice font-semibold text-[length:var(--teks-mikro)] uppercase tracking-wider mb-2 md:mb-4">Kontak</h3>
            <div className="space-y-1.5 mb-3">
              <a href={`mailto:${siteConfig.email}`} className="inline-flex items-center gap-1.5 text-[length:var(--teks-mikro)] text-ice/75 hover:text-orange-soft transition-colors break-all">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                {siteConfig.email}
              </a>
              <p className="flex items-center gap-1.5 text-[length:var(--teks-mikro)] text-ice/75">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                {siteConfig.phone}
              </p>
            </div>
            <div className="flex gap-2">
              {socialLinks.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" title={social.name}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-ice/8 border border-ice/15 text-ice/80 hover:bg-orange/15 hover:border-orange/40 hover:text-orange-soft transition-all duration-200">
                  <SocialIcon icon={social.icon} className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-ice/12 pt-4 flex flex-col sm:flex-row justify-between items-center gap-1 text-[length:var(--teks-mikro)] text-ice/65">
          <span>© {new Date().getFullYear()} {siteConfig.name}. Hak cipta dilindungi.</span>
          <span className="hidden sm:block">Konsultan IT &amp; Engineering · Pontianak</span>
        </div>
      </div>
    </footer>
  )
}
