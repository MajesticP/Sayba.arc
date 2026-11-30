/**
 * ArcEmblem: ornamen busur SAYBA ARC.
 *
 * Bentuknya mengikuti nama perusahaan: satu busur besar dengan garis-garis
 * sepusat, seperti lengkung jembatan atau garis ukur pada pelat logam.
 *
 * Aturan yang dipegang di sini:
 *
 *   1. Semua garis 1px atau kurang. Garis tebal akan terbaca sebagai logo
 *      kedua; yang diinginkan hanyalah tekstur arsitektural di latar.
 *   2. Opasitas maksimal 0.5 pada garis terpenting, turun ke 0.12 di luar.
 *      Dengan begitu ia tidak pernah bersaing dengan judul di atasnya.
 *   3. Tidak ada gradien warna. Kuningan dipakai sebagai warna garis tunggal
 *      dan tinta untuk garis pendukung — dua warna saja, seperti cetak
 *      dua pelat pada undangan.
 *
 * Dipakai sebagai latar hero (ukuran besar, di belakang teks) dan sebagai
 * penanda kecil di bagian lain (ukuran 24-40px).
 */

interface Props {
  className?: string
  /** Warna garis utama. Default kuningan. */
  tone?: "brass" | "ink" | "paper"
  /** Tampilkan cincin luar yang berputar sangat pelan. */
  spin?: boolean
  /** Garis-garis sepusat di luar busur utama. */
  detail?: boolean
}

export default function ArcEmblem({
  className = "",
  tone = "brass",
  spin = false,
  detail = true,
}: Props) {
  const stroke = tone === "brass" ? "#b08d57" : tone === "ink" ? "#1a1917" : "#f8f7f4"
  const faint = tone === "brass" ? "#d4b483" : stroke

  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* ── Cincin luar yang berputar: garis putus-putus tipis ── */}
      <g className={spin ? "arc-spin-slow" : ""} opacity="0.35">
        <circle
          cx="200"
          cy="200"
          r="188"
          stroke={stroke}
          strokeWidth="0.75"
          strokeDasharray="1.5 7"
          strokeLinecap="round"
        />
      </g>

      {/* ── Busur utama: setengah lingkaran besar, seperti lengkung ── */}
      <path
        d="M28 262 A 172 172 0 0 1 372 262"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M60 262 A 140 140 0 0 1 340 262"
        stroke={stroke}
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d="M94 262 A 106 106 0 0 1 306 262"
        stroke={stroke}
        strokeWidth="0.75"
        strokeLinecap="round"
        opacity="0.24"
      />

      {detail && (
        <>
          {/* ── Garis ukur mendatar: dasar busur ── */}
          <path d="M14 262 H 386" stroke={stroke} strokeWidth="0.75" opacity="0.3" />

          {/* ── Tanda ukur di garis dasar, seperti skala penggaris ── */}
          {Array.from({ length: 33 }).map((_, i) => {
            const x = 20 + i * 11.25
            const tall = i % 4 === 0
            return (
              <path
                key={i}
                d={`M${x} 262 v ${tall ? 7 : 4}`}
                stroke={stroke}
                strokeWidth="0.6"
                opacity={tall ? 0.42 : 0.22}
              />
            )
          })}

          {/* ── Garis vertikal tengah: sumbu simetri ── */}
          <path d="M200 46 V 262" stroke={stroke} strokeWidth="0.6" opacity="0.18" />

          {/* ── Titik puncak busur: penanda pusat ── */}
          <circle cx="200" cy="90" r="2" fill={stroke} opacity="0.55" />
          <circle cx="200" cy="90" r="7" stroke={stroke} strokeWidth="0.6" opacity="0.3" />

          {/* ── Kaki busur: dua tanda pendek di ujung ── */}
          <path d="M28 262 v 10" stroke={stroke} strokeWidth="0.75" opacity="0.45" />
          <path d="M372 262 v 10" stroke={stroke} strokeWidth="0.75" opacity="0.45" />

          {/* ── Garis diagonal tipis dari pusat, seperti garis konstruksi ── */}
          <path d="M200 262 L 76 150" stroke={faint} strokeWidth="0.5" opacity="0.16" strokeDasharray="3 5" />
          <path d="M200 262 L 324 150" stroke={faint} strokeWidth="0.5" opacity="0.16" strokeDasharray="3 5" />

          {/* ── Busur kecil di bawah: pantulan, memberi keseimbangan ── */}
          <path
            d="M140 300 A 60 60 0 0 0 260 300"
            stroke={stroke}
            strokeWidth="0.6"
            opacity="0.18"
          />
        </>
      )}
    </svg>
  )
}
