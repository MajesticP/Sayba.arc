"use client"

import { useEffect, useState, useCallback, useRef, useId, cloneElement, isValidElement } from "react"
import type { Portfolio, PortfolioInsert, Layanan, Informasi, Berita, PromoBanner, LogoLoopItem, ContentBlock, LayananFAQ, ProcessStep, KategoriScope } from "@/lib/database.types"
import { LAYANAN_DEPTS as DEFAULT_DEPTS, type LayananDept } from "@/lib/layanan-config"
import { LayoutGrid, Layers, Settings, Plus, Pencil, Trash2, RefreshCw, Search, X, Save, ChevronDown, ChevronUp, ExternalLink, Map, CheckCircle, AlertCircle, Loader2, Tag, Users, ImageIcon, Menu, Newspaper, GalleryHorizontalEnd, ListOrdered, Heading, AlignLeft, ImagePlus, Info, AlertTriangle, Star, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import EditorIsi from "./editor-isi"
import BagianLipat from "./bagian-lipat"
import { ringkasDariIsi } from "@/lib/ringkasan"
import { gambarAmanAtau } from "@/lib/gambar"
/**
 * Slug dari judul: huruf kecil, tanda baca dibuang, spasi jadi tanda hubung.
 * Dulu ada di lib/news-data; dipindah ke sini karena hanya admin yang memakainya.
 */
function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

// Departemen layanan bersifat tetap, dua dept dari lib/layanan-config.ts,
// dibaca lewat /api/admin/tipe. Kategori informasi dikelola di tab tersendiri
// (tabel `kategori`, lewat /api/admin/kategori, mencakup tiga modul).

// ── Types ──────────────────────────────────────────────────────────────────
type Tab = "portfolio" | "layanan" | "informasi" | "kategori" | "berita" | "promo" | "logo"

/**
 * Satu kategori terpusat (tabel `kategori`). Kolom `scope` menentukan modul
 * pemakainya: "layanan", "berita", atau "informasi". Satu daftar melayani
 * ketiganya, jadi admin tidak perlu mengelola tiga tempat terpisah.
 */
interface KategoriRow {
  id: string
  scope: KategoriScope
  slug: string
  label: string
  description: string | null
  color: string
  sort_order: number
  status: "active" | "draft"
}

// Tautan gambar dirapikan lewat satu modul bersama (lib/gambar): tautan Drive
// maupun tautan luar sama-sama diarahkan ke proksi situs ini, supaya gambar
// tidak diblokir kebijakan keamanan dan langsung terlihat di pratinjau.
const gdriveToImg = gambarAmanAtau

// Format gambar yang boleh diunggah. Pemeriksaan di klien ini hanya untuk
// umpan balik cepat; server tetap memvalidasi format sebenarnya dari isi
// berkas. Semua gambar (JPG/PNG/WebP/GIF/SVG) otomatis dikonversi ke WebP.
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]
const ALLOWED_IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]
const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.svg,image/jpeg,image/png,image/webp,image/gif,image/svg+xml"

function isAllowedImageFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return ALLOWED_IMAGE_TYPES.includes(file.type) || ALLOWED_IMAGE_EXT.some((ext) => name.endsWith(ext))
}

type DeptFilter = "semua" | string
type Status = "active" | "draft" | "archived"
type Toast = { id: number; msg: string; type: "success" | "error" }

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim()
}

const STATUS_LABEL: Record<Status, string> = { active: "Active", draft: "Draft", archived: "Archived" }
const STATUS_CLASS: Record<Status, string> = {
  active: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  draft: "bg-yellow-500/10 text-yellow-400 ring-yellow-500/20",
  archived: "bg-white/5 text-white/70 ring-white/10",
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1", STATUS_CLASS[status])}>
      {STATUS_LABEL[status]}
    </span>
  )
}

function DeptBadge({ dept, depts }: { dept: string; depts: LayananDept[] }) {
  const cfg = depts.find(d => d.value === dept)
  if (!cfg) return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 text-white/60 ring-1 ring-white/10">{dept}</span>
  )
  // Warna aksen diambil dari data departemen (kolom `color`), bukan kelas Tailwind,
  // supaya badge tetap benar walau warna dept diubah tanpa deploy. Warna itu
  // hanya dipakai untuk cincin dan titik; teks memakai `text-paper` supaya
  // tetap terbaca walau warna dept gelap.
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-paper"
      style={{ backgroundColor: `${cfg.color}1a`, boxShadow: `inset 0 0 0 1px ${cfg.color}33` }}
    >
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full border border-white/15 flex-shrink-0" style={{ backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  )
}

function tabIcon(t: Tab, size = 14) {
  if (t === "portfolio") return <LayoutGrid size={size} />
  if (t === "layanan") return <Layers size={size} />
  if (t === "informasi") return <Newspaper size={size} />
  if (t === "kategori") return <Tag size={size} />
  if (t === "berita") return <Newspaper size={size} />
  if (t === "promo") return <GalleryHorizontalEnd size={size} />
  if (t === "logo") return <ImageIcon size={size} />
  return <Settings size={size} />
}
function tabLabel(t: Tab) {
  if (t === "portfolio") return "Portofolio"
  if (t === "layanan") return "Layanan"
  if (t === "informasi") return "Informasi"
  if (t === "kategori") return "Kategori"
  if (t === "berita") return "Berita"
  if (t === "promo") return "Produk"
  if (t === "logo") return "Logo"
  return "Pengaturan"
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [depts, setDepts] = useState<LayananDept[]>(DEFAULT_DEPTS)
  const [tab, setTab] = useState<Tab>("portfolio")
  const [deptFilter, setDeptFilter] = useState<DeptFilter>("semua")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const fetchDepts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tipe")
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data)) setDepts(data.length > 0 ? data : DEFAULT_DEPTS)
    } catch {}
  }, [])

  const getDept = (value: string) => depts.find(d => d.value === value)

  const [katModal, setKatModal] = useState(false)
  const [katEdit, setKatEdit] = useState<KategoriRow | null>(null)
  // Modal departemen: dipakai saat sub-tab Departemen aktif.
  const [deptModal, setDeptModal] = useState(false)
  const [deptEdit, setDeptEdit] = useState<LayananDept | null>(null)
  // Sub-tab di dalam tab Kategori: satu tempat untuk empat cakupan.
  const [katScope, setKatScope] = useState<KategoriScope | "departemen">("layanan")
  const [search, setSearch] = useState("")
  const [showSearch, setShowSearch] = useState(false)

  const [portfolioData, setPortfolioData] = useState<Portfolio[]>([])
  const [layananData, setLayananData] = useState<Layanan[]>([])
  const [informasiData, setInformasiData] = useState<Informasi[]>([])
  const [beritaData, setBeritaData] = useState<Berita[]>([])
  const [promoData, setPromoData] = useState<PromoBanner[]>([])
  const [logoData, setLogoData] = useState<LogoLoopItem[]>([])
  const [kategoriData, setKategoriData] = useState<KategoriRow[]>([])

  // Penyaring kategori per modul. Dipakai form Layanan, Berita, dan Informasi
  // supaya tiap form hanya menampilkan kategorinya sendiri.
  const kategoriBerita = kategoriData.filter((k) => k.scope === "berita")
  const kategoriLayanan = kategoriData.filter((k) => k.scope === "layanan")
  const kategoriInformasi = kategoriData.filter((k) => k.scope === "informasi")

  /** Label kategori untuk sebuah slug; tampilkan slug apa adanya bila tak ada. */
  const kategoriLabel = (scope: KategoriScope, slug: string): string =>
    kategoriData.find((k) => k.scope === scope && k.slug === slug)?.label ?? slug
  const kategoriLabelBerita = (slug: string) => kategoriLabel("berita", slug)

  // Nama berkas unggahan diambil dari hash isinya, jadi mengunggah berkas yang
  // identik mengembalikan URL yang sudah dipakai record lain. Modal yang
  // dibatalkan hanya boleh menghapus objek yang tidak dirujuk data mana pun.
  // `kecualiId` dipakai jalur simpan: baris yang sedang diedit memang sengaja
  // meninggalkan URL lamanya, tapi baris LAIN yang kebetulan memakai URL sama
  // tidak boleh ikut kehilangan gambarnya.
  const urlMediaDipakai = useCallback((url: string, kecualiId?: string) => {
    const sama = (v: string | null | undefined) => !!v && v === url
    const hidup = (id: string) => id !== kecualiId
    return portfolioData.some(p => hidup(p.id) && (sama(p.image_url) || sama(p.og_image)))
      || layananData.some(l => hidup(l.id) && (sama(l.image_url) || sama(l.og_image) || (l.gallery ?? []).some(sama) || (l.content_blocks ?? []).some(b => b.type === "image" && sama(b.image_url))))
      || informasiData.some(i => hidup(i.id) && (sama(i.image_url) || sama(i.og_image)))
      || beritaData.some(b => hidup(b.id) && (sama(b.image_url) || sama(b.og_image)))
      || promoData.some(p => hidup(p.id) && sama(p.image_url))
      || logoData.some(l => hidup(l.id) && sama(l.image_url))
  }, [portfolioData, layananData, informasiData, beritaData, promoData, logoData])
  const [loadingP, setLoadingP] = useState(true)
  const [loadingL, setLoadingL] = useState(true)
  const [loadingI, setLoadingI] = useState(true)
  const [loadingB, setLoadingB] = useState(true)
  const [loadingPm, setLoadingPm] = useState(true)
  const [loadingLg, setLoadingLg] = useState(true)
  const [loadingK, setLoadingK] = useState(true)

  const [toasts, setToasts] = useState<Toast[]>([])
  const toastCounter = useRef(0)

  const [pfModal, setPfModal] = useState(false)
  const [pfEdit, setPfEdit] = useState<Portfolio | null>(null)
  const [lvModal, setLvModal] = useState(false)
  const [lvEdit, setLvEdit] = useState<Layanan | null>(null)
  const [inModal, setInModal] = useState(false)
  const [inEdit, setInEdit] = useState<Informasi | null>(null)
  const [brModal, setBrModal] = useState(false)
  const [brEdit, setBrEdit] = useState<Berita | null>(null)
  const [pmModal, setPmModal] = useState(false)
  const [pmEdit, setPmEdit] = useState<PromoBanner | null>(null)
  const [lgModal, setLgModal] = useState(false)
  const [lgEdit, setLgEdit] = useState<LogoLoopItem | null>(null)
  // `table` bisa "tipe" untuk departemen: datanya di tabel layanan_depts,
  // bukan salah satu dari tabel konten biasa.
  const [deleteTarget, setDeleteTarget] = useState<{ table: Tab | "tipe"; id: string; name: string; scope?: KategoriScope } | null>(null)
  const deleteRef = useRef<{ table: Tab | "tipe"; id: string; name: string; scope?: KategoriScope } | null>(null)

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    const id = ++toastCounter.current
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  const fetchPortfolio = useCallback(async () => {
    setLoadingP(true)
    try {
      const res = await fetch("/api/admin/portfolio")
      if (!res.ok) showToast("Gagal memuat portfolio", "error")
      else setPortfolioData(await res.json())
    } catch {
      showToast("Gagal memuat portfolio", "error")
    } finally { setLoadingP(false) }
  }, [showToast])

  const fetchLayanan = useCallback(async () => {
    setLoadingL(true)
    try {
      const res = await fetch("/api/admin/layanan")
      if (!res.ok) showToast("Gagal memuat layanan", "error")
      else setLayananData(await res.json())
    } catch {
      showToast("Gagal memuat layanan", "error")
    } finally { setLoadingL(false) }
  }, [showToast])

  const fetchInformasi = useCallback(async () => {
    setLoadingI(true)
    try {
      const res = await fetch("/api/admin/informasi")
      if (!res.ok) showToast("Gagal memuat informasi", "error")
      else setInformasiData(await res.json())
    } catch {
      showToast("Gagal memuat informasi", "error")
    } finally { setLoadingI(false) }
  }, [showToast])

  const fetchBerita = useCallback(async () => {
    setLoadingB(true)
    try {
      const res = await fetch("/api/admin/berita")
      if (!res.ok) showToast("Gagal memuat berita", "error")
      else setBeritaData(await res.json())
    } catch {
      showToast("Gagal memuat berita", "error")
    } finally { setLoadingB(false) }
  }, [showToast])

  const fetchPromo = useCallback(async () => {
    setLoadingPm(true)
    try {
      const res = await fetch("/api/admin/promo")
      if (!res.ok) showToast("Gagal memuat banner", "error")
      else setPromoData(await res.json())
    } catch {
      showToast("Gagal memuat banner", "error")
    } finally { setLoadingPm(false) }
  }, [showToast])

  const fetchLogo = useCallback(async () => {
    setLoadingLg(true)
    try {
      const res = await fetch("/api/admin/logo")
      if (!res.ok) showToast("Gagal memuat logo", "error")
      else setLogoData(await res.json())
    } catch {
      showToast("Gagal memuat logo", "error")
    } finally { setLoadingLg(false) }
  }, [showToast])

  // Kategori terpusat: satu endpoint melayani Layanan, Berita, dan Informasi.
  // Data disimpan lengkap lalu disaring per scope saat dipakai.
  const fetchKategori = useCallback(async () => {
    setLoadingK(true)
    try {
      const res = await fetch("/api/admin/kategori")
      if (!res.ok) showToast("Gagal memuat kategori", "error")
      else setKategoriData(await res.json())
    } catch {
      showToast("Gagal memuat kategori", "error")
    } finally { setLoadingK(false) }
  }, [showToast])

  useEffect(() => { fetchDepts(); fetchPortfolio(); fetchLayanan(); fetchInformasi(); fetchKategori(); fetchBerita(); fetchPromo(); fetchLogo() }, [fetchDepts, fetchPortfolio, fetchLayanan, fetchInformasi, fetchKategori, fetchBerita, fetchPromo, fetchLogo])

  const filteredPortfolio = portfolioData.filter(p => {
    const matchDept = deptFilter === "semua" || p.dept === deptFilter
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase())
    return matchDept && matchSearch
  })

  const filteredLayanan = layananData.filter(l => {
    const matchDept = deptFilter === "semua" || l.dept === deptFilter
    const matchSearch = !search || l.title.toLowerCase().includes(search.toLowerCase()) || l.description?.toLowerCase().includes(search.toLowerCase())
    return matchDept && matchSearch
  })

  const filteredInformasi = informasiData.filter(b => {
    if (!search) return true
    const q = search.toLowerCase()
    return b.title.toLowerCase().includes(q)
      || (b.excerpt ?? "").toLowerCase().includes(q)
  })

  const filteredBerita = beritaData.filter(b => {
    if (!search) return true
    const q = search.toLowerCase()
    return b.title.toLowerCase().includes(q)
      || (b.excerpt ?? "").toLowerCase().includes(q)
      || (kategoriLabelBerita(b.category) ?? "").toLowerCase().includes(q)
  })

  const filteredKategori = kategoriData.filter(k => {
    // Hanya kategori dari cakupan yang sedang dibuka.
    if (k.scope !== katScope) return false
    if (!search) return true
    const q = search.toLowerCase()
    return k.label.toLowerCase().includes(q)
      || k.slug.toLowerCase().includes(q)
      || (k.description ?? "").toLowerCase().includes(q)
  })

  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    const target = deleteRef.current
    if (!target || deleting) return
    setDeleting(true)
    try {
      // Bidang dihapus lewat endpoint sendiri karena tabelnya berbeda.
      if ((target.table as string) === "tipe") {
        const res = await fetch(`/api/admin/tipe?value=${encodeURIComponent(target.id)}`, { method: "DELETE" })
        if (!res.ok) throw new Error((await res.json()).error ?? "Gagal menghapus departemen")
        setDeleteTarget(null); deleteRef.current = null
        fetchDepts(); fetchLayanan()
        showToast("Bidang dihapus")
        return
      }
      // Kategori informasi memakai kolom `slug` sebagai kunci, bukan `id`.
      const res = target.table === "kategori"
        ? await fetch(`/api/admin/kategori?scope=${encodeURIComponent((target as { scope?: string }).scope ?? "informasi")}&slug=${encodeURIComponent(target.id)}`, { method: "DELETE" })
        : await fetch(`/api/admin/${target.table}?id=${target.id}`, { method: "DELETE" })
      if (!res.ok) {
        let errMsg = "Delete gagal"
        try { errMsg = (await res.json()).error ?? errMsg } catch {}
        showToast(errMsg, "error"); return
      }
      showToast("Data berhasil dihapus")
      setDeleteTarget(null); deleteRef.current = null
      if (target.table === "portfolio") fetchPortfolio()
      else if (target.table === "layanan") fetchLayanan()
      else if (target.table === "informasi") fetchInformasi()
      else if (target.table === "kategori") fetchKategori()
      else if (target.table === "berita") fetchBerita()
      else if (target.table === "promo") fetchPromo()
      else fetchLogo()
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete gagal", "error")
    } finally { setDeleting(false) }
  }

  const switchTab = (t: Tab) => {
    setTab(t); setDeptFilter("semua"); setSearch(""); setShowSearch(false); setSidebarOpen(false)
    if (t === "berita") fetchBerita()
    else if (t === "promo") fetchPromo()
    else if (t === "logo") fetchLogo()
    else if (t === "kategori") fetchKategori()
  }

  const handleAdd = () => {
    // Sub-tab Departemen punya modalnya sendiri: datanya di tabel
    // layanan_depts, bukan tabel kategori.
    if (tab === "kategori" && katScope === "departemen") {
      setDeptEdit(null); setDeptModal(true); return
    }
    if (tab === "portfolio") { setPfEdit(null); setPfModal(true) }
    else if (tab === "layanan") { setLvEdit(null); setLvModal(true) }
    else if (tab === "informasi") { setInEdit(null); setInModal(true) }
    else if (tab === "kategori") { setKatEdit(null); setKatModal(true) }
    else if (tab === "berita") { setBrEdit(null); setBrModal(true) }
    else if (tab === "promo") { setPmEdit(null); setPmModal(true) }
    else if (tab === "logo") { setLgEdit(null); setLgModal(true) }
  }

  const isLoading = (tab === "portfolio" && loadingP) || (tab === "layanan" && loadingL) || (tab === "informasi" && loadingI) || (tab === "kategori" && loadingK) || (tab === "berita" && loadingB) || (tab === "promo" && loadingPm) || (tab === "logo" && loadingLg)

  return (
    <div className="min-h-screen bg-ink text-white font-sans">

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── SIDEBAR ─────────────────────────────────────────── */}
      <aside className={cn(
        "fixed top-0 left-0 bottom-0 z-50 w-[210px] bg-ink-800 border-r border-white/[0.07] flex flex-col transition-transform duration-200 ease-out",
        "lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="px-4 py-4 border-b border-white/[0.07] flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-paper flex items-center justify-center flex-shrink-0">
            <Map size={13} className="text-ink" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-extrabold text-[12.5px] tracking-tight leading-none">SAYBA ARC</p>
            <p className="text-[9.5px] text-white/70 mt-0.5">Admin Panel</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} aria-label="Tutup menu" className="lg:hidden text-white/70 hover:text-white/70 p-1">
            <X size={15} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
          <p className="text-[9px] font-bold uppercase tracking-widest text-white/70 px-2 mb-2">Menu</p>
          {(["portfolio", "layanan", "informasi", "kategori", "berita", "promo", "logo"] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              className={cn(
                "w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12.5px] font-medium transition-all",
                tab === t ? "bg-paper/10 text-paper" : "text-white/60 hover:text-white/70 hover:bg-white/[0.04]"
              )}
            >
              {tabIcon(t, 13)}
              {tabLabel(t)}
              <span className={cn("ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md", tab === t ? "bg-paper/20 text-paper" : "bg-white/[0.06] text-white/70")}>
                {t === "portfolio" ? portfolioData.length : t === "layanan" ? layananData.length : t === "informasi" ? informasiData.length : t === "kategori" ? kategoriData.length : t === "berita" ? beritaData.length : t === "logo" ? logoData.length : promoData.length}
              </span>
            </button>
          ))}

          {tab === "layanan" && (
            <div className="pt-2 border-t border-white/[0.05] mt-2">
              <p className="text-[9px] font-bold uppercase tracking-widest text-white/70 px-2 mb-1.5 mt-2">Per Bidang</p>
              {depts.map(d => (
                <div key={d.value} className="flex items-center justify-between px-2.5 py-0.5">
                  <span className="text-[11px] text-white/70 truncate">{d.label}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/[0.04] text-white/70 ml-2 flex-shrink-0">
                    {layananData.filter(l => l.dept === d.value).length}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-white/70 px-2 mb-2">Info</p>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-white/60 hover:text-white/70 hover:bg-white/[0.04] transition-all"
            >
              <Settings size={13} />Supabase
              <ExternalLink size={10} className="ml-auto opacity-50" />
            </a>
          </div>
        </nav>

        <div className="px-3 pb-4">
          <div className="bg-ink-700 border border-white/[0.06] rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-[11px] font-medium text-white/60">Supabase</p>
              <p className="text-[9.5px] text-white/70">Connected</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN ─────────────────────────────────────────────── */}
      <div className="lg:ml-[210px] flex flex-col min-h-screen pb-[56px] lg:pb-0">

        {/* Header */}
        <header className="h-12 bg-ink-800 border-b border-white/[0.07] flex items-center px-3 gap-2 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu"
            className="lg:hidden text-white/60 hover:text-white/70 p-1.5 rounded-lg hover:bg-white/[0.05] transition-all flex-shrink-0"
          >
            <Menu size={18} />
          </button>

          <h1 className="font-bold text-[14px] flex-1 truncate">{tabLabel(tab)}</h1>

          {(tab === "portfolio" || tab === "layanan" || tab === "informasi" || tab === "kategori" || tab === "berita") && (
            <button
              onClick={() => { if (showSearch) setSearch(""); setShowSearch(v => !v) }}
              aria-label={showSearch ? "Sembunyikan pencarian" : "Tampilkan pencarian"}
              className={cn("p-1.5 rounded-lg transition-all", showSearch ? "text-paper bg-paper/10" : "text-white/60 hover:text-white/70 hover:bg-white/[0.05]")}
            >
              <Search size={15} />
            </button>
          )}

          <button
            onClick={() => { if (tab === "portfolio") fetchPortfolio(); else if (tab === "layanan") fetchLayanan(); else if (tab === "informasi") fetchInformasi(); else if (tab === "kategori") fetchKategori(); else if (tab === "berita") fetchBerita(); else if (tab === "logo") fetchLogo(); else fetchPromo() }}
            aria-label="Muat ulang data"
            className="p-1.5 rounded-lg text-white/60 hover:text-white/70 hover:bg-white/[0.05] transition-all"
          >
            <RefreshCw size={14} className={cn(isLoading ? "animate-spin" : "")} />
          </button>

          <button
            onClick={handleAdd}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all flex-shrink-0"
          >
            <Plus size={13} />
            <span className="hidden sm:inline">
              {tab === "kategori"
                ? `Tambah ${KATEGORI_SCOPES.find(x => x.value === katScope)?.label ?? "Kategori"}`
                : "Tambah"}
            </span>
          </button>

          <form method="post" action="/admin/logout">
            <button type="submit" className="px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-white/60 hover:text-white/70 hover:bg-white/[0.05] transition-all flex-shrink-0">Keluar</button>
          </form>
        </header>
        {/* Garis ukur kuningan: penanda batas kepala panel, menggemakan
            penggaris pada emblem di situs publik. */}
        <div className="rule-ticks-dark shrink-0" aria-hidden="true" />

        {/* Search bar (expandable) */}
        {showSearch && (tab === "portfolio" || tab === "layanan" || tab === "informasi" || tab === "kategori" || tab === "berita") && (
          <div className="bg-ink-800 border-b border-white/[0.07] px-3 py-2 flex items-center gap-2">
            <Search size={12} className="text-white/70 flex-shrink-0" />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Cari ${tabLabel(tab)}…`}
              className="flex-1 bg-transparent text-[13px] text-white placeholder:text-white/70 outline-none"
            />
            {search && <button onClick={() => setSearch("")} aria-label="Hapus pencarian" className="text-white/70 hover:text-white/60"><X size={12} /></button>}
          </div>
        )}

        {/* Dept filter pills: hanya untuk konten yang memang ber-departemen */}
        {(tab === "portfolio" || tab === "layanan") && (
          <div className="bg-ink-800 border-b border-white/[0.07] px-3 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {(["semua", ...depts.map(d => d.value)] as DeptFilter[]).map(d => (
              <button
                key={d}
                onClick={() => setDeptFilter(d)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap flex-shrink-0 transition-all",
                  deptFilter === d
                    ? "bg-paper/10 text-paper ring-1 ring-paper/20"
                    : "text-white/70 bg-white/[0.03] hover:text-white/70 hover:bg-white/[0.05]"
                )}
              >
                {d === "semua" ? "Semua" : getDept(d)?.label ?? d}
              </button>
            ))}
          </div>
        )}

        {/* Sub-tab Kategori: satu baris pilihan cakupan. Menggantikan
            keharusan berpindah tab untuk mengurus kategori tiap modul. */}
        {tab === "kategori" && (
          <div className="bg-ink-800 border-b border-white/[0.07] px-3 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {KATEGORI_SCOPES.map(sc => {
              const jumlah = sc.value === "departemen"
                ? depts.length
                : kategoriData.filter(k => k.scope === sc.value).length
              const aktif = katScope === sc.value
              return (
                <button
                  key={sc.value}
                  onClick={() => setKatScope(sc.value)}
                  title={sc.hint}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap flex-shrink-0 transition-all inline-flex items-center gap-1.5",
                    aktif
                      ? "bg-paper/10 text-paper ring-1 ring-paper/20"
                      : "text-white/70 bg-white/[0.03] hover:text-white/70 hover:bg-white/[0.05]"
                  )}
                >
                  {sc.label}
                  <span className={cn("text-[9.5px] font-bold px-1 py-0.5 rounded", aktif ? "bg-paper/20" : "bg-white/[0.06]")}>
                    {jumlah}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Main content */}
        <main key={tab} className="page-enter p-3 sm:p-5 flex-1">
          {/* Stats */}
          <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-4 gap-2 mb-3 overflow-x-auto sm:overflow-visible scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0">
            <StatCard label="Total Portofolio" value={portfolioData.length} color="#e3a17a" />
            <StatCard label="Total Layanan" value={layananData.length} color="#e3a17a" />
            <StatCard label="Total Informasi" value={informasiData.length} color="#e3a17a" />
            {depts.map(d => (
              <StatCard key={d.value} label={`Layanan ${d.label}`} value={layananData.filter(l => l.dept === d.value).length} color={d.color} />
            ))}
          </div>



          {/* Table card */}
          <div className="bg-ink-800 border border-white/[0.07] rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.07]">
              <p className="font-bold text-[13px] flex-1 truncate">
                {tab === "portfolio" ? "Daftar Portofolio"
                  : tab === "layanan" ? "Daftar Layanan"
                  : tab === "informasi" ? "Daftar Informasi"
                  : tab === "kategori"
                    ? (katScope === "departemen"
                        ? "Daftar Bidang"
                        : `Kategori ${KATEGORI_SCOPES.find(x => x.value === katScope)?.label ?? ""}`)
                  : tab === "berita" ? "Daftar Berita"
                  : tab === "logo" ? "Logo Loop Beranda"
                  : "Koleksi Produk Beranda"}
              </p>
              <span className="text-[10.5px] text-white/70 flex-shrink-0">
                {tab === "portfolio" ? filteredPortfolio.length : tab === "layanan" ? filteredLayanan.length : tab === "informasi" ? filteredInformasi.length : tab === "kategori" ? filteredKategori.length : tab === "berita" ? filteredBerita.length : tab === "logo" ? logoData.length : promoData.length} item
              </span>
            </div>

            {tab === "portfolio" ? (
              <PortfolioTable
                data={filteredPortfolio} loading={loadingP} depts={depts}
                onEdit={p => { setPfEdit(p); setPfModal(true) }}
                onDelete={p => { const t = { table: "portfolio" as Tab, id: p.id, name: p.title }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : tab === "layanan" ? (
              <LayananTable
                data={filteredLayanan} loading={loadingL} depts={depts}
                onEdit={l => { setLvEdit(l); setLvModal(true) }}
                onDelete={l => { const t = { table: "layanan" as Tab, id: l.id, name: l.title }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : tab === "informasi" ? (
              <InformasiTable
                data={filteredInformasi} loading={loadingI} kategori={kategoriData}
                onEdit={p => { setInEdit(p); setInModal(true) }}
                onDelete={p => { const t = { table: "informasi" as Tab, id: p.id, name: p.title }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : tab === "kategori" ? (
              katScope === "departemen" ? (
                <DepartemenTable
                  data={depts} loading={false}
                  jumlahLayanan={v => layananData.filter(l => l.dept === v).length}
                  onEdit={d => { setDeptEdit(d); setDeptModal(true) }}
                  onDelete={d => {
                    const t = { table: "tipe" as const, id: d.value, name: d.label }
                    deleteRef.current = t
                    setDeleteTarget(t)
                  }}
                />
              ) : (
                <KategoriTable
                  data={filteredKategori} loading={loadingK}
                  scopeLabel={KATEGORI_SCOPES.find(x => x.value === katScope)?.label ?? "Kategori"}
                  onEdit={k => { setKatEdit(k); setKatModal(true) }}
                  onDelete={k => { const t = { table: "kategori" as Tab, id: k.slug, name: k.label, scope: k.scope }; deleteRef.current = t; setDeleteTarget(t) }}
                />
              )
            ) : tab === "berita" ? (
              <BeritaTable
                data={filteredBerita} loading={loadingB}
                labelKategori={kategoriLabelBerita}
                onEdit={b => { setBrEdit(b); setBrModal(true) }}
                onDelete={b => { const t = { table: "berita" as Tab, id: b.id, name: b.title }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : tab === "promo" ? (
              <PromoTable
                data={promoData} loading={loadingPm}
                onEdit={b => { setPmEdit(b); setPmModal(true) }}
                onDelete={b => { const t = { table: "promo" as Tab, id: b.id, name: b.alt }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : tab === "logo" ? (
              <LogoTable
                data={logoData} loading={loadingLg}
                onEdit={b => { setLgEdit(b); setLgModal(true) }}
                onDelete={b => { const t = { table: "logo" as Tab, id: b.id, name: b.name }; deleteRef.current = t; setDeleteTarget(t) }}
              />
            ) : null}
          </div>
        </main>
      </div>

      {/* ── MOBILE BOTTOM NAV ──────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-ink-800 border-t border-white/[0.07] flex z-30 safe-area-pb">
        {(["portfolio", "layanan", "informasi", "kategori", "berita", "promo", "logo"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => switchTab(t)}
            className={cn(
              "flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-all",
              tab === t ? "text-paper" : "text-white/70"
            )}
          >
            {tabIcon(t, 16)}
            <span className="text-[8.5px] font-semibold">{tabLabel(t)}</span>
          </button>
        ))}
      </nav>

      {/* ── MODALS ─────────────────────────────────────────────── */}
      <PortfolioModal open={pfModal} initial={pfEdit} depts={depts} urlDipakai={urlMediaDipakai} onClose={() => setPfModal(false)}
        onSaved={() => { setPfModal(false); fetchPortfolio(); showToast(pfEdit ? "Portofolio diperbarui" : "Portofolio ditambahkan") }}
        onError={showToast} />
      <LayananModal open={lvModal} initial={lvEdit} depts={depts} allLayanan={layananData} urlDipakai={urlMediaDipakai} onClose={() => setLvModal(false)}
        onSaved={() => { setLvModal(false); fetchLayanan(); showToast(lvEdit ? "Layanan diperbarui" : "Layanan ditambahkan") }}
        onError={showToast} />
      <InformasiModal open={inModal} initial={inEdit} kategori={kategoriInformasi} urlDipakai={urlMediaDipakai} onClose={() => setInModal(false)}
        onSaved={() => { setInModal(false); fetchInformasi(); showToast(inEdit ? "Informasi diperbarui" : "Informasi ditambahkan") }}
        onError={showToast} />
      <BeritaModal open={brModal} initial={brEdit} kategori={kategoriBerita} labelKategori={kategoriLabelBerita} allBerita={beritaData} urlDipakai={urlMediaDipakai} onClose={() => setBrModal(false)}
        onSaved={() => { setBrModal(false); fetchBerita(); showToast(brEdit ? "Berita diperbarui" : "Berita ditambahkan") }}
        onError={showToast} />
      <PromoModal open={pmModal} initial={pmEdit} nextOrder={promoData.length + 1} urlDipakai={urlMediaDipakai} onClose={() => setPmModal(false)}
        onSaved={() => { setPmModal(false); fetchPromo(); showToast(pmEdit ? "Produk diperbarui" : "Produk ditambahkan") }}
        onError={showToast} />
      <LogoModal open={lgModal} initial={lgEdit} nextOrder={logoData.length + 1} urlDipakai={urlMediaDipakai} onClose={() => setLgModal(false)}
        onSaved={() => { setLgModal(false); fetchLogo(); showToast(lgEdit ? "Logo diperbarui" : "Logo ditambahkan") }}
        onError={showToast} />
      <DepartemenModal open={deptModal} initial={deptEdit}
        onClose={() => setDeptModal(false)}
        onSaved={() => { setDeptModal(false); fetchDepts(); fetchLayanan(); showToast(deptEdit ? "Bidang diperbarui" : "Bidang ditambahkan") }}
        onError={showToast} />
      <KategoriModal open={katModal} initial={katEdit}
        defaultScope={(katScope === "departemen" ? "layanan" : katScope) as KategoriScope}
        onClose={() => setKatModal(false)}
        onSaved={() => { setKatModal(false); fetchKategori(); showToast(katEdit ? "Kategori diperbarui" : "Kategori ditambahkan") }}
        onError={showToast} />

      <Modal open={!!deleteTarget} onClose={() => { deleteRef.current = null; setDeleteTarget(null) }} maxW="max-w-sm">
        <ModalHeader icon={<Trash2 size={15} className="text-red-400" />} iconBg="bg-red-500/10" title="Konfirmasi Hapus" onClose={() => { deleteRef.current = null; setDeleteTarget(null) }} />
        <div className="px-4 py-4">
          <p className="text-[13px] text-white/60 leading-relaxed">
            Yakin hapus <span className="text-white font-semibold">"{deleteTarget?.name}"</span>? Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
        <ModalFooter>
          <button onClick={() => { deleteRef.current = null; setDeleteTarget(null) }} disabled={deleting} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
          <button onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all disabled:opacity-50">
            {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
            {deleting ? "Menghapus…" : "Ya, Hapus"}
          </button>
        </ModalFooter>
      </Modal>

      {/* Toasts */}
      <div className="fixed bottom-16 lg:bottom-5 right-3 flex flex-col gap-2 z-[999] max-w-[calc(100vw-24px)]">
        {toasts.map(t => (
          <div key={t.id} className={cn(
            "flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[12px] font-medium shadow-xl bg-ink-700",
            t.type === "success" ? "border-emerald-500/25" : "border-red-500/25"
          )}>
            {t.type === "success"
              ? <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />
              : <AlertCircle size={14} className="text-red-400 flex-shrink-0" />}
            <span className="truncate">{t.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stat Card ──────────────────────────────────────────────────────────────
// Warna sebuah bidang dipakai sebagai aksen kartu statistik. Warna itu bisa
// sangat gelap (baru dibuat default-nya #1a1917), dan angka gelap di atas
// ink-800 tidak terbaca sama sekali, jadi angka jatuh ke tembaga terang.
function warnaAngka(hex: string): string {
  const n = hex.replace("#", "")
  if (n.length !== 6) return "#e3a17a"
  const bobot = [0.2126, 0.7152, 0.0722]
  const L = [0, 2, 4]
    .map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .reduce((acc, c, idx) => acc + bobot[idx] * (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), 0)
  return L < 0.142 ? "#e3a17a" : hex
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="group bg-ink-800 border border-white/[0.07] rounded-xl p-2.5 sm:p-3 relative overflow-hidden hover:border-white/15 transition-colors min-w-[122px] flex-shrink-0 sm:min-w-0 sm:flex-shrink">
      <div className="absolute top-0 left-0 right-0 h-[2px] transition-all duration-300 group-hover:h-[3px]" style={{ backgroundColor: color }} />
      {/* Garis ukur kecil di kanan bawah: detail yang sama dengan strip
          fakta di beranda. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2.5 h-[4px] w-6 border-t opacity-40 transition-opacity duration-300 group-hover:opacity-70"
        style={{
          borderColor: color,
          backgroundImage: `repeating-linear-gradient(to right, ${color} 0 1px, transparent 1px 4px)`,
          backgroundSize: "100% 3px",
          backgroundRepeat: "no-repeat",
        }}
      />
      <p className="text-[9px] font-bold uppercase tracking-wider text-white/70 mb-1 sm:mb-1.5 leading-tight truncate">{label}</p>
      <p className="text-[21px] sm:text-[26px] font-extrabold leading-none tracking-tight tabular-nums" style={{ color: warnaAngka(color) }}>{value}</p>
    </div>
  )
}

// ── Mobile card row ────────────────────────────────────────────────────────
function CardRow({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <div className="border-b border-white/[0.04] px-4 py-3 flex items-start gap-3 hover:bg-white/[0.02] transition-colors">
      <div className="flex-1 min-w-0">{children}</div>
      <div className="flex items-center gap-1.5 flex-shrink-0 pt-0.5">{actions}</div>
    </div>
  )
}

// ── Portfolio Table ────────────────────────────────────────────────────────
function PortfolioTable({ data, loading, onEdit, onDelete, depts }: {
  data: Portfolio[]; loading: boolean; depts: LayananDept[]
  onEdit: (p: Portfolio) => void; onDelete: (p: Portfolio) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="portofolio" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Judul & Deskripsi", "Dept", "Slug", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(p => (
              <tr key={p.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3">
                  <p className="text-[13px] font-medium text-white">{p.title}</p>
                  {p.description && <p className="text-[11px] text-white/70 mt-0.5 max-w-[240px] truncate">{p.description}</p>}
                </td>
                <td className="px-4 py-3"><DeptBadge dept={p.dept} depts={depts} /></td>
                <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">{p.slug}</code></td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(p)} aria-label={`Edit ${p.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(p)} aria-label={`Hapus ${p.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(p => (
          <CardRow key={p.id} actions={<><button onClick={() => onEdit(p)} aria-label={`Edit ${p.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(p)} aria-label={`Hapus ${p.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <p className="text-[13px] font-medium text-white truncate">{p.title}</p>
            {p.description && <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{p.description}</p>}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <DeptBadge dept={p.dept} depts={depts} />
              <StatusBadge status={p.status} />
              <code className="text-[10px] text-white/70">{p.slug}</code>
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Layanan Table ──────────────────────────────────────────────────────────
function LayananTable({ data, loading, onEdit, onDelete, depts }: {
  data: Layanan[]; loading: boolean; depts: LayananDept[]
  onEdit: (l: Layanan) => void; onDelete: (l: Layanan) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="layanan" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Judul & Deskripsi", "Tipe / Sub-Kategori", "Slug", "Gambar / Icon", "Harga", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(l => (
              <tr key={l.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[13px] font-medium text-white">{l.title}</p>
                    {l.featured_order !== null && l.featured_order !== undefined && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-paper/15 text-paper text-[9px] font-bold"><Star size={9} className="inline -mt-px" aria-hidden="true" /> #{l.featured_order}</span>
                    )}
                  </div>
                  {l.description && <p className="text-[11px] text-white/70 mt-0.5 max-w-[200px] truncate">{l.description}</p>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <DeptBadge dept={l.dept} depts={depts} />
                    {l.category && <span className="inline-flex items-center gap-1 text-[10px] text-white/70"><Tag size={8} />{l.category}</span>}
                  </div>
                </td>
                <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">/services/{l.slug}</code></td>
                <td className="px-4 py-3">
                  {(l as any).image_url ? (
                    <div className="w-14 h-10 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={gdriveToImg((l as any).image_url)}
                        alt={l.title}
                        className="w-full object-cover"
                        style={{ height: "100%" }}
                        onError={e => { (e.target as HTMLImageElement).style.display = "none" }}
                      />
                    </div>
                  ) : (
                    <code className="text-[10px] bg-paper/10 text-paper px-1.5 py-0.5 rounded-md">{l.icon || "Tanpa gambar"}</code>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[10px] text-white/60">
                    {l.featured_order ? `Unggulan #${l.featured_order}` : "Reguler"}
                  </span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(l)} aria-label={`Edit ${l.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(l)} aria-label={`Hapus ${l.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(l => (
          <CardRow key={l.id} actions={<><button onClick={() => onEdit(l)} aria-label={`Edit ${l.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(l)} aria-label={`Hapus ${l.title}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <div className="flex items-center gap-1.5 truncate">
              <p className="text-[13px] font-medium text-white truncate">{l.title}</p>
              {l.featured_order !== null && l.featured_order !== undefined && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-paper/15 text-paper text-[9px] font-bold flex-shrink-0"> #{l.featured_order}</span>
              )}
            </div>
            {l.description && <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{l.description}</p>}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <DeptBadge dept={l.dept} depts={depts} />
              <StatusBadge status={l.status} />
              {l.icon && !((l as any).image_url) && <code className="text-[10px] bg-paper/10 text-paper px-1.5 py-0.5 rounded-md">{l.icon}</code>}
              {(l as any).image_url && (
                <div className="w-10 h-7 rounded-md overflow-hidden border border-white/[0.07] bg-ink-700 flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={gdriveToImg((l as any).image_url)} alt={l.title} className="w-full object-cover" style={{ height: "100%" }} onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                </div>
              )}
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Portfolio Modal ────────────────────────────────────────────────────────
function PortfolioModal({ open, initial, onClose, onSaved, onError, depts, urlDipakai }: {
  open: boolean; initial: Portfolio | null; depts: LayananDept[]
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  type PF = Omit<PortfolioInsert, "id" | "created_at" | "features" | "tech_stack" | "meta_keywords"> & { features: string; tech_stack: string; meta_keywords: string }
  const blank: PF = { title: "", slug: "", dept: (depts[0]?.value ?? "arcgis") as PF["dept"], category: "", description: "", image_url: "", result_url: "", features: "", tech_stack: "", status: "active", meta_title: "", meta_description: "", meta_keywords: "", og_image: "", canonical_url: "" }
  const [form, setForm] = useState<PF>(blank)
  const [saving, setSaving] = useState(false)
  const [slugManual, setSlugManual] = useState(false)
  // Files uploaded (or replaced) during this modal session. Only actually
  // deleted from Storage once we know the outcome, see handleSubmit/handleClose.
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      const i = initial as any
      setForm({ title: initial.title, slug: initial.slug, dept: initial.dept, category: initial.category ?? "", description: initial.description ?? "", image_url: initial.image_url ?? "", result_url: initial.result_url ?? "", features: Array.isArray(initial.features) ? initial.features.join("\n") : "", tech_stack: Array.isArray(initial.tech_stack) ? initial.tech_stack.join("\n") : "", status: initial.status,
        meta_title: i.meta_title ?? "", meta_description: i.meta_description ?? "", meta_keywords: Array.isArray(i.meta_keywords) ? i.meta_keywords.join("\n") : "", og_image: i.og_image ?? "", canonical_url: i.canonical_url ?? "" })
      setSlugManual(true)
    } else { setForm(blank); setSlugManual(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const handleTitle = (v: string) => { set("title", v); if (!slugManual) set("slug", slugify(v)) }

  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.title || !form.slug) { onError("Judul dan slug wajib diisi", "error"); return }
    setSaving(true)
    const payload = { ...form, category: form.category || null, description: form.description || null, image_url: form.image_url || null, result_url: form.result_url || null, features: form.features ? form.features.split("\n").map(s => s.trim()).filter(Boolean) : null, tech_stack: form.tech_stack ? form.tech_stack.split("\n").map(s => s.trim()).filter(Boolean) : null,
      meta_title: form.meta_title || null, meta_description: form.meta_description || null,
      meta_keywords: form.meta_keywords ? form.meta_keywords.split("\n").map(s => s.trim()).filter(Boolean) : null,
      og_image: form.og_image || null, canonical_url: form.canonical_url || null }
    const res = initial
      ? await fetch(`/api/admin/portfolio?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/portfolio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    const finalUrls = new Set([payload.image_url, payload.og_image].filter(Boolean) as string[])
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => !finalUrls.has(u) && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  return (
    <Modal open={open} onClose={handleClose}>
      <ModalHeader icon={<LayoutGrid size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Portofolio" : "Tambah Portofolio"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <Field label="Judul Proyek" required><Input value={form.title} onChange={handleTitle} placeholder="Sistem Pemetaan Tata Ruang" /></Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Slug" required><Input value={form.slug} onChange={v => { setSlugManual(true); set("slug", v) }} placeholder="sistem-pemetaan" /></Field>
          <Field label="Bidang" required><Select value={form.dept} onChange={v => set("dept", v)} options={depts.map(d => ({ value: d.value, label: d.label }))} /></Field>
        </div>
        <Field label="Deskripsi"><Textarea value={form.description ?? ""} onChange={v => set("description", v)} placeholder="Deskripsi singkat proyek…" /></Field>

        {/* Bagian yang jarang diubah dikelompokkan supaya form tetap ringkas. */}
        <BagianLipat
          label="Tampilan & Hasil"
          ringkas={`${form.category || "tanpa kategori"} · ${form.status}${form.result_url ? " · ada tautan hasil" : ""}`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Kategori" hint="Teks bebas untuk pengelompokan internal."><Input value={form.category ?? ""} onChange={v => set("category", v)} placeholder="Web GIS…" /></Field>
            <Field label="Status" hint="Draft disembunyikan dari publik."><Select value={form.status} onChange={v => set("status", v)} options={[{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }, { value: "archived", label: "Archived" }]} /></Field>
          </div>

          <Field label="URL Hasil Proyek" hint="Tautan ke hasil atau demo proyek (opsional)."><Input value={form.result_url ?? ""} onChange={v => set("result_url", v)} placeholder="https://link-hasil.com" /></Field>

          <ImageUploadField value={form.image_url ?? ""} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="portfolio" label="Gambar Utama" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Fitur (1 per baris)" hint="Poin-poin fitur utama proyek."><Textarea value={form.features} onChange={v => set("features", v)} placeholder={"Login\nDashboard\nExport PDF"} /></Field>
            <Field label="Tech Stack (1 per baris)" hint="Teknologi yang dipakai."><Textarea value={form.tech_stack} onChange={v => set("tech_stack", v)} placeholder={"Next.js\nPrisma\nPostgreSQL"} /></Field>
          </div>
        </BagianLipat>

        <SeoFields
          metaTitle={form.meta_title ?? ""} onMetaTitle={v => set("meta_title", v)}
          metaDescription={form.meta_description ?? ""} onMetaDescription={v => set("meta_description", v)}
          metaKeywords={form.meta_keywords} onMetaKeywords={v => set("meta_keywords", v)}
          canonicalUrl={form.canonical_url ?? ""} onCanonicalUrl={v => set("canonical_url", v)}
          ogImage={form.og_image ?? ""} onOgImage={v => set("og_image", v)}
          onTrackChange={trackImageChange}
          ogFolder="portfolio"
          titleFallback="Judul Proyek"
          descFallback="Deskripsi"
          slugPlaceholder="https://sayba.id/portfolio/slug-lain"
        />

      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}


// ── Editor galeri multi-foto ────────────────────────────────────────────────
function GalleryEditor({ items, onChange, onTrackChange }: {
  items: string[]; onChange: (v: string[]) => void
  onTrackChange: (oldUrl: string, newUrl: string) => void
}) {
  const inputId = useId()
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState("")

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return
    setErr(""); setUploading(true)
    const added: string[] = []
    for (const file of Array.from(files)) {
      if (!isAllowedImageFile(file)) { setErr("Hanya gambar JPG, PNG, WebP, GIF, atau SVG yang diizinkan"); continue }
      if (file.size > 4.5 * 1024 * 1024) { setErr("Ukuran tiap file maksimal 4,5MB"); continue }
      const fd = new FormData(); fd.append("file", file); fd.append("folder", "layanan")
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
      if (!res.ok) { setErr((await res.json()).error ?? "Upload gagal"); continue }
      const data = await res.json()
      onTrackChange("", data.url)
      added.push(data.url)
    }
    setUploading(false)
    if (added.length) onChange([...items, ...added])
  }

  const remove = (i: number) => { onTrackChange(items[i], ""); onChange(items.filter((_, idx) => idx !== i)) }
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items];[next[i], next[j]] = [next[j], next[i]]; onChange(next)
  }

  return (
    <Field label="Galeri Foto" hint="Beberapa gambar sekaligus. Tampil sebagai grid di halaman layanan; urutan mengikuti daftar ini (foto #1 paling atas).">
      <input id={inputId} type="file" multiple accept={IMAGE_ACCEPT} className="hidden"
        onChange={e => { handleFiles(e.target.files); e.target.value = "" }} />
      <label htmlFor={inputId} aria-disabled={uploading}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold bg-ink-700 border border-white/[0.07] text-white/60 hover:text-white hover:border-white/20 transition-all cursor-pointer aria-disabled:opacity-50 aria-disabled:pointer-events-none">
        {uploading ? <Loader2 size={13} className="animate-spin" /> : <ImagePlus size={13} />}
        {uploading ? "Mengunggah…" : "Tambah Foto"}
      </label>
      {err && <p className="text-[10px] text-red-400 mt-1">{err}</p>}
      {items.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
          {items.map((url, i) => (
            <div key={`${url}-${i}`} className="relative group aspect-square rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Galeri ${i + 1}`} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.opacity = "0.25" }} />
              <span className="absolute top-1 left-1 text-[9px] font-bold text-white/80 bg-black/50 px-1 rounded">{i + 1}</span>
              <button type="button" onClick={() => remove(i)} aria-label={`Hapus foto ${i + 1}`} className="absolute top-1 right-1 w-5 h-5 rounded-md bg-black/60 text-white/70 hover:text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X size={11} /></button>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-1.5 py-1 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" onClick={() => move(i, -1)} aria-label={`Geser foto ${i + 1} ke atas`} disabled={i === 0} className="text-white/70 hover:text-white disabled:opacity-25"><ChevronUp size={12} /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Geser foto ${i + 1} ke bawah`} disabled={i === items.length - 1} className="text-white/70 hover:text-white disabled:opacity-25"><ChevronDown size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Field>
  )
}

// ── Editor blok isi (sub-judul / paragraf / daftar / gambar) ────────────────
const BLOCK_TYPES: { type: ContentBlock["type"]; label: string; icon: React.ReactNode }[] = [
  { type: "heading", label: "Sub-judul", icon: <Heading size={11} /> },
  { type: "paragraph", label: "Paragraf", icon: <AlignLeft size={11} /> },
  { type: "list", label: "Daftar", icon: <ListOrdered size={11} /> },
  { type: "image", label: "Gambar", icon: <ImagePlus size={11} /> },
]

function ContentBlocksEditor({ blocks, onChange, onTrackChange }: {
  blocks: ContentBlock[]; onChange: (v: ContentBlock[]) => void
  onTrackChange: (oldUrl: string, newUrl: string) => void
}) {
  const update = (i: number, patch: Partial<ContentBlock>) => { const next = [...blocks]; next[i] = { ...next[i], ...patch }; onChange(next) }
  const add = (type: ContentBlock["type"]) => onChange([...blocks, type === "image" ? { type, image_url: "", caption: "" } : { type, text: "" }])
  const remove = (i: number) => { const b = blocks[i]; if (b.type === "image" && b.image_url) onTrackChange(b.image_url, ""); onChange(blocks.filter((_, idx) => idx !== i)) }
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= blocks.length) return; const next = [...blocks];[next[i], next[j]] = [next[j], next[i]]; onChange(next) }
  const meta = (t: ContentBlock["type"]) => BLOCK_TYPES.find(x => x.type === t)

  return (
    <Field label="Blok Isi Halaman" hint="Susun isi halaman layanan dari potongan-potongan: sub-judul, paragraf, daftar berbutir, atau gambar. Urutannya bebas dan bisa digeser.">
      <div className="space-y-2">
        {blocks.map((b, i) => (
          <div key={i} className="rounded-lg border border-white/[0.07] bg-ink-700 p-2.5 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-paper bg-paper/10 px-1.5 py-0.5 rounded">
                {meta(b.type)?.icon}{meta(b.type)?.label ?? b.type}
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button type="button" onClick={() => move(i, -1)} aria-label={`Geser blok ${i + 1} ke atas`} disabled={i === 0} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronUp size={12} /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Geser blok ${i + 1} ke bawah`} disabled={i === blocks.length - 1} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronDown size={12} /></button>
                <button type="button" onClick={() => remove(i)} aria-label={`Hapus blok ${i + 1}`} className="text-white/70 hover:text-red-400"><X size={12} /></button>
              </div>
            </div>
            {b.type === "heading" && <Input value={b.text ?? ""} onChange={v => update(i, { text: v })} placeholder="Sub-judul bagian…" />}
            {b.type === "paragraph" && <Textarea value={b.text ?? ""} onChange={v => update(i, { text: v })} placeholder="Tulis satu paragraf…" />}
            {b.type === "list" && (
              <>
                <Textarea value={b.text ?? ""} onChange={v => update(i, { text: v })} placeholder={"Butir pertama\nButir kedua\nButir ketiga"} />
                <p className="text-[10px] text-white/70">Tulis satu butir per baris.</p>
              </>
            )}
            {b.type === "image" && (
              <>
                <ImageUploadField value={b.image_url ?? ""} onChange={v => update(i, { image_url: v })} onTrackChange={onTrackChange} folder="layanan" label="Gambar Blok" />
                <Input value={b.caption ?? ""} onChange={v => update(i, { caption: v })} placeholder="Keterangan gambar (opsional)" />
              </>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 mt-2">
        {BLOCK_TYPES.map(t => (
          <button key={t.type} type="button" onClick={() => add(t.type)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-ink-700 border border-white/[0.07] text-white/70 hover:text-paper hover:border-paper/30 transition-all">
            <Plus size={11} />{t.label}
          </button>
        ))}
      </div>
    </Field>
  )
}

// ── Editor FAQ per layanan ──────────────────────────────────────────────────
function FaqEditor({ items, onChange }: { items: LayananFAQ[]; onChange: (v: LayananFAQ[]) => void }) {
  const update = (i: number, patch: Partial<LayananFAQ>) => { const next = [...items]; next[i] = { ...next[i], ...patch }; onChange(next) }
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= items.length) return; const next = [...items];[next[i], next[j]] = [next[j], next[i]]; onChange(next) }
  return (
    <Field label="FAQ (Pertanyaan Umum)" hint="Tanya-jawab yang tampil sebagai akordeon di halaman layanan. Kosongkan bila tidak diperlukan.">
      <div className="space-y-2">
        {items.map((f, i) => (
          <div key={i} className="rounded-lg border border-white/[0.07] bg-ink-700 p-2.5 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-white/70">#{i + 1}</span>
              <div className="ml-auto flex items-center gap-1.5">
                <button type="button" onClick={() => move(i, -1)} aria-label={`Geser FAQ ${i + 1} ke atas`} disabled={i === 0} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronUp size={12} /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Geser FAQ ${i + 1} ke bawah`} disabled={i === items.length - 1} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronDown size={12} /></button>
                <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} aria-label={`Hapus FAQ ${i + 1}`} className="text-white/70 hover:text-red-400"><X size={12} /></button>
              </div>
            </div>
            <Input value={f.question} onChange={v => update(i, { question: v })} placeholder="Pertanyaan…" />
            <Textarea value={f.answer} onChange={v => update(i, { answer: v })} placeholder="Jawaban…" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, { question: "", answer: "" }])}
        className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-ink-700 border border-white/[0.07] text-white/70 hover:text-paper hover:border-paper/30 transition-all">
        <Plus size={11} />Tambah FAQ
      </button>
    </Field>
  )
}

// ── Editor tahap proses kerja (diagram alir) ────────────────────────────────
function ProcessStepsEditor({ steps, onChange }: { steps: ProcessStep[]; onChange: (v: ProcessStep[]) => void }) {
  const update = (i: number, patch: Partial<ProcessStep>) => { const next = [...steps]; next[i] = { ...next[i], ...patch }; onChange(next) }
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= steps.length) return; const next = [...steps];[next[i], next[j]] = [next[j], next[i]]; onChange(next) }
  return (
    <Field label="Tahap Proses Kerja" hint="Tahapan yang digambar sebagai diagram alir di halaman layanan. Kosongkan untuk memakai 6 tahap bawaan (Konsultasi → SPK → Invoice DP → Review → Pelunasan → Serah Terima).">
      <div className="space-y-2">
        {steps.map((s, i) => (
          <div key={i} className="rounded-lg border border-white/[0.07] bg-ink-700 p-2.5 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-white/70">Tahap {i + 1}</span>
              <div className="ml-auto flex items-center gap-1.5">
                <button type="button" onClick={() => move(i, -1)} aria-label={`Geser tahap ${i + 1} ke atas`} disabled={i === 0} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronUp size={12} /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Geser tahap ${i + 1} ke bawah`} disabled={i === steps.length - 1} className="text-white/70 hover:text-white disabled:opacity-20"><ChevronDown size={12} /></button>
                <button type="button" onClick={() => onChange(steps.filter((_, idx) => idx !== i))} aria-label={`Hapus tahap ${i + 1}`} className="text-white/70 hover:text-red-400"><X size={12} /></button>
              </div>
            </div>
            <Input value={s.title} onChange={v => update(i, { title: v })} placeholder="Nama tahap, mis. Konsultasi" />
            <Textarea value={s.description ?? ""} onChange={v => update(i, { description: v })} placeholder="Penjelasan singkat tahap ini…" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...steps, { title: "", description: "" }])}
        className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-ink-700 border border-white/[0.07] text-white/70 hover:text-paper hover:border-paper/30 transition-all">
        <Plus size={11} />Tambah Tahap
      </button>
    </Field>
  )
}

// ── Layanan Modal ──────────────────────────────────────────────────────────
type LayananForm = {
  title: string; slug: string; dept: string; category: string; description: string
  icon: string; image_url: string; status: Status
  gallery: string[]; content_blocks: ContentBlock[]; faqs: LayananFAQ[]; process_steps: ProcessStep[]
  featured_order: number | null
  meta_title: string; meta_description: string; meta_keywords: string; og_image: string; canonical_url: string
}

function LayananModal({ open, initial, onClose, onSaved, onError, depts, allLayanan, urlDipakai }: {
  open: boolean; initial: Layanan | null; depts: LayananDept[]; allLayanan: Layanan[]
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const blank: LayananForm = {
    title: "", slug: "", dept: depts[0]?.value ?? "it_konsulting", category: "", description: "",
    icon: "map", image_url: "", status: "active", gallery: [], content_blocks: [], faqs: [], process_steps: [],
    featured_order: null,
    meta_title: "", meta_description: "", meta_keywords: "", og_image: "", canonical_url: "",
  }
  const [form, setForm] = useState<LayananForm>(blank)
  const [saving, setSaving] = useState(false)
  const [slugManual, setSlugManual] = useState(false)
  // Files uploaded (or replaced) during this modal session. Only actually
  // deleted from Storage once we know the outcome, see handleSubmit/handleClose.
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      setForm({
        title: initial.title, slug: initial.slug, dept: initial.dept, category: initial.category ?? "",
        description: initial.description ?? "", icon: initial.icon ?? "map", image_url: initial.image_url ?? "",
        status: initial.status, gallery: initial.gallery ?? [], content_blocks: initial.content_blocks ?? [],
        faqs: initial.faqs ?? [], process_steps: initial.process_steps ?? [],
        featured_order: initial.featured_order ?? null,
        meta_title: initial.meta_title ?? "", meta_description: initial.meta_description ?? "",
        meta_keywords: (initial.meta_keywords ?? []).join("\n"), og_image: initial.og_image ?? "",
        canonical_url: initial.canonical_url ?? "",
      })
      setSlugManual(true)
    } else { setForm(blank); setSlugManual(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  const set = <K extends keyof LayananForm>(k: K, v: LayananForm[K]) => setForm(f => ({ ...f, [k]: v }))
  const handleTitle = (v: string) => { set("title", v); if (!slugManual) set("slug", slugify(v)) }

  // Modal closed/cancelled without saving: this session's uploads never made
  // it into the DB, so they're safe to delete as long as no record uses them.
  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.title || !form.slug) { onError("Nama dan slug wajib diisi", "error"); return }
    setSaving(true)
    const payload = {
      title: form.title, slug: form.slug, dept: form.dept, category: form.category || null,
      description: form.description || null, icon: form.icon || "map", image_url: form.image_url || null,
      gallery: form.gallery, content_blocks: form.content_blocks, faqs: form.faqs, process_steps: form.process_steps,
      status: form.status, featured_order: form.featured_order,
      meta_title: form.meta_title || null, meta_description: form.meta_description || null,
      meta_keywords: form.meta_keywords ? form.meta_keywords.split("\n").map(s => s.trim()).filter(Boolean) : null,
      og_image: form.og_image || null, canonical_url: form.canonical_url || null,
    }
    const res = initial
      ? await fetch(`/api/admin/layanan?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/layanan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    // Saved successfully: anything replaced/abandoned along the way is now
    // safe to delete, as long as it isn't one of the URLs that actually got saved.
    const finalUrls = new Set([
      payload.image_url, payload.og_image,
      ...form.gallery,
      ...form.content_blocks.filter(b => b.type === "image" && b.image_url).map(b => b.image_url),
    ].filter(Boolean) as string[])
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => !finalUrls.has(u) && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  const iconOptions = ["map", "globe", "database", "layers", "smartphone", "map-pin", "code", "monitor", "server", "layout", "cloud", "headphones", "shield-check", "zap", "plug", "users"]

  return (
    <Modal open={open} onClose={handleClose} maxW="max-w-2xl">
      <ModalHeader icon={<Layers size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Layanan" : "Tambah Layanan"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[70vh]">
        <Field label="Nama Layanan" required hint="Judul layanan yang tampil di daftar dan halaman layanan.">
          <Input value={form.title} onChange={handleTitle} placeholder="Pengembangan Web GIS" />
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Slug / Href" required hint={`Penanda internal. Layanan tampil di satu halaman /services, tanpa halaman terpisah.`}>
            <Input value={form.slug} onChange={v => { setSlugManual(true); set("slug", v) }} placeholder="web-gis-development" />
          </Field>
          <Field label="Bidang" required hint="Pilih salah satu: IT atau Pemetaan.">
            <Select value={form.dept} onChange={v => set("dept", v)} options={depts.map(d => ({ value: d.value, label: d.label }))} />
          </Field>
        </div>

        <Field label="Deskripsi" hint="Ringkasan singkat layanan. Dipakai di kartu daftar dan sebagai Meta Description bila kolom SEO dikosongkan.">
          <Textarea value={form.description ?? ""} onChange={v => set("description", v)} placeholder="Deskripsi layanan…" />
        </Field>

        {/* Kolom tampilan dikelompokkan supaya form ringkas. Isian yang hampir
            selalu dibiarkan apa adanya tidak ikut memakan tempat. */}
        <BagianLipat
          label="Tampilan & Media"
          ringkas={`${form.icon ? `ikon: ${form.icon}` : "tanpa ikon"} · ${form.status}${form.category ? ` · ${form.category}` : ""}`}
        >
          <Field label="Icon (Lucide)" hint="Klik salah satu untuk mengisi, atau tulis sendiri nama ikon dari lucide.dev.">
            <Input value={form.icon ?? ""} onChange={v => set("icon", v)} placeholder="map, globe, code…" />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {iconOptions.map(ic => (
                <button key={ic} type="button" onClick={() => set("icon", ic)}
                  className={cn("px-2 py-0.5 rounded-lg text-[10.5px] font-mono border transition-all",
                    form.icon === ic ? "bg-paper/10 text-paper border-paper/30" : "bg-ink-700 text-white/70 border-white/[0.06] hover:text-white/60")}>
                  {ic}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Sub-Kategori" hint="Teks bebas untuk pengelompokan internal, mis. “Web GIS”. Boleh dikosongkan.">
              <Input value={form.category} onChange={v => set("category", v)} placeholder="Contoh: Web GIS…" />
            </Field>
            <Field label="Status" hint="Draft disembunyikan dari publik.">
              <Select value={form.status} onChange={v => set("status", v as Status)} options={[{ value: "active", label: "Active: tampil" }, { value: "draft", label: "Draft: tersembunyi" }, { value: "archived", label: "Archived: arsip" }]} />
            </Field>
          </div>

          <ImageUploadField value={form.image_url} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="layanan" label="Gambar Utama" />
          <p className="text-[10px] text-white/70 leading-relaxed -mt-1.5">
            Bila kolom gambar pratinjau sosial (og:image) di bagian SEO dikosongkan, gambar inilah yang dipakai
            saat tautan dibagikan.
          </p>
        </BagianLipat>

        <SeoFields
          metaTitle={form.meta_title} onMetaTitle={v => set("meta_title", v)}
          metaDescription={form.meta_description} onMetaDescription={v => set("meta_description", v)}
          metaKeywords={form.meta_keywords} onMetaKeywords={v => set("meta_keywords", v)}
          canonicalUrl={form.canonical_url} onCanonicalUrl={v => set("canonical_url", v)}
          ogImage={form.og_image} onOgImage={v => set("og_image", v)}
          onTrackChange={trackImageChange}
          ogFolder="layanan"
          titleFallback="Nama Layanan"
          descFallback="Deskripsi"
          slugPlaceholder="https://sayba.id/services/slug-lain"
        />

        {/* ── Layanan Unggulan ─────────────────────────── */}
        <div className="rounded-xl border border-paper/15 bg-paper/5 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-paper">Layanan Unggulan</span>
            <span className="text-[10px] text-white/70">, tampil di beranda (maks 3 posisi)</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {([null, 1, 2, 3] as (number | null)[]).map(v => {
              const takenBy = v !== null ? allLayanan.find(l => l.featured_order === v && l.id !== initial?.id) : null
              const isSelected = form.featured_order === v
              const isTaken = !!takenBy
              return (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => set("featured_order", v)}
                  className={cn(
                    "relative px-3 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-all text-left",
                    isSelected
                      ? "bg-paper text-ink border-paper"
                      : isTaken
                        ? "bg-yellow-500/8 text-yellow-400 border-yellow-500/25 hover:bg-yellow-500/15"
                        : "bg-ink-700 text-white/60 border-white/[0.07] hover:text-white/70"
                  )}
                >
                  <span>{v === null ? "Tidak Unggulan" : `Posisi #${v}`}</span>
                  {isTaken && !isSelected && (
                    <span className="block text-[9px] font-normal opacity-70 truncate max-w-[100px]">{takenBy!.title}</span>
                  )}
                  {isTaken && isSelected && (
                    <span className="block text-[9px] font-normal opacity-80 truncate max-w-[100px]">akan geser: {takenBy!.title}</span>
                  )}
                </button>
              )
            })}
          </div>
          {form.featured_order !== null && (
            <>
              {(() => {
                const conflict = allLayanan.find(l => l.featured_order === form.featured_order && l.id !== initial?.id)
                return conflict ? (
                  <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
                    <AlertTriangle size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-[11px] text-yellow-400/90 leading-relaxed">
                      Posisi #{form.featured_order} sudah dipakai oleh <span className="font-bold">"{conflict.title}"</span>. Menyimpan akan memindahkan layanan tersebut keluar dari unggulan.
                    </p>
                  </div>
                ) : (
                  <p className="text-[10px] text-paper/70">
                    Layanan ini akan tampil di posisi #{form.featured_order} pada bagian Layanan Unggulan di beranda.
                  </p>
                )
              })()}
            </>
          )}
        </div>
        {/* Empat editor isi halaman dikelompokkan dalam satu bagian. Layanan
            baru membuka form dalam keadaan ringkas; bagian ini terbuka sendiri
            kalau layanan yang sedang diedit memang sudah punya isinya. */}
        <BagianLipat
          label="Isi Halaman Lanjutan"
          ringkas={`${form.gallery.length} foto · ${form.content_blocks.length} blok isi · ${form.faqs.length} FAQ · ${form.process_steps.length} tahap`}
          /* Dihitung dari `initial` (data yang sedang diedit), BUKAN dari
             `form`. Saat modal baru dibuka, `form` masih berisi data lama
             karena diisi lewat useEffect; kalau dibaca dari `form`, bagian
             ini bisa terbuka atau tertutup salah untuk item berikutnya. */
          awalBuka={!!initial && (
            (initial.gallery?.length ?? 0) > 0 ||
            (initial.content_blocks?.length ?? 0) > 0 ||
            (initial.faqs?.length ?? 0) > 0 ||
            (initial.process_steps?.length ?? 0) > 0
          )}
        >
          <GalleryEditor items={form.gallery} onChange={v => set("gallery", v)} onTrackChange={trackImageChange} />
          <ContentBlocksEditor blocks={form.content_blocks} onChange={v => set("content_blocks", v)} onTrackChange={trackImageChange} />
          <FaqEditor items={form.faqs} onChange={v => set("faqs", v)} />
          <ProcessStepsEditor steps={form.process_steps} onChange={v => set("process_steps", v)} />
        </BagianLipat>
      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}

// ── Informasi Table ───────────────────────────────────────────────────────────
/** Label kategori dari daftar yang dikelola admin; fallback ke slug apa adanya. */
function kategoriLabel(kategori: KategoriRow[], slug: string): string {
  return kategori.find(k => k.slug === slug)?.label ?? slug
}

function InformasiTable({ data, loading, kategori, onEdit, onDelete }: {
  data: Informasi[]; loading: boolean; kategori: KategoriRow[]
  onEdit: (b: Informasi) => void; onDelete: (b: Informasi) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="informasi" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Judul & Ringkasan", "Kategori", "Slug", "Gambar", "Tanggal", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(b => (
              <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {b.featured && <span className="text-[8.5px] font-bold uppercase tracking-widest text-paper bg-paper/10 border border-paper/25 px-1.5 py-0.5 rounded-md flex-shrink-0">Sorotan</span>}
                    <p className="text-[13px] font-medium text-white truncate max-w-[260px]">{b.title}</p>
                  </div>
                  {b.excerpt && <p className="text-[11px] text-white/70 mt-0.5 max-w-[260px] truncate">{b.excerpt}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-[10px] text-white/70"><Tag size={8} />{kategoriLabel(kategori, b.category)}</span>
                </td>
                <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">/informasi/{b.slug}</code></td>
                <td className="px-4 py-3">
                  {b.image_url ? (
                    <div className="w-14 h-10 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={gdriveToImg(b.image_url)} alt={b.title} className="w-full object-cover" style={{ height: "100%" }} onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                    </div>
                  ) : <span className="text-[10px] text-white/70 italic">Tanpa gambar</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[11.5px] text-white/70">{beritaDateLabel(b.published_at)}</span>
                  <span className="block text-[10px] text-white/70">{b.read_minutes} mnt · {b.views.toLocaleString("id-ID")} dibaca</span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <a href={`/informasi/${b.slug}`} target="_blank" rel="noreferrer" aria-label={`Buka ${b.title} di tab baru`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><ExternalLink size={12} /></a>
                    <button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(b => (
          <CardRow key={b.id} actions={<><button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <p className="text-[13px] font-medium text-white truncate">{b.title}</p>
            {b.excerpt && <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{b.excerpt}</p>}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              {b.featured && <span className="text-[8.5px] font-bold uppercase tracking-widest text-paper bg-paper/10 border border-paper/25 px-1.5 py-0.5 rounded-md">Sorotan</span>}
              <span className="text-[10px] text-white/70">{kategoriLabel(kategori, b.category)}</span>
              <StatusBadge status={b.status} />
              <span className="text-[10px] text-white/60">{beritaDateLabel(b.published_at)}</span>
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Informasi Modal ───────────────────────────────────────────────────────────
function InformasiModal({ open, initial, kategori, onClose, onSaved, onError, urlDipakai }: {
  open: boolean; initial: Informasi | null; kategori: KategoriRow[]
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const today = new Date().toISOString().slice(0, 10)
  const blank = {
    title: "", slug: "", excerpt: "", category: kategori[0]?.slug ?? "", image_url: "",
    author: "Tim SAYBA ARC", body: "", published_at: today, read_minutes: 3, views: 0,
    featured: false, tags: "", status: "active" as Status,
    meta_title: "", meta_description: "", meta_keywords: "", og_image: "", canonical_url: "",
  }
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const [slugManual, setSlugManual] = useState(false)
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      setForm({
        title: initial.title, slug: initial.slug, excerpt: initial.excerpt ?? "", category: initial.category,
        image_url: initial.image_url ?? "", author: initial.author, body: initial.body ?? "",
        published_at: initial.published_at.slice(0, 10), read_minutes: initial.read_minutes, views: initial.views,
        featured: initial.featured, tags: (initial.tags ?? []).join("\n"), status: initial.status,
        meta_title: initial.meta_title ?? "", meta_description: initial.meta_description ?? "",
        meta_keywords: (initial.meta_keywords ?? []).join("\n"), og_image: initial.og_image ?? "",
        canonical_url: initial.canonical_url ?? "",
      })
      setSlugManual(true)
    } else { setForm(blank); setSlugManual(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const handleTitle = (v: string) => { set("title", v); if (!slugManual) set("slug", slugifyTitle(v)) }

  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.title || !form.slug) { onError("Judul dan slug wajib diisi", "error"); return }
    if (!form.category) { onError("Pilih kategori informasi (kelola dulu di tab Kategori Informasi)", "error"); return }
    setSaving(true)
    const payload = {
      title: form.title, slug: form.slug, excerpt: form.excerpt || null, category: form.category,
      image_url: form.image_url || null, author: form.author || "Tim SAYBA ARC", body: form.body || null,
      published_at: form.published_at || today,
      read_minutes: Number(form.read_minutes) || 1,
      views: Number(form.views) || 0,
      featured: form.featured, status: form.status,
      tags: form.tags ? form.tags.split("\n").map(s => s.trim()).filter(Boolean) : null,
      meta_title: form.meta_title || null, meta_description: form.meta_description || null,
      meta_keywords: form.meta_keywords ? form.meta_keywords.split("\n").map(s => s.trim()).filter(Boolean) : null,
      og_image: form.og_image || null, canonical_url: form.canonical_url || null,
    }
    const res = initial
      ? await fetch(`/api/admin/informasi?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/informasi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    const finalUrls = new Set([payload.image_url, payload.og_image].filter(Boolean) as string[])
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => !finalUrls.has(u) && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  return (
    <Modal open={open} onClose={handleClose} maxW="max-w-2xl">
      <ModalHeader icon={<Newspaper size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Informasi" : "Tulis Informasi"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <Field label="Judul Artikel" required hint="Tampil sebagai judul halaman dan kartu di daftar Informasi.">
          <Input value={form.title} onChange={handleTitle} placeholder="Pemetaan Partisipatif Desa di Kalimantan Barat" />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Slug / URL" required hint={`Alamat akhir: /informasi/${form.slug || "slug"}. Huruf kecil, pakai tanda hubung.`}>
            <Input value={form.slug} onChange={v => { setSlugManual(true); set("slug", v) }} placeholder="pemetaan-partisipatif-desa" />
          </Field>
          <Field label="Kategori" required hint={kategori.length ? "Daftar ini diatur di tab Kategori Informasi." : "Belum ada kategori: buat dulu di tab Kategori Informasi."}>
            <Select value={form.category} onChange={v => set("category", v)} options={kategori.map(c => ({ value: c.slug, label: c.label }))} />
          </Field>
        </div>

        <Field label="Ringkasan" hint="Tampil di kartu daftar informasi dan otomatis dipakai sebagai Meta Description bila kolom itu dikosongkan.">
          <Textarea value={form.excerpt} onChange={v => set("excerpt", v)} placeholder="Bagaimana data lapangan yang dikumpulkan bersama warga desa diubah menjadi basis data spasial…" />
          {form.body.trim() && (
            <button
              type="button"
              onClick={() => set("excerpt", ringkasDariIsi(form.body))}
              className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-medium text-paper/70 hover:text-paper transition-colors"
            >
              <Wand2 size={11} />
              Ambil dari isi artikel
            </button>
          )}
        </Field>

        <ImageUploadField value={form.image_url} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="informasi" label="Gambar Artikel (JPG/PNG/WebP/GIF/SVG)" />

        <Field
          label="Isi Artikel"
          hint='Pakai tombol di atas kotak tulis untuk mengatur bentuk tulisan. Tidak perlu menulis penanda apa pun secara manual. Tab "Pratinjau" menampilkan hasilnya persis seperti yang dilihat pembaca.'
        >
          <EditorIsi
            value={form.body}
            onChange={v => set("body", v)}
            onUsulWaktuBaca={m => set("read_minutes", String(m))}
          />
        </Field>

        {/* Kolom yang jarang diubah dikelompokkan supaya form tetap ringkas. */}
        <BagianLipat
          label="Detail & Publikasi"
          ringkas={`${form.author || "tanpa penulis"} · ${form.published_at} · ${form.status}${form.tags.trim() ? " · ada tag" : ""}`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Penulis" hint="Nama yang tampil sebagai penulis artikel."><Input value={form.author} onChange={v => set("author", v)} placeholder="Tim GIS SAYBA ARC" /></Field>
            <Field label="Tanggal Terbit" hint="Tanggal resmi artikel dipublikasikan.">
              <input type="date" value={form.published_at} onChange={e => set("published_at", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Waktu Baca (mnt)" hint="Tombol di editor isi mengisi ini otomatis.">
              <input type="number" min={1} value={form.read_minutes} onChange={e => set("read_minutes", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
            <Field label="Jumlah Dibaca" hint="Hitungan tampilan awal.">
              <input type="number" min={0} value={form.views} onChange={e => set("views", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
            <Field label="Status" hint="Draft disembunyikan dari publik.">
              <Select value={form.status} onChange={v => set("status", v)} options={[{ value: "active", label: "Active: tampil" }, { value: "draft", label: "Draft: tersembunyi" }, { value: "archived", label: "Archived: arsip" }]} />
            </Field>
          </div>

          <Field label="Tag (1 per baris)" hint="Kata kunci internal untuk pengelompokan dan pencarian.">
            <Textarea value={form.tags} onChange={v => set("tags", v)} placeholder={"ArcGIS\nSurvei Lapangan\nTata Ruang"} />
          </Field>
        </BagianLipat>

        <button
          type="button"
          onClick={() => set("featured", !form.featured)}
          className={cn("w-full flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all",
            form.featured ? "border-paper/40 bg-paper/[0.07]" : "border-white/[0.08] bg-white/[0.02] hover:border-white/20")}
        >
          <span className={cn("mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 transition-all",
            form.featured ? "bg-paper border-paper" : "border-white/20")}>
            {form.featured && <CheckCircle size={11} className="text-ink" />}
          </span>
          <span>
            <span className={cn("block text-[12.5px] font-semibold", form.featured ? "text-paper" : "text-white/70")}>Jadikan artikel Sorotan</span>
            <span className="block text-[10.5px] text-white/70 mt-0.5">Tampil sebagai kartu besar di atas halaman /informasi. Hanya satu artikel yang bisa jadi Sorotan: menandai ini otomatis melepas tanda dari artikel lain.</span>
          </span>
        </button>

        <SeoFields
          metaTitle={form.meta_title} onMetaTitle={v => set("meta_title", v)}
          metaDescription={form.meta_description} onMetaDescription={v => set("meta_description", v)}
          metaKeywords={form.meta_keywords} onMetaKeywords={v => set("meta_keywords", v)}
          canonicalUrl={form.canonical_url} onCanonicalUrl={v => set("canonical_url", v)}
          ogImage={form.og_image} onOgImage={v => set("og_image", v)}
          onTrackChange={trackImageChange}
          ogFolder="informasi"
          titleFallback="Judul"
          descFallback="Ringkasan"
          slugPlaceholder="https://sayba.id/informasi/slug-lain"
        />
      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}



// ── Reusable UI ────────────────────────────────────────────────────────────
function Modal({ open, onClose, maxW = "max-w-lg", children }: { open: boolean; onClose: () => void; maxW?: string; children: React.ReactNode }) {
  const onCloseRef = useRef(onClose)
  const pembukaRef = useRef<HTMLElement | null>(null)
  useEffect(() => { onCloseRef.current = onClose })
  useEffect(() => {
    if (!open) return
    pembukaRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") onCloseRef.current() }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      pembukaRef.current?.focus()
    }
  }, [open])
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" className={cn("bg-ink-800 border border-white/[0.07] w-full sm:rounded-2xl rounded-t-2xl overflow-hidden shadow-2xl", maxW)}>{children}</div>
    </div>
  )
}

function ModalHeader({ icon, iconBg, title, onClose }: { icon: React.ReactNode; iconBg: string; title: string; onClose: () => void }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.07]">
      <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0", iconBg)}>{icon}</div>
      <h2 className="font-bold text-[14px] flex-1">{title}</h2>
      <button onClick={onClose} aria-label="Tutup" className="text-white/70 hover:text-white/70 transition-colors p-1 rounded-lg hover:bg-white/[0.06]"><X size={16} /></button>
    </div>
  )
}

function ModalFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-white/[0.07]">{children}</div>
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  const id = useId()
  // Hanya kontrol milik panel ini yang diberi id: anak lain (editor isi, daftar
  // blok, input berkas dengan labelnya sendiri) tidak bisa dilabeli cara ini.
  const kontrol = isValidElement(children) && (children.type === Input || children.type === Textarea || children.type === Select)
    ? cloneElement(children as React.ReactElement<{ id?: string }>, { id })
    : null
  return (
    <div>
      <label htmlFor={kontrol ? id : undefined} className="block text-[11px] font-semibold text-white/70 mb-1.5">{label}{required && <span className="text-paper ml-0.5">*</span>}</label>
      {kontrol ?? children}
      {hint && <p className="text-[10px] text-white/70 mt-1">{hint}</p>}
    </div>
  )
}

function Input({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) {
  return <input id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white placeholder:text-white/70 outline-none focus:border-paper/40 transition-colors" />
}

function Textarea({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) {
  return <textarea id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white placeholder:text-white/70 outline-none focus:border-paper/40 transition-colors resize-y" />
}

function Select({ value, onChange, options, id }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; id?: string }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={e => onChange(e.target.value)} className="w-full appearance-none bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors pr-8">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/70 pointer-events-none" />
    </div>
  )
}

// Public URL prefix for objects in the "media" bucket, used to recognize
// (and clean up) our own uploads while leaving old Google Drive links alone.
const MEDIA_URL_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/media/`

function mediaPathFromUrl(url: string): string | null {
  if (!url.startsWith(MEDIA_URL_PREFIX)) return null
  return url.slice(MEDIA_URL_PREFIX.length)
}

async function deleteMediaFile(url: string) {
  const path = mediaPathFromUrl(url)
  if (!path) return
  try {
    await fetch(`/api/admin/upload?path=${encodeURIComponent(path)}`, { method: "DELETE" })
  } catch {
    // best-effort cleanup, a failed delete just leaves an orphaned file, not a broken UI
  }
}

function ImageUploadField({ value, onChange, folder, label = "Gambar (JPG/PNG/WebP/GIF/SVG)", onTrackChange }: {
  value: string; onChange: (v: string) => void; folder: "informasi" | "layanan" | "portfolio" | "berita" | "promo" | "logo"; label?: string
  // Reports (oldUrl, newUrl) whenever the field's value changes, so the
  // parent modal can decide when it's actually safe to delete the old file
  // (only after the record is saved, never on a cancelled edit).
  onTrackChange?: (oldUrl: string, newUrl: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState("")
  const inputId = useId()

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setErr("")
    if (!isAllowedImageFile(file)) { setErr("Hanya gambar JPG, PNG, WebP, GIF, atau SVG yang diizinkan"); return }
    if (file.size > 4.5 * 1024 * 1024) { setErr("Ukuran file maksimal 4,5MB: batas request Vercel"); return }

    setUploading(true)
    const fd = new FormData()
    fd.append("file", file)
    fd.append("folder", folder)
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
    setUploading(false)
    if (!res.ok) { setErr((await res.json()).error ?? "Upload gagal"); return }
    const data = await res.json()
    onTrackChange?.(value, data.url)
    onChange(data.url)
  }

  const handleClear = () => {
    onTrackChange?.(value, "")
    onChange("")
  }

  return (
    <Field label={label} hint="JPG, PNG, WebP, GIF, atau SVG: maksimal 4,5MB. Setiap gambar otomatis dikonversi ke WebP dan dikompres di bawah 100KB; gambar besar ikut dikecilkan.">
      <input id={inputId} type="file" accept={IMAGE_ACCEPT} className="hidden"
        onChange={e => { handleFile(e.target.files?.[0]); e.target.value = "" }} />
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} aria-disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold bg-ink-700 border border-white/[0.07] text-white/60 hover:text-white hover:border-white/20 transition-all cursor-pointer aria-disabled:opacity-50 aria-disabled:pointer-events-none">
          {uploading ? <Loader2 size={13} className="animate-spin" /> : <ImageIcon size={13} />}
          {uploading ? "Mengunggah…" : "Upload Gambar"}
        </label>
        {value && (
          <button type="button" onClick={handleClear} className="text-[11px] text-white/70 hover:text-red-400 transition-colors">Hapus</button>
        )}
      </div>
      {err && <p className="text-[10px] text-red-400 mt-1">{err}</p>}
      {value && (
        <div className="mt-2 h-24 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="preview" className="w-full object-contain" style={{ height: "100%" }} onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
        </div>
      )}
    </Field>
  )
}

function TableLoading() {
  return <div className="flex items-center justify-center gap-2 py-10 text-white/70 text-[13px]"><Loader2 size={15} className="animate-spin" /> Memuat data…</div>
}

function TableEmpty({ label }: { label: string }) {
  return <div className="py-10 text-center text-white/70 text-[13px]"><LayoutGrid size={22} className="mx-auto mb-3 opacity-20" />Belum ada data {label}</div>
}

// ── SEO & Meta Tag (dipakai ulang oleh semua modal) ─────────────────────────
// Setiap kolom diberi penjelasan singkat + penghitung karakter supaya admin tahu
// batas aman sebelum Google memotong teksnya. Penghitung berubah warna saat
// melewati batas ideal, bukan memblokir, karena melewati batas itu tidak fatal.
function CharCount({ value, ideal }: { value: string; ideal: number }) {
  const n = value.length
  const over = n > ideal
  const near = !over && n > ideal * 0.9
  return (
    <span className={cn("text-[10px] font-medium tabular-nums", over ? "text-red-400" : near ? "text-amber-400" : "text-white/70")}>
      {n}/{ideal}
    </span>
  )
}


function SeoFields({
  metaTitle, onMetaTitle, metaDescription, onMetaDescription,
  metaKeywords, onMetaKeywords, canonicalUrl, onCanonicalUrl,
  ogImage, onOgImage, onTrackChange, ogFolder,
  titleFallback, descFallback, slugPlaceholder,
}: {
  metaTitle: string; onMetaTitle: (v: string) => void
  metaDescription: string; onMetaDescription: (v: string) => void
  metaKeywords: string; onMetaKeywords: (v: string) => void
  canonicalUrl: string; onCanonicalUrl: (v: string) => void
  ogImage: string; onOgImage: (v: string) => void
  onTrackChange: (oldUrl: string, newUrl: string) => void
  ogFolder: "informasi" | "layanan" | "portfolio" | "berita"
  titleFallback: string
  descFallback: string
  slugPlaceholder: string
}) {
  // Terbuka otomatis hanya kalau salah satu kolom SEO memang sudah terisi.
  // Halaman baru membuka panel ini dalam keadaan tertutup: SEO-nya sudah
  // diurus otomatis dari judul, deskripsi, dan gambar konten.
  const [buka, setBuka] = useState(
    Boolean(metaTitle || metaDescription || metaKeywords || canonicalUrl || ogImage)
  )
  const adaIsi = Boolean(metaTitle || metaDescription || metaKeywords || canonicalUrl || ogImage)

  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-expanded={buka}
        className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-white/[0.03] transition-colors"
      >
        <Info size={12} className="text-paper flex-shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">SEO & Meta Tag</span>
        {adaIsi && !buka && (
          <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-paper/15 text-paper">terisi</span>
        )}
        <span className="ml-auto text-[10.5px] text-white/70">{buka ? "Sembunyikan" : "Atur manual"}</span>
        {buka ? <ChevronUp size={13} className="text-white/70" /> : <ChevronDown size={13} className="text-white/70" />}
      </button>

      {buka && (
      <div className="px-4 pb-4 space-y-3.5 border-t border-white/[0.06] pt-3.5">
      <p className="text-[10.5px] text-white/70 leading-relaxed">
        <span className="text-white/70">SEO halaman ini sudah terisi otomatis</span> dari judul, deskripsi,
        dan gambar konten di atas: judul pencarian, cuplikan deskripsi, kata kunci, gambar pratinjau
        sosial, dan alamat kanonik semuanya diambil dari data itu. Panel ini hanya untuk
        <span className="text-white/70"> menimpa </span> hasil otomatis bila Anda punya alasan khusus,
        misalnya ingin judul pencarian yang berbeda dari judul halaman.
      </p>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-white/70">Meta Title</span>
          <CharCount value={metaTitle} ideal={60} />
        </div>
        <Input value={metaTitle} onChange={onMetaTitle} placeholder="Kosongkan = pakai judul konten + SAYBA ARC" />
        <p className="text-[10px] text-white/70 leading-relaxed">
          Judul biru yang tampil di Google. Kosongkan untuk memakai {titleFallback} + “SAYBA ARC”.
          Idealnya 50–60 karakter; lebih panjang akan dipotong dengan “…”.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-white/70">Meta Description</span>
          <CharCount value={metaDescription} ideal={160} />
        </div>
        <Textarea value={metaDescription} onChange={onMetaDescription} placeholder="Kosongkan = pakai ringkasan/deskripsi konten" />
        <p className="text-[10px] text-white/70 leading-relaxed">
          Cuplikan abu-abu di bawah judul Google. Kosongkan untuk memakai {descFallback}.
          Idealnya 150–160 karakter; terlalu panjang akan terpotong.
        </p>
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-semibold text-white/70">Meta Keywords (1 per baris)</span>
        <Textarea value={metaKeywords} onChange={onMetaKeywords} placeholder={"Kosongkan = kata kunci disusun otomatis\ndari kategori, departemen, dan judul"} />
        <p className="text-[10px] text-white/70 leading-relaxed">
          Daftar kata kunci yang relevan, satu per baris. Google tidak lagi memakai ini untuk
          peringkat, tetapi berguna untuk pencarian internal dan konsistensi topik.
        </p>
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-semibold text-white/70">Canonical URL</span>
        <Input value={canonicalUrl} onChange={onCanonicalUrl} placeholder={slugPlaceholder} />
        <p className="text-[10px] text-white/70 leading-relaxed">
          Alamat asli halaman ini. <span className="text-white/60">Kosongkan pada kondisi normal.</span> Isi
          hanya bila isi halaman ini sama persis dengan halaman lain, supaya Google tidak dianggap
          menemukan konten ganda.
        </p>
      </div>

      <ImageUploadField
        value={ogImage}
        onChange={onOgImage}
        onTrackChange={onTrackChange}
        folder={ogFolder}
        label="Gambar Pratinjau Sosial (og:image)"
      />
      <p className="text-[10px] text-white/70 leading-relaxed -mt-1.5">
        Gambar yang muncul saat tautan dibagikan ke WhatsApp, Facebook, atau X.
        <span className="text-white/60"> Kosongkan untuk memakai gambar utama halaman ini.</span> Rasio
        disarankan 1200 × 630 px.
      </p>
      </div>
      )}
    </div>
  )
}

// ── Kategori Informasi Table ────────────────────────────────────────────────
function KategoriTable({ data, loading, onEdit, onDelete, scopeLabel }: {
  data: KategoriRow[]; loading: boolean
  onEdit: (k: KategoriRow) => void; onDelete: (k: KategoriRow) => void
  /** Nama cakupan yang sedang dibuka, dipakai di keadaan kosong. */
  scopeLabel: string
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label={`kategori ${scopeLabel.toLowerCase()}`} />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Nama & Deskripsi", "Slug", "Warna", "Urutan", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(k => (
              <tr key={k.slug} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3">
                  <p className="text-[13px] font-medium text-white">{k.label}</p>
                  {k.description && <p className="text-[11px] text-white/70 mt-0.5 max-w-[260px] truncate">{k.description}</p>}
                </td>
                <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">{k.slug}</code></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border border-white/15 flex-shrink-0" style={{ backgroundColor: k.color }} />
                    <code className="text-[10px] text-white/70">{k.color}</code>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="text-[12px] text-white/60 font-mono">{k.sort_order}</span></td>
                <td className="px-4 py-3">
                  <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1",
                    k.status === "active" ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 ring-yellow-500/20")}>
                    {k.status === "active" ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(k)} aria-label={`Edit ${k.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(k)} aria-label={`Hapus ${k.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(k => (
          <CardRow key={k.slug} actions={<><button onClick={() => onEdit(k)} aria-label={`Edit ${k.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(k)} aria-label={`Hapus ${k.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full border border-white/15 flex-shrink-0" style={{ backgroundColor: k.color }} />
              <p className="text-[13px] font-medium text-white truncate">{k.label}</p>
            </div>
            {k.description && <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{k.description}</p>}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <code className="text-[10px] text-white/70">{k.slug}</code>
              <span className="text-[10px] text-white/60">Urutan {k.sort_order}</span>
              <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1",
                k.status === "active" ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 ring-yellow-500/20")}>
                {k.status === "active" ? "Aktif" : "Nonaktif"}
              </span>
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Kategori Informasi Modal ────────────────────────────────────────────────
/**
 * Warna penanda kategori, diambil dari palet situs.
 *
 * Warna-warna ini dipakai sebagai GARIS tepi dan tint tipis, bukan sebagai
 * warna teks: sebagian di antaranya (accent-brand) gagal kontras bila dipakai
 * menulis di latar terang. Teks label selalu memakai warna palet yang aman.
 */
/**
 * Empat cakupan kategori yang bisa dikelola dari satu tab.
 *
 * Dulu hanya tiga (layanan, berita, informasi) dan admin harus berpindah tab
 * untuk mengurusinya. Sekarang keempatnya ada di satu tempat dengan sub-tab,
 * termasuk departemen, karena departemen juga berfungsi sebagai pengelompok
 * di halaman Layanan dan Portofolio.
 */
/**
 * Sub-tab di dalam tab Kategori.
 *
 * Tiga pertama adalah cakupan pada tabel `kategori`. Yang keempat, Departemen,
 * dibaca dari tabel `layanan_depts` karena kolom `layanan.dept` mengacu ke
 * sana. Dari sisi Anda keduanya satu tempat: pilih sub-tab, kelola, selesai.
 */
const KATEGORI_SCOPES: { value: KategoriScope | "departemen"; label: string; hint: string }[] = [
  { value: "layanan",    label: "Layanan",    hint: "Pengelompokan pekerjaan di halaman Layanan." },
  { value: "berita",     label: "Berita",     hint: "Pengelompokan artikel di halaman Berita." },
  { value: "informasi",  label: "Informasi",  hint: "Pengelompokan dokumen di halaman Informasi." },
  { value: "departemen", label: "Bidang", hint: "Bidang kerja perusahaan: IT dan Pemetaan. Dipakai untuk mengelompokkan Layanan dan Portofolio." },
]

const KATEGORI_COLORS = [
  { color: "#1a1917", label: "Tinta" },
  { color: "#2e2c29", label: "Tinta Terang" },
  { color: "#9c4522", label: "Tembaga" },
  { color: "#b8663a", label: "Tembaga Muda" },
  { color: "#6b6660", label: "Abu Batu" },
  { color: "#4f5d3a", label: "Zaitun" },
]

function KategoriModal({ open, initial, defaultScope, onClose, onSaved, onError }: {
  open: boolean; initial: KategoriRow | null
  /** Cakupan yang sedang dibuka di sub-tab, dipakai untuk kategori baru. */
  defaultScope: KategoriScope
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const blank: KategoriRow = { id: "", scope: defaultScope, slug: "", label: "", description: "", color: KATEGORI_COLORS[0].color, sort_order: 0, status: "active" }
  const [form, setForm] = useState<KategoriRow>(blank)
  const [saving, setSaving] = useState(false)
  const [slugManual, setSlugManual] = useState(false)

  useEffect(() => {
    if (!open) return
    if (initial) { setForm({ ...initial, description: initial.description ?? "" }); setSlugManual(true) }
    else {
      // Kategori baru selalu masuk ke cakupan yang sedang dibuka.
      setForm({ id: "", scope: defaultScope, slug: "", label: "", description: "", color: KATEGORI_COLORS[0].color, sort_order: 0, status: "active" })
      setSlugManual(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, defaultScope])

  const set = <K extends keyof KategoriRow>(k: K, v: KategoriRow[K]) => setForm(f => ({ ...f, [k]: v }))
  const handleLabel = (v: string) => {
    set("label", v)
    if (!slugManual) set("slug", v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40))
  }

  const handleSubmit = async () => {
    if (!form.label.trim()) { onError("Nama kategori wajib diisi", "error"); return }
    if (!form.slug.trim()) { onError("Slug wajib diisi", "error"); return }
    setSaving(true)
    const payload = {
      label: form.label.trim(),
      description: form.description || null,
      color: form.color || "#6b6660",
      sort_order: Number(form.sort_order) || 0,
      status: form.status,
    }
    // Slug hanya dikirim saat membuat baru; mengubah slug akan memutus kaitan
    // dengan artikel lama yang memakai slug tersebut.
    const res = initial
      ? await fetch(`/api/admin/kategori?scope=${encodeURIComponent(initial.scope ?? form.scope ?? "informasi")}&slug=${encodeURIComponent(initial.slug)}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/kategori", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, scope: form.scope, slug: form.slug.trim() }) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Gagal menyimpan", "error"); return }
    onSaved()
  }

  return (
    <Modal open={open} onClose={onClose} maxW="max-w-lg">
      <ModalHeader icon={<Tag size={15} className="text-paper" />} iconBg="bg-paper/10"
        title={`${initial ? "Edit" : "Tambah"} Kategori ${KATEGORI_SCOPES.find(x => x.value === (initial?.scope ?? defaultScope))?.label ?? ""}`}
        onClose={onClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        {/* Cakupan kategori. Saat mengedit, cakupan dikunci: memindahkannya
            akan memutus kaitan dengan artikel lama yang memakai slug ini. */}
        <Field label="Dipakai untuk" hint={initial ? "Cakupan tidak bisa dipindah setelah kategori dibuat." : "Pilih modul yang memakai kategori ini."}>
          {initial ? (
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-ink-700 border border-white/[0.07]">
              <Tag size={12} className="text-paper" />
              <span className="text-[12.5px] text-white/70">
                {KATEGORI_SCOPES.find(x => x.value === initial.scope)?.label ?? initial.scope}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {/* Hanya tiga cakupan tabel kategori. Departemen dikelola di
                  modalnya sendiri karena tabelnya berbeda. */}
              {KATEGORI_SCOPES.filter(sc => sc.value !== "departemen").map(sc => (
                <button
                  key={sc.value}
                  type="button"
                  onClick={() => set("scope", sc.value as KategoriScope)}
                  title={sc.hint}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-all",
                    form.scope === sc.value
                      ? "bg-paper/10 text-paper border-paper/30"
                      : "bg-ink-700 text-white/60 border-white/[0.07] hover:text-white/70 hover:border-white/20"
                  )}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          )}
        </Field>

        <Field label="Nama Kategori" required hint="Label yang tampil ke pengunjung, mis. “Pengumuman”.">
          <Input value={form.label} onChange={handleLabel} placeholder="Pengumuman" />
        </Field>
        <Field label="Slug" required hint="Kode unik tanpa spasi (huruf kecil & tanda hubung). Dipakai artikel untuk menandai kategorinya. Slug tidak bisa diubah setelah dibuat.">
          <Input value={form.slug} onChange={v => { setSlugManual(true); set("slug", v.toLowerCase().replace(/[^a-z0-9-]/g, "")) }} placeholder="pengumuman" />
        </Field>
        <Field label="Deskripsi" hint="Penjelasan singkat isi kategori ini (opsional).">
          <Input value={form.description ?? ""} onChange={v => set("description", v)} placeholder="Kabar resmi dan pemberitahuan layanan" />
        </Field>
        <Field label="Warna Penanda" hint="Warna aksen dari palet situs, dipakai pada label kategori.">
          <div className="flex flex-wrap gap-2 mt-1">
            {KATEGORI_COLORS.map(c => (
              <button key={c.color} type="button" onClick={() => set("color", c.color)} title={c.label}
                className={cn("w-7 h-7 rounded-full border-2 transition-all", form.color === c.color ? "border-white scale-110" : "border-transparent hover:scale-105")}
                style={{ backgroundColor: c.color }} />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="w-4 h-4 rounded-full border border-white/15 flex-shrink-0" style={{ backgroundColor: form.color }} />
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ color: form.color, backgroundColor: `${form.color}1a`, boxShadow: `inset 0 0 0 1px ${form.color}33` }}>
              {form.label || "Preview Kategori"}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] text-white/70">Hex</span>
            <input
              value={form.color}
              onChange={e => set("color", e.target.value)}
              onBlur={e => { const v = e.target.value.trim(); if (!/^#[0-9a-fA-F]{6}$/.test(v)) set("color", "#6b6660") }}
              placeholder="#6b6660"
              className="w-28 bg-ink-700 border border-white/[0.07] rounded-lg px-2 py-1 text-[12px] font-mono text-white placeholder:text-white/70 outline-none focus:border-paper/40 transition-colors"
            />
          </div>
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Urutan Tampil" hint="Angka kecil tampil lebih dulu.">
            <input type="number" value={form.sort_order} onChange={e => set("sort_order", Number(e.target.value))}
              className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
          </Field>
          <Field label="Status" hint="Nonaktif menyembunyikan kategori dari pilihan.">
            <Select value={form.status} onChange={v => set("status", v as "active" | "draft")} options={[{ value: "active", label: "Aktif" }, { value: "draft", label: "Nonaktif" }]} />
          </Field>
        </div>
      </div>
      <ModalFooter>
        <button onClick={onClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}


// ── Departemen Table ───────────────────────────────────────────────────────
/**
 * Daftar departemen layanan.
 *
 * Berbeda dari KategoriTable karena datanya di tabel `layanan_depts`, dan
 * karena satu departemen bisa dipakai banyak layanan: kolom "Dipakai" memberi
 * tahu berapa, supaya Anda tahu departemen mana yang aman dihapus.
 */
function DepartemenTable({ data, loading, jumlahLayanan, onEdit, onDelete }: {
  data: LayananDept[]
  loading: boolean
  /** Berapa layanan yang memakai departemen ini. */
  jumlahLayanan: (value: string) => number
  onEdit: (d: LayananDept) => void
  onDelete: (d: LayananDept) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) {
    return (
      <div className="text-center py-12 px-4">
        <p className="text-white/70 text-[13px] font-medium mb-1.5">Belum ada bidang</p>
        <p className="text-white/70 text-[11.5px] max-w-sm mx-auto leading-relaxed">
          Tekan tombol Tambah Bidang untuk membuat yang pertama. Bidang dipakai
          untuk mengelompokkan layanan dan portofolio.
        </p>
      </div>
    )
  }
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Departemen", "Kode", "Lingkup Kerja", "Dipakai", "Warna", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(d => {
              const dipakai = jumlahLayanan(d.value)
              return (
                <tr key={d.value} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                  <td className="px-4 py-3">
                    <p className="text-[13px] font-medium text-white">{d.label}</p>
                    {d.description && <p className="text-[11px] text-white/70 mt-0.5 max-w-[300px] truncate">{d.description}</p>}
                  </td>
                  <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">{d.value}</code></td>
                  <td className="px-4 py-3">
                    <span className="text-[12px] text-white/60">{d.scope?.length ?? 0} butir</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1",
                      dipakai > 0 ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" : "bg-white/[0.04] text-white/70 ring-white/[0.06]")}>
                      {dipakai} layanan
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border border-white/15 flex-shrink-0" style={{ backgroundColor: d.color }} />
                      <code className="text-[10px] text-white/70">{d.color}</code>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                      <button onClick={() => onEdit(d)} aria-label={`Edit ${d.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                      <button onClick={() => onDelete(d)} aria-label={`Hapus ${d.label}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Kartu untuk layar kecil */}
      <div className="lg:hidden divide-y divide-white/[0.05]">
        {data.map(d => {
          const dipakai = jumlahLayanan(d.value)
          return (
            <div key={d.value} className="p-3.5">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg flex-shrink-0 mt-0.5" style={{ backgroundColor: `${d.color}22`, boxShadow: `inset 0 0 0 1.5px ${d.color}` }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-white truncate">{d.label}</p>
                  <code className="text-[10px] text-white/70">{d.value}</code>
                  {d.description && <p className="text-[11.5px] text-white/70 mt-1 line-clamp-2">{d.description}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1",
                      dipakai > 0 ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" : "bg-white/[0.04] text-white/70 ring-white/[0.06]")}>
                      {dipakai} layanan
                    </span>
                    <span className="text-[10px] text-white/70">{d.scope?.length ?? 0} lingkup</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => onEdit(d)} aria-label={`Edit ${d.label}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white/70 border border-white/[0.07]"><Pencil size={13} /></button>
                  <button onClick={() => onDelete(d)} aria-label={`Hapus ${d.label}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white/70 border border-white/[0.07]"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}


// ── Departemen Modal ───────────────────────────────────────────────────────
/**
 * Form tambah/edit departemen.
 *
 * Kode (value) dikunci saat mengedit: kolom `layanan.dept` menyimpan nilai itu,
 * jadi mengubahnya akan memutus kaitan dengan layanan yang sudah ada. Saat
 * membuat baru, kode diturunkan otomatis dari nama dan masih bisa disesuaikan.
 */
function DepartemenModal({ open, initial, onClose, onSaved, onError }: {
  open: boolean; initial: LayananDept | null
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const [label, setLabel] = useState("")
  const [value, setValue] = useState("")
  const [description, setDescription] = useState("")
  const [color, setColor] = useState(KATEGORI_COLORS[0].color)
  const [scope, setScope] = useState("")
  const [sortOrder, setSortOrder] = useState(1)
  const [kodeManual, setKodeManual] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (initial) {
      setLabel(initial.label); setValue(initial.value)
      setDescription(initial.description ?? ""); setColor(initial.color)
      setScope((initial.scope ?? []).join("\n")); setSortOrder(initial.sort_order ?? 1)
      setKodeManual(true)
    } else {
      setLabel(""); setValue(""); setDescription("")
      setColor(KATEGORI_COLORS[0].color); setScope(""); setSortOrder(1)
      setKodeManual(false)
    }
  }, [open, initial])

  const handleLabel = (v: string) => {
    setLabel(v)
    if (!kodeManual) {
      setValue(v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40))
    }
  }

  const handleSubmit = async () => {
    if (!label.trim()) { onError("Nama departemen wajib diisi", "error"); return }
    if (!value.trim()) { onError("Kode departemen wajib diisi", "error"); return }
    setSaving(true)
    const payload = {
      label: label.trim(),
      value: value.trim(),
      description: description.trim() || null,
      color,
      scope,
      sort_order: Number(sortOrder) || 0,
    }
    const res = initial
      ? await fetch(`/api/admin/tipe?value=${encodeURIComponent(initial.value)}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/tipe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Gagal menyimpan", "error"); return }
    onSaved()
  }

  return (
    <Modal open={open} onClose={onClose} maxW="max-w-lg">
      <ModalHeader icon={<Layers size={15} className="text-paper" />} iconBg="bg-paper/10"
        title={initial ? "Edit Bidang" : "Tambah Bidang"} onClose={onClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <Field label="Nama Bidang" required hint="Tampil sebagai judul lingkup di halaman Layanan, mis. “IT”.">
          <Input value={label} onChange={handleLabel} placeholder="IT" />
        </Field>

        <Field label="Kode" required
          hint={initial
            ? "Kode tidak bisa diubah: layanan yang sudah ada menyimpan kode ini."
            : "Dipakai di dalam sistem. Diturunkan dari nama, bisa disesuaikan. Huruf kecil, angka, garis bawah."}>
          <Input value={value} onChange={v => { setKodeManual(true); setValue(v.toLowerCase().replace(/[^a-z0-9_]/g, "")) }}
            placeholder="it_konsulting" />
        </Field>

        <Field label="Deskripsi" hint="Penjelasan singkat yang tampil di bawah nama departemen (opsional).">
          <Input value={description} onChange={setDescription} placeholder="Pengembangan perangkat lunak dan sistem informasi." />
        </Field>

        <Field label="Lingkup Kerja" hint="Satu butir per baris. Tampil sebagai daftar bercentang di kartu departemen. Boleh dikosongkan.">
          <textarea
            value={scope}
            onChange={e => setScope(e.target.value)}
            rows={5}
            placeholder={"Website & aplikasi web\nAplikasi mobile & desktop\nBackend, API, dan basis data"}
            className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[12.5px] text-white placeholder:text-white/70 outline-none focus:border-paper/40 transition-colors resize-y leading-relaxed"
          />
        </Field>

        <Field label="Warna Penanda" hint="Warna aksen dari palet situs, dipakai pada kartu departemen.">
          <div className="flex flex-wrap gap-2 mt-1">
            {KATEGORI_COLORS.map(c => (
              <button key={c.color} type="button" onClick={() => setColor(c.color)} title={c.label}
                className={cn("w-7 h-7 rounded-full border-2 transition-all", color === c.color ? "border-white scale-110" : "border-transparent hover:scale-105")}
                style={{ backgroundColor: c.color }} />
            ))}
          </div>
        </Field>

        <Field label="Urutan Tampil" hint="Angka kecil tampil lebih dulu di halaman Layanan.">
          <input type="number" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))}
            className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
        </Field>
      </div>
      <ModalFooter>
        <button onClick={onClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}


// ── Berita Table ───────────────────────────────────────────────────────────
function beritaDateLabel(iso: string) {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

function BeritaTable({ data, loading, labelKategori, onEdit, onDelete }: {
  data: Berita[]; loading: boolean
  onEdit: (b: Berita) => void; labelKategori: (slug: string) => string
  onDelete: (b: Berita) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="berita" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Judul & Ringkasan", "Kategori", "Slug", "Gambar", "Tanggal", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(b => (
              <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {b.featured && <span className="text-[8.5px] font-bold uppercase tracking-widest text-paper bg-paper/10 border border-paper/25 px-1.5 py-0.5 rounded-md flex-shrink-0">Sorotan</span>}
                    {b.auto_generated && <span title="Dibuat automation" className="text-[8.5px] font-bold uppercase tracking-widest text-white/70 bg-white/[0.06] border border-white/[0.07] px-1.5 py-0.5 rounded-md flex-shrink-0">Bot</span>}
                    <p className="text-[13px] font-medium text-white truncate max-w-[260px]">{b.title}</p>
                  </div>
                  {b.excerpt && <p className="text-[11px] text-white/70 mt-0.5 max-w-[260px] truncate">{b.excerpt}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-[10px] text-white/70"><Tag size={8} />{labelKategori(b.category)}</span>
                </td>
                <td className="px-4 py-3"><code className="text-[10px] bg-ink-700 text-white/60 px-1.5 py-0.5 rounded-md">/berita/{b.slug}</code></td>
                <td className="px-4 py-3">
                  {b.image_url ? (
                    <div className="w-14 h-10 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={gdriveToImg(b.image_url)} alt={b.title} className="w-full object-cover" style={{ height: "100%" }} onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                    </div>
                  ) : <span className="text-[10px] text-white/70 italic">Tanpa gambar</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[11.5px] text-white/70">{beritaDateLabel(b.published_at)}</span>
                  <span className="block text-[10px] text-white/70">{b.read_minutes} mnt · {b.views.toLocaleString("id-ID")} dibaca</span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <a href={`/berita/${b.slug}`} target="_blank" rel="noreferrer" aria-label={`Buka ${b.title} di tab baru`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><ExternalLink size={12} /></a>
                    <button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(b => (
          <CardRow key={b.id} actions={<><button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <p className="text-[13px] font-medium text-white truncate">{b.title}</p>
            {b.excerpt && <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{b.excerpt}</p>}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              {b.featured && <span className="text-[8.5px] font-bold uppercase tracking-widest text-paper bg-paper/10 border border-paper/25 px-1.5 py-0.5 rounded-md">Sorotan</span>}
              {b.auto_generated && <span className="text-[8.5px] font-bold uppercase tracking-widest text-white/70 bg-white/[0.06] border border-white/[0.07] px-1.5 py-0.5 rounded-md">Bot</span>}
              <span className="text-[10px] text-white/70">{labelKategori(b.category)}</span>
              <StatusBadge status={b.status} />
              <span className="text-[10px] text-white/60">{beritaDateLabel(b.published_at)}</span>
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Berita Modal ───────────────────────────────────────────────────────────
function BeritaModal({ open, initial, kategori, labelKategori, allBerita, onClose, onSaved, onError, urlDipakai }: {
  open: boolean; initial: Berita | null
  /** Kategori scope "berita" dari tabel `kategori` */
  kategori: KategoriRow[]
  /** Ubah slug kategori jadi label yang terbaca */
  labelKategori: (slug: string) => string
  /** Semua berita, dipakai untuk memeriksa posisi sorotan yang sudah terpakai. */
  allBerita: Berita[]
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const today = new Date().toISOString().slice(0, 10)
  const blank = {
    title: "", slug: "", excerpt: "", category: kategori[0]?.slug ?? "", image_url: "",
    author: "Redaksi SAYBA ARC", body: "", published_at: today, read_minutes: 3, views: 0,
    featured: false, featured_order: null as number | null, tags: "", status: "active" as Status,
    meta_title: "", meta_description: "", meta_keywords: "", og_image: "", canonical_url: "",
  }
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const [slugManual, setSlugManual] = useState(false)
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      setForm({
        title: initial.title, slug: initial.slug, excerpt: initial.excerpt ?? "", category: initial.category,
        image_url: initial.image_url ?? "", author: initial.author, body: initial.body ?? "",
        published_at: initial.published_at.slice(0, 10), read_minutes: initial.read_minutes, views: initial.views,
        featured: initial.featured, featured_order: initial.featured_order ?? null,
        tags: (initial.tags ?? []).join("\n"), status: initial.status,
        meta_title: initial.meta_title ?? "", meta_description: initial.meta_description ?? "",
        meta_keywords: (initial.meta_keywords ?? []).join("\n"), og_image: initial.og_image ?? "",
        canonical_url: initial.canonical_url ?? "",
      })
      setSlugManual(true)
    } else { setForm(blank); setSlugManual(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const handleTitle = (v: string) => { set("title", v); if (!slugManual) set("slug", slugifyTitle(v)) }

  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.title || !form.slug) { onError("Judul dan slug wajib diisi", "error"); return }
    if (!form.category) { onError("Pilih kategori berita (kelola dulu di tab Kategori Berita)", "error"); return }
    setSaving(true)
    const payload = {
      title: form.title, slug: form.slug, excerpt: form.excerpt || null, category: form.category,
      image_url: form.image_url || null, author: form.author || "Redaksi SAYBA ARC", body: form.body || null,
      published_at: form.published_at || today,
      read_minutes: Number(form.read_minutes) || 1,
      views: Number(form.views) || 0,
      // `featured` disimpan sebagai cermin `featured_order` supaya kolom lama
      // tetap benar dan berita yang sudah ditandai sorotan sebelum migrasi
      // tidak kehilangan tandanya.
      featured: form.featured_order !== null, featured_order: form.featured_order,
      status: form.status,
      tags: form.tags ? form.tags.split("\n").map(s => s.trim()).filter(Boolean) : null,
      meta_title: form.meta_title || null, meta_description: form.meta_description || null,
      meta_keywords: form.meta_keywords ? form.meta_keywords.split("\n").map(s => s.trim()).filter(Boolean) : null,
      og_image: form.og_image || null, canonical_url: form.canonical_url || null,
    }
    const res = initial
      ? await fetch(`/api/admin/berita?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/berita", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    const finalUrls = new Set([payload.image_url, payload.og_image].filter(Boolean) as string[])
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => !finalUrls.has(u) && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  return (
    <Modal open={open} onClose={handleClose} maxW="max-w-2xl">
      <ModalHeader icon={<Newspaper size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Berita" : "Tulis Berita"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <Field label="Judul Artikel" required>
          <Input value={form.title} onChange={handleTitle} placeholder="Pemetaan Partisipatif Desa di Kalimantan Barat" />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Slug / URL" required hint={`URL: /berita/${form.slug || "slug"}`}>
            <Input value={form.slug} onChange={v => { setSlugManual(true); set("slug", v) }} placeholder="pemetaan-partisipatif-desa" />
          </Field>
          <Field label="Kategori" required>
            <Select value={form.category} onChange={v => set("category", v)} options={kategori.map((c) => ({ value: c.slug, label: c.label }))} />
          </Field>
        </div>

        <Field label="Ringkasan" hint="Tampil di kartu daftar berita dan dipakai sebagai meta description bila kosong">
          <Textarea value={form.excerpt} onChange={v => set("excerpt", v)} placeholder="Bagaimana data lapangan yang dikumpulkan bersama warga desa diubah menjadi basis data spasial…" />
          {form.body.trim() && (
            <button
              type="button"
              onClick={() => set("excerpt", ringkasDariIsi(form.body))}
              className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-medium text-paper/70 hover:text-paper transition-colors"
            >
              <Wand2 size={11} />
              Ambil dari isi artikel
            </button>
          )}
        </Field>

        <ImageUploadField value={form.image_url} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="berita" label="Gambar Artikel (JPG/PNG/WebP/GIF/SVG)" />

        <Field
          label="Isi Artikel"
          hint='Pakai tombol di atas kotak tulis untuk mengatur bentuk tulisan. Tidak perlu menulis penanda apa pun secara manual. Tab "Pratinjau" menampilkan hasilnya persis seperti yang dilihat pembaca.'
        >
          <EditorIsi
            value={form.body}
            onChange={v => set("body", v)}
            onUsulWaktuBaca={m => set("read_minutes", String(m))}
          />
        </Field>

        {/* Kolom yang jarang diubah dikelompokkan supaya form tetap ringkas.
            Waktu baca bisa diisi sekali klik dari tombol di editor isi. */}
        <BagianLipat
          label="Detail & Publikasi"
          ringkas={`${form.author || "tanpa penulis"} · ${form.published_at} · ${form.status}${form.tags.trim() ? " · ada tag" : ""}`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Penulis"><Input value={form.author} onChange={v => set("author", v)} placeholder="Tim GIS SAYBA ARC" /></Field>
            <Field label="Tanggal Terbit">
              <input type="date" value={form.published_at} onChange={e => set("published_at", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Waktu Baca (mnt)" hint="Tombol di editor isi mengisi ini otomatis.">
              <input type="number" min={1} value={form.read_minutes} onChange={e => set("read_minutes", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
            <Field label="Jumlah Dibaca">
              <input type="number" min={0} value={form.views} onChange={e => set("views", e.target.value)}
                className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
            </Field>
            <Field label="Status" hint="Draft disembunyikan dari publik.">
              <Select value={form.status} onChange={v => set("status", v)} options={[{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }, { value: "archived", label: "Archived" }]} />
            </Field>
          </div>

          <Field label="Tag (1 per baris)" hint="Kata kunci internal untuk pengelompokan dan pencarian.">
            <Textarea value={form.tags} onChange={v => set("tags", v)} placeholder={"ArcGIS\nSurvei Lapangan\nTata Ruang"} />
          </Field>
        </BagianLipat>

        {/* ── Sorotan Berita (nomor 1, 2, 3) ──
            Nomor 1 tampil sebagai kartu besar paling atas di halaman /berita
            dan ikut muncul di beranda; nomor 2 dan 3 jadi kartu kecil di
            bawahnya. Angka kecil tampil lebih dulu. */}
        <div className="rounded-xl border border-paper/15 bg-paper/5 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-paper">Sorotan Berita</span>
            <span className="text-[10px] text-white/70">, tampil di beranda &amp; atas halaman berita (maks 3 posisi)</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {([null, 1, 2, 3] as (number | null)[]).map(v => {
              const takenBy = v !== null ? allBerita.find(b => b.featured_order === v && b.id !== initial?.id) : null
              const isSelected = form.featured_order === v
              const isTaken = !!takenBy
              return (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => set("featured_order", v)}
                  className={cn(
                    "relative px-3 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-all text-left",
                    isSelected
                      ? "bg-paper text-ink border-paper"
                      : isTaken
                        ? "bg-yellow-500/8 text-yellow-400 border-yellow-500/25 hover:bg-yellow-500/15"
                        : "bg-ink-700 text-white/60 border-white/[0.07] hover:text-white/70"
                  )}
                >
                  <span>{v === null ? "Bukan Sorotan" : `Sorotan #${v}`}</span>
                  {isTaken && !isSelected && (
                    <span className="block text-[9px] font-normal opacity-70 truncate max-w-[110px]">{takenBy!.title}</span>
                  )}
                  {isTaken && isSelected && (
                    <span className="block text-[9px] font-normal opacity-80 truncate max-w-[110px]">akan geser: {takenBy!.title}</span>
                  )}
                </button>
              )
            })}
          </div>
          {form.featured_order !== null && (
            (() => {
              const conflict = allBerita.find(b => b.featured_order === form.featured_order && b.id !== initial?.id)
              return conflict ? (
                <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
                  <AlertTriangle size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-[11px] text-yellow-400/90 leading-relaxed">
                    Posisi #{form.featured_order} sudah dipakai oleh <span className="font-bold">"{conflict.title}"</span>. Menyimpan akan memindahkan berita tersebut keluar dari sorotan.
                  </p>
                </div>
              ) : (
                <p className="text-[10px] text-paper/70">
                  Berita ini akan tampil di posisi sorotan #{form.featured_order}
                  {form.featured_order === 1 ? " sebagai kartu utama di paling atas halaman berita." : " sebagai kartu pendamping."}
                </p>
              )
            })()
          )}
        </div>

        <SeoFields
          metaTitle={form.meta_title} onMetaTitle={v => set("meta_title", v)}
          metaDescription={form.meta_description} onMetaDescription={v => set("meta_description", v)}
          metaKeywords={form.meta_keywords} onMetaKeywords={v => set("meta_keywords", v)}
          canonicalUrl={form.canonical_url} onCanonicalUrl={v => set("canonical_url", v)}
          ogImage={form.og_image} onOgImage={v => set("og_image", v)}
          onTrackChange={trackImageChange}
          ogFolder="berita"
          titleFallback="Judul"
          descFallback="Ringkasan"
          slugPlaceholder="https://sayba.id/berita/slug-lain"
        />
      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}

// ── Promo Banner Table ─────────────────────────────────────────────────────
function PromoTable({ data, loading, onEdit, onDelete }: {
  data: PromoBanner[]; loading: boolean
  onEdit: (b: PromoBanner) => void; onDelete: (b: PromoBanner) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="produk" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Urutan", "Foto", "Produk", "Tautan", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(b => (
              <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3"><span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-ink-700 border border-white/[0.07] text-[11px] font-bold text-white/70">{b.sort_order}</span></td>
                <td className="px-4 py-3">
                  <div className="w-20 h-8 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gdriveToImg(b.image_url)} alt={b.alt} className="w-full object-cover" style={{ height: "100%" }} onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-[13px] font-medium text-white truncate max-w-[220px]">
                    {b.title || <span className="text-white/70 italic">Tanpa nama produk</span>}
                  </p>
                  <p className="text-[10px] text-white/70 mt-0.5 truncate max-w-[220px]">
                    {b.cta_text ? `Tombol: ${b.cta_text}` : "Tanpa tombol"}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {b.cta_href
                    ? <code className="block text-[10.5px] text-white/70 max-w-[200px] truncate">{b.cta_href}</code>
                    : <span className="text-[10.5px] text-white/70 italic">Tanpa tombol</span>}
                </td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(b => (
          <CardRow key={b.id} actions={<><button onClick={() => onEdit(b)} aria-label={`Edit ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(b)} aria-label={`Hapus ${b.title ?? "produk"}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <p className="text-[13px] font-medium text-white truncate">{b.title || b.alt || "Tanpa nama produk"}</p>
            <p className="text-[10.5px] text-white/70 mt-0.5 line-clamp-1">
              {b.cta_text ? `Tombol: ${b.cta_text}` : "Tanpa tombol"}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <span className="text-[10px] text-white/60">Urutan {b.sort_order}</span>
              <StatusBadge status={b.status} />
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Promo Banner Modal ─────────────────────────────────────────────────────
function PromoModal({ open, initial, nextOrder, onClose, onSaved, onError, urlDipakai }: {
  open: boolean; initial: PromoBanner | null; nextOrder: number
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const blank = {
    image_url: "", alt: "Produk SAYBA ARC", href: "",
    title: "", cta_text: "",
    sort_order: nextOrder, status: "active" as "active" | "draft",
  }
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      setForm({
        image_url: initial.image_url, alt: initial.alt,
        href: initial.cta_href ?? "",
        title: initial.title ?? "",
        cta_text: initial.cta_text ?? "",
        sort_order: initial.sort_order, status: initial.status,
      })
    } else { setForm({ ...blank, sort_order: nextOrder }) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, nextOrder])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.image_url) { onError("Gambar banner wajib diisi", "error"); return }
    const href = form.href.trim()
    if (href && !/^(https?:\/\/|\/)/i.test(href)) {
      onError("Link harus alamat lengkap (https://...) atau halaman dalam situs (/services)", "error"); return
    }
    setSaving(true)
    // Kartu produk hanya memakai nama, foto, dan satu tombol tautan.
    const payload = {
      image_url: form.image_url, alt: form.title.trim() || "Produk SAYBA ARC",
      eyebrow: null,
      title: form.title.trim() || null,
      subtitle: null,
      description: null,
      cta_text: form.cta_text.trim() || null,
      cta_href: href || null,
      sort_order: Number(form.sort_order) || 1, status: form.status,
    }
    const res = initial
      ? await fetch(`/api/admin/promo?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => u !== payload.image_url && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  return (
    <Modal open={open} onClose={handleClose} maxW="max-w-xl">
      <ModalHeader icon={<GalleryHorizontalEnd size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Produk" : "Tambah Produk"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <ImageUploadField value={form.image_url} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="promo" label="Foto Produk (JPG/PNG/WebP/GIF/SVG)" />
        <p className="text-[10.5px] text-white/70 -mt-1.5 leading-relaxed">
          Foto tampil penuh di kartu dengan rasio <span className="text-white/70">16 : 10</span> (contoh 1600 × 1000 px) dan dipotong tengah, jadi letakkan bagian penting di tengah gambar.
        </p>

        <Field label="Nama Produk" hint="Nama yang tampil di kepala kartu">
          <Input value={form.title} onChange={v => set("title", v)} placeholder="Geofold" />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Label Tautan" hint="Teks tombol, mis. Lihat Geofold">
            <Input value={form.cta_text} onChange={v => set("cta_text", v)} placeholder="Lihat Geofold" />
          </Field>
          <Field label="Tujuan Tautan" hint="Halaman dalam situs atau alamat luar">
            <Input value={form.href} onChange={v => set("href", v)} placeholder="https://geofold.sayba.id" />
          </Field>
        </div>
        <p className="text-[10.5px] text-white/70 -mt-1.5 leading-relaxed">
          Tombol muncul di dalam kartu produk. Kalau tujuan dikosongkan, tombol mengarah ke halaman layanan.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Urutan Tampil" hint="Angka kecil tampil lebih dulu">
            <input type="number" min={1} value={form.sort_order} onChange={e => set("sort_order", e.target.value)}
              className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={v => set("status", v)} options={[{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }]} />
          </Field>
        </div>
      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}

// ── Logo Loop Table ────────────────────────────────────────────────────────
function LogoTable({ data, loading, onEdit, onDelete }: {
  data: LogoLoopItem[]; loading: boolean
  onEdit: (b: LogoLoopItem) => void; onDelete: (b: LogoLoopItem) => void
}) {
  if (loading) return <TableLoading />
  if (!data.length) return <TableEmpty label="logo" />
  return (
    <>
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.05]">
              {["Urutan", "Logo", "Nama", "Tautan", "Status", "Aksi"].map(h => (
                <th key={h} className="text-left text-[9.5px] font-bold uppercase tracking-widest text-white/70 px-4 py-2.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(b => (
              <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3"><span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-ink-700 border border-white/[0.07] text-[11px] font-bold text-white/70">{b.sort_order}</span></td>
                <td className="px-4 py-3">
                  <div className="w-16 h-8 rounded-lg overflow-hidden border border-white/[0.07] bg-ink-700 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gdriveToImg(b.image_url)} alt={b.name} className="max-h-6 max-w-14 object-contain" onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                  </div>
                </td>
                <td className="px-4 py-3"><p className="text-[13px] font-medium text-white truncate max-w-[220px]">{b.name}</p></td>
                <td className="px-4 py-3">
                  {b.href ? <code className="block text-[10.5px] text-white/70 max-w-[220px] truncate">{b.href}</code> : <span className="text-[10.5px] text-white/70 italic">Tanpa tautan</span>}
                </td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(b)} aria-label={`Edit ${b.name}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={() => onDelete(b)} aria-label={`Hapus ${b.name}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {data.map(b => (
          <CardRow key={b.id} actions={<><button onClick={() => onEdit(b)} aria-label={`Edit ${b.name}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-white/80 hover:bg-white/[0.06] transition-all flex-shrink-0"><Pencil size={13} /></button><button onClick={() => onDelete(b)} aria-label={`Hapus ${b.name}`} className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white/70 border border-white/[0.07] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all flex-shrink-0"><Trash2 size={13} /></button></>}>
            <p className="text-[13px] font-medium text-white truncate">{b.name}</p>
            <p className="text-[10.5px] text-white/70 mt-0.5 line-clamp-1">{b.href || "Tanpa tautan"}</p>
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <span className="text-[10px] text-white/60">Urutan {b.sort_order}</span>
              <StatusBadge status={b.status} />
            </div>
          </CardRow>
        ))}
      </div>
    </>
  )
}

// ── Logo Loop Modal ────────────────────────────────────────────────────────
function LogoModal({ open, initial, nextOrder, onClose, onSaved, onError, urlDipakai }: {
  open: boolean; initial: LogoLoopItem | null; nextOrder: number
  urlDipakai: (url: string, kecualiId?: string) => boolean
  onClose: () => void; onSaved: () => void; onError: (msg: string, t: "error") => void
}) {
  const blank = { name: "", image_url: "", href: "", sort_order: nextOrder, status: "active" as "active" | "draft" }
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const stagedUploads = useRef<Set<string>>(new Set())
  const replacedUrls = useRef<Set<string>>(new Set())
  const trackImageChange = (oldUrl: string, newUrl: string) => {
    if (oldUrl) replacedUrls.current.add(oldUrl)
    if (newUrl) stagedUploads.current.add(newUrl)
  }

  useEffect(() => {
    if (!open) return
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    if (initial) {
      setForm({
        name: initial.name, image_url: initial.image_url,
        href: initial.href ?? "", sort_order: initial.sort_order, status: initial.status,
      })
    } else { setForm({ ...blank, sort_order: nextOrder }) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, nextOrder])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const handleClose = () => {
    // Unggahan ber-hash isi bisa mengembalikan URL yang sudah dipakai record
    // lain, jadi hanya objek yang tidak dirujuk data mana pun yang dihapus.
    stagedUploads.current.forEach(u => { if (!urlDipakai(u)) deleteMediaFile(u) })
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onClose()
  }

  const handleSubmit = async () => {
    if (!form.image_url) { onError("Logo wajib diisi", "error"); return }
    if (!form.name.trim()) { onError("Nama logo wajib diisi", "error"); return }
    const href = form.href.trim()
    if (href && !/^(https?:\/\/|\/)/i.test(href)) {
      onError("Tautan harus alamat lengkap (https://...) atau halaman dalam situs (/services)", "error"); return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      image_url: form.image_url,
      href: href || null,
      sort_order: Number(form.sort_order) || 1,
      status: form.status,
    }
    const res = initial
      ? await fetch(`/api/admin/logo?id=${initial.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/logo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    setSaving(false)
    if (!res.ok) { onError((await res.json()).error ?? "Save failed", "error"); return }
    const toDelete = [...replacedUrls.current, ...stagedUploads.current].filter(u => u !== payload.image_url && !urlDipakai(u, initial?.id))
    toDelete.forEach(deleteMediaFile)
    stagedUploads.current.clear()
    replacedUrls.current.clear()
    onSaved()
  }

  return (
    <Modal open={open} onClose={handleClose} maxW="max-w-lg">
      <ModalHeader icon={<ImageIcon size={15} className="text-paper" />} iconBg="bg-paper/10" title={initial ? "Edit Logo" : "Tambah Logo"} onClose={handleClose} />
      <div className="px-4 py-4 space-y-3.5 overflow-y-auto max-h-[75vh]">
        <ImageUploadField value={form.image_url} onChange={v => set("image_url", v)} onTrackChange={trackImageChange} folder="logo" label="Logo (PNG/SVG/WebP)" />
        <p className="text-[10.5px] text-white/70 -mt-1.5 leading-relaxed">
          Logo tampil setinggi 40 px di garis berjalan pada hero. Pakai PNG atau SVG dengan latar transparan.
        </p>

        <Field label="Nama Logo" hint="Tampil sebagai tooltip saat logo disentuh">
          <Input value={form.name} onChange={v => set("name", v)} placeholder="Geofold" />
        </Field>

        <Field label="Tautan Langsung" hint="Dibuka saat logo diklik, boleh dibiarkan kosong">
          <Input value={form.href} onChange={v => set("href", v)} placeholder="https://geofold.sayba.id" />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Urutan Tampil" hint="Angka kecil tampil lebih dulu">
            <input type="number" min={1} value={form.sort_order} onChange={e => set("sort_order", e.target.value)}
              className="w-full bg-ink-700 border border-white/[0.07] rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-paper/40 transition-colors" />
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={v => set("status", v)} options={[{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }]} />
          </Field>
        </div>
      </div>
      <ModalFooter>
        <button onClick={handleClose} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-white/60 border border-white/[0.08] hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-50">Batal</button>
        <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold bg-paper text-ink hover:bg-accent-text transition-all disabled:opacity-50">
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Menyimpan…" : "Simpan"}
        </button>
      </ModalFooter>
    </Modal>
  )
}
