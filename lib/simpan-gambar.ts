// Mengunduh gambar dari URL luar, mengompresnya menjadi WebP kecil, lalu
// menyimpannya ke bucket Storage "media". URL publik hasil unggahan itulah yang
// disimpan di database, sehingga artikel tidak bergantung pada hotlink sumber
// yang bisa kedaluwarsa atau memblokir situs lain.
import { createHash } from "crypto"
import { supabaseAdmin } from "./supabase-admin"
import { compressToWebp, TARGET_SIZE } from "./kompresi-webp"

const MAX_UNDUH = 12 * 1024 * 1024
const TIMEOUT_MS = 15_000

/**
 * Simpan gambar utama ke Storage dalam format WebP di bawah 100 KB.
 * Mengembalikan URL publik bila berhasil, null bila gagal (jangan pernah
 * melempar, karena kegagalan gambar tidak boleh menggagalkan penerbitan).
 */
export async function simpanGambarUtama(url: string | null | undefined): Promise<string | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
        accept: "image/*",
      },
    })
    if (!res.ok) return null

    const tipe = res.headers.get("content-type") ?? ""
    if (!tipe.startsWith("image/")) return null

    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length === 0 || buffer.length > MAX_UNDUH) return null

    const hasil = await compressToWebp(buffer, TARGET_SIZE)
    const hash = createHash("sha256").update(hasil.buffer).digest("hex")
    const path = `berita/${hash}.webp`

    const { error } = await supabaseAdmin.storage.from("media").upload(path, hasil.buffer, {
      contentType: "image/webp",
      upsert: true,
      headers: { "x-robots-tag": "all" },
    })
    if (error) return null

    return supabaseAdmin.storage.from("media").getPublicUrl(path).data.publicUrl
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
