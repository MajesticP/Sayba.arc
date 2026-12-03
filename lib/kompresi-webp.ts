// Kompresi gambar ke WebP kecil, dipakai bersama oleh unggahan admin dan
// endpoint bot berita. Satu implementasi supaya anggaran ukuran tidak
// berbeda antara gambar yang diunggah manual dan gambar dari automation.
import sharp from "sharp"

// Anggaran ukuran berkas akhir: setiap gambar harus muat di bawah 100 KB.
export const TARGET_SIZE = 100 * 1024

// Batas sisi terpanjang. Foto ponsel bisa 4000px+; membatasinya di sini jauh
// lebih efektif menekan ukuran berkas daripada sekadar menurunkan kualitas.
// Tidak ada bagian situs yang menampilkan gambar lebih lebar dari ini.
const MAX_DIMENSION = 2000

// Batas bawah pengecilan dimensi. Di bawah ini gambar sudah terlalu kecil untuk
// dipakai, jadi kualitas yang diturunkan (lihat FINAL_LADDER) sebagai gantinya.
const MIN_DIMENSION = 512

// Tangga kualitas untuk tiap dimensi: mulai dari yang paling tajam, turun
// bertahap hanya bila ukuran masih di atas anggaran.
const QUALITY_LADDER = [80, 60, 42]
// Upaya terakhir bila dimensi sudah di batas bawah namun masih terlalu besar:
// korbankan kualitas sampai muat, apa pun hasilnya.
const FINAL_LADDER = [34, 26, 20]
// Pengaman agar satu unggahan tidak pernah menghabiskan waktu function tanpa
// henti. Pada praktiknya kasus terburuk (foto noise 6MB) selesai di ~12 encode.
const MAX_ENCODES = 40

export type CompressResult = {
  buffer: Buffer
  width: number
  height: number
  quality: number
  encodes: number
  // True bila gambar masih di atas anggaran meski semua langkah sudah dicoba.
  // Hanya mungkin untuk gambar yang sangat padat; tetap disimpan agar unggahan
  // tidak gagal, dengan ukuran sedekat mungkin ke anggaran.
  overBudget: boolean
}

/**
 * Konversi gambar apa pun (JPEG/PNG/WebP/GIF/SVG) menjadi WebP yang muat di
 * bawah `targetBytes` (bawaan 100 KB).
 *
 * Cara kerja:
 * 1. Dekode berkas sekali ke buffer mentah (sekaligus membakar orientasi EXIF
 *    agar foto ponsel tidak tampil miring).
 * 2. Untuk tiap dimensi dari terbesar ke terkecil, coba tangga kualitas. Berhenti
 *    pada percobaan pertama yang sudah muat di bawah anggaran, jadi gambar yang
 *    sudah kecil tetap tajam (satu encode kualitas 80), sedangkan foto raksasa
 *    diturunkan perlahan sampai muat.
 * 3. Bila dimensi sudah di batas bawah dan masih belum muat, kualitas diturunkan
 *    sampai batas akhir.
 *
 * Semua format keluaran adalah WebP; kanal alfa (transparansi) dipertahankan.
 */
export async function compressToWebp(buffer: Buffer, targetBytes = TARGET_SIZE): Promise<CompressResult> {
  const meta = await sharp(buffer).metadata()
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0)

  // Dekode sekali; semua percobaan encode memakai buffer mentah yang sama
  // sehingga tidak ada dekode ulang (mahal) di tiap langkah.
  const { data, info } = await sharp(buffer).rotate().raw().toBuffer({ resolveWithObject: true })
  const fromRaw = () =>
    sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })

  // Daftar dimensi yang akan dicoba: dari ukuran asli (dibatasi MAX_DIMENSION)
  // mengecil bertahap sampai MIN_DIMENSION.
  const start = Math.min(MAX_DIMENSION, longest || MAX_DIMENSION)
  const steps: number[] = []
  for (let d = start; d > MIN_DIMENSION; d *= 0.75) steps.push(Math.max(MIN_DIMENSION, Math.round(d)))
  steps.push(MIN_DIMENSION)
  const dimensions = [...new Set(steps)]

  let best: Buffer | null = null
  let bestMeta: { width: number; height: number; quality: number } | null = null
  let encodes = 0

  const attempt = async (maxDim: number, quality: number) => {
    encodes++
    const { data: out, info: outInfo } = await fromRaw()
      .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
      .webp({ quality })
      .toBuffer({ resolveWithObject: true })
    if (!best || out.length < best.length) {
      best = out
      bestMeta = { width: outInfo.width, height: outInfo.height, quality }
    }
    return out.length <= targetBytes
  }

  for (const maxDim of dimensions) {
    for (const quality of QUALITY_LADDER) {
      if (encodes >= MAX_ENCODES) break
      if (await attempt(maxDim, quality)) {
        return { buffer: best!, width: bestMeta!.width, height: bestMeta!.height, quality: bestMeta!.quality, encodes, overBudget: false }
      }
    }
    if (encodes >= MAX_ENCODES) break
  }

  // Semua dimensi sudah dicoba. Turunkan kualitas di batas bawah sebagai upaya
  // terakhir supaya gambar pasti muat di bawah anggaran.
  for (const quality of FINAL_LADDER) {
    if (encodes >= MAX_ENCODES) break
    if (await attempt(MIN_DIMENSION, quality)) {
      return { buffer: best!, width: bestMeta!.width, height: bestMeta!.height, quality: bestMeta!.quality, encodes, overBudget: false }
    }
  }

  return { buffer: best!, width: bestMeta!.width, height: bestMeta!.height, quality: bestMeta!.quality, encodes, overBudget: true }
}
