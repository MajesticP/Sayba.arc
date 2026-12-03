import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { supabaseAdmin } from "@/lib/supabase-admin"

// Endpoint mesin untuk automation berita (Qoder Cloud / cron eksternal).
// Dipisahkan dari /api/admin/berita karena tidak memakai sesi admin:
// autentikasinya token khusus yang HANYA boleh membuat artikel.
export const runtime = "nodejs"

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

function hitungGambar(body: string, imageUrl?: string): number {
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
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180)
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
      image_url: input.image_url ?? null,
      author: "Redaksi SAYBA ARC",
      body: input.body,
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

  revalidatePath("/berita")
  revalidatePath("/")
  if (data?.slug) revalidatePath(`/berita/${data.slug}`)

  return NextResponse.json(
    { ok: true, id: data?.id, slug: data?.slug, url: `/berita/${data?.slug}` },
    { status: 201 },
  )
}
