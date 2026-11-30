import type { ReactNode } from "react"

/**
 * PageHeader: kepala halaman untuk halaman daftar (Berita, Layanan,
 * Informasi, Portofolio).
 *
 * Bentuknya sama dengan kepala section di beranda: eyebrow kecil dengan garis
 * kuningan, judul dua nada, satu baris keterangan, lalu isi tambahan
 * (pencarian, penyaring) bila ada.
 *
 * Kenapa bukan panel gelap lagi: sebelumnya setiap halaman daftar membuka
 * dengan blok tinta penuh. Beranda memakai latar porselen, jadi berpindah
 * dari beranda ke halaman daftar terasa seperti pindah ke situs lain. Satu
 * komponen ini membuat semua kepala halaman memakai bahasa yang sama.
 *
 * `dim` adalah bagian judul yang diredupkan. Judul dipecah dua nada, seperti
 * di hero beranda: paruh pertama penuh, paruh kedua 62% — kontrasnya masih
 * 5.1:1 di paper, jadi tetap lolos WCAG untuk teks besar.
 */
export default function PageHeader({
  eyebrow,
  title,
  dim,
  description,
  children,
}: {
  eyebrow: string
  title: string
  /** Bagian judul yang diredupkan. Boleh kosong. */
  dim?: string
  description?: string
  /** Isi tambahan: kolom pencarian, penyaring, atau tautan. */
  children?: ReactNode
}) {
  return (
    <section className="relative border-b border-paper-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:px-8 md:pb-14 md:pt-14 lg:px-10">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className="display mt-4 max-w-[20ch] text-[34px] text-ink sm:text-[46px] lg:text-[56px]">
          {title}
          {dim && (
            <>
              {" "}
              <span className="display-dim">{dim}</span>
            </>
          )}
        </h1>
        {description && (
          <p className="mt-4 max-w-[62ch] text-[14px] leading-relaxed text-body md:text-[16px]">
            {description}
          </p>
        )}
        {children}
      </div>
      {/* Garis ukur di batas bawah kepala halaman: menyambung kepala halaman
          dengan bahasa gambar teknik yang sama seperti di beranda. */}
      <div className="absolute inset-x-0 bottom-0 rule-ticks" aria-hidden="true" />
    </section>
  )
}
