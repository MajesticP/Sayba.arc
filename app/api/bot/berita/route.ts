import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { ambilGambarSumber, kunciGambar, sidikGambar, jarakSidik, namaBerkasGambar } from "@/lib/ambil-gambar"
import { simpanGambarUtama } from "@/lib/simpan-gambar"

// Endpoint mesin untuk automation berita (Qoder Cloud / cron eksternal).
// Dipisahkan dari /api/admin/berita karena tidak memakai sesi admin:
// autentikasinya token khusus yang HANYA boleh membuat artikel.
export const runtime = "nodejs"
// Unduh gambar + kompresi WebP bisa beberapa detik; beri ruang lebih dari
// batas bawaan function.
export const maxDuration = 60

// Supabase JS v2.104+ perlu PostgrestVersion di Database type. Sama seperti
// route admin, kita cast client untuk melewati batasan generic.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabaseAdmin as any

const MAX_ARTIKEL_PER_HARI = 6
const MAX_GAMBAR_PER_ARTIKEL = 3

const urlGambar = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => /^https?:\/\/\S+$/i.test(v), "URL gambar harus http atau https")

const Payload = z.object({
  title: z.string().trim().min(10).max(160),
  body: z.string().trim().min(400).max(20000),
  excerpt: z.string().trim().max(400).optional(),
  category: z.enum(["it", "pemetaan"]),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  source_url: z.string().url().max(1000).optional(),
  source_name: z.string().trim().max(120).optional(),
  /** Gambar utama (kartu dan kepala artikel). Maksimal 3 gambar per artikel. */
  image_url: urlGambar.optional(),
})

function hitungGambar(body: string, imageUrl?: string | null): number {
  const markdown = body.match(/!\[[^\]]*\]\([^)]+\)/g)?.length ?? 0
  const urlMentah = body
    .split("\n")
    .filter((l) => /^https?:\/\/\S+\.(png|jpe?g|gif|webp|avif)(\?\S*)?$/i.test(l.trim()))
    .length
  return markdown + urlMentah + (imageUrl ? 1 : 0)
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

function authorized(req: NextRequest): boolean {
  const expected = process.env.BOT_NEWS_TOKEN
  if (!expected) return false
  const header = req.headers.get("authorization") ?? ""
  const token = header.startsWith("Bearer ") ? header.slice(7) : ""
  const a = Buffer.from(token)
  const b = Buffer.from(expected)
  // Panjang sama wajib dicek dulu: timingSafeEqual melempar bila beda panjang.
  return a.length === b.length && timingSafeEqual(a, b)
}

function excerptFallback(body: string): string {
  return body
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180)
}

function hitungGambarBody(body: string): number {
  const markdown = body.match(/!\[[^\]]*\]\([^)]+\)/g)?.length ?? 0
  const urlMentah = body
    .split("\n")
    .filter((l) => /^https?:\/\/\S+\.(png|jpe?g|gif|webp|avif)(\?\S*)?$/i.test(l.trim()))
    .length
  return markdown + urlMentah
}

/**
 * Sisipkan gambar isi pada posisi yang wajar: satu setelah paragraf pembuka,
 * satu setelah subjudul pertama. Tanpa posisi yang wajar, gambar menumpuk di
 * akhir artikel dan terlihat seperti lampiran, bukan bagian tulisan.
 */
function sisipkanGambar(body: string, urls: string[]): string {
  if (urls.length === 0) return body
  const blok = body
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  const indeksSubjudul = blok.findIndex((b) => /^##\s/.test(b))
  const hasil: string[] = []
  let dipasang = 0

  for (let i = 0; i < blok.length; i++) {
    hasil.push(blok[i])
    const tempat =
      (dipasang === 0 && i === 0) ||
      (dipasang === 1 && indeksSubjudul >= 0 && i === indeksSubjudul)
    if (tempat && dipasang < urls.length) {
      hasil.push(`![Ilustrasi](${urls[dipasang]})`)
      dipasang++
    }
  }

  while (dipasang < urls.length) {
    hasil.push(`![Ilustrasi](${urls[dipasang]})`)
    dipasang++
  }

  return hasil.join("\n\n")
}

/**
 * Buang gambar isi yang sebenarnya foto yang sama dengan gambar utama atau
 * yang muncul dua kali. Pemeriksaan memakai identitas gambar, bukan URL mentah,
 * karena sumber sering menyajikan foto yang sama lewat host atau ukuran berbeda.
 */
function bersihkanGambarBody(body: string, utama: string | null): string {
  const kunciUtama = utama ? kunciGambar(utama) : null
  const terpakai = new Set<string>()
  const hasil: string[] = []

  for (const baris of body.split("\n")) {
    const t = baris.trim()
    const markdown = t.match(/^!\[[^\]]*\]\(([^)]+)\)$/)
    const mentah = /^https?:\/\/\S+$/.test(t) ? t.replace(/[),.;]+$/, "") : null
    const url = markdown?.[1] ?? mentah

    if (url) {
      const kunci = kunciGambar(url)
      if ((kunciUtama && kunci === kunciUtama) || terpakai.has(kunci)) continue
      terpakai.add(kunci)
    }
    hasil.push(baris)
  }

  return hasil.join("\n")
}

/**
 * Buang foto kembar berdasarkan isi gambar, bukan URL. Sumber berita sering
 * menyajikan foto yang sama lewat transformasi CDN berbeda, sehingga
 * perbandingan URL tidak cukup.
 */
function berbagiNamaBerkas(a: string, b: string): boolean {
  const na = namaBerkasGambar(a)
  const nb = namaBerkasGambar(b)
  const la = a.toLowerCase()
  const lb = b.toLowerCase()
  // Transformasi CDN kadang menyembunyikan nama berkas di parameter (mis.
  // /_image?href=...01M8XW5....png), jadi URL mentah juga diperiksa.
  if (nb.length >= 10 && (na.includes(nb) || la.includes(nb))) return true
  if (na.length >= 10 && (nb.includes(na) || lb.includes(na))) return true
  return false
}

async function buangDuplikatVisual(body: string, utama: string | null, log?: string[]): Promise<string> {
  if (!utama) {
    log?.push("utama kosong")
    return body
  }

  const hashUtama = await sidikGambar(utama)
  log?.push("utama=" + utama + " hash=" + (hashUtama ?? "null"))
  const terpakai: string[] = []
  const hasil: string[] = []

  for (const baris of body.split("\n")) {
    const t = baris.trim()
    const markdown = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
    const mentah = /^https?:\/\/\S+$/.test(t) ? t.replace(/[),.;]+$/, "") : null
    const url = (markdown?.[2] ?? mentah)?.replace(/&amp;/gi, "&").trim() ?? null
    const alt = markdown?.[1] ?? ""

    if (url) {
      let buang = false
      if (hashUtama) {
        const h = await sidikGambar(url)
        if (h) {
          const jarak = jarakSidik(hashUtama, h)
          buang = jarak <= 10 || terpakai.some((x) => jarakSidik(x, h) <= 10)
          log?.push("kandidat=" + url + " jarak=" + jarak + " buang=" + buang)
          if (!buang) terpakai.push(h)
        } else {
          const k = kunciGambar(url)
          buang = k === kunciGambar(utama) || terpakai.includes(k) || berbagiNamaBerkas(url, utama)
          log?.push("kandidat-null-hash=" + url + " kunci=" + k + " buang=" + buang)
          if (!buang) terpakai.push(k)
        }
      } else {
        const k = kunciGambar(url)
        buang = k === kunciGambar(utama) || terpakai.includes(k) || berbagiNamaBerkas(url, utama)
        if (!buang) terpakai.push(k)
      }
      if (buang) continue
      hasil.push(markdown ? `![${alt}](${url})` : url)
      continue
    }
    hasil.push(baris)
  }

  return hasil.join("\n")
}

/**
 * Sorotan bergilir: artikel terbaru menempati posisi 1, sorotan sebelumnya
 * turun satu peringkat, dan posisi 3 dilepas. Dengan begitu blok Sorotan
 * selalu berisi berita terbaru tanpa perlu disentuh admin.
 */
async function putarSorotan(id: string): Promise<void> {
  await db.from("berita").update({ featured: false, featured_order: null }).eq("featured_order", 3)
  await db.from("berita").update({ featured_order: 3 }).eq("featured_order", 2)
  await db.from("berita").update({ featured_order: 2 }).eq("featured_order", 1)
  await db.from("berita").update({ featured: true, featured_order: 1 }).eq("id", id)
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let json: unknown
  try {
    json = await req.json()
  } catch {
    return NextResponse.json({ error: "Body harus JSON" }, { status: 400 })
  }

  const parsed = Payload.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Payload tidak valid", detail: parsed.error.flatten().fieldErrors },
      { status: 422 },
    )
  }
  const input = parsed.data

  const jumlahGambar = hitungGambar(input.body, input.image_url)
  if (jumlahGambar > MAX_GAMBAR_PER_ARTIKEL) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_GAMBAR_PER_ARTIKEL} gambar per artikel (utama + isi). Diterima ${jumlahGambar}.` },
      { status: 422 },
    )
  }

  // Jaring pengaman gambar: bila pengirim tidak menyertakan gambar utama atau
  // gambar isi, server membaca halaman sumber sendiri. Kegagalan di sini tidak
  // pernah menggagalkan penerbitan.
  // URL gambar yang disalin dari HTML sumber sering membawa entitas "&amp;".
  // Tanpa dinormalkan, unduhan gambar isi gagal dan pemeriksaan kembar meleset.
  let body = input.body.replace(/&amp;/gi, "&")
  let imageUrl = input.image_url ?? null

  // Bersihkan duplikat dulu: foto yang sama dengan gambar utama atau foto
  // kembar di dalam isi dibuang sebelum menghitung kekurangan gambar.
  body = bersihkanGambarBody(body, imageUrl)

  // Cukup satu gambar isi sebagai pelengkap; tidak memaksakan tiga.
  if ((!imageUrl || hitungGambarBody(body) < 1) && input.source_url) {
    const dariSumber = await ambilGambarSumber(input.source_url)
    if (!imageUrl && dariSumber.utama) imageUrl = dariSumber.utama
    body = bersihkanGambarBody(body, imageUrl)
    const butuh = Math.max(0, 1 - hitungGambarBody(body))
    const muat = Math.max(0, MAX_GAMBAR_PER_ARTIKEL - hitungGambar(body, imageUrl))
    const pakai = dariSumber.isi.slice(0, Math.min(butuh, muat))
    if (pakai.length > 0) body = sisipkanGambar(body, pakai)
  }

  // Foto yang sama lewat URL transformasi berbeda tetap terdeteksi di sini.
  const dbg: string[] = []
  body = await buangDuplikatVisual(body, imageUrl, dbg)

  // Gambar utama disalin ke Storage: diunduh, dikompres WebP di bawah 100 KB,
  // lalu URL publiknya yang disimpan. Bila gagal, URL asli dipertahankan
  // supaya artikel tetap bergambar.
  if (imageUrl) {
    const tersimpan = await simpanGambarUtama(imageUrl)
    if (tersimpan) imageUrl = tersimpan
  }

  // Batas kiriman per 24 jam supaya salah prompt tidak membanjiri situs.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await db
    .from("berita")
    .select("id", { count: "exact", head: true })
    .eq("auto_generated", true)
    .gte("created_at", since)

  if ((count ?? 0) >= MAX_ARTIKEL_PER_HARI) {
    return NextResponse.json(
      { error: `Batas ${MAX_ARTIKEL_PER_HARI} artikel otomatis per 24 jam sudah tercapai` },
      { status: 429 },
    )
  }

  if (input.source_url) {
    const { data: existing } = await db
      .from("berita")
      .select("id, slug")
      .eq("source_url", input.source_url)
      .maybeSingle()
    if (existing) {
      return NextResponse.json(
        { error: "Sumber ini sudah pernah diterbitkan", id: existing.id, slug: existing.slug },
        { status: 409 },
      )
    }
  }

  // Slug unik: tambahkan akhiran angka bila judul sudah dipakai.
  const base = slugify(input.title) || "berita"
  let slug = base
  for (let i = 2; i <= 20; i += 1) {
    const { data: taken } = await db.from("berita").select("id").eq("slug", slug).maybeSingle()
    if (!taken) break
    slug = `${base}-${i}`
  }

  const excerpt = input.excerpt?.trim() || excerptFallback(input.body)
  const words = input.body.split(/\s+/).filter(Boolean).length
  const readMinutes = Math.max(1, Math.round(words / 200))
  const today = new Date().toISOString().slice(0, 10)

  const { data, error } = await db
    .from("berita")
    .insert({
      title: input.title,
      slug,
      excerpt,
      category: input.category,
      image_url: imageUrl,
      author: "Redaksi SAYBA ARC",
      body,
      published_at: today,
      read_minutes: readMinutes,
      views: 0,
      featured: false,
      tags: input.tags ?? null,
      status: "active",
      meta_title: input.title,
      meta_description: excerpt,
      meta_keywords: input.tags ?? null,
      og_image: null,
      canonical_url: null,
      source_url: input.source_url ?? null,
      source_name: input.source_name ?? null,
      auto_generated: true,
      source: "qoder-cloud",
    })
    .select("id, slug")
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (data?.id) {
    try {
      await putarSorotan(data.id)
    } catch {
      // Sorotan gagal digilir tidak boleh menggagalkan penerbitan.
    }
  }

  revalidatePath("/berita")
  revalidatePath("/")
  if (data?.slug) revalidatePath(`/berita/${data.slug}`)

  return NextResponse.json(
    { ok: true, id: data?.id, slug: data?.slug, url: `/berita/${data?.slug}`, ...(req.nextUrl.searchParams.get("debug") === "1" ? { debug: dbg } : {}) },
    { status: 201 },
  )
}
