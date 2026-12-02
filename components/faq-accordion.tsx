"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

/**
 * FAQ accordion untuk halaman Layanan.
 *
 * Halaman layanan kini satu halaman, jadi pertanyaan yang dulu tersebar di
 * halaman slug dikumpulkan di sini. Satu butir terbuka pada satu waktu agar
 * daftar tetap ringkas, dan jawabannya memakai tinggi otomatis supaya teks
 * panjang tidak terpotong.
 */
export default function FaqAccordion({
  items,
}: {
  items: Array<{ question: string; answer: string }>
}) {
  const [open, setOpen] = useState<number | null>(0)
  if (items.length === 0) return null

  return (
    <div className="divide-y divide-line-dark border-y border-line-dark">
      {items.map((faq, i) => {
        const isOpen = open === i
        return (
          <div key={i}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:text-accent-text"
            >
              <span className="text-[14px] font-semibold leading-snug text-paper md:text-[15px]">
                {faq.question}
              </span>
              <ChevronDown
                className={`mt-0.5 h-4 w-4 shrink-0 transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-accent-text" : "text-muted-dark"
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <p className="pb-4 pr-8 text-[13.5px] leading-relaxed text-body-dark md:text-[14px]">
                {faq.answer}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
