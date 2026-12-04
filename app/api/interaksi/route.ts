import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabaseAdmin as any

const JENIS = ["berita", "informasi"] as const
type Jenis = (typeof JENIS)[number]
const AKSI = ["simpan", "suka", "bagikan"] as const

function bacaParam(url: URL) {
  const jenis = url.searchParams.get("jenis") ?? ""
  const slug = (url.searchParams.get("slug") ?? "").trim()
  if (!JENIS.includes(jenis as Jenis)) return null
  if (!/^[a-z0-9-]+$/i.test(slug)) return null
  return { jenis: jenis as Jenis, slug }
}

const kosong = { simpan: 0, suka: 0, bagikan: 0 }

async function viewsDari(jenis: Jenis, slug: string): Promise<number> {
  const { data } = await db.from(jenis).select("views").eq("slug", slug).maybeSingle()
  return Number(data?.views ?? 0)
}

export async function GET(req: NextRequest) {
  const param = bacaParam(req.nextUrl)
  if (!param) return NextResponse.json({ error: "Parameter tidak sah" }, { status: 400 })

  const path = `${param.jenis}/${param.slug}`
  const [{ data: baris }, views] = await Promise.all([
    db.from("interaksi_artikel").select("simpan, suka, bagikan").eq("path", path).maybeSingle(),
    viewsDari(param.jenis, param.slug),
  ])

  return NextResponse.json({
    simpan: Number(baris?.simpan ?? 0),
    suka: Number(baris?.suka ?? 0),
    bagikan: Number(baris?.bagikan ?? 0),
    views,
  })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: "Body tidak sah" }, { status: 400 })

  const url = new URL(req.url)
  url.searchParams.set("jenis", String(body.jenis ?? ""))
  url.searchParams.set("slug", String(body.slug ?? ""))
  const param = bacaParam(url)
  if (!param) return NextResponse.json({ error: "Parameter tidak sah" }, { status: 400 })

  const aksi = String(body.aksi ?? "")
  if (!AKSI.includes(aksi as (typeof AKSI)[number])) {
    return NextResponse.json({ error: "Aksi tidak dikenal" }, { status: 400 })
  }
  const delta = body.delta === -1 ? -1 : 1
  const path = `${param.jenis}/${param.slug}`

  const { data, error } = await db.rpc("tambah_interaksi", {
    p_path: path,
    p_aksi: aksi,
    p_delta: delta,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const hasil = Array.isArray(data) ? data[0] : data

  return NextResponse.json({
    simpan: Number(hasil?.simpan ?? 0),
    suka: Number(hasil?.suka ?? 0),
    bagikan: Number(hasil?.bagikan ?? 0),
    views: await viewsDari(param.jenis, param.slug),
  })
}
