// Mengambil URL gambar dari halaman artikel sumber.
//
// Dipakai endpoint bot berita sebagai jaring pengaman: bila automation tidak
// mengirim gambar utama atau gambar isi, server membaca halaman sumber sendiri
// (og:image untuk utama, gambar di dalam isi untuk pelengkap). Semua kegagalan
// ditelan dan menghasilkan null/kosong supaya penerbitan artikel tidak pernah
// gagal gara-gara gambar.

const JUNK = /(logo|icon|favicon|sprite|avatar|gravatar|pixel|tracking|spacer|1x1|placeholder|default[-_]?image|ads?[-_\/]|\/ads\/|banner)/i
const EKSTENSI = /\.(jpe?g|png|webp)(\?[^\s]*)?$/i

function absolut(src: string, dasar: string): string | null {
  try {
    const u = new URL(src, dasar)
    if (u.protocol !== "http:" && u.protocol !== "https:") return null
    return u.toString()
  } catch {
    return null
  }
}

/**
 * Identitas gambar untuk mendeteksi foto yang sama meski URL-nya berbeda.
 * Sumber sering menyajikan foto yang sama lewat host berbeda atau dengan
 * segmen ukuran berbeda (1200x800, 270x180). Kunci ini membuang perbedaan itu
 * supaya foto yang sama tidak tampil dua kali dalam satu artikel.
 */
export function kunciGambar(url: string): string {
  try {
    const u = new URL(url)
    const path = decodeURIComponent(u.pathname)
      .toLowerCase()
      .replace(/\/\d{2,4}x\d{2,4}\//g, "/")
      .replace(/[-_]\d{2,4}x\d{2,4}(?=\.)/g, "")
    return path || url.toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

function layak(url: string): boolean {
  if (JUNK.test(url)) return false
  // SVG dan GIF sering ikon animasi kecil, bukan foto berita.
  if (/\.(svg|gif)(\?|$)/i.test(url)) return false
  // Thumbnail jaringan (mis. /270x180/) biasanya dari blok "artikel lain",
  // bukan foto di dalam berita. Hanya pakai gambar yang cukup besar.
  const ukuran = url.match(/\/(\d{2,4})x(\d{2,4})\//)
  if (ukuran && (Number(ukuran[1]) < 400 || Number(ukuran[2]) < 250)) return false
  return true
}

function ambilMeta(html: string): string | null {
  const pola = [
    /<meta[^>]+(?:property|name)=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+(?:property|name)=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
  ]
  for (const p of pola) {
    const m = html.match(p)
    if (m?.[1]) return m[1]
  }
  return null
}

function atribut(tag: string, nama: string): string | null {
  const m = tag.match(new RegExp(`${nama}\\s*=\\s*["']([^"']*)["']`, "i"))
  return m?.[1] ?? null
}

function ambilGambarIsi(html: string, dasar: string, utama: string | null): string[] {
  const hasil: string[] = []
  const kunciUtama = utama ? kunciGambar(utama) : null
  const terpakai = new Set<string>()
  const tags = html.match(/<img\b[^>]*>/gi) ?? []

  for (const tag of tags) {
    const kandidat = [
      atribut(tag, "data-src"),
      atribut(tag, "data-original"),
      atribut(tag, "data-lazy-src"),
      atribut(tag, "src"),
    ].filter(Boolean) as string[]

    for (const src of kandidat) {
      if (!src || src.startsWith("data:")) continue
      if (!EKSTENSI.test(src) && !/image|photo|img/i.test(src)) continue
      const url = absolut(src, dasar)
      if (!url || !layak(url)) continue
      const kunci = kunciGambar(url)
      if (kunciUtama && kunci === kunciUtama) continue
      // Kadang gambar kecil (ikon penulis) punya atribut ukuran; buang yang jelas kecil.
      const w = Number(atribut(tag, "width") ?? 0)
      const h = Number(atribut(tag, "height") ?? 0)
      if ((w && w < 300) || (h && h < 200)) continue
      if (terpakai.has(kunci)) continue
      terpakai.add(kunci)
      hasil.push(url)
      break
    }
    if (hasil.length >= 2) break
  }

  return hasil
}

/**
 * Baca halaman sumber dan kembalikan gambar utama dan gambar isi.
 * Tidak pernah melempar; gagal jaringan atau parsing menghasilkan nilai kosong.
 */
export async function ambilGambarSumber(
  sumber: string | null | undefined,
): Promise<{ utama: string | null; isi: string[] }> {
  const kosong = { utama: null, isi: [] }
  if (!sumber) return kosong

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)

  try {
    const res = await fetch(sumber, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "id-ID,id;q=0.9,en;q=0.8",
      },
    })
    if (!res.ok) return kosong

    const tipe = res.headers.get("content-type") ?? ""
    if (!tipe.includes("html")) return kosong

    // Batasi ukuran: cukup untuk <head> dan sebagian isi artikel.
    const html = (await res.text()).slice(0, 1_500_000)
    const dasar = res.url || sumber

    const meta = ambilMeta(html)
    const utama = meta ? absolut(meta, dasar) : null
    const utamaLayak = utama && layak(utama) ? utama : null
    const isi = ambilGambarIsi(html, dasar, utamaLayak)

    return { utama: utamaLayak, isi }
  } catch {
    return kosong
  } finally {
    clearTimeout(timer)
  }
}
