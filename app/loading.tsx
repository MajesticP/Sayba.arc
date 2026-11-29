// Layar perpindahan antar halaman — Tectonic Precision.
//
// Next.js menampilkan berkas ini otomatis selama segmen rute berikutnya
// masih disiapkan di server. Karena Header dirender di dalam masing-masing
// halaman (bukan di layout), layar ini menggantikan seluruh tampilan.
//
// Bentuknya mengikuti referensi tema: bidang kanvas graphite, garis bingkai
// 1px, label mono huruf besar, dan indikator berupa kotak-kotak yang menyala
// berurutan — bukan spinner berputar dan bukan orb.
//
// Kemunculannya sengaja ditunda 150 ms lewat animation-delay. Halaman yang
// sudah tersimpan di cache berpindah lebih cepat dari itu, sehingga layar ini
// tidak sempat terlihat dan tidak menimbulkan kedipan.
//
// prefers-reduced-motion: bar berhenti berkedip dan menampilkan kotak penuh.
// Status "memuat" tetap terbaca dari teks, bukan dari gerakan.
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-[var(--kanvas)] opacity-0 animate-[loaderIn_.2s_ease-out_.15s_forwards]"
    >
      {/* Bingkai teknis: empat tanda sudut, bukan kisi penuh. Lebih tenang,
          dan hanya di layar lebar supaya tidak berdesakan di ponsel. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-6 hidden md:block">
        {[
          "top-0 left-0",
          "top-0 right-0 rotate-90",
          "bottom-0 left-0 -rotate-90",
          "bottom-0 right-0 rotate-180",
        ].map((pos) => (
          <span key={pos} className={`absolute h-4 w-4 ${pos}`} style={{ color: "var(--garis-terang)" }}>
            <span className="absolute left-0 top-0 h-px w-full bg-current" />
            <span className="absolute left-0 top-0 h-full w-px bg-current" />
          </span>
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-256.png"
          alt=""
          aria-hidden="true"
          width={48}
          height={48}
          className="h-12 w-12 rounded-[var(--r-kecil)] object-contain"
        />

        <span className="label-mono" style={{ color: "var(--tinta-redup)" }}>
          SAYBA ARC · Memuat
        </span>

        {/* Indikator: empat kotak 2px, menyala berurutan. Bukan spinner:
            spinner berputar adalah bentuk yang tidak ada di tema ini. */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-1.5 w-6 animate-[loaderBar_1.2s_ease-in-out_infinite]"
              style={{
                backgroundColor: "var(--copper)",
                animationDelay: `${i * 150}ms`,
                borderRadius: "var(--r-mikro)",
              }}
            />
          ))}
        </div>
      </div>

      <span className="sr-only">Memuat halaman…</span>
    </div>
  )
}
