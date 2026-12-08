"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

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

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? "Terjadi kesalahan. Coba lagi.")
        return
      }

      router.push("/admin")
      router.refresh()
    } catch {
      setError("Gagal terhubung ke server. Periksa sambungan Anda, lalu coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        /* ── Halaman login admin ──
           Memakai token yang sama dengan situs publik: porselen hangat, tinta,
           satu aksen bata. Sebelumnya halaman ini punya tema sendiri — latar
           biru malam #060d1a dengan aksen teal #00c8a0 — sehingga terasa
           seperti aplikasi lain, bukan bagian dari SAYBA ARC. */
        .login-root {
          min-height: 100svh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 16px;
          background-color: #f8f7f4;
          position: relative;
          overflow: hidden;
        }

        /* Kisi ukur: motif situs, sangat tipis. */
        .grid-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image:
            linear-gradient(rgba(26, 25, 23, 0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(26, 25, 23, 0.035) 1px, transparent 1px);
          background-size: 32px 32px;
          mask-image: radial-gradient(80% 60% at 50% 40%, #000 10%, transparent 75%);
          -webkit-mask-image: radial-gradient(80% 60% at 50% 40%, #000 10%, transparent 75%);
        }

        /* Lingkaran kuningan: tekstur arsitektural, bukan hiasan berwarna. */
        .ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(176, 141, 87, 0.16);
          pointer-events: none;
        }
        .ring-1 { width: 640px; height: 640px; top: -260px; right: -220px; }
        .ring-2 { width: 420px; height: 420px; top: -150px; right: -110px; }
        .ring-3 { width: 240px; height: 240px; top: -60px; right: -20px; }
        .ring-4 { width: 520px; height: 520px; bottom: -300px; left: -240px; }
        .ring-5 { width: 300px; height: 300px; bottom: -170px; left: -120px; }

        .coords {
          position: absolute;
          font-family: ui-monospace, "SF Mono", Menlo, monospace;
          font-size: 10px;
          color: rgba(87, 82, 76, 0.85);
          letter-spacing: 0.08em;
          line-height: 1.8;
          pointer-events: none;
        }
        .coords-tl { top: 24px; left: 24px; }
        .coords-br { bottom: 24px; right: 24px; text-align: right; }
        .coords-tr { top: 24px; right: 24px; text-align: right; }
        @media (max-width: 720px) { .coords-tr, .coords-br { display: none; } }

        .crosshair {
          position: absolute;
          width: 56px; height: 56px;
          bottom: 72px; left: 72px;
          opacity: 0.28;
          pointer-events: none;
        }
        .crosshair::before, .crosshair::after {
          content: '';
          position: absolute;
          background: #b08d57;
        }
        .crosshair::before { width: 1px; height: 100%; left: 50%; }
        .crosshair::after { height: 1px; width: 100%; top: 50%; }
        @media (max-width: 720px) { .crosshair { display: none; } }

        /* Kartu: putih, garis rambut, tanpa bayangan berwarna. */
        .card {
          position: relative;
          z-index: 10;
          width: min(400px, calc(100vw - 32px));
          padding: 32px 28px;
          background: #ffffff;
          border: 1px solid #e6e2db;
          border-radius: 16px;
          box-shadow:
            0 1px 2px rgba(26, 25, 23, 0.04),
            0 12px 32px -18px rgba(26, 25, 23, 0.14);
          animation: kartuMasuk 420ms cubic-bezier(0.22, 0.61, 0.2, 1) both;
        }
        @keyframes kartuMasuk {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .card { animation: none; }
        }

        .logo-area { margin-bottom: 24px; }

        .logo-badge {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 18px;
        }
        .logo-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #9c4522;
        }
        .logo-name {
          font-size: 12px;
          font-weight: 700;
          color: #1a1917;
          letter-spacing: 0.14em;
        }

        .page-title {
          font-size: 26px;
          font-weight: 600;
          color: #1a1917;
          letter-spacing: -0.025em;
          line-height: 1.1;
          margin: 0 0 6px;
        }
        .page-subtitle {
          font-size: 13px;
          color: #57524c;
          line-height: 1.6;
          margin: 0;
        }

        .divider {
          height: 1px;
          background: #e6e2db;
          margin-bottom: 22px;
        }

        .field { margin-bottom: 16px; }
        .field label {
          display: block;
          font-size: 10px;
          font-weight: 600;
          color: #57524c;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin-bottom: 7px;
        }
        .field input {
          width: 100%;
          padding: 11px 13px;
          background: #f8f7f4;
          border: 1px solid #e6e2db;
          border-radius: 9px;
          font-size: 13.5px;
          color: #1a1917;
          font-family: inherit;
          outline: none;
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }
        .field input::placeholder { color: #8a857e; }
        .field input:focus {
          border-color: #9c4522;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(156, 69, 34, 0.10);
        }

        .error-box {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 10px 12px;
          background: rgba(180, 69, 63, 0.07);
          border: 1px solid rgba(180, 69, 63, 0.22);
          border-radius: 9px;
          margin-bottom: 18px;
          font-size: 12.5px;
          color: #9a3b36;
          line-height: 1.5;
        }
        .error-box svg { flex-shrink: 0; margin-top: 1px; }

        /* Tombol utama: tinta pekat, bukan teal. */
        .btn {
          width: 100%;
          padding: 12px;
          background: #1a1917;
          color: #f8f7f4;
          border: none;
          border-radius: 9px;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.15s ease, transform 0.15s ease;
        }
        .btn:hover:not(:disabled) { background: #2e2c29; }
        .btn:active:not(:disabled) { transform: translateY(1px); }
        .btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .btn-inner { display: flex; align-items: center; justify-content: center; gap: 8px; }

        .spinner {
          width: 13px; height: 13px;
          border: 2px solid rgba(248, 247, 244, 0.35);
          border-top-color: #f8f7f4;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .footer-note {
          margin-top: 22px;
          text-align: center;
          font-family: ui-monospace, "SF Mono", Menlo, monospace;
          font-size: 10px;
          /* Label kecil: warna harus tetap terbaca di latar putih, bukan hanya
             terlihat samar. #8a857e hanya 3,66:1. */
          color: #6f6a62;
          letter-spacing: 0.06em;
        }

        @media (prefers-reduced-motion: reduce) {
          .spinner { animation: none; }
        }
      `}</style>

      <div className="login-root">
        <div className="grid-bg" />
        <div className="ring ring-1" /><div className="ring ring-2" />
        <div className="ring ring-3" /><div className="ring ring-4" />
        <div className="ring ring-5" />
        <div className="crosshair" />

        <div className="coords coords-tl">0°01'S / 109°19'E<br />PONTIANAK · WKB</div>
        <div className="coords coords-tr">SAYBA ARC<br />RESTRICTED ACCESS</div>
        <div className="coords coords-br">SYS:ADMIN · SUPABASE AUTH</div>

        <div className="card">
          {/* Garis ukur kuningan di tepi atas kartu: detail yang sama dengan
              batas section di situs publik, jadi panel admin tidak terasa
              seperti aplikasi lain. */}
          <div className="rule-ticks absolute inset-x-0 top-0 rounded-t-[inherit]" aria-hidden="true" />
          <div className="logo-area">
            <div className="logo-badge">
              <div className="logo-dot" />
              <span className="logo-name">SAYBA ARC</span>
            </div>
            <h1 className="page-title">Admin Panel</h1>
            <p className="page-subtitle">Masuk dengan akun Supabase Anda</p>
          </div>

          <div className="divider" />

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                autoComplete="email"
                autoFocus
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="error-box">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            <button type="submit" className="btn" disabled={loading}>
              <div className="btn-inner">
                {loading && <div className="spinner" />}
                {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
              </div>
            </button>
          </form>

          <p className="footer-note">SAYBA ARC · ADMIN SYSTEM · SECURE</p>
        </div>
      </div>
    </>
  )
}
