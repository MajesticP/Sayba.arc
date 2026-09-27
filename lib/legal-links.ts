// ============================================================
// SAYBA ARC: Daftar Tautan Halaman Legal
// ------------------------------------------------------------
// Footer memuat tautan ini di setiap halaman, jadi ketiga dokumen
// legal bisa dijangkau dari mana pun tanpa harus dicari.
//
// Dipisah dari lib/legal-data.ts supaya footer tidak perlu ikut
// memuat isi ketiga dokumen (yang panjang) hanya untuk membaca
// judul dan alamatnya. Dengan begitu, bundel halaman publik tetap
// ramping.
// ============================================================

export const legalLinks = [
  { label: "Kebijakan Privasi", href: "/kebijakan-privasi" },
  { label: "Syarat & Ketentuan", href: "/syarat-ketentuan" },
  { label: "Sanggahan", href: "/sanggahan" },
]
