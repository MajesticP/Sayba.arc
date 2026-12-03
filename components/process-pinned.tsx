"use client"

import { useEffect, useRef, useState } from "react"
import FolderFloat from "@/components/folder-float"
import { proses } from "@/lib/data"

/**
 * Runtutan pekerjaan: folder berisi tahap di kiri, daftar tahap di kanan.
 *
 * Section menempel penuh layar di semua ukuran, termasuk ponsel. Posisi
 * gulir menentukan tahap yang menyala; folder baru terbuka setelah section
 * mulai digulir. Di ponsel tata letaknya dipadatkan supaya judul, folder,
 * dan empat baris tahap tetap muat dalam satu layar.
 */
export default function ProcessPinned() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [aktif, setAktif] = useState(-1)
  const [lewat, setLewat] = useState(0)
  const [ringan, setRingan] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)")
    const sync = () => setRingan(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    let raf = 0
    const baca = () => {
      raf = 0
      const total = el.offsetHeight - window.innerHeight
      if (total <= 0) return
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total))
      setLewat(p)
      setAktif(p <= 0.03 ? -1 : Math.min(proses.steps.length - 1, Math.floor(p * proses.steps.length)))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(baca)
    }
    baca()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  const folderTerbuka = lewat > 0.06

  const lompat = (i: number) => {
    const el = wrapRef.current
    if (!el) return
    const total = el.offsetHeight - window.innerHeight
    const atas = el.offsetTop + total * ((i + 0.5) / proses.steps.length)
    window.scrollTo({ top: atas, behavior: "smooth" })
  }

  return (
    <section
      id="proses"
      className="relative border-t border-line-dark bg-ink"
      aria-labelledby="proses-heading"
    >
      <div ref={wrapRef} style={{ height: `${proses.steps.length * (ringan ? 72 : 80)}vh` }}>
        <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-5 pb-8 pt-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10 lg:py-0">
            <div>
              <span className="eyebrow">Cara kerja</span>
              <h2
                id="proses-heading"
                className="display mt-3 max-w-[18ch] text-[26px] text-paper sm:text-[38px] lg:mt-4 lg:text-[48px]"
              >
                Dari obrolan awal sampai <span className="text-[#e3a17a]">berkas di tangan Anda</span>
              </h2>
              <p className="mt-3 max-w-[46ch] text-[12.5px] leading-[1.65] text-body-dark sm:text-[14px] lg:mt-4 lg:text-[15px]">
                Empat tahap, satu penanggung jawab. Tiap tahap punya keluaran yang
                bisa Anda periksa sebelum lanjut ke tahap berikutnya.
              </p>

              <div className="mt-28 flex justify-center sm:mt-24 lg:mt-16">
                <FolderFloat
                  items={proses.steps.map((s) => s.judul)}
                  label="Runtutan kerja"
                  sublabel={`${proses.steps.length} tahap`}
                  trigger="click"
                  open={folderTerbuka}
                  closeOnSelect={false}
                  physics
                  drift={0.35}
                  folderColor="#8f4520"
                  frontColor="#b45a2a"
                  paperColor="#ece6da"
                  itemColor="#221f1c"
                  itemTextColor="#ece6da"
                  labelColor="#f7f1e7"
                  width={ringan ? 230 : 280}
                  height={ringan ? 160 : 200}
                  radius={14}
                  spread={ringan ? 165 : 196}
                  lift={ringan ? 24 : 28}
                  tilt={7}
                  onSelect={(_, i) => lompat(i)}
                />
              </div>
            </div>

            <ol>
              {proses.steps.map((s, i) => {
                const nyala = aktif === i
                return (
                  <li key={s.judul} className="border-t border-line-dark first:border-t-0 lg:first:border-t">
                    <button
                      type="button"
                      onClick={() => lompat(i)}
                      aria-expanded={nyala}
                      className={`flex w-full items-start gap-3 py-3.5 text-left transition-opacity duration-300 sm:gap-4 sm:py-4 lg:gap-6 lg:py-6 ${
                        nyala ? "opacity-100" : aktif === -1 ? "opacity-80 hover:opacity-100" : "opacity-45 hover:opacity-70"
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-6 shrink-0 text-[11px] font-semibold tabular-nums transition-colors duration-300 sm:text-[12px] ${
                          nyala ? "text-[#e3a17a]" : "text-dim-dark"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold leading-snug text-paper transition-colors duration-300 sm:text-[17px] lg:text-[19px]">
                          {s.judul}
                        </span>
                        <span
                          className={`grid transition-all duration-500 ease-out ${
                            nyala ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                          aria-hidden={!nyala}
                        >
                          <span className="overflow-hidden">
                            <span className="mt-1 block max-w-[52ch] text-[12.5px] leading-[1.6] text-body-dark sm:text-[13.5px] lg:mt-1.5 lg:text-[14.5px]">
                              {s.isi}
                            </span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
