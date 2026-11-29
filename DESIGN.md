# SAYBA ARC: Arah Desain & Sistem Warna

Sumber kebenaran tunggal untuk warna, kaca, tipografi, dan arah visual — untuk
situs publik **dan panel admin**. Setiap keputusan warna harus bisa dijelaskan
dalam satu baris, dan setiap angka di dokumen ini harus bisa diproduksi ulang
oleh salah satu skrip di bagian Verifikasi.

**Versi 7.0 (Architectural Editorial).** Menggantikan v6.0/v5.0 (Tectonic
Precision), v4.0 (editorial bands + kaca), v3.0, v2.x, dan v1.1.

Arah baru, bukan penyempurnaan. v5.0/v6.0 memakai bahasa industrial —
graphite, mono di mana-mana, sans untuk semua. Itu terbaca seperti panel
instrumen: tepat untuk alat, kurang tepat untuk firma konsultan yang menjual
kepercayaan. v7.0 memakai bahasa editorial arsitektural: kertas, serif untuk
judul, ruang lapang, satu aksen.

### Dua mode

Situs kini punya mode terang (default) dan gelap, dengan pilihan "system".
Bukan tema kedua yang ditambal: setiap token punya pasangan, dan kedua mode
diverifikasi terpisah oleh `tools/contrast-check.py` (20 pasangan, 20/20
LULUS). Mode gelap bukan inversi — copper dinaikkan kecerlangannya dan teks
tombol primer berubah dari putih ke arang, karena copper + putih hanya
2,9:1 di latar gelap.

### Token

| Token | Terang | Gelap | Peran |
|---|---|---|---|
| `--kertas` | `#faf9f6` | `#12110e` | latar halaman |
| `--kertas-naik` | `#f2f0ea` | `#1a1915` | pita pembeda |
| `--kertas-kartu` | `#ffffff` | `#1f1e19` | kartu |
| `--tinta` | `#14130f` | `#f5f3ec` | teks utama |
| `--tinta-redup` | `#5c584f` | `#a8a49a` | teks sekunder |
| `--tinta-hantu` | `#8d887d` | `#6f6b62` | nonaktif — **bukan teks badan** |
| `--garis` | `#e0dcd2` | `#2c2a24` | garis 1px |
| `--garis-kuat` | `#c9c3b5` | `#454137` | garis hover/fokus |
| `--copper` | `#a84e1f` | `#e08a5c` | aksen: aksi dan penanda |
| `--copper-teks` | `#a84e1f` | `#e08a5c` | copper sebagai teks |

Kontras terukur: tinta di kertas 18,1:1 (terang) / 17,0:1 (gelap);
tinta-redup 6,6 / 7,6; copper-teks 5,5 / 7,2; teks tombol di copper 5,5 / 7,1.

### Tipografi

Tiga peran, tidak dicampur:

| Peran | Keluarga | Dipakai untuk |
|---|---|---|
| Suara | Instrument Serif | judul halaman dan section |
| Kerja | Geist | paragraf, label UI, tombol |
| Data | JetBrains Mono | label teknis, koordinat, angka tabular |

Skala fluid `clamp()` di `app/tema.css`, dari 11px (label) sampai 80px
(display). Tidak ada `text-[Npx]` di komponen.

### Perbaikan yang ikut di v7.0

1. **CSP memblokir skrip tema.** `next-themes` menyuntikkan skrip inline untuk
   menetapkan tema sebelum halaman dilukis. CSP situs ini memakai nonce
   per-request; tanpa nonce, skrip itu diblokir dan mode gagal diterapkan.
   `nonce` kini diteruskan dari layout ke provider.
2. **Variabel font tidak terlihat.** `--font-instrument` didefinisikan di
   `<body>`, sementara `:root` di `tema.css` membacanya — hasilnya kosong dan
   judul jatuh ke Geist. Variabel dipindah ke `<html>`.
3. **Judul terpotong di tengah kata.** `word-break: break-word` mematahkan
   "dipertanggungjawabkan" menjadi "dipertanggungjawabk/an" meskipun masih ada
   ruang. Diganti `overflow-wrap: anywhere` + judul yang katanya dijaga
   <= 12 huruf.
4. **Gambar layanan gelap di mode terang.** Aset render gelap terbaca sebagai
   lubang hitam di halaman kertas. Kini ada pasangan aset per mode, dipilih
   lewat CSS (bukan JavaScript) supaya tidak berkedip saat tema berganti.
5. **Copywriting.** Judul hero, CTA, dan deskripsi dua layanan ditulis ulang.
   Yang lama memakai kalimat yang bisa dipakai perusahaan mana pun
   ("Konsultan IT & Engineering untuk Kebutuhan Teknis Anda") dan templat
   ("solusi digital yang tepat").
6. **SEO.** `title.template` agar halaman dalam membawa akhiran merek,
   deskripsi <= 160 karakter yang menyebut jenis pekerjaan + wilayah,
   `googleBot` dengan `max-image-preview: large`, OG image ber-alt, dan
   deskripsi JSON-LD disamakan dengan meta description.

### Pre-delivery checklist (dari ui-ux-pro-max)

| Butir | Status |
|---|---|
| Tanpa emoji sebagai ikon | LULUS — semua ikon dari lucide |
| `cursor-pointer` pada elemen klik | LULUS — diatur di `.btn-*` dan tombol |
| Kontras teks 4.5:1 kedua mode | LULUS — 20/20 |
| Fokus keyboard terlihat | LULUS — cincin copper 2px + offset |
| `prefers-reduced-motion` | LULUS — semua transisi dimatikan |
| `prefers-reduced-transparency` | LULUS — topeng jadi pekat |
| `prefers-contrast: more` | LULUS — garis dan teks sekunder dinaikkan |
| Teks tidak terpotong | LULUS — diuji 375/768/1440 |
| Responsif 375/768/1024/1440 | LULUS — overflowX 0 di semua |

**Versi 5.0 (Tectonic Precision).** Menggantikan v4.0, v3.0, v2.1, v2.0, dan
v1.1. Fitur, konten, struktur data, dan kontrak API **tidak berubah**.

Sumber arah: `stitch_sayba_id_website_redesign/DESIGN.md` ("Tectonic
Precision"). Yang diambil adalah SISTEM-nya — palet, tipografi, skala radius,
larangan — bukan markup-nya. Markup referensi memakai Tailwind CDN + Google
Material Symbols; proyek ini sudah punya pipeline Tailwind v4 sendiri dan set
ikon lucide, jadi keduanya tidak dipakai.

Amendemen v5.0 — kaca dihapus, bukan dikurangi:

1. **Glassmorphism diganti nada struktural.** v4.0 memakai panel tembus
   pandang + blur + rim gradien + bayangan. Referensi melarang ketiganya:
   "blurred drop shadows, colored ambient glows, diffuse ambient occlusions
   are completely prohibited". Kedalaman sekarang datang dari TANGGA NADA
   (`--kanvas` → `--panel` → `--naik` → `--tinggi`) dan garis 1px.
   Konsekuensi terukur: nol `backdrop-filter` di seluruh situs, jadi biaya
   komposit GPU yang dulu jadi risiko performa hilang seluruhnya.
2. **Palet pindah ke graphite + copper.** Navy/orange v1-v4 diganti
   `#0b0f15`/`#111823`/`#182232`/`#222f42` dengan aksen `#e06a26`. Rasio
   pemakaian copper 1-3%: hanya tombol utama, penanda nav aktif, dan titik
   status. Tidak pernah latar bidang besar, tidak pernah teks paragraf.
3. **JetBrains Mono masuk.** Dua keluarga, dua tugas: Geist untuk teks dan
   judul, JetBrains Mono untuk label huruf besar, koordinat, satuan, dan
   angka tabular. Semua angka teknis memakai `font-feature-settings: "tnum"`.
4. **Pill dihapus.** Referensi: "Pill shapes are prohibited for interactive
   buttons and containers". Semua `rounded-full` pada kontrol dan wadah
   diganti radius 4-8px. Sisa `rounded-full` hanya pada titik status 6px dan
   avatar, di mana bentuk lingkaran memang bentuk bendanya.
5. **Header jadi bar penuh.** Kapsul melayang + blur diganti bar selebar
   layar dengan garis bawah 1px. Saat menggulir, latar naik satu tingkat nada
   dan garis menguat — "elevation via edge contrast".
6. **Hero 3D dari Rust/WASM.** Visual hero bukan gambar statis: bangunan
   isometrik digambar sebagai SVG dari geometri yang dihitung modul
   Rust/WASM 1,2 KB (`rust/src/lib.rs`), dengan fallback JavaScript yang
   menghasilkan angka identik (`lib/geo.ts`). Responsif lewat ResizeObserver:
   skala proyeksi diturunkan dari lebar kolom, bukan gambar yang diskalakan.
7. **Loading screen dan panel admin ikut tema.** Loading: bidang kanvas,
   tanda sudut, label mono, empat kotak menyala berurutan (bukan spinner).
   Admin: `.admin-board` polos tanpa kisi/medan, `.admin-kaca` jadi panel
   solid bergaris, login memakai radius 4-8px dan tanpa bayangan.

**Versi 4.0 (Editorial Bands + Kaca Berim).** Menggantikan v3.0, v2.1, v2.0,
dan v1.1. Fitur, konten, struktur data, dan kontrak API **tidak berubah**.

Amendemen v4.0 atas v3.0 — tiga mekanisme yang diambil dari repo referensi
terverifikasi, dengan warna dan isi tetap milik SAYBA ARC:

1. **Rim kaca (mekanisme dari `crenspire/glass-ui`, MIT).**
   v3.0 menulis garis tepi satu warna + `inset` highlight. Hasilnya kaca
   pekat terbaca sebagai kotak: tepinya rata di semua sisi. v4.0 memakai
   `background` dua lapis — lapisan isi di `padding-box`, lapisan tepi di
   `border-box` — dengan gradien 135° dari putih 92% → 30% → 92%. Tepi
   menangkap cahaya di kiri-atas dan kanan-bawah sekaligus, searah lampu
   meja situs ini. Tanpa pseudo-element, jadi tidak berebut dengan `::before`
   yang sudah dipakai garis pita. `border: 1px solid transparent` wajib ada:
   `border-box` background hanya terlihat di area border.
2. **Skala tipografi fluid (mekanisme dari `sahiltolani30/interior-design-
   template`, MIT).** v3.0 memakai 462 pemakaian `text-[Npx]` dengan 35 nilai
   berbeda dan tanpa skala. v4.0 memakai 10 token `clamp()` dengan satu rasio;
   ukuran berubah mulus tanpa lompatan breakpoint. Prefix `sm:`/`md:`/`lg:`
   dibuang karena `clamp()` sudah mengurus seluruh rentang.
3. **`prefers-reduced-transparency`.** Situs sudah menghormati
   `prefers-reduced-motion`, tapi belum transparansi. Pengguna yang meminta
   transparansi dikurangi kini mendapat permukaan pekat tanpa blur.

Yang **tidak** diambil dari referensi: palet (tetap navy + orange — identitas
merek), animasi GSAP/preloader/Ken Burns (MOTION dial tetap 2, nol dependensi
animasi baru), dan efek lensa WebGL (terlalu berat untuk situs B2B).

**Versi 3.0 (Editorial Bands).** Menggantikan v2.1 (Glass + Admin), v2.0
(Glass), dan v1.1 (Executive Navy / meja potong terang). Fitur, konten,
struktur data, dan kontrak API **tidak berubah**; yang berubah adalah
ARSITEKTUR TAMPILAN dan lapisan visual.

Amendemen v3.0 atas v2.1 — ini perubahan wajah, bukan poles:

1. **Panel melayang diganti pita selebar layar.** v2.1 membungkus tiap section
   sebagai lembar kertas mengambang: ada celah kiri-kanan, sudut membulat,
   bayangan, titik jendela, dan bilah judul. Hasilnya halaman terbaca sebagai
   tumpukan kartu terpisah. v3.0 memakai pita yang menempel ke tepi, dipisah
   garis rambut 1px, sehingga halaman terbaca sebagai satu dokumen panjang.
   Primitifnya `Band` di `components/band.tsx`; `BoardSection` dihapus.
2. **Kepala section bernomor.** Setiap pita punya nomor besar (01, 02, …) di
   kiri sebagai penanda posisi, dengan judul, keterangan, dan aksi sejajar
   pada satu garis. Ini pola laporan teknik, bukan pola kartu.
3. **Hero asimetris.** Rata tengah dengan bola dunia di belakang judul diganti
   rata kiri + tabel spesifikasi di kolom kanan. Bola dunia dihapus seluruhnya:
   ia melanggar larangan orb dan di wajah editorial terbaca sebagai hiasan.
4. **Informasi jadi daftar isi bernomor.** Carousel kartu diganti baris
   bernomor dengan garis rambut — dokumen dibaca karena judulnya, jadi semua
   terlihat sekaligus tanpa isi tersembunyi di luar jendela gulir.
5. **CTA asimetris dan bernada gelap.** Rata tengah diganti dua kolom (judul
   kiri, aksi kanan) supaya sumbu baca tidak berpindah di akhir halaman.
6. **Pita terang = kertas, bukan kaca.** Diukur: pita putih tembus pandang di
   atas meja navy selalu terbaca abu (alfa 0.80 → 207,211,216; alfa 0.90 →
   231,233,236). Untuk mencapai putih, alfa harus 0.97 dan blur tidak lagi
   terlihat. Jadi pembagiannya ditegaskan: pita baca = kertas solid `#f7f6f3`,
   pita gelap + kartu = kaca. Kaca dipakai di tempat ia bekerja, kertas di
   tempat ia dibaca.
7. **Panel admin masuk wajah baru.** Login: palet teal `#00c8a0` + lima
   lingkaran berdenyut dihapus (melanggar larangan orb), diganti kaca navy
   dengan aksen orange. Dashboard: chrome hijau-abu `#242c29`/`#2d3733` →
   keluarga navy. 189 teks di bawah 4.5:1 dinaikkan; 88 teks di bawah 11px
   dinaikkan ke 11px.

Amendemen v2.1 atas v2.0, semuanya hasil audit independen + pengukuran ulang:

1. **Kapsul header dibuat kaca gelap.** Pada v2.0 kapsulnya kaca putih 8–12%;
   saat menggulir, panel terang lewat di bawahnya dan teks navigasi es jatuh ke
   **1,07:1** — menu hilang total. Sekarang 5,71–8,37:1 di latar apa pun.
2. **Panel gelap memakai isian navy, bukan isian putih.** Isian putih membuat
   kecerahan panel bergantung penuh pada latar di baliknya; di atas kolam
   cahaya meja, teks `/65–/85` jatuh ke 3,19–4,23:1. Sekarang bounded.
3. **Blur palsu di `.kaca-gelap` dilepas** (isiat 94% tidak menyalurkan apa pun).
4. **Panel admin masuk sistem token** dan duduk di meja yang sama dengan situs
   publik, sehingga `backdrop-filter`-nya punya tekstur untuk dibiaskan.
5. **Lantai 11px ditegakkan** (13 pelanggaran di situs publik, terkecil 9,5px).
6. **Angka kontras dokumen diperbaiki** dan metode ukurnya diperbaiki lebih
   dulu — lihat Verifikasi.

### Token permukaan dan tinta (v5.0)

Satu sumber: `app/tema.css`. Semua komponen membaca token ini; tidak ada
heks yang ditulis langsung di TSX.

| Token | Nilai | Peran |
|---|---|---|
| `--kanvas` | `#0b0f15` | latar halaman, tempat semua pita duduk |
| `--panel` | `#111823` | modul, section, kartu |
| `--naik` | `#182232` | kartu di dalam panel, hover, drawer |
| `--tinggi` | `#222f42` | header, dialog, elemen paling menonjol |
| `--garis` | `#222f42` | garis 1px, satu-satunya pembuat batas |
| `--garis-terang` | `#33445c` | garis saat hover/fokus |
| `--copper` | `#e06a26` | latar tombol utama. Teks di atasnya `--tinta-invers` |
| `--copper-hover` | `#ea580c` | hover tombol utama |
| `--copper-teks` | `#ffb693` | copper sebagai TEKS dan penanda aktif |
| `--tinta` | `#f3f4f6` | teks utama |
| `--tinta-redup` | `#9ca3af` | label, metadata, teks sekunder |
| `--tinta-hantu` | `#4b5563` | nonaktif dan garis bantu. **Bukan untuk teks** (2,54:1) |
| `--tinta-invers` | `#0b0f15` | teks di atas copper |
| `--status-ok` | `#10b981` | titik status terverifikasi |

Kontras terukur (dari `tools/contrast-check.py`, 18 pasangan, semua LULUS):
`--tinta` di kanvas 17,45:1 · `--tinta-redup` di kanvas 7,57:1 · `--copper-teks`
di kanvas 11,31:1 · `--tinta-invers` di copper 5,72:1.

## Arah

**Dibaca sebagai:** situs konsultan IT & engineering untuk klien bisnis dan
instansi di Kalimantan Barat, dengan bahasa visual *pita editorial di atas meja
gambar gelap* — presisi, tenang, berurutan, tanpa dekorasi berlebih.

**Design Read:** B2B konsultan teknik untuk pengambil keputusan instansi, gaya
*technical report / editorial bands*, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

| Dial | Nilai | Artinya di situs ini |
|---|---|---|
| **ENERGY** | 2 | Hero tegas, sisanya tenang. Bukan halaman yang berteriak. |
| **RHYTHM** | 2 | Dua lapisan yang selalu terbaca: meja → pita. Kartu hanya di dalam pita. Pita dipisah garis rambut, bukan jarak dan bayangan. |
| **MOTION** | 2 | Reveal saat masuk viewport + transisi hover. Satu pengecualian yang disengaja: banner promosi bergeser tiap 4 detik, punya kendali berhenti, dan patuh `prefers-reduced-motion`. Bola dunia hero dihapus di v3.0. |

### Wajah: pita editorial

| Aspek | v2.1 (panel melayang) | v3.0 (pita editorial) |
|---|---|---|
| Wadah section | lembar mengambang, celah kiri-kanan | pita penuh, menempel tepi |
| Pemisah | jarak + bayangan | garis rambut 1px |
| Penanda | titik jendela + bilah judul | nomor section besar (01, 02, …) |
| Hero | rata tengah, globe di belakang | rata kiri + tabel spesifikasi kanan |
| Daftar dokumen | carousel kartu | daftar isi bernomor |
| Penutup | rata tengah, pita terang | dua kolom, pita gelap |
| Permukaan baca | kaca putih 80–88% | kertas solid `#f7f6f3` |
| Permukaan kaca | panel + kartu | pita gelap + kartu |

## Palet: Executive Navy + Glass

Navy sebagai warna otoritas, orange sebagai aksen terbatas, netral dingin
sebagai latar panel. Rasio pemakaian: **navy dan netral mendominasi, orange
maksimal 10% dari tampilan.**

| Nama | Hex | Token | Peran | Alasan |
|---|---|---|---|---|
| **Executive Navy** | `#112a46` | `--navy` | Panel gelap, blok penting, teks di latar terang, chip aktif | Biru gelap memberi kesan mapan dan tepercaya, sesuai konteks konsultan B2B |
| **Vivid Orange** | `#f07a26` | `--orange` | Aksen: tombol utama, garis penanda, ikon indikator | Satu-satunya warna hangat, jadi mata langsung menemukan titik aksi |
| **Dark Gray** | `#2a2b2e` | `--ink` | Teks paragraf | Diambil dari warna gelap logo, lebih lembut dari hitam pekat |
| **Meja** | `#0e1c2e` | `--mat` | Latar halaman penuh | Meja gelap adalah syarat kaca: tanpa selisih terang besar, panel tembus pandang tidak terbaca sebagai kaca |
| **Kaki meja** | `#081420` | `--mat-kaki` | Footer | Satu tingkat di bawah meja, supaya batas bawah halaman tetap ada tanpa memperkenalkan warna baru |
| **Sukses / WhatsApp** | `#0d6b38` | `--sukses` | Tombol WhatsApp, konfirmasi berhasil | Warna merek kanal; teks putih di atasnya 6,61:1 |
| **Sukses tebal** | `#0a5c30` | `--sukses-tebal` | State hover tombol sukses | Satu tingkat lebih gelap, bukan warna lain |
| **Bahaya** | `#b3261e` | `--bahaya` | Pesan galat, tindakan menghapus | — |
| **Peringatan** | `#8a5a00` | `--peringatan` | Status draf / perlu perhatian | — |

### Turunan

| Nama | Hex | Token | Peran |
|---|---|---|---|
| Navy 800 | `#16345a` | `--navy-800` | Permukaan terangkat di atas navy; dasar panel admin |
| Navy 700 | `#1b3e6b` | `--navy-700` | Kartu di dalam section gelap; chip admin |
| Navy 600 | `#20487c` | `--navy-600` | Batas atas permukaan gelap |
| Ice White | `#f4f6f9` | `--ice` | Teks di atas gelap; latar well input |
| Ice Dim | `#ebeff5` | `--ice-dim` | Section pembeda di latar terang |
| Ice Line | `#d8e0ea` | `--ice-line` | Garis pemisah dan batas kartu |
| Ice Sunken | `#e1e8f2` | `--ice-sunken` | Bidang menjorok di dalam panel (well, diagram alir) |
| Panel | `#ffffff` | `--panel` | Isian solid di dalam panel (chip, accordion, paginasi) |
| Blue Slate | `#5a5c62` | `--slate` | Teks sekunder di latar terang (6,33:1 di kartu kaca). Utilities Tailwind-nya `text-slate-brand`, karena `slate` sudah dipakai palet bawaan |
| **Orange Text** | `#a34b09` | `--orange-text` | Orange sebagai teks di latar terang — **5,57:1 di kartu kaca**, kasus terburuk termasuk kolam cahaya |
| **Orange Soft** | `#f8b27c` | `--orange-soft` | Aksen sekunder di latar gelap — **6,26:1 di panel gelap**, **6,86:1 di kartu gelap** |

### Status

Empat warna status, masing-masing dengan tiga peran yang diukur terpisah:
**isian tombol** (teks di atasnya), **teks di latar gelap**, dan **batas**.
`--sukses` dipakai di situs publik (tombol WhatsApp), sisanya hidup di panel admin.

| Status | Isian | Teks di gelap | Batas | Catatan terukur |
|---|---|---|---|---|
| Sukses | `--sukses` `#0d6b38` (hover `--sukses-tebal` `#0a5c30`) | `--sukses-terang` `#7fd4a8` | `--sukses-terang` 45% | putih di atas isian **6,61:1**; `#7fd4a8` di panel admin **7,33:1**, di chip sukses **6,57:1** |
| Bahaya | `--bahaya` `#b3261e` | `--bahaya-terang` `#f0b3af` | `--bahaya-garis` `#d4756f` | putih di atas isian **6,54:1**; teks **7,26:1** (6,46:1 di dalam blok galat); batas **4,06:1** |
| Peringatan | `--peringatan` `#8a5a00` | `--peringatan-terang` `#e8c07a` | — | putih di atas isian **5,93:1**; teks **7,56:1** |

> **Kenapa isian dan teks tidak boleh satu warna.** `#0d6b38` dan `#8a5a00`
> benar sebagai tombol berisi teks putih, tapi sebagai teks di atas panel admin
> keduanya jatuh ke ~3:1. Karena itu setiap status punya turunan terang. Angka
> di atas dihitung, bukan diperkirakan: `#7fd4a8` dan `#e8c07a` adalah
> penerus `emerald-400`/`amber-400` bawaan Tailwind yang sebelumnya ditulis
> langsung, dan `#f0b3af`/`#d4756f` adalah nilai yang dulu hardcoded di halaman
> login.

> Dua token terakhir dinaikkan dari v1.1 (`#b45610`, `#f5a76c`). Sebabnya
> terukur: kartu kaca lebih gelap dari kartu putih v1.1, jadi teks orange harus
> ikut digelapkan agar tetap lolos 4.5:1. `#b45610` masih ada di basis data
> sebagai warna kategori lama; ia tidak lagi ditawarkan di pemilih warna admin.

## Kaca: token dan aturan

| Token | Nilai | Peran |
|---|---|---|
| `--kaca-panel` | `rgba(255,255,255,.94)` | Panel terang di ponsel (tanpa blur) |
| `--kaca-panel-berat` | `rgba(255,255,255,.88)` | Panel terang di ≥768px, dengan blur |
| `--kaca-panel-gelap` | `rgba(17,42,70,.72)` | Panel gelap di ponsel — **isian navy**, bukan putih |
| `--kaca-panel-gelap-berat` | `rgba(17,42,70,.62)` | Panel gelap di ≥768px; lebih tembus karena blur sudah melembutkan latar |
| `--kaca-kartu` | `rgba(255,255,255,.55)` | Kartu di dalam panel terang |
| `--kaca-kartu-hover` | `rgba(255,255,255,.82)` | Kartu saat disorot |
| `--kaca-garis` | `rgba(17,42,70,.10)` | Garis rambut panel & kartu terang |
| `--kaca-garis-gelap` | `rgba(255,255,255,.12)` | Garis rambut panel gelap |
| `--kaca-sorot` | `inset 0 1px 0 rgba(255,255,255,.95)` | Sorotan tepi atas panel terang |
| `--kaca-sorot-gelap` | `inset 0 1px 0 rgba(255,255,255,.10)` | Sorotan tepi atas permukaan gelap |
| `--kaca-blur` | `blur(20px) saturate(150%)` | Satu-satunya blur untuk permukaan publik |
| `--kaca-header` | `rgba(17,42,70,.86)` | Kapsul header melayang (lihat bagiannya) |
| `--kaca-header-tebal` | `rgba(17,42,70,.92)` | Kapsul header saat halaman sudah digulir |
| `--kaca-admin` | `rgba(22,52,90,.82)` | Panel & kartu tabel admin (turunan `--navy-800`) |
| `--kaca-admin-tipis` | `rgba(22,52,90,.72)` | Bilah admin: header, bilah cari, pil filter |
| `--kaca-admin-dalam` | `rgba(27,62,107,.62)` | Chip & pratinjau di dalam panel admin (turunan `--navy-700`) |
| `--kaca-admin-blur` | `blur(14px) saturate(130%)` | Blur khusus admin, satu-satunya nilai kedua |
| `--kaca-admin-garis` | `rgba(255,255,255,.09)` | Hairline panel admin — seperempat tebalnya `--kaca-garis-gelap` |
| `--topeng` | `rgba(3,10,20,.66)` | Scrim dialog & bilah di atas gambar |
| `--topeng-tipis` | `rgba(3,10,20,.22)` | Bidang tenggelam di panel gelap (well, segmented control) |
| `--mat-line` / `--mat-line-bold` | `rgba(244,246,249,.10 / .18)` | Kisi meja publik, halus 14px / tegas 70px |
| `--mat-line-admin` / `--mat-line-tegas-admin` | `color-mix(... 50%, transparent)` | Kisi meja admin = setengah kekerasan kisi publik |

**Scrim, bukan hitam.** Semua overlay memakai `--topeng` (navy-hitam
`rgba(3,10,20,…)`) karena hitam murni di atas meja kebiruan terbaca abu mati.
Yang dulu `bg-black/70`, `bg-black/60`, `bg-black/50` menjadi `bg-topeng`;
`bg-black/25` dan `/20` menjadi `bg-topeng-tipis`; `bg-black/5` dan
`hover:bg-black/[0.04]` menjadi `bg-navy/5` / `bg-navy/[0.04]` karena di situ
fungsinya bukan menutup, hanya memberi nada.

**Tidak ada kelas utilitas lain di luar daftar ini.** Alias zaman v1.1
(`carbon`, `steel`, `powder`, `platinum`) **dihapus dari `@theme`** setelah 259
pemakai terakhir dipindahkan ke `navy` / `orange` / `ice`. Nama ganda untuk
satu warna adalah sumber drift termurah yang pernah ada di basis kode ini.

### Aturan kaca

1. **Kaca hanya terbaca kalau ada selisih terang besar dengan latarnya.** Meja
   `#0e1c2e` dan panel `rgba(255,255,255,.88)` menghasilkan selisih itu. Di atas
   meja terang, panel tembus pandang selalu terbaca putih kusam — sudah dicoba
   pada `#f4f6f9` dan `#c3cfdd`, keduanya gagal terbaca sebagai kaca.
2. **Kartu kaca TERANG lebih terang dari panelnya, kartu kaca GELAP lebih gelap
   dari panelnya.** Kaca yang diangkat menerima lebih banyak cahaya, jadi kartu
   putih memakai putih 55% di atas panel putih. Kartu gelap (`.kaca-gelap`)
   adalah kasus terbalik: ia duduk di atas panel terang dan harus membaca
   sebagai lempeng navy tembus, jadi isinya navy 94%. Versi pertama memakai abu
   `#e2e8f0` dan hasilnya terbaca sebagai kotak kusam.
3. **Garis tepi panel terang GELAP (navy 10%), bukan putih.** Di atas latar
   terang, garis putih tidak terlihat — terukur: selisih luminance garis putih
   di atas panel putih hanya 3 poin. Yang membuat tepi kaca terbaca adalah
   pasangan: garis rambut navy + sorotan putih tepat di dalamnya. Panel gelap
   memakai pasangan sebaliknya (garis putih 12% + sorotan putih 10%).
4. **Blur 20px, bukan 40px dan bukan 4px.** 40px melebur semua tekstur → panel
   terbaca putih solid. 4px menyisakan kisi yang mengganggu teks. 20px melebur
   kisi 14px jadi gradien lembut — itulah yang terbaca sebagai kaca.
   **Tidak ada nilai blur kedua di permukaan publik.** Panel admin memakai
   `--kaca-admin-blur` 14px karena permukaannya lebih padat dan lebih dekat ke
   mata; itu satu-satunya pengecualian yang didokumentasikan.
5. **Blur hanya di ≥768px.** Di ponsel, `backdrop-filter` selebar layar saat
   menggulir menurunkan bingkai. Panel ponsel memakai isian yang lebih pekat
   (putih 94% / navy 72%) dengan garis dan sorotan yang sama, jadi tetap
   terbaca satu bahan.
6. **Panel gelap = isian NAVY semi-transparan, bukan isian putih dan bukan navy
   pekat.** Ini aturan yang paling sering salah dipahami. Isian putih (v2.0:
   8–10%) membuat kecerahan panel = kecerahan latar × alpha; begitu panel lewat
   di bawah kolam cahaya `.board-page::after`, panel naik dari (45,79,116) ke
   (79,106,139) dan seluruh teks es ber-alpha jatuh di bawah 4,5:1. Isian navy
   62–72% membounded hasil akhir ke (29–35, 55–62, 86–94) apa pun latarnya,
   dan tetap lebih terang dari meja kosong (14,28,46) sehingga batas section
   tidak hilang. Navy pekat 100% juga salah: menyatu dengan meja.
7. **`backdrop-filter` tanpa latar yang menyalurkan = dilarang, dan blur-nya
   harus dibuang.** `.kaca-gelap` di v2.0 memakai `blur(14px)` di bawah isian
   navy 90–94%; pada alpha setinggi itu tidak ada yang menembus, jadi blur hanya
   membakar GPU. v2.1 melepas blur tersebut dan menegakkan aturan ini apa adanya.
8. **Setiap permukaan tembus pandang harus duduk di atas tekstur.** Panel admin
   dulu memakai `bg-[#0e1c2e]` polos; blur-nya tidak punya apa pun untuk
   dibiaskan. Sekarang shell admin memakai `.admin-board` (meja + kisi + medan
   warna, setengah kekerasan kisi publik) sehingga kacanya nyata.

## Kepala: keadaan latar

Header `position: fixed` dan **selalu** berada di atas konten yang sedang
digulir. Karena itu warnanya tidak boleh bergantung pada kontennya.

| Keadaan | Token | Terukur |
|---|---|---|
| Diam di puncak (latar meja) | `--kaca-header` .86 | kapsul (17,40,67) → nav `ice/75` **8,31:1** |
| Sudah menggulir (`[data-tebal]`) | `--kaca-header-tebal` .92 | kapsul di atas hero → nav `ice/75` **6,73:1** |
| Kasus terburuk: panel/kartu PUTIH lewat di bawahnya | `--kaca-header` .86 | kapsul (50,72,96) → nav `ice/75` **5,71:1**, `ice` penuh **8,69:1** |

Empat keadaan itu — bukan satu — yang membuat angka ini bisa dipercaya. v2.0
tidak menguji kapsul sama sekali: yang diuji adalah teks es di atas navy **solid**
(7,92:1). Kapsulnya sendiri, yang 88% transparan, diukur di browser menghasilkan
**1,07:1** saat panel putih lewat di bawahnya — menu navigasi hilang seketika.

Aturan turunannya:

- Teks navigasi aktif = `text-ice` penuh; tidak aktif = `text-ice/75`. **Tidak
  ada `/70` di header.**
- Bayangan kapsul memakai `rgba(3,10,20,…)` (navy-hitam-biru), **bukan**
  `rgba(0,0,0,…)`.
- Blur kapsul = `--kaca-blur` 20px, hanya di ≥768px.
- Logo dan nama brand tetap `text-ice`; tombol CTA memakai `text-navy` di atas
  `bg-orange` (5,21:1).

## Panel admin

Panel admin bukan situs publik: isinya tabel padat, angka, dan kontrol kecil.
Ia memakai **keluarga warna dan bahan yang sama**, dengan tiga penyesuaian yang
didasarkan pada pengukuran, bukan selera.

| Aspek | Situs publik | Panel admin | Alasan |
|---|---|---|---|
| Latar | `.board-page` (fixed, kisi .10/.18, kolam cahaya 16%) | `.admin-board` (kisi .05/.09, tanpa kolam cahaya) | Kolam cahaya membuat baris tabel bergetar di belakang angka; kisi tetap ada supaya blur punya tekstur |
| Panel | `--kaca-panel-berat` putih .88 | `--kaca-admin` navy-800 .82 | Putih .88 di layar gelap menyilaukan dan menghapus fokus baris |
| Bilah (header, cari, pil) | — | `--kaca-admin-tipis` navy-800 .72 | Satu tingkat lebih tembus dari panel, jadi hierarki bilah terbaca |
| Chip / pratinjau | `--kaca-kartu` putih .55 | `--kaca-admin-dalam` navy-700 .62 | Chip harus lebih terang dari panelnya, di layar gelap itu berarti navy lebih terang |
| Blur | 20px | `--kaca-admin-blur` 14px | Panel admin lebih kecil dan lebih rapat; 20px menghapus seluruh konteks |
| Garis rambut | navy .10 / putih .12 | `--kaca-admin-garis` putih .09 | Ratusan garis batas tabel; hairline tebal membuat layar terlihat seperti spreadsheet |

Kontras terukur di atas `.admin-kaca` (23,50,84):

| Teks | Rasio | Status |
|---|---|---|
| `text-white/65` (badan label) | 6,39:1 | LULUS |
| `text-white/70` (ikon, item menu) | 7,19:1 | LULUS |
| `text-white/75` (angka, meta) | 8,00:1 | LULUS |
| `hover:text-white/95` | 11,85:1 | LULUS |
| `text-ice` penuh | 11,97:1 | LULUS |
| `text-ice` di well `--topeng-tipis` | 13,53:1 | LULUS |
| `text-ice/65` placeholder di well itu | 6,53:1 | LULUS |
| `text-sukses-terang` | 7,33:1 | LULUS |
| `text-peringatan-terang` | 7,56:1 | LULUS |
| `text-bahaya-terang` | 7,26:1 | LULUS |
| `border-bahaya-garis` (batas kontrol) | 4,06:1 | LULUS (ambang 3:1) |
| `orange-soft` (aksen besar ≥18,66px) | 7,19:1 | LULUS (ambang 3:1) |
| `orange` (aksen besar) | 4,64:1 | LULUS (ambang 3:1) |

Aturan khusus admin:

1. **State hover wajib terlihat.** v2.0 menaikkan opasitas teks secara serentak,
   akibatnya 15 kontrol menjadi `text-white/70 … hover:text-white/70` — hover
   yang tidak mengubah apa pun. Sekarang setiap pasangan hover bergerak ke
   `/95` (dari `/65` atau `/70`), dan penjaga `hover mati` di cek anti-drift
   menghitungnya: 0 temuan.
2. **Tidak ada satu pun warna default Tailwind.** v2.0 memakai `red-400`,
   `red-500`, `emerald-400`, `emerald-500`, `amber-400`, `gray-400` — 87
   pemakai warna framework yang tidak ada di design system. Semuanya dipetakan
   ke token status (isian → `--bahaya`/`--sukses`, teks → turunan terangnya,
   batas → `--bahaya-garis`). Alpha isian dinaikkan (mis. `/10` → `/20`) karena
   token saya lebih gelap dari default Tailwind; tanpa itu chip bahaya hampir
   tidak terlihat di layar gelap.
3. **Tidak ada alias.** 137 `powder`, 14 `carbon`, 8 `steel` diganti nama palet,
   lalu blok aliasnya dihapus dari `@theme`.
4. **Pemilih warna kategori hanya menawarkan warna palet.** Nilai ini disimpan
   ke basis data lalu dipakai ulang di situs publik, jadi warna di luar palet
   otomatis membocorkan desain. `#2a4a6e` (tidak ada di palet) diganti
   `#20487c` = `--navy-600`. Baris lama tidak berubah; hanya pilihan baru.
5. **Nilai data boleh berupa heks, nilai gaya tidak.** Heks di dalam
   `KATEGORI_COLORS` dan `defaultValue` form adalah data; heks di dalam
   `className`/`style` harus token. v2.0 punya 47 `bg-[#1b3e6b]` yang ternyata
   duplikat literal dari `--navy-700` — semuanya sudah dipindah ke `bg-navy-700`.
   Penjaga `heks di kelas utilitas` sekarang melaporkan 0.

### Kontrol di atas gambar

Tombol panah banner dan pil eyebrow hero pernah memakai `backdrop-blur-sm`
(4px) — satu-satunya blur di seluruh basis kode yang tidak berasal dari token,
dan di elemen sekecil itu hasilnya tidak terlihat. v2.1 memakai satu resep
untuk semua kontrol yang duduk di atas foto/banner:

```
border-ice/20 bg-navy/55 text-ice     (tanpa backdrop-filter)
```

`--navy` 55% di atas foto menghasilkan permukaan yang lebih gelap dari foto
rata-rata, jadi kontras teks es tidak bergantung pada gambarnya. Blur dilepas
karena pada ukuran 44px dan 20px tidak ada yang bisa dibiaskan.

Target sentuh ikut dibetulkan di tempat yang sama: panah banner naik dari
36×36px ke **44×44px**.

### Skala tipografi fluid (v4.0)

Satu sumber: `app/band.css`. Semua ukuran memakai `clamp()` dengan nilai
bawah 320px dan atas 1440px. Tidak ada `text-[Npx]` di komponen.

| Token | 320px | 1440px | Dipakai di |
|---|---|---|---|
| `--teks-mikro` | 11px | 12px | label, badge, eyebrow, meta terkecil |
| `--teks-kecil` | 12px | 13px | nomor dokumen, tanggal |
| `--teks-meta` | 13px | 14px | keterangan section, teks sekunder |
| `--teks-badan` | 14px | 16px | paragraf badan |
| `--teks-pimpin` | 16px | 19px | angka statistik, judul kartu besar |
| `--teks-judul-kartu` | 15px | 18px | judul kartu |
| `--teks-judul-3` | 18px | 24px | sub-judul |
| `--teks-judul-2` | 23px | 38px | judul section |
| `--teks-judul-1` | 28px | 54px | judul halaman, hero |
| `--teks-display` | 40px | 88px | angka 404 |

Lantai 11px tetap berlaku: `--teks-mikro` tidak pernah di bawah 11px.
Tidak ada pengecualian.

### Kaca berim (v4.0)

| Token | Nilai | Peran |
|---|---|---|
| `--kaca-rim-atas` | `rgba(255,255,255,.92)` | ujung terang gradien tepi, permukaan terang |
| `--kaca-rim-bawah` | `rgba(255,255,255,.30)` | ujung redup gradien tepi |
| `--kaca-rim-atas-gelap` | `rgba(255,255,255,.22)` | versi permukaan gelap |
| `--kaca-rim-bawah-gelap` | `rgba(255,255,255,.06)` | versi permukaan gelap |

Kelas: `.kaca-kartu` (isi putih 62% di pita terang), `.kaca-kartu-gelap`
(isi navy 90% di pita terang; isi putih 7% di pita gelap). Keduanya memakai
gradien tepi 135° yang sama.

## Tipografi

**Geist** untuk seluruh teks. Satu keluarga huruf dengan angka tabular, berguna
karena situs ini banyak menampilkan ukuran, tanggal, dan nomor dokumen.

| Peran | Ukuran | Line-height |
|---|---|---|
| Judul halaman (hero) | 40-46px desktop, 32-36px ponsel | 1.08 |
| Judul section | 22px mobile, 36px desktop | 1.15 |
| Judul kartu | 15-18px | 1.35 |
| Badan teks | 14-16px | 1.75, lebar maksimal 70ch |
| Label/meta | 11-12px | 1.4 |
| Angka tabular (fakta, statistik) | 12-26px | 1.0 |

**Lantai 11px berlaku mutlak — tidak ada pengecualian.** v2.0 menulis "tidak ada
teks di bawah 11px" sambil membiarkan 13 pelanggaran (terkecil 9,5px pada label
fakta). Semuanya sudah dinaikkan ke 11px, termasuk `text-[9.5px]` di halaman
detail Informasi dan `text-[10px]` di kartu layanan. Penjaga `teks < 11px` di
cek anti-drift menghitungnya dari seluruh `app/` dan `components/`: 0 temuan.

**Lantai alpha teks: /65 di atas permukaan gelap, /75 di header, tidak ada yang
di bawah /60.** Aturan ini tadinya ditulis sebagai angka bulat ("minimal /75")
tanpa pengukuran, lalu dilanggar diam-diam di 46 tempat. Bentuk yang benar
adalah yang bisa diuji, dan yang diuji adalah kontrasnya:

| Lantai | Alasan terukur |
|---|---|
| `/65` | 5,42:1 di panel gelap `>=768px` (kasus terburuk), 5,98:1 di panel admin, 6,53:1 untuk placeholder di well |
| `/75` untuk navigasi header | Latarnya tidak menentu — panel putih bisa lewat di bawah kapsul; di situ `/75` = 5,71:1 |
| dilarang `< /60` | `/55` di panel gelap = 4,56:1: lolos tanpa margin sama sekali. Nilai itu sudah diangkat ke `/70` (6,36:1) di hero dan `/65` di footer |

## Motif: Meja Gambar Gelap

Motif identitas situs, dipakai oleh situs publik **dan** panel admin. Meja gambar
drafter di bawah lampu: kisi ukur, tanda registrasi sudut, medan cahaya biru dan
orange di bawah kisi.

**Pemasangan:** latar halaman penuh lewat `.board-page` di `app/layout.tsx`,
fixed di belakang konten; panel admin lewat `.admin-board` pada shell-nya
(bukan fixed, karena shell admin punya sidebar fixed dan z-index sendiri).
Section di atasnya adalah panel kaca yang mengambang, jadi tepi meja terlihat
di sela-sela panel dan latar terasa satu ruangan.

**Lapisan meja, dari bawah ke atas:**

1. `--mat` `#0e1c2e` — nada dasar.
2. Tiga medan warna radial: biru `rgba(32,96,168,.45)`, orange
   `rgba(240,122,38,.20)`, navy bawah `rgba(24,58,104,.60)`. Bukan dekorasi:
   inilah yang dibiaskan kaca. Tanpa medan, panel tembus pandang tidak punya
   apa pun untuk dibiaskan.
3. Kisi enam lapis: 14px halus `--mat-line`, 70px tegas `--mat-line-bold`,
   140px pendukung.
4. Kolam cahaya vertikal + sudut menggelap (`.board-page::after`), putih 16% di
   puncak. **Lapisan ini ikut dihitung dalam uji kontras** — v2.0 tidak, dan
   itulah sebabnya kegagalannya tidak terlihat.

Batasnya: kisi tidak pernah menutupi teks, karena teks selalu di dalam panel dan
panel cukup pekat untuk menahan kisi tetap di luar.

## Cahaya & Bayangan

Satu arah cahaya: **lampu meja di atas-depan, sedikit dari kiri atas.** Semua
bayangan dan kilau kaca mengikuti arah itu.

Bayangan diwarnai navy/hitam-biru, bukan hitam murni. Di atas meja kebiruan,
bayangan hitam terbaca abu mati. **Tidak ada `rgba(0,0,0,…)` di lapisan visual**;
yang dipakai adalah `rgba(3,10,20,…)`.

### Tangga bayangan

| Token | Arti | Dipakai di |
|---|---|---|
| `--bayang-1` | bidang menempel | kartu saat diam, input, chip |
| `--bayang-2` | benda terangkat | kartu saat disorot |
| `--bayang-3` | lembar kerja | panel section |
| `--bayang-4` | benda melayang | header kapsul, menu, dialog |

Tiap tingkat menumpuk 3 lapis: kontak (rapat, tegas), badan (lembut), sebar
(lebar, sangat tipis).

### Kilau kaca

Panel terang membawa kilau diagonal 135° (searah lampu): putih 42% di pojok
kiri-atas, memudar ke 0 di 40% pertama. Dipasang sebagai **lapisan latar**
(`background-image`), bukan pseudo-element — pseudo-element sesudah isi akan
dicat di atas teks dan memudarkannya. Panel gelap memakai kilau 9%.

**Bat jujur tentang kilau ini.** Terukur di render, pada panel bersih 600×100px,
kilau 42% hanya menghasilkan **selisih 3 poin luminance** antara pojok kiri-atas
dan kanan-bawah. Ia membuat tepi terasa hidup, tetapi tidak membuat panel
terbaca sebagai kaca — yang melakukan itu adalah garis rambut + sorotan tepi +
selisih dengan meja. Jangan mengandalkan kilau untuk hierarki.

## Prinsip komposisi

1. **Satu fokus per layar.** Hero punya satu tombol utama, sisanya mendukung.
2. **Tiga lapisan selalu terbaca.** Meja → panel → kartu. Kalau satu lapisan
   hilang, kedalaman halaman hilang.
3. **Bentuk section dibedakan sesuai isinya.** Berita memakai kartu bergambar
   karena dibaca karena ketertarikan visual. Informasi memakai daftar bernomor
   karena dokumen dibaca karena judulnya.
4. **Tanpa paket harga.** Layanan bersifat terpusat: lingkup, biaya, dan jadwal
   disusun per proyek dalam Kerangka Acuan Kerja.
5. **Tanpa klaim tanpa bukti.** Tidak ada angka statistik, testimoni, atau logo
   klien yang tidak bisa diverifikasi.
6. **Banner promosi tampil sebagai gambar utuh.** Tidak ada teks, tombol, atau
   gradient di atas gambar. Rasio 16:9 (1600 x 900) sama di ponsel dan desktop.

## Larangan

Tidak ada orb, lingkaran berputar, atau partikel 3D. Tidak ada teks di bawah
11px. Tidak ada emoji di teks antarmuka. Tidak ada `rgba(0,0,0,…)` untuk bayangan
maupun scrim. Tidak ada `backdrop-filter` di luar `--kaca-blur` dan
`--kaca-admin-blur`.

**Warna hanya dari palet ini.** Dilarang menulis heks di `className`/`style`
(`bg-[#0e1c2e]`), memakai warna default Tailwind (`text-red-400`,
`bg-emerald-500`), atau memakai alias lama (`powder`, `carbon`, `steel`,
`platinum`). Ketiganya pernah terjadi sekaligus — 87 kelas framework, 13 scrim
hitam, dan 159 pemakai alias — dan semuanya sekarang punya penjaga otomatis yang
menghitungnya nol. Kalau sebuah state belum punya token, token itu yang dibuat
lebih dulu, bukan heksnya yang ditulis.

**Glow berwarna:** satu pengecualian, dan hanya satu — tombol utama. Bayangan
tombol memakai aksen orange pada alpha rendah, supaya tombolnya terbaca sedikit
menyala sebagai titik aksi. Di tempat lain, cahaya selalu berupa **selisih
terang** (putih/navy transparan), bukan warna baru. Garis penanda halaman aktif
dan garis rambut orange 1px di bawah hero halaman dalam termasuk pengecualian
yang diakui: keduanya garis, bukan cahaya.

**Kaca palsu:** dilarang memakai `backdrop-filter` tanpa latar tembus pandang di
belakangnya, atau panel tembus pandang di atas latar yang tidak punya tekstur
maupun medan warna. Keduanya menghasilkan "putih kusam", bukan kaca.

**Bahasa antarmuka:** seluruh label, tombol, dan pesan dalam Bahasa Indonesia.
Istilah baku: **Masuk**, **Simpan**, **Sandi**, **Muat ulang**, **Coba lagi**.
Pesan error selalu tiga bagian: apa yang salah, kenapa, dan cara memperbaiki.

Animasi berjalan terus hanya diizinkan di tiga tempat, dan ketiganya wajib
punya kendali berhenti serta mematuhi `prefers-reduced-motion`:

1. Penanda tahap aktif pada diagram alir.
2. Bola dunia di hero, yang berputar pelan sendiri sebagai latar.
3. Banner promosi, yang bergeser otomatis tiap 4 detik dan bisa diseret manual.

Di luar ketiganya, gerakan hanya boleh berupa reveal saat masuk viewport atau
transisi hover. Durasi: 75ms (mikro), 150ms (hover), 200ms (state), 300ms
(maksimum untuk perpindahan). Hanya `transform` dan `opacity`.

## Verifikasi

Empat perintah, semua dijalankan dari akar proyek, semua keluar 0. Tidak ada
angka di dokumen ini yang tidak dihasilkan salah satunya. Harness-nya ikut di
repo (`tools/`) supaya verifikasi bisa diulang orang lain, bukan disimpan di
folder laporan di luar proyek.

```bash
# 1. Kontras, komposit setelah alpha, dari token yang didokumentasikan
python tools/contrast-check.py
# keluaran: 60/60 LULUS, exit 0

# 2. Dokumen vs kode: 33 nilai token + 7 penjaga + 3 pemeriksaan tambahan
python tools/design-drift-check.py
# keluaran: 43/43 sinkron, exit 0

# 3. Kelas token benar-benar menghasilkan CSS di build produksi
npm run build && python tools/class-audit.py
# keluaran: build exit 0, 30 halaman statis
#           LULUS: 123/123 kelas token ter-emit, 14/14 token baru,
#                  25/25 token dirujuk, 0 kelas warisan

# 4. Halaman termuat; kelas lama tidak ikut terkirim ke browser
npm run start && python tools/smoke-test.py
# keluaran: 25/25 OK, exit 0 -> 10 rute publik + /admin/login 200,
#   4 rute slug palsu 200 (empty state ter-render), /admin 307 ke /admin/login,
#   rute tak dikenal 404, 0 kelas terlarang di HTML ter-render

# 5. Lebar 320px di browser sungguhan (CDP, bukan tebakan)
node tools/measure-overflow.cjs http://localhost:3000/ 320 bukti.png
# keluaran: viewport 320, dokumen 320, OVERFLOW 0px, 0 elemen melebar,
#   isi ter-render 1.921 karakter / tinggi 3.664px (bukan loading.tsx)
#   sama di 1440 (2.024 karakter) dan di /admin/login, /contact, /services
```

`contrast-check.py` menghitung di atas **kasus terburuk yang jujur**: latar
terang halaman = meja + medan biru + kolam cahaya putih 16% dari
`.board-page::after`. Versi sebelumnya menguji tanpa kolam itu dan melaporkan
"19/19 LULUS" sambil menyembunyikan kegagalan AA di setiap panel gelap.

`design-drift-check.py` tidak hanya membandingkan dokumen dengan CSS. Ia juga
menghitung pola yang seharusnya nol di kode — kalau tidak, dokumen boleh tetap
benar sementara kode menyimpang diam-diam:

| Penjaga | Temuan |
|---|---|
| teks < 11px | 0 |
| heks di kelas utilitas (`bg-[#…]`) | 0 |
| warna default Tailwind (`red-400`, `emerald-500`, …) | 0 |
| alias v1.1 (`powder`, `carbon`, `steel`, `platinum`) | 0 |
| hitam murni (`bg-black/`, `rgba(0,0,0,`) | 0 |
| blur di luar token (`backdrop-blur-*`) | 0 |
| alpha teks di bawah `/60` | 0 |
| state hover mati (`/70 → /70`) | 0 |
| token CSS yang tidak disebut dokumen | 0 |
| berkas harness sementara | 0 |

`class-audit.py` ada karena kegagalan yang paling diam: Tailwind **tidak error**
kalau nama utility tidak dikenal — ia cuma tidak menghasilkan CSS, dan halaman
tetap ter-render tanpa latar. Setelah 259 kelas diganti sekaligus, itu risiko
nyata. Yang dites: 123 kelas berbasis token di TSX harus ada di selektor hasil
build, 14 token baru harus benar-benar ter-emit, dan 25 token yang didokumentasikan
harus dirujuk CSS (2 sisanya berstatus CADANGAN: `--navy-600` dan `--peringatan`
ada sebagai nilai palet/data, bukan utility aktif).

Pengukuran di browser punya tiga jebakan yang sempat menghasilkan angka palsu,
dan `measure-overflow.cjs` sekarang menutup ketiganya:

1. **Ukuran jendela bukan ukuran viewport.** Screenshot headless dengan
   `--window-size=320` memotong teks yang di viewport 320px sungguhan tidak
   terpotong. Yang dipakai sekarang `Emulation.setDeviceMetricsOverride`.
2. **Keadaan sebelum reveal terbaca sebagai overflow.** Elemen animasi masuk
   masih `opacity-0` + `translate-x`, jadi lebarnya lebih besar dari kanvas dan
   laporan pertama menunjukkan 18px yang tidak nyata. Harness sekarang menggulir
   halaman penuh, menunggu, lalu mengukur dengan `--force-prefers-reduced-motion`
   — sekaligus membuktikan jalur reduced-motion tidak meninggalkan konten tak
   terlihat.
3. **Halaman kosong terlihat seperti halaman yang lolos.** Tanpa data, `/`
   berhenti di `loading.tsx` dan pasti 0 overflow. Karena itu keluaran menyertakan
   jumlah karakter dan tinggi dokumen; angka di tabel di atas berasal dari render
   dengan isi (1.921 karakter), bukan dari skeleton.

Hasil pengukuran langsung di Chromium 1440px dan 320px (bukan perhitungan di
atas kertas):

| Yang diukur | Angka |
|---|---|
| Nav header di atas panel/kartu terang | 5,71–8,37:1 |
| Kapsul header ter-render | (21,46,76) diam, (16,40,68) digulir |
| Teks admin `white/65–/75` di `.admin-kaca` | 6,39–8,00:1 |
| `.kaca-gelap` ter-render | (28,52,79), std 0,16 → kisi tidak tembus |
| `.admin-board` ter-render | kisi aktif, `--kaca-admin` = rgba(22,52,90,.82) |
| Overflow horizontal, diukur lewat CDP | 0px di 320 dan 1440, 0 elemen melebar, pada `/`, `/admin/login`, `/contact`, `/services` — dengan bukti isi benar-benar ter-render (1.921 karakter, tinggi 3.664px), bukan halaman `loading.tsx` |
| Emoji di antarmuka | 0 |

**Yang berubah di rupa, bukan hanya di kode:** kapsul header jadi navy
semi-transparan (sebelumnya putih 8–12% yang membuat menunya hilang saat ada
panel lewat), panel gelap jadi lebih pekat, panah banner 36 → 44px, pil eyebrow
hero kehilangan blur-nya, dan tombol hapus/chip galat admin beralih dari
`red-500` ke `--bahaya` yang lebih dalam.

**Risiko yang masih terbuka (dicatat, tidak ditutupi):**

1. **Panel terang masih datar.** `std` 0,43 pada area bersih; kaca terbaca lewat
   garis tepi dan sorotan, bukan lewat tembus. Membuatnya benar-benar tembus
   (turun ke ~.72) mengubah seluruh rupa situs dan butuh persetujuan pemilik.
2. **Permukaan solid di dalam panel sekarang bertoken (`--panel`), tapi tetap
   solid.** 19 titik `bg-white` dipindah ke `bg-panel` supaya tidak ada lagi
   nilai di luar token; kontrasnya aman (13,4–14,6:1) dan terbaca sebagai well
   input. Memindahkannya ke bahasa kaca penuh berarti mengubah kedalaman
   setiap form — pekerjaan desain, bukan sapuan.
3. **Sisanya target sentuh warisan** di 320px: tautan footer 15–17px dan
   hamburger 38×44. Panah banner sudah dibetulkan (44×44).
4. **FPS blur pada tablet 768–1024px belum diukur.**
5. **Verifikasi data tidak mungkin selesai di mesin ini, dan `.env.local`
   Hilang.** Waktu build 09:50–10:07 berkas itu masih ada dan menunjuk
   `https://demo.supabase.co` (host itu menolak TLS: `SSL:
   UNEXPECTED_EOF_WHILE_READING`). Sekarang berkasnya tidak ada lagi — tidak di
   proyek, tidak di salinan lain workspace, dan tidak di git (ia di-ignore, jadi
   tidak bisa dipulihkan dari riwayat). Akibatnya `npm run build` keluar 1 dengan
   `Error: Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL dan
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari `lib/supabase-server.ts`. Semua
   angka di bagian Verifikasi ini diulang dengan **nilai placeholder yang
   diberikan lewat environment shell, bukan ditulis ke berkas**, supaya build
   bisa jalan tanpa meninggalkan kredensial palsu di disk. Artinya: tampilan
   kaca dan tipografinya nyata terukur, **isi datanya tidak**. Pemilik harus
   memulihkan `.env.local` (URL + publishable key + service role asli) sebelum
   rilis, lalu mengulang suite 4 dan 5.
6. **Bukti visual** tersimpan di `_reports/glass-redesign/` (di luar repo,
   tidak ikut ter-push): `v21-home-1440.png`, `v21-home-320.png`,
   `v21-admin-login-1440.png`, `v21-admin-login-320.png`, `v21-contact-320.png`,
   `v21-statik-1440.png`, `v21-statik-320.png`. Semua diambil lewat CDP dengan
   `Emulation.setDeviceMetricsOverride`, bukan lewat jendela browser yang
   dipaksa — perbedaan itu penting karena screenshot `--window-size=320`
   menampakkan teks terpotong yang tidak terjadi di viewport 320px sungguhan.
