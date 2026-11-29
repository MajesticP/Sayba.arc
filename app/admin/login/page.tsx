"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

/**
 * Login admin.
 *
 * Palet dan bentuknya mengikuti DESIGN.md v2.1: kaca di atas meja
 * navy, aksen orange, Geist dari layout. Versi sebelumnya memakai palet teal
 * (#00c8a0), Space Mono, dan lima lingkaran berdenyut — semuanya melanggar
 * aturan design system ("tidak ada orb/lingkaran berputar", satu keluarga
 * huruf, orange satu-satunya aksen).
 *
 * Markup-nya Tailwind, bukan <style> sebaris, supaya ikut token yang sama
 * dengan sisa situs. Satu-satunya gaya lokal adalah animasi masuk kartu.
 */
export default function AdminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? "Terjadi kesalahan. Coba lagi.")
      setLoading(false)
      return
    }

    router.push("/admin")
    router.refresh()
  }

  return (
    <div className="admin-board relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Meja gambar datang dari kelas .admin-board — lapisan kisi dan medan
          cahayanya sama dengan shell dashboard, bukan salinan dengan alpha lain
          seperti di v2.0. Tanda registrasi sudut di bawah tetap lokal karena
          halaman login adalah satu-satunya yang memakainya. */}

      {/* Tanda registrasi sudut, seperti tanda potong di meja cetak. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-5 hidden md:block">
        {["top-0 left-0", "top-0 right-0 rotate-90", "bottom-0 left-0 -rotate-90", "bottom-0 right-0 rotate-180"].map((pos) => (
          <span key={pos} className={`absolute h-5 w-5 ${pos}`} style={{ color: "rgba(244,246,249,0.28)" }}>
            <span className="absolute left-0 top-0 h-px w-full bg-current" />
            <span className="absolute left-0 top-0 h-full w-px bg-current" />
          </span>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        <div
          className="admin-kaca rounded-[var(--r-besar)] border p-7 md:p-9"
          style={{ animation: "loginCardIn 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
        >
          {/* Kop: logo + nama. Titik orange menggantikan titik teal yang
              berdenyut; sekarang statis, sesuai larangan animasi berjalan. */}
          <div className="mb-7 flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-256.png" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-[var(--r-kecil)] object-contain" />
            <span className="text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.16em] text-ice/85">SAYBA ARC</span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-[var(--r-kecil)] border border-orange/35 px-2 py-0.5 text-[length:var(--teks-mikro)] font-bold uppercase tracking-wider text-orange-soft">
              <span className="h-1.5 w-1.5 rounded-[var(--r-kecil)] bg-orange" aria-hidden="true" />
              Admin
            </span>
          </div>

 <h1 className=" font-bold leading-tight tracking-tight text-ice text-[length:var(--teks-judul-besar)]">Admin Panel</h1>
          <p className="mt-1.5 text-[length:var(--teks-badan)] leading-relaxed text-ice/65">Masuk dengan akun Supabase Anda.</p>

          <div className="my-6 h-px w-full " aria-hidden="true" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.12em] text-orange-soft"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                autoComplete="email"
                autoFocus
                required
                className="w-full rounded-[var(--r-kecil)] border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-[length:var(--teks-badan)] text-ice outline-none transition-colors placeholder:text-ice/65 focus:border-orange/60 focus:bg-white/[0.09] focus:ring-2 focus:ring-orange/25"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.12em] text-orange-soft"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                required
                className="w-full rounded-[var(--r-kecil)] border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-[length:var(--teks-badan)] text-ice outline-none transition-colors placeholder:text-ice/65 focus:border-orange/60 focus:bg-white/[0.09] focus:ring-2 focus:ring-orange/25"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[var(--r-kecil)] border-bahaya-garis/30 bg-bahaya-garis/10 px-3 py-2.5 text-[length:var(--teks-mikro)] leading-relaxed text-bahaya-terang"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0" aria-hidden="true">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--r-kecil)] border border-orange/40 bg-orange px-4 text-[length:var(--teks-badan)] font-bold text-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_-12px_rgba(240,122,38,0.6)] transition-colors hover:bg-orange-soft disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-[var(--r-kecil)] border-2 border-navy/30 border-t-navy"
                />
              )}
              {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </button>
          </form>

          <p className="mt-6 text-center text-[length:var(--teks-mikro)] font-bold uppercase tracking-[0.14em] text-ice/65">
            SAYBA ARC · Admin System
          </p>
        </div>
      </div>

      <style>{`
        @keyframes loginCardIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes loginCardIn { from { opacity: 1; } to { opacity: 1; } }
        }
      `}</style>
    </div>
  )
}
