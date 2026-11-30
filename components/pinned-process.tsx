"use client"

import { useScene } from "@/hooks/use-scene"
import ArcEmblem from "@/components/arc-emblem"

/**
 * PinnedProcess: section yang "tertahan" di layar saat halaman digulir.
 *
 * Cara kerjanya murni CSS `position: sticky` — tidak ada scroll hijacking.
 * Wrapper setinggi beberapa layar; di dalamnya stage sticky 100svh. Selama
 * wrapper masih melewati viewport, stage tetap di tempat, dan isinya berganti
 * tahap mengikuti progres gulir.
 *
 * Kenapa sticky, bukan mengunci scroll dengan JavaScript: mengunci scroll
 * merusak navigasi keyboard, tombol Page Down, dan scrollbar browser. Sticky
 * memberi efek yang sama tanpa mengambil kendali dari pengguna.
 *
 * Komposisi: rail nomor di kiri dengan garis kuningan yang terisi, judul
 * tetap, dan satu panel tahap di kanan. Angka besar di belakang memakai serif
 * supaya terasa seperti nomor halaman laporan, bukan angka UI.
 */
const STEPS = [
  {
    n: "01",
    title: "Konsultasi",
    body: "Diskusi lingkup pekerjaan, kebutuhan data, dan target waktu. Hasilnya ringkasan kebutuhan yang bisa Anda bawa ke rapat internal.",
    meta: "1–2 hari",
  },
  {
    n: "02",
    title: "Kerangka Acuan Kerja",
    body: "Lingkup, jadwal, biaya, dan jumlah siklus revisi dituliskan. Semua yang akan dikerjakan dan tidak dikerjakan ada di dokumen ini.",
    meta: "3–5 hari",
  },
  {
    n: "03",
    title: "Pelaksanaan",
    body: "Pekerjaan teknis berjalan dengan milestone mingguan. Anda menerima laporan progres, bukan menunggu sampai akhir.",
    meta: "Sesuai KAK",
  },
  {
    n: "04",
    title: "Review Bersama",
    body: "Draf hasil diperiksa bersama. Catatan revisi dicatat dalam satu daftar, dikerjakan berurutan, dan ditutup satu per satu.",
    meta: "1–2 siklus",
  },
  {
    n: "05",
    title: "Serah Terima",
    body: "Berkas sumber diserahkan lengkap: DWG/DXF, SHP/GDB, atau repositori kode. Bukan hanya hasil akhir dalam bentuk PDF atau tangkapan layar.",
    meta: "1 hari",
  },
  {
    n: "06",
    title: "Pendampingan",
    body: "Masa garansi sesuai KAK. Kami membantu tim Anda memahami dan merawat hasil pekerjaan setelah serah terima.",
    meta: "30–90 hari",
  },
]

export default function PinnedProcess() {
  const { ref } = useScene(
    (p, el) => {
      const total = STEPS.length
      const active = Math.min(total - 1, Math.floor(p * total * 0.999))

      el.querySelectorAll<HTMLElement>("[data-step]").forEach((node) => {
        const idx = Number(node.dataset.step)
        const on = idx === active
        node.style.opacity = on ? "1" : "0"
        node.style.transform = on ? "translateY(0)" : "translateY(16px)"
        node.style.pointerEvents = on ? "auto" : "none"
      })

      el.querySelectorAll<HTMLElement>("[data-mark]").forEach((node) => {
        const idx = Number(node.dataset.mark)
        const on = idx === active
        const done = idx < active
        node.dataset.state = on ? "on" : done ? "done" : "off"
      })

      const fill = el.querySelector<HTMLElement>("[data-rail-fill]")
      if (fill) fill.style.transform = `scaleY(${p})`

      const ghost = el.querySelector<HTMLElement>("[data-ghost]")
      if (ghost) {
        ghost.style.setProperty("--py", `${(p * -50).toFixed(1)}px`)
        ghost.textContent = STEPS[active].n
      }

      const counter = el.querySelector<HTMLElement>("[data-counter]")
      if (counter) counter.textContent = String(active + 1).padStart(2, "0")

      // Garis kemajuan mendatar di kaki stage.
      const footFill = el.querySelector<HTMLElement>("[data-foot-fill]")
      if (footFill) footFill.style.transform = `scaleX(${p})`
    },
    { mode: "pinned" }
  )

  return (
    <div ref={ref} className="pin-wrap block bg-ink grain" style={{ height: `${STEPS.length * 70}vh` }}>
      <div className="pin-stage">
        {/* Emblem samar di kanan: tekstur arsitektural, bukan hiasan. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-1/2 -translate-y-1/2 w-[680px] h-[680px] opacity-[0.16]"
        >
          <ArcEmblem className="w-full h-full" tone="paper" />
        </div>

        {/* Angka besar latar: nomor tahap aktif, serif, sangat redup. */}
        <div
          data-ghost
          aria-hidden="true"
          className="parallax-layer pointer-events-none absolute right-[4%] top-1/2 -translate-y-1/2 figure-display text-[34vw] lg:text-[26vw] leading-none text-paper/[0.05] select-none tabular-nums"
        >
          01
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[auto_1fr_1.05fr] lg:gap-16 items-center">
          {/* ── Rail nomor tahap ── (disembunyikan di ponsel: panel tahap
              sudah membawa nomornya, dan rail vertikal setinggi layar
              memakan ruang yang tidak tersedia) */}
          <div className="relative hidden lg:flex flex-col items-center self-stretch py-10">
            {/* Garis dasar: kuningan redup */}
            <div className="absolute inset-y-10 left-1/2 w-px -translate-x-1/2 bg-brass/20" aria-hidden="true" />
            {/* Garis terisi: kuningan terang, mengikuti progres */}
            <div
              data-rail-fill
              className="absolute top-10 bottom-10 left-1/2 w-px origin-top -translate-x-1/2 bg-brass-soft"
              style={{ transform: "scaleY(0)" }}
              aria-hidden="true"
            />
            <div className="flex flex-col justify-between flex-1 gap-2">
              {STEPS.map((s, i) => (
                <span
                  key={s.n}
                  data-mark={i}
                  data-state={i === 0 ? "on" : "off"}
                  className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full border text-[11px] font-semibold tabular-nums transition-all duration-300
                    data-[state=on]:bg-brass data-[state=on]:border-brass data-[state=on]:text-ink
                    data-[state=done]:bg-ink data-[state=done]:border-brass/50 data-[state=done]:text-brass-soft
                    data-[state=off]:bg-ink data-[state=off]:border-paper/18 data-[state=off]:text-paper/35"
                  aria-hidden="true"
                >
                  {s.n}
                </span>
              ))}
            </div>
          </div>

          {/* ── Judul tetap ── */}
          <div className="self-start lg:pt-0">
            <span className="eyebrow eyebrow-on-dark mb-4">Proses Kerja</span>
            <h2 className="display text-[26px] sm:text-[32px] lg:text-[46px] text-paper max-w-[15ch] sm:max-w-[13ch] mt-3 lg:mt-4">
              Dari diskusi sampai berkas di tangan Anda
            </h2>
            <p className="hidden sm:block text-[13.5px] lg:text-[14.5px] leading-relaxed text-paper/60 max-w-[36ch] mt-4 lg:mt-5">
              Enam tahap yang sama untuk setiap proyek. Tidak ada tahap yang
              dilewati, dan setiap tahap punya keluaran yang bisa diperiksa.
            </p>

            <div className="mt-4 flex items-baseline gap-2 lg:mt-9">
              <span data-counter className="figure-display text-[30px] text-paper lg:text-[52px]">01</span>
              <span className="text-[11px] text-paper/40 tabular-nums tracking-wide lg:text-[13px]">
                / {String(STEPS.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* ── Panel tahap aktif ── */}
          <div className="relative h-[240px] sm:h-[260px] lg:h-[330px]">
            {STEPS.map((s, i) => (
              <article
                key={s.n}
                data-step={i}
                className="absolute inset-0 flex flex-col justify-center transition-[opacity,transform] duration-500 ease-out"
                style={{ opacity: i === 0 ? 1 : 0, transform: i === 0 ? "none" : "translateY(16px)" }}
                aria-hidden={i !== 0}
              >
                {/* Bingkai pelat: garis kuningan tipis + tanda sudut */}
                <div className="corner-frame rounded-sm border border-brass/25 bg-paper/[0.035] p-5 sm:p-6 lg:p-8 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brass-soft">
                      Tahap {s.n}
                    </span>
                    <span className="text-[10.5px] text-paper/40 tabular-nums tracking-wide">{s.meta}</span>
                  </div>
                  <hr className="brass-rule-dark mb-4" />
                  <h3 className="display text-[21px] sm:text-[24px] lg:text-[30px] text-paper mb-2 lg:mb-2.5">
                    {s.title}
                  </h3>
                  <p className="line-clamp-4 sm:line-clamp-none text-[12.5px] sm:text-[13.5px] lg:text-[14.5px] leading-relaxed text-paper/65 max-w-[46ch]">
                    {s.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Garis kemajuan di kaki stage: satu garis kuningan selebar layar. */}
        <div className="absolute inset-x-5 sm:inset-x-8 lg:inset-x-10 bottom-5 lg:bottom-8 z-10" aria-hidden="true">
          <div className="h-px w-full bg-paper/10" />
          <div
            data-foot-fill
            className="h-px w-full bg-brass origin-left -mt-px"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  )
}
