// ============================================================
// SAYBA ARC: Konten Situs (Bahasa Indonesia)
// Palet & arah visual: lihat DESIGN.md
// ============================================================

export const siteConfig = {
  name: "SAYBA ARC",
  tagline: "Studio IT & Pemetaan, Pontianak",
  description:
    "SAYBA ARC mengerjakan perangkat lunak, sistem informasi, peta spasial, dan dokumen teknik untuk bisnis dan instansi di Kalimantan Barat. Dikerjakan langsung dari Pontianak.",
  url: "https://sayba.id",
  logoText: "SAYBA ARC",
  logoLink: "/",
  email: "sayba.help@gmail.com",
  phone: "+62 877-2191-6495",
  address: "Pontianak, Kalimantan Barat, Indonesia",
}

// ── Legalitas usaha ─────────────────────────────────────────────
// Ditampilkan di footer. Angka di sini adalah pernyataan resmi yang terbaca
// publik, pastikan cocok dengan dokumen NIB Anda sebelum diubah.
// Kolom yang dikosongkan otomatis tidak ditampilkan.
//
// CATATAN: kode KBLI perlu diverifikasi ulang ke NIB/OSS. Kode 60390
// terdaftar sebagai "Aktivitas Situs Jejaring Sosial dan Distribusi Konten
// Lainnya", sementara lingkup usaha di situs ini adalah konsultansi IT dan
// engineering. Tampilkan kode yang benar agar tidak menimbulkan pertanyaan
// saat due diligence.
export const legalitas = {
  namaUsaha: "SAYBA ARC",
  bentukUsaha: "Usaha Mikro",
  nib: "6105010402050002",
  kbli: "",
  kbliVersi: "",
  ossLogo: "/oss-logo.png",
  ossLabel: "Terdaftar melalui OSS",
}

// Gambar pratinjau saat tautan dibagikan (WhatsApp, Facebook, X, LinkedIn).
//
// CATATAN PENTING: metadata halaman di Next.js menimpa objek `openGraph`
// milik layout secara utuh, bukan menggabungkannya. Jadi setiap halaman yang
// mendefinisikan openGraph HARUS ikut menyertakan `images: [ogImage]`.
export const ogImage = {
  url: "https://sayba.id/og-image.png",
  width: 1200,
  height: 630,
  alt: "SAYBA ARC: studio IT dan pemetaan di Pontianak",
}

export const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/services" },
  { label: "Informasi", href: "/informasi" },
  { label: "Portofolio", href: "/portfolio" },
  { label: "Berita", href: "/berita" },
  { label: "Tentang Kami", href: "/about" },
  { label: "Kontak", href: "/contact" },
]

export const hero = {
  // Dua baris dengan bobot berbeda. Baris kedua diberi aksen pada frasa
  // kuncinya lewat `accentPhrase`.
  title: "Layanan IT dan pemetaan dikerjakan satu tim",
  accentPhrase: "satu tim",
  subtitle:
    "Perangkat lunak, sistem informasi, peta spasial, dan dokumen teknik dikerjakan orang yang sama. Berkas sumber ikut diserahkan, jadi hasilnya bisa diperiksa dan dirawat tanpa bergantung pada kami.",
  primaryButton: { text: "Lihat layanan", href: "/services" },
  secondaryButton: { text: "Mulai diskusi", href: "/contact" },
  badge: "Pontianak, Kalimantan Barat",
  facts: [
    { value: "2", label: "Layanan" },
    { value: "2025", label: "Berdiri" },
    { value: "100%", label: "Berkas sumber" },
  ],
}

// Keunggulan ini harus bisa dibuktikan. Jangan tambah klaim tanpa bukti.
export const features = [
  {
    icon: "users",
    title: "IT dan Pemetaan, Satu Penanggung Jawab",
    description:
      "Pekerjaan IT dan pemetaan ditangani satu penanggung jawab, jadi Anda tidak perlu mengoordinasi dua vendor terpisah.",
  },
  {
    icon: "map-pin",
    title: "Paham Konteks Lapangan",
    description:
      "Berbasis di Pontianak sejak 2025. Kami tahu kondisi lapangan Kalimantan: akses, regulasi daerah, dan kualitas koneksi di lokasi kerja.",
  },
  {
    icon: "file-text",
    title: "Serah Terima Berkas Sumber",
    description:
      "Deliverable diserahkan lengkap dengan file sumbernya: DWG/DXF, SHP/GDB, atau repositori kode. Bukan hanya hasil akhir.",
  },
  {
    icon: "refresh-cw",
    title: "Progres Terbuka",
    description:
      "Laporan berkala dengan milestone yang jelas. Anda tahu pekerjaan sudah sampai mana tanpa harus menanyakan.",
  },
  {
    icon: "cpu",
    title: "Perkakas yang Relevan",
    description:
      "Next.js, Python, PostgreSQL, ArcGIS, dan AutoCAD. Kami pilih berdasarkan kebutuhan proyek, bukan karena sedang tren.",
  },
  {
    icon: "shield",
    title: "Revisi Sesuai Kesepakatan",
    description:
      "Jumlah siklus revisi dan masa garansi tertulis di KAK sejak awal, jadi tidak ada kejutan di tengah jalan.",
  },
]

export const about = {
  title: "Dua Layanan, Satu Standar",
  description:
    "SAYBA ARC bekerja dari Pontianak sejak 2025 melalui dua pintu masuk: IT untuk perangkat lunak dan sistem informasi, Pemetaan untuk peta spasial dan dokumen teknik. Setiap proyek dipegang satu orang yang bisa Anda hubungi langsung, jadi keputusan tidak berpindah meja dan Anda selalu tahu pekerjaan sedang di tahap mana.",
  stats: [
    { value: "2025", label: "Tahun Berdiri" },
    { value: "2", label: "Layanan" },
    { value: "1", label: "Titik Kontak per Proyek" },
    { value: "100%", label: "Berkas Sumber Diserahkan" },
  ],
  buttonText: "Lihat Cara Kerja",
  buttonHref: "/services",
}

export const proses = {
  eyebrow: "Cara kerja",
  steps: [
    {
      judul: "Diskusi lingkup",
      isi: "Kebutuhan, data yang sudah ada, dan tenggat dibahas dulu. Kami tulis apa yang bisa dan tidak bisa dikerjakan, supaya tidak ada kejutan di tengah jalan.",
    },
    {
      judul: "Kerangka kerja",
      isi: "Lingkup, keluaran, biaya, dan jadwal masuk ke Kerangka Acuan Kerja. Anda menyetujuinya sebelum pekerjaan dimulai.",
    },
    {
      judul: "Pengerjaan bertahap",
      isi: "Progres dilaporkan tiap milestone. Anda memeriksa hasil sementara, bukan menunggu semuanya selesai baru tahu.",
    },
    {
      judul: "Serah terima",
      isi: "Berkas sumber, dokumentasi, dan panduan diserahkan utuh, siap dipakai tim Anda atau vendor lain.",
    },
  ],
}

export const cta = {
  title: "Ada Pekerjaan Teknis yang Sedang Direncanakan?",
  subtitle:
    "Kirim lingkupnya lewat WhatsApp atau email. Kami bantu memetakan kebutuhan data dan menyiapkan langkah pertama sebelum pekerjaan dimulai, tanpa biaya untuk obrolan awal.",
  buttonText: "Mulai Diskusi",
  buttonHref: "/contact",
}

export const footerLinks = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/services" },
  { label: "Informasi", href: "/informasi" },
  { label: "Portofolio", href: "/portfolio" },
  { label: "Berita", href: "/berita" },
  { label: "Tentang Kami", href: "/about" },
  { label: "Kontak", href: "/contact" },
]

export const socialLinks = [
  { name: "Instagram", icon: "instagram", href: "https://instagram.com/sayba.arc" },
  { name: "LinkedIn", icon: "linkedin", href: "https://linkedin.com/company/sayba-arc" },
  { name: "WhatsApp", icon: "whatsapp", href: "https://wa.me/6287721916495" },
  { name: "GitHub", icon: "github", href: "https://github.com/sayba-arc" },
]

export const servicesPage = {
  title: "Layanan Kami",
  subtitle:
    "IT dan Pemetaan dikerjakan satu tim dari Pontianak. Lingkup keduanya dipisah jelas, jadi Anda tahu bagian mana yang sedang dikerjakan dan siapa yang menjawabnya.",
}

export const aboutPage = {
  hero: {
    title: "Tentang SAYBA ARC",
    subtitle:
      "Studio IT dan pemetaan dari Pontianak yang mengerjakan sistem, peta, dan dokumen kerja untuk bisnis dan instansi di Kalimantan Barat.",
  },
  mission:
    "Membuat pekerjaan teknis bisa diperiksa oleh orang yang memesannya: lingkup yang jelas sebelum mulai, progres yang bisa dilihat kapan saja, dan berkas kerja yang diserahkan utuh di akhir, supaya hasilnya tetap bisa dipakai dan dirawat tanpa bergantung pada kami.",
  vision:
    "Menjadi tempat pertama yang dihubungi instansi dan usaha di Kalimantan Barat ketika mereka butuh sistem, peta, atau dokumen teknik, bukan karena kami paling sering muncul di iklan, tapi karena pekerjaan kami bisa ditunjukkan sebagai bukti.",
  // Prinsip kerja: tiga hal yang bisa diperiksa pembaca di setiap proyek.
  // Tidak ada klaim tentang orang, jumlah staf, atau pengalaman yang tidak
  // bisa dibuktikan dari dokumen.
  principles: [
    {
      title: "Lingkup ditulis sebelum mulai",
      body:
        "Setiap proyek dimulai dari Kerangka Acuan Kerja: apa yang dikerjakan, apa yang tidak, kapan selesainya, dan berapa biayanya. Kalau ada perubahan di tengah jalan, perubahannya ditulis juga, bukan disepakati lewat obrolan.",
    },
    {
      title: "Progres dilaporkan, bukan ditanyakan",
      body:
        "Pekerjaan berjalan dengan milestone mingguan. Anda menerima laporan kemajuan tanpa perlu menghubungi kami lebih dulu, dan setiap milestone punya keluaran yang bisa diperiksa sendiri.",
    },
    {
      title: "Berkas sumber ikut diserahkan",
      body:
        "Di akhir proyek, Anda menerima berkas kerjanya: DWG/DXF, SHP/GDB, atau repositori kode, bukan hanya hasil akhir dalam bentuk PDF atau tangkapan layar. Kalau nanti Anda memakai vendor lain, pekerjaannya tidak terkunci pada kami.",
    },
  ],
  // Fakta yang bisa dicek, bukan angka pemasaran.
  facts: [
    { label: "Berdiri", value: "2025" },
    { label: "Layanan", value: "IT dan Pemetaan" },
    { label: "Titik kontak", value: "1 per proyek" },
    { label: "Berkas sumber", value: "Selalu diserahkan" },
  ],
}

export const contactPage = {
  title: "Hubungi Kami",
  subtitle:
    "Sampaikan lingkup pekerjaan yang Anda rencanakan. Kami balas lewat WhatsApp atau email dengan langkah selanjutnya.",
  info: [
    { icon: "mail", label: "Email", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
    { icon: "phone", label: "Telepon / WhatsApp", value: siteConfig.phone, href: `https://wa.me/6287721916495` },
    {
      icon: "map-pin",
      label: "Lokasi",
      value: siteConfig.address,
      href: "https://www.openstreetmap.org/search?query=Pontianak%2C%20Kalimantan%20Barat",
    },
  ],
  whatsappLink:
    "https://wa.me/6287721916495?text=Halo%20SAYBA%20ARC%2C%20saya%20ingin%20mendiskusikan%20pekerjaan%20teknis.%0ALingkup%3A%20%0A%3E%20Sayba%20Arc",
}
