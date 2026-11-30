// ============================================================
// SAYBA ARC: Dokumen Legal
// ------------------------------------------------------------
// Isi tiga dokumen: Kebijakan Privasi, Syarat & Ketentuan, dan
// Sanggahan.
//
// Ditulis sebagai DATA terstruktur, bukan tiga halaman terpisah,
// supaya ketiganya dirender komponen yang sama dan gaya
// penulisannya tidak mungkin saling melenceng.
//
// PRINSIP PENULISAN: hanya nyatakan yang benar-benar berlaku di
// situs ini. Jangan menyalin templat pihak lain yang menyebut
// cookie pelacakan, formulir pendaftaran, atau akun pengguna yang
// tidak ada di sini — pernyataan yang tidak cocok dengan kenyataan
// justru melemahkan dokumen ini di mata pembaca.
//
// ⚠ CATATAN PEMELIHARAAN
// Setiap kali situs menambah hal yang mengumpulkan data pengunjung
// (analitik, formulir kontak, akun pengguna, komentar, pembayaran
// daring), dokumen ini WAJIB ikut diperbarui, begitu pula tanggal
// `diperbarui` di bawah. Hari ini situs hanya punya:
//   - penghitung tampilan halaman (tanpa cookie, tanpa identitas),
//   - tombol tautan ke WhatsApp dan surel (layanan pihak ketiga),
//   - sesi login admin di area /admin yang tidak diakses publik.
// ============================================================

/** Satu blok isi di dalam bagian. */
export type LegalBlok =
  | { jenis: "paragraf"; teks: string }
  | { jenis: "daftar"; butir: string[]; bernomor?: boolean }
  | { jenis: "tabel"; kepala: string[]; baris: string[][] }

export interface LegalBagian {
  /** Judul bagian. Nomor urutnya dibuat otomatis oleh perender. */
  judul: string
  blok: LegalBlok[]
}

export interface LegalDokumen {
  /** Segmen URL tanpa garis miring di depan, mis. "kebijakan-privasi". */
  slug: string
  eyebrow: string
  judul: string
  /** Ringkasan satu kalimat untuk kepala halaman dan kartu tautan. */
  ringkasan: string
  /** Paragraf pembuka, dirender dengan huruf lebih besar. */
  pengantar: string
  /** Tanggal pembaruan terakhir, format "Bulan Tahun". */
  diperbarui: string
  bagian: LegalBagian[]
}

const KONTAK = "sayba.help@gmail.com"
const TELEPON = "+62 877-2191-6495"
const ALAMAT = "Pontianak, Kalimantan Barat, Indonesia"

// ── Kebijakan Privasi ───────────────────────────────────────────────────────

export const kebijakanPrivasi: LegalDokumen = {
  slug: "kebijakan-privasi",
  eyebrow: "Legal",
  judul: "Kebijakan Privasi",
  ringkasan:
    "Data apa yang kami terima saat Anda mengunjungi atau menghubungi SAYBA ARC, bagaimana data itu dipakai, dan hak Anda atas data tersebut.",
  pengantar:
    "Dokumen ini menjelaskan cara SAYBA ARC menangani data pribadi pada situs sayba.id. Kami menulisnya sesuai kenyataan teknis situs ini, bukan dari templat umum, supaya setiap pernyataan di sini bisa diperiksa kebenarannya.",
  diperbarui: "September 2026",
  bagian: [
    {
      judul: "Ruang Lingkup",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kebijakan ini berlaku untuk situs **sayba.id** beserta seluruh halaman di dalamnya, termasuk halaman layanan, portofolio, berita, informasi, dan kontak.",
        },
        {
          jenis: "paragraf",
          teks: "Kebijakan ini tidak berlaku untuk layanan pihak ketiga yang Anda pilih sendiri saat berkomunikasi dengan kami, misalnya WhatsApp, Instagram, LinkedIn, atau layanan surel. Layanan tersebut memiliki kebijakan privasi masing-masing yang berlaku penuh atas data Anda di sana.",
        },
      ],
    },
    {
      judul: "Data yang Kami Terima",
      blok: [
        {
          jenis: "paragraf",
          teks: "Situs ini tidak memiliki formulir pendaftaran, akun pengguna, maupun formulir kontak. Karena itu tidak ada data pribadi yang diminta atau dikumpulkan secara otomatis dari pengunjung biasa. Data hanya sampai kepada kami lewat jalur berikut.",
        },
        {
          jenis: "daftar",
          bernomor: true,
          butir: [
            "**Data yang Anda kirimkan sendiri.** Saat Anda menghubungi kami lewat WhatsApp atau surel, kami menerima data yang Anda tuliskan: nama, nomor telepon, alamat surel, nama instansi, dan isi pesan beserta lampirannya.",
            "**Data proyek.** Bila komunikasi berlanjut menjadi kerja sama, kami menerima dokumen dan data yang Anda serahkan untuk keperluan pekerjaan, misalnya data spasial, gambar kerja, atau dokumen teknis lainnya.",
          ],
        },
        {
          jenis: "paragraf",
          teks: "Penyedia layanan hosting kami dapat mencatat data teknis standar pada log server, seperti alamat IP, waktu akses, dan jenis peramban, untuk keperluan keamanan dan penelusuran gangguan. Log tersebut tidak kami pakai untuk mengenali atau memprofilkan pengunjung.",
        },
        {
          jenis: "paragraf",
          teks: "Penghitung tampilan pada halaman berita dan informasi hanya menambah angka kunjungan pada artikel yang bersangkutan. Penghitung ini tidak menyimpan alamat IP, tidak memasang cookie, dan tidak dapat dipakai untuk mengidentifikasi siapa pun.",
        },
      ],
    },
    {
      judul: "Cara Kami Memakai Data",
      blok: [
        { jenis: "paragraf", teks: "Data yang kami terima dipakai hanya untuk keperluan berikut." },
        {
          jenis: "daftar",
          butir: [
            "Menjawab pertanyaan dan menyusun tanggapan atas permintaan Anda.",
            "Menyusun penawaran, Kerangka Acuan Kerja, dan dokumen kerja sama.",
            "Mengerjakan proyek yang telah disepakati beserta serah terimanya.",
            "Menjaga keamanan situs dan mencegah penyalahgunaan.",
            "Memenuhi kewajiban hukum, termasuk kewajiban administrasi dan perpajakan.",
          ],
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak memakai data Anda untuk periklanan, tidak mengirimkan buletin tanpa persetujuan Anda, dan tidak menjual atau menyewakan data Anda kepada pihak lain.",
        },
      ],
    },
    {
      judul: "Dasar Hukum Pemrosesan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Pemrosesan data pribadi mengacu pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Dasar hukum yang kami pakai bergantung pada keperluannya.",
        },
        {
          jenis: "daftar",
          butir: [
            "**Persetujuan Anda**, saat Anda memilih menghubungi kami lebih dahulu lewat WhatsApp atau surel.",
            "**Pelaksanaan kontrak**, saat pemrosesan diperlukan untuk mengerjakan pekerjaan yang telah disepakati.",
            "**Kepentingan sah**, terbatas untuk menjaga keamanan situs dan mencegah penyalahgunaan.",
            "**Kewajiban hukum**, saat peraturan mewajibkan kami menyimpan atau menyerahkan data tertentu.",
          ],
        },
      ],
    },
    {
      judul: "Cookie dan Teknologi Serupa",
      blok: [
        {
          jenis: "paragraf",
          teks: "Halaman publik di situs ini tidak memasang cookie pelacakan, cookie periklanan, maupun piksel pihak ketiga. Kami juga tidak memasang alat analitik pengunjung pihak ketiga.",
        },
        {
          jenis: "paragraf",
          teks: "Cookie hanya dipakai di area admin yang tidak dapat diakses publik, yaitu untuk menjaga sesi masuk pengelola situs. Pengunjung biasa tidak menerima cookie ini.",
        },
        {
          jenis: "paragraf",
          teks: "Karena tidak ada cookie pelacakan, situs ini tidak menampilkan banner persetujuan cookie.",
        },
      ],
    },
    {
      judul: "Berbagi Data dengan Pihak Lain",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kami tidak menjual, menyewakan, atau memperdagangkan data Anda. Data hanya dibagikan dalam keadaan berikut.",
        },
        {
          jenis: "daftar",
          butir: [
            "**Penyedia layanan teknis.** Data dapat tersimpan pada layanan yang kami pakai untuk menjalankan situs dan pekerjaan, seperti penyedia hosting, penyedia basis data, dan penyimpanan berkas. Mereka memproses data hanya atas instruksi kami.",
            "**Layanan komunikasi pilihan Anda.** Saat Anda menekan tombol WhatsApp atau surel di situs ini, komunikasi berlangsung pada layanan tersebut dan tunduk pada kebijakannya sendiri.",
            "**Kewajiban hukum.** Kami dapat menyerahkan data bila diwajibkan oleh peraturan perundang-undangan atau penetapan pengadilan yang sah.",
          ],
        },
        {
          jenis: "paragraf",
          teks: "Untuk pekerjaan proyek, kami bersedia menandatangani perjanjian kerahasiaan sebelum pertukaran data.",
        },
      ],
    },
    {
      judul: "Penyimpanan dan Keamanan Data",
      blok: [
        {
          jenis: "daftar",
          butir: [
            "Seluruh lalu lintas situs ini dilayani melalui HTTPS, sehingga data terenkripsi saat berpindah.",
            "Akses ke data proyek dibatasi hanya untuk anggota tim yang mengerjakan proyek tersebut.",
            "Basis data situs dilindungi kontrol akses berlapis, dan kunci akses administratif tidak ditaruh di sisi publik.",
          ],
        },
        {
          jenis: "paragraf",
          teks: "Meski demikian, tidak ada sistem yang kebal sepenuhnya. Bila terjadi insiden yang berdampak pada data pribadi Anda, kami akan memberitahukannya kepada Anda dan kepada pihak berwenang sesuai ketentuan yang berlaku.",
        },
      ],
    },
    {
      judul: "Masa Simpan Data",
      blok: [
        {
          jenis: "tabel",
          kepala: ["Jenis Data", "Masa Simpan"],
          baris: [
            ["Pertanyaan yang tidak berlanjut menjadi kerja sama", "12 bulan sejak percakapan terakhir"],
            ["Data proyek", "Selama masa kontrak ditambah masa garansi, lalu dihapus atau dikembalikan"],
            ["Dokumen administrasi dan perpajakan", "Sesuai masa simpan yang diwajibkan peraturan"],
          ],
        },
        {
          jenis: "paragraf",
          teks: "Anda dapat meminta penghapusan lebih awal. Ketentuannya ada pada bagian berikut.",
        },
      ],
    },
    {
      judul: "Hak Anda atas Data Pribadi",
      blok: [
        { jenis: "paragraf", teks: "Sebagai pemilik data, Anda berhak untuk:" },
        {
          jenis: "daftar",
          bernomor: true,
          butir: [
            "Meminta salinan data pribadi Anda yang kami simpan.",
            "Meminta perbaikan data yang tidak akurat atau tidak lengkap.",
            "Meminta penghapusan data, sepanjang tidak bertentangan dengan kewajiban hukum yang masih berlaku.",
            "Meminta pembatasan pemrosesan atau menolak pemrosesan tertentu.",
            "Menarik kembali persetujuan yang pernah Anda berikan.",
            "Mengajukan keberatan atas pemrosesan yang Anda nilai tidak sesuai.",
          ],
        },
        {
          jenis: "paragraf",
          teks: `Ajukan permintaan lewat surel ke **${KONTAK}** dengan subjek "Permintaan Data Pribadi". Kami menanggapi dalam 14 hari kerja dan dapat meminta bukti identitas seperlunya untuk memastikan permintaan datang dari pemilik data yang sah.`,
        },
      ],
    },
    {
      judul: "Data Anak",
      blok: [
        {
          jenis: "paragraf",
          teks: "Layanan kami ditujukan untuk kebutuhan bisnis dan instansi, bukan untuk anak di bawah 18 tahun. Kami tidak dengan sengaja mengumpulkan data anak. Bila Anda mengetahui adanya data anak yang sampai kepada kami, sampaikan lewat surel dan akan kami hapus.",
        },
      ],
    },
    {
      judul: "Tautan ke Situs Lain",
      blok: [
        {
          jenis: "paragraf",
          teks: "Halaman kami dapat memuat tautan ke situs lain, misalnya akun media sosial, sumber rujukan, atau berkas pihak ketiga. Kami tidak mengendalikan isi maupun kebijakan privasi situs tersebut. Pelajari kebijakan privasi situs yang Anda kunjungi sebelum menyerahkan data di sana.",
        },
      ],
    },
    {
      judul: "Perubahan Kebijakan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kebijakan ini dapat kami perbarui bila ada perubahan pada situs, layanan, atau peraturan. Versi terbaru selalu ditampilkan di halaman ini beserta tanggal pembaruannya, dan perubahan yang bersifat mendasar akan kami tandai dengan jelas.",
        },
      ],
    },
    {
      judul: "Hubungi Kami",
      blok: [
        { jenis: "paragraf", teks: "Pertanyaan mengenai kebijakan ini atau permintaan terkait data pribadi dapat disampaikan melalui:" },
        {
          jenis: "daftar",
          butir: [`Surel: **${KONTAK}**`, `Telepon / WhatsApp: **${TELEPON}**`, `Alamat: ${ALAMAT}`],
        },
      ],
    },
  ],
}

// ── Syarat & Ketentuan ──────────────────────────────────────────────────────

export const syaratKetentuan: LegalDokumen = {
  slug: "syarat-ketentuan",
  eyebrow: "Legal",
  judul: "Syarat & Ketentuan",
  ringkasan:
    "Aturan penggunaan situs sayba.id dan dasar umum hubungan kerja sama layanan SAYBA ARC.",
  pengantar:
    "Dengan mengakses situs sayba.id, Anda menyetujui syarat berikut. Dokumen ini mengatur cara memakai isi situs dan menjadi acuan umum sebelum kerja sama dituangkan dalam Surat Perintah Kerja.",
  diperbarui: "September 2026",
  bagian: [
    {
      judul: "Penerimaan Syarat",
      blok: [
        {
          jenis: "paragraf",
          teks: "Dengan mengakses atau memakai situs sayba.id, Anda dianggap telah membaca, memahami, dan menyetujui syarat dan ketentuan ini. Bila Anda tidak menyetujuinya, mohon berhenti memakai situs ini.",
        },
        {
          jenis: "paragraf",
          teks: "Syarat ini berlaku untuk seluruh pengunjung, termasuk perwakilan instansi yang mengakses situs ini untuk keperluan penjajakan kerja sama.",
        },
      ],
    },
    {
      judul: "Definisi",
      blok: [
        {
          jenis: "daftar",
          butir: [
            "**Situs** adalah sayba.id beserta seluruh halaman di dalamnya.",
            "**Kami** adalah SAYBA ARC, usaha mikro yang bergerak di bidang pengembangan sistem digital dan pekerjaan teknik, berkedudukan di Pontianak, Kalimantan Barat.",
            "**Anda** adalah setiap orang yang mengakses Situs.",
            "**Layanan** adalah jasa yang kami tawarkan, mencakup pengembangan perangkat lunak dan sistem informasi, pemetaan dan analisis spasial, gambar teknik, serta dokumen rancang bangun.",
            "**KAK** adalah Kerangka Acuan Kerja, dokumen yang memuat lingkup, keluaran, jadwal, dan biaya pekerjaan.",
            "**SPK** adalah Surat Perintah Kerja, dokumen kesepakatan kerja sama yang ditandatangani kedua pihak.",
            "**Konten** adalah seluruh teks, gambar, ilustrasi, data, dan berkas lain yang tampil di Situs.",
          ],
        },
      ],
    },
    {
      judul: "Layanan dan Cakupan Kerja",
      blok: [
        {
          jenis: "paragraf",
          teks: "Situs ini memuat informasi mengenai Layanan kami. Informasi di Situs bersifat penjajakan, bukan penawaran yang mengikat.",
        },
        {
          jenis: "paragraf",
          teks: "Lingkup, biaya, jadwal, jumlah siklus revisi, dan masa garansi setiap pekerjaan disusun per proyek di dalam KAK dan dituangkan dalam SPK.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak menyediakan paket harga tetap. Setiap pekerjaan dihitung berdasarkan lingkup yang disepakati.",
        },
      ],
    },
    {
      judul: "Penggunaan yang Diizinkan dan Dilarang",
      blok: [
        {
          jenis: "paragraf",
          teks: "Anda boleh memakai Situs untuk melihat informasi, menghubungi kami, dan menilai kesesuaian Layanan dengan kebutuhan Anda.",
        },
        { jenis: "paragraf", teks: "Anda tidak boleh:" },
        {
          jenis: "daftar",
          bernomor: true,
          butir: [
            "Menyalin, memperbanyak, atau menerbitkan ulang Konten untuk keperluan komersial tanpa izin tertulis dari kami.",
            "Mengubah, membongkar, atau menyalahgunakan bagian mana pun dari Situs.",
            "Mengakses area terbatas, sistem, atau data yang tidak diperuntukkan bagi publik, termasuk mencoba menembus mekanisme keamanan.",
            "Memakai perangkat otomatis untuk mengambil Konten secara massal dengan cara yang membebani Situs.",
            "Mengirimkan materi yang melanggar hukum, menyesatkan, mengandung perangkat berbahaya, atau merugikan pihak lain melalui jalur kontak kami.",
            "Memakai nama, logo, atau identitas SAYBA ARC tanpa izin tertulis.",
          ],
        },
      ],
    },
    {
      judul: "Kekayaan Intelektual",
      blok: [
        {
          jenis: "paragraf",
          teks: "Seluruh Konten di Situs ini, kecuali dinyatakan lain, adalah milik SAYBA ARC dan dilindungi Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta.",
        },
        {
          jenis: "paragraf",
          teks: "Anda boleh mengutip sebagian Konten untuk keperluan yang wajar, seperti rujukan, ulasan, atau pemberitaan, dengan menyebutkan sumbernya secara jelas dan menautkan ke halaman asalnya.",
        },
        {
          jenis: "paragraf",
          teks: "Hak atas hasil pekerjaan proyek diatur di dalam KAK dan SPK. Sebagai ketentuan umum, setelah pelunasan, hak pakai atas hasil pekerjaan berpindah kepada Anda, sementara berkas sumber kami serahkan sesuai kesepakatan.",
        },
        {
          jenis: "paragraf",
          teks: "Nama dan logo pihak ketiga yang mungkin tampil di Situs adalah milik pemegang haknya masing-masing.",
        },
      ],
    },
    {
      judul: "Materi yang Anda Kirimkan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Anda bertanggung jawab atas materi yang Anda kirimkan kepada kami, termasuk memastikan bahwa Anda berhak mengirimkannya.",
        },
        {
          jenis: "paragraf",
          teks: "Materi yang Anda kirimkan hanya kami pakai untuk keperluan pekerjaan yang Anda minta, sesuai Kebijakan Privasi kami.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak akan menampilkan nama klien, data proyek, atau hasil pekerjaan secara publik tanpa persetujuan Anda.",
        },
      ],
    },
    {
      judul: "Alur Kerja Sama Proyek",
      blok: [
        { jenis: "paragraf", teks: "Kerja sama kami berjalan melalui tahapan berikut." },
        {
          jenis: "daftar",
          bernomor: true,
          butir: [
            "**Penjajakan.** Anda menyampaikan lingkup pekerjaan lewat WhatsApp atau surel.",
            "**Kerangka Acuan Kerja.** Kami menyusun KAK berisi lingkup, keluaran, jadwal, biaya, jumlah revisi, dan masa garansi.",
            "**Penandatanganan.** Pekerjaan dimulai setelah SPK ditandatangani dan uang muka dibayar sesuai kesepakatan.",
            "**Pengerjaan.** Kami melaporkan progres secara berkala pada milestone yang telah ditetapkan.",
            "**Serah terima.** Hasil pekerjaan beserta berkas sumber diserahkan, lalu masa garansi perbaikan galat mulai berjalan.",
          ],
        },
        {
          jenis: "paragraf",
          teks: "Perubahan lingkup di tengah pekerjaan dituangkan sebagai adendum dengan penyesuaian biaya dan jadwal.",
        },
        {
          jenis: "paragraf",
          teks: "Ketentuan pembayaran, pembatalan, dan keterlambatan mengikuti apa yang tertulis di SPK. Selama SPK belum ditandatangani, dokumen ini berlaku sebagai acuan umum.",
        },
      ],
    },
    {
      judul: "Batasan Tanggung Jawab",
      blok: [
        {
          jenis: "paragraf",
          teks: "Situs dan Konten disediakan sebagaimana adanya. Kami berupaya menjaga informasi tetap akurat, tetapi tidak menjamin bahwa seluruh Konten selalu lengkap, mutakhir, atau bebas dari kekeliruan.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak bertanggung jawab atas kerugian tidak langsung, insidental, atau konsekuensial yang timbul dari penggunaan Situs maupun dari keputusan yang Anda ambil berdasarkan informasi di Situs.",
        },
        {
          jenis: "paragraf",
          teks: "Tanggung jawab kami atas pekerjaan proyek dibatasi pada apa yang tertulis di KAK dan SPK yang bersangkutan.",
        },
        {
          jenis: "paragraf",
          teks: "Ketentuan ini tidak mengurangi hak-hak yang menurut hukum yang berlaku tidak dapat dikecualikan.",
        },
      ],
    },
    {
      judul: "Ganti Rugi",
      blok: [
        {
          jenis: "paragraf",
          teks: "Anda setuju untuk menanggung kerugian yang timbul bagi kami akibat penyalahgunaan Situs atau pelanggaran syarat ini oleh Anda, sejauh kerugian tersebut benar-benar disebabkan oleh tindakan Anda.",
        },
      ],
    },
    {
      judul: "Penangguhan dan Penghentian Akses",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kami dapat membatasi atau menghentikan akses Anda ke Situs bila terdapat indikasi penyalahgunaan, upaya mengganggu keamanan, atau pelanggaran syarat ini. Bila keadaan mendesak, pembatasan dapat dilakukan tanpa pemberitahuan lebih dahulu.",
        },
        {
          jenis: "paragraf",
          teks: "Penghentian akses ke Situs tidak menghentikan hak dan kewajiban yang sudah timbul dari perjanjian kerja sama yang masih berjalan.",
        },
      ],
    },
    {
      judul: "Hukum yang Berlaku dan Penyelesaian Sengketa",
      blok: [
        {
          jenis: "paragraf",
          teks: "Syarat ini tunduk pada hukum Republik Indonesia, termasuk Undang-Undang Nomor 11 Tahun 2008 tentang Informasi dan Transaksi Elektronik sebagaimana telah diubah.",
        },
        {
          jenis: "paragraf",
          teks: "Bila timbul perselisihan, kedua pihak mengutamakan penyelesaian secara musyawarah. Bila musyawarah tidak mencapai kesepakatan, perselisihan diselesaikan melalui pengadilan yang berwenang di Pontianak, Kalimantan Barat, kecuali disepakati lain secara tertulis.",
        },
      ],
    },
    {
      judul: "Keterpisahan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Bila ada ketentuan dalam dokumen ini yang dinyatakan tidak sah atau tidak dapat dilaksanakan, ketentuan lainnya tetap berlaku penuh.",
        },
      ],
    },
    {
      judul: "Perubahan Syarat",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kami dapat memperbarui syarat ini sewaktu-waktu. Versi terbaru berlaku sejak ditampilkan di halaman ini, dan perubahan yang bersifat mendasar akan kami tandai dengan jelas beserta tanggal berlakunya.",
        },
      ],
    },
    {
      judul: "Hubungi Kami",
      blok: [
        {
          jenis: "paragraf",
          teks: `Pertanyaan mengenai syarat ini dapat disampaikan ke **${KONTAK}** atau **${TELEPON}**.`,
        },
      ],
    },
  ],
}

// ── Sanggahan ───────────────────────────────────────────────────────────────

export const sanggahan: LegalDokumen = {
  slug: "sanggahan",
  eyebrow: "Legal",
  judul: "Sanggahan",
  ringkasan:
    "Batas-batas yang perlu Anda ketahui sebelum memakai informasi dan contoh pekerjaan yang ditampilkan di situs sayba.id.",
  pengantar:
    "Halaman ini menjelaskan batas informasi yang kami sajikan di situs ini. Kami menuliskannya terbuka supaya tidak ada harapan yang melampaui apa yang benar-benar kami kerjakan.",
  diperbarui: "September 2026",
  bagian: [
    {
      judul: "Sanggahan Umum",
      blok: [
        {
          jenis: "paragraf",
          teks: "Seluruh informasi di situs sayba.id disajikan untuk menjelaskan layanan kami secara umum. Informasi tersebut bukan nasihat profesional yang dapat langsung dipakai sebagai dasar keputusan teknis, hukum, keuangan, atau perizinan.",
        },
      ],
    },
    {
      judul: "Informasi Teknis Bukan Pengganti Kajian Lapangan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Halaman layanan, portofolio, informasi, dan berita di situs ini dapat memuat penjelasan mengenai pemetaan, gambar teknik, perhitungan, dan dokumen rancang bangun. Semua itu bersifat bahan rujukan.",
        },
        {
          jenis: "paragraf",
          teks: "Setiap pekerjaan teknis wajib didasarkan pada data lapangan yang terverifikasi dan lingkup yang disepakati. Keputusan akhir atas pekerjaan Anda tetap berada di tangan Anda atau instansi yang berwenang.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak bertanggung jawab atas keputusan yang diambil hanya berdasarkan penjelasan umum di Situs, tanpa kajian dan verifikasi yang semestinya.",
        },
      ],
    },
    {
      judul: "Tidak Ada Hubungan Klien",
      blok: [
        {
          jenis: "paragraf",
          teks: "Mengakses Situs, membaca artikel, atau mengirimkan pertanyaan lewat WhatsApp dan surel tidak dengan sendirinya menciptakan hubungan kerja antara Anda dan SAYBA ARC.",
        },
        { jenis: "paragraf", teks: "Hubungan kerja sama baru terbentuk setelah SPK ditandatangani kedua pihak." },
        {
          jenis: "paragraf",
          teks: "Karena itu, jangan mengirimkan data yang bersifat sangat rahasia sebelum ada perjanjian kerahasiaan yang disepakati.",
        },
      ],
    },
    {
      judul: "Akurasi dan Kelengkapan Informasi",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kami berupaya menyajikan informasi yang benar dan mutakhir. Namun informasi teknis, peraturan, dan praktik terbaik dapat berubah setelah tulisan diterbitkan.",
        },
        {
          jenis: "paragraf",
          teks: "Konten di Situs dapat diperbarui, diubah, atau dihapus tanpa pemberitahuan lebih dahulu.",
        },
      ],
    },
    {
      judul: "Portofolio dan Contoh Pekerjaan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Contoh pekerjaan di halaman portofolio ditampilkan untuk menggambarkan bidang yang kami kerjakan, bukan janji atas hasil yang sama untuk pekerjaan lain.",
        },
        {
          jenis: "paragraf",
          teks: "Hasil setiap proyek bergantung pada lingkup, data, jadwal, dan kondisi lapangan masing-masing.",
        },
        {
          jenis: "paragraf",
          teks: "Sebagian gambar atau keterangan dapat disamarkan, dipotong, atau disederhanakan untuk menjaga kerahasiaan klien dan keamanan data.",
        },
      ],
    },
    {
      judul: "Berita, Informasi, dan Tulisan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Artikel di halaman Berita dan Informasi ditulis sebagai bahan pembelajaran dan dokumentasi kerja, bukan sebagai nasihat yang mengikat.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak menjamin setiap artikel selalu diperbarui mengikuti perubahan peraturan atau versi perangkat lunak terbaru.",
        },
      ],
    },
    {
      judul: "Tautan ke Situs Pihak Ketiga",
      blok: [
        {
          jenis: "paragraf",
          teks: "Situs ini dapat memuat tautan ke situs, berkas, atau layanan pihak ketiga. Tautan tersebut kami sediakan untuk memudahkan, bukan sebagai bentuk dukungan atas isinya.",
        },
        {
          jenis: "paragraf",
          teks: "Kami tidak bertanggung jawab atas isi, ketersediaan, keamanan, maupun kebijakan privasi situs pihak ketiga. Penggunaan situs pihak ketiga sepenuhnya menjadi tanggung jawab Anda.",
        },
      ],
    },
    {
      judul: "Ketersediaan Situs",
      blok: [
        {
          jenis: "paragraf",
          teks: "Kami berupaya menjaga Situs tetap dapat diakses, tetapi tidak menjamin Situs selalu tersedia tanpa gangguan. Pemeliharaan, gangguan penyedia layanan, atau keadaan di luar kendali kami dapat membuat Situs tidak dapat diakses sementara.",
        },
        {
          jenis: "paragraf",
          teks: "Kami dapat mengubah atau menghentikan bagian mana pun dari Situs tanpa pemberitahuan lebih dahulu.",
        },
      ],
    },
    {
      judul: "Batasan Tanggung Jawab",
      blok: [
        {
          jenis: "paragraf",
          teks: "Sejauh diizinkan hukum yang berlaku, SAYBA ARC tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan Situs atau ketergantungan pada informasi di dalamnya.",
        },
        {
          jenis: "paragraf",
          teks: "Ketentuan ini tidak berlaku untuk kerugian yang timbul dari kekeliruan yang jelas dan terbukti dilakukan oleh kami, dan tidak mengurangi hak yang dilindungi peraturan perundang-undangan.",
        },
      ],
    },
    {
      judul: "Hak Kekayaan Intelektual Pihak Ketiga",
      blok: [
        {
          jenis: "paragraf",
          teks: "Sebagian materi di Situs dapat berasal dari pihak ketiga, misalnya gambar sumber, kutipan, atau tautan rujukan. Hak atas materi tersebut tetap pada pemegang haknya.",
        },
        {
          jenis: "paragraf",
          teks: "Bila Anda menilai ada materi di Situs yang melanggar hak Anda, sampaikan pemberitahuan lewat surel beserta bukti yang cukup. Akan kami tindak lanjuti.",
        },
      ],
    },
    {
      judul: "Perubahan Sanggahan",
      blok: [
        {
          jenis: "paragraf",
          teks: "Sanggahan ini dapat diperbarui sewaktu-waktu. Versi terbaru selalu ditampilkan di halaman ini beserta tanggal pembaruannya.",
        },
      ],
    },
    {
      judul: "Hubungi Kami",
      blok: [
        {
          jenis: "paragraf",
          teks: `Pertanyaan mengenai sanggahan ini dapat disampaikan ke **${KONTAK}** atau **${TELEPON}**.`,
        },
      ],
    },
  ],
}

/** Seluruh dokumen legal, berurutan sesuai tampilannya di tautan silang. */
export const legalDokumen: LegalDokumen[] = [kebijakanPrivasi, syaratKetentuan, sanggahan]
