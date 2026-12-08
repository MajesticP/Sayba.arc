import { NextRequest, NextResponse } from "next/server"
import { createHash } from "crypto"
import sharp from "sharp"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { requireAdmin } from "@/lib/admin-auth"
import { compressToWebp, TARGET_SIZE } from "@/lib/kompresi-webp"

// sharp adalah modul native, handler ini wajib berjalan di runtime Node.js,
// bukan Edge.
export const runtime = "nodejs"

// Mengompres file 4,5MB bisa memakan waktu beberapa detik, melewati batas
// default eksekusi function. Vercel akan memangkas nilai ini bila paket yang
// dipakai memberi jatah lebih kecil.
export const maxDuration = 60

// Ceiling for an incoming upload. This is NOT an arbitrary product choice:
// Vercel caps a serverless function's request body at 4.5 MB, so anything
// larger never reaches this handler, it fails at the platform with an opaque
// 413. We check just under that line so the admin gets a clear message
// explaining why, instead of a cryptic network error.
// To go beyond this the browser must upload straight to Supabase Storage via
// a signed URL, bypassing Vercel entirely.
const MAX_INPUT_SIZE = 4.5 * 1024 * 1024 // 4.5 MB


const ALLOWED_FOLDERS = ["informasi", "layanan", "portfolio", "berita", "promo", "logo"]

// path = "<folder>/<sha256-of-contents>.<ext>". Unggahan baru SELALU ".webp",
// tetapi svg/png masih diterima di sini supaya berkas lama (dari sebelum
// konversi otomatis diberlakukan) tetap bisa dihapus lewat DELETE.
const MEDIA_PATH_RE = /^(informasi|layanan|portfolio|tim|berita|promo|logo)\/[a-f0-9]{64}\.(svg|png|webp)$/

// Format masukan yang diterima. Format dideteksi dari isi berkas (bukan dari
// Content-Type atau ekstensi), sehingga foto dengan MIME type yang salah pun
// tetap tertangani.
const ALLOWED_INPUT_FORMATS = ["jpeg", "png", "webp", "svg", "gif"] as const


// POST /api/admin/upload: body: multipart/form-data { file, folder }
// Menerima gambar (JPEG/PNG/WebP/GIF/SVG), mengonversinya ke WebP maksimal
// 100 KB, lalu menyimpannya ke bucket Storage "media" dan mengembalikan URL
// publiknya.
export async function POST(req: NextRequest) {
  const { user, unauthorized } = await requireAdmin()
  if (!user) return unauthorized()

  const form = await req.formData()
  const file = form.get("file")
  const folder = String(form.get("folder") ?? "")

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 })
  }
  if (!ALLOWED_FOLDERS.includes(folder)) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 })
  }
  if (file.size > MAX_INPUT_SIZE) {
    return NextResponse.json({ error: "Ukuran file maksimal 4,5MB: batas request Vercel, bukan batas aplikasi" }, { status: 400 })
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer())

  // Deteksi format dari isi berkas, bukan dari MIME/ekstensi yang bisa salah.
  let meta: sharp.Metadata
  try {
    meta = await sharp(inputBuffer).metadata()
  } catch {
    return NextResponse.json({ error: "Berkas bukan gambar yang didukung" }, { status: 400 })
  }
  const format = meta.format ?? ""
  if (!ALLOWED_INPUT_FORMATS.includes(format as (typeof ALLOWED_INPUT_FORMATS)[number])) {
    return NextResponse.json(
      { error: "Hanya gambar JPG, PNG, WebP, GIF, atau SVG yang diizinkan" },
      { status: 400 },
    )
  }
  // GIF animasi akan kehilangan geraknya bila diratakan ke satu bingkai WebP: // tolak dengan jelas daripada diam-diam merusak animasinya.
  if (format === "gif" && (meta.pages ?? 1) > 1) {
    return NextResponse.json({ error: "GIF animasi belum didukung: unggah versi statis" }, { status: 400 })
  }

  const result = await compressToWebp(inputBuffer, TARGET_SIZE)

  // Content-hash filename: re-uploading identical bytes lands on the same
  // path instead of creating a new duplicate object every time.
  const hash = createHash("sha256").update(result.buffer).digest("hex")
  const path = `${folder}/${hash}.webp`

  const { error } = await supabaseAdmin.storage
    .from("media")
    // Supabase defaults new objects to "x-robots-tag: none", which tells
    // Google not to index them at all, override to "all" since the whole
    // point of this upload is to get these images into Google Images.
    .upload(path, result.buffer, { contentType: "image/webp", upsert: true, headers: { "x-robots-tag": "all" } })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data } = supabaseAdmin.storage.from("media").getPublicUrl(path)

  return NextResponse.json(
    {
      url: data.publicUrl,
      path,
      // Info diagnostik supaya admin (dan log) tahu seberapa jauh kompresi
      // mendorong gambar agar muat di bawah anggaran.
      size: result.buffer.length,
      width: result.width,
      height: result.height,
      overBudget: result.overBudget,
    },
    { status: 201 },
  )
}

// DELETE /api/admin/upload?path=<folder>/<hash>.<ext>
// Removes an orphaned upload: called when the admin panel replaces or
// clears an image so old files don't pile up in the bucket.
export async function DELETE(req: NextRequest) {
  const { user, unauthorized } = await requireAdmin()
  if (!user) return unauthorized()

  const path = req.nextUrl.searchParams.get("path") ?? ""
  if (!MEDIA_PATH_RE.test(path)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 })
  }

  const { error } = await supabaseAdmin.storage.from("media").remove([path])
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return new NextResponse(null, { status: 204 })
}
