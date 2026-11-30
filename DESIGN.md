# SAYBA ARC — Arah Desain & Sistem Warna

Sumber kebenaran tunggal untuk warna dan arah visual situs. Setiap keputusan
warna harus bisa dijelaskan dalam satu baris.

## Arah

**Dibaca sebagai:** konsultan IT & engineering untuk klien bisnis dan instansi
di Kalimantan Barat. Bahasa visualnya bersih, cerah, tenang, dan presisi —
bukan situs agensi yang ramai, bukan pula situs korporat yang kaku.

**Design Read:** B2B konsultan teknik untuk pengambil keputusan instansi.
Gaya *studio engineering* yang lapang: permukaan porselen hangat, satu aksen
bata, tipografi grotesque yang rapat. Dial **ENERGY 3 / RHYTHM 3 / MOTION 4**.

| Dial | Nilai | Artinya di situs ini |
|---|---|---|
| **ENERGY** | 3 | Hero tegas dan lapang, sisanya tenang. Bukan halaman yang berteriak. |
| **RHYTHM** | 3 | Komposisi berganti bentuk sesuai isi: panel, daftar, track mendatar, blok gelap. |
| **MOTION** | 4 | Parallax di hero, section tertahan (pinned), track mendatar di berita. Semua mengikuti posisi gulir, bukan berjalan sendiri. |

## Palet: Warm Stone + Rust

Latar batu hangat, tinta hampir hitam, satu aksen bata. **Tidak ada biru di
seluruh situs** — baik di latar, teks, aksen, maupun warna kategori.

| Nama | Hex | Peran | Kontras |
|---|---|---|---|
| **Ink** | `#1a1917` | Judul, permukaan gelap | 16.4:1 di Paper |
| **Body** | `#45413c` | Paragraf | 9.45:1 di Paper · 10.1:1 di putih |
| **Muted** | `#57524c` | Keterangan pendukung, label | 7.22:1 di Paper · 7.7:1 di putih |
| **Dim** | `#6e6a64` | Meta paling ringan (tanggal, hitungan) | 5.02:1 di Paper · 5.4:1 di putih |
| **Rust** | `#9c4522` | Aksen: tombol, penanda, garis aktif | 5.96:1 di Paper · 6.39:1 di putih |
| **Paper** | `#f8f7f4` | Latar halaman | — |

**Skala teks, bukan satu abu.** Versi pertama memakai satu abu `#6b6660` untuk
semua teks sekunder. Akibatnya judul, paragraf, dan meta bertabrakan nada dan
paragraf panjang terbaca pucat. Sekarang empat tingkat dengan kontras terukur;
paragraf memakai `--body`, bukan `--muted-brand`.

### Turunan

| Nama | Hex | Peran |
|---|---|---|
| Ink 800 | `#232220` | Permukaan terangkat di atas ink |
| Ink 700 | `#2e2c29` | Kartu di dalam section gelap |
| Ink 600 | `#3b3935` | Batas atas permukaan gelap |
| Paper Dim | `#f1efea` | Latar pembeda di dalam panel putih |
| Paper Line | `#e6e2db` | Garis pemisah dan batas kartu |
| Paper Sunken | `#eae6df` | Area menjorok di dalam panel |
| Rust Soft | `#d99a6c` | Aksen sekunder di latar gelap |
| Slate Hangat | `#8a837a` | Teks meta, garis lemah |

### Kuningan (ornamen)

Kuningan **bukan** warna teks di latar terang — ia gagal kontras (2.89:1).
Ia hanya dipakai sebagai garis 1px, ornamen, dan aksen di latar gelap.

| Nama | Hex | Peran | Kontras |
|---|---|---|---|
| Brass | `#b08d57` | Garis & ornamen di latar gelap | 5.68:1 di ink |
| Brass Deep | `#8a6a3b` | Label kecil di latar terang | 4.66:1 di paper |
| Brass Soft | `#d4b483` | Sorotan di latar gelap | 8.91:1 di ink |

Aturannya: **kuningan selalu garis, tidak pernah bidang.** Bidang kuningan
besar terbaca seperti foil murah; garis 1px dengan gradien yang menipis di
kedua ujung terbaca sebagai logam yang menangkap cahaya.

### Aturan pakai warna

1. **Rust hanya untuk aksi dan penanda.** Maksimal 10% tampilan. Jangan pakai
   sebagai latar section besar atau warna paragraf.
2. **Tombol ber-fill rust wajib berteks putih** (5.73:1). Jangan teks ink di
   atas rust (3.4:1, gagal).
3. **Warna kategori hanya untuk border dan titik**, bukan warna teks. Semua
   teks memakai ink atau muted.
4. **Opacity teks minimal /70.** Di bawah itu kontras gagal di latar paper.
5. **Tidak ada biru.** Kalau butuh warna pembeda, pakai turunan hangat
   (`#8a837a`, `#b4552d`) atau netral. Warna status di panel admin
   (emerald untuk aktif, merah untuk gagal) adalah pengecualian semantik.
6. Semua pasangan teks/latar diverifikasi dengan rumus WCAG, bukan dikira-kira.

## Tipografi

Dua keluarga huruf, dengan pembagian tugas yang tegas:

- **Geist** untuk teks badan, label, tombol, dan meta. Bentuk angka yang jelas
  dan tabular — penting karena situs ini banyak menampilkan ukuran, tanggal,
  dan nomor dokumen.
- **Inter Tight** untuk judul besar dan angka display. Grotesque rapat dengan
  huruf berekor tunggal dan angka tegas; pada ukuran besar tracking-nya bisa
  ditarik negatif (-0.03em) tanpa huruf saling menempel. Bobot maksimum 600 —
  pada grotesque, 700+ membuat huruf gemuk dan kehilangan ketelitian.

Hierarki datang dari **ukuran, tracking, dan dua nada warna**, bukan dari
menambah keluarga huruf ketiga atau menebalkan huruf.

### Dua nada lewat bobot, bukan warna

Versi pertama meredupkan paruh kedua judul ke 62% campuran tinta. Hasilnya
terbaca seperti teks yang belum selesai dimuat: abu di samping hitam selalu
terbaca "kurang selesai", bukan "kurang penting". Ditolak setelah dilihat.

Yang dipakai sekarang: **warna sama** (tinta penuh), **bobot berbeda**.
Baris pertama 600, baris kedua 400. Mata membaca perbedaan ketebalan sebagai
irama, dan kontras tidak turun (16.4:1 di kedua bagian).

Untuk kasus yang memang butuh penekanan warna, ada `.display-accent` (bata,
5.96:1) — dipakai hemat, satu frasa per judul, tidak lebih.

Dipakai di: hero, judul section, judul kartu penutup.

| Peran | Keluarga | Ukuran |
|---|---|---|
| Judul hero | Inter Tight 600 | 38px mobile, 54px tablet, 68px desktop |
| Judul section | Inter Tight 600 | 32px mobile, 44px tablet, 52px desktop |
| Judul kartu | Inter Tight 600 | 19-28px |
| Angka display | Inter Tight 600 | 24-170px, tabular |
| Badan teks | Geist 400 | 13-16px, line-height 1.7, maks 62ch |
| Meta / label | Geist 600 | 10-12px, uppercase, tracking 0.1-0.18em |

**Ukuran fluid, bukan tiga titik patah.** Setiap judul memakai `clamp()`
lewat utilitas `.t-hero`, `.t-page`, `.t-section`, `.t-sub`, `.t-card`,
`.t-body`, `.t-prose`. Ukurannya naik terus mengikuti lebar layar, jadi tidak
ada lompatan di titik patah (sebelumnya judul yang di 639px masih 30px
tiba-tiba jadi 40px di 640px).

| Utilitas | Rentang |
|---|---|
| `.t-hero` | 34px → 68px |
| `.t-page` | 30px → 46px |
| `.t-section` | 26px → 52px |
| `.t-sub` | 20px → 28px |
| `.t-body` | 14px → 16.5px |

Jarak section juga fluid: `--s-section` 64px → 96px.

Aturan: judul display memakai `letter-spacing: -0.03em` dan line-height 1.02.
Label memakai `.eyebrow` (huruf kecil berjarak lebar dengan garis kuningan
pendek di kiri).

## Motif: Kisi Ukur

Kisi 32px yang sangat tipis (`rgba` di bawah 0.05), hanya muncul di hero dan
panel proses. Fungsinya memberi tekstur teknis tanpa mengganggu bacaan.

Di luar dua tempat itu, latar dibiarkan polos. Motif yang tersebar rata di
seluruh halaman kehilangan makna dan justru terbaca sebagai tekstur pengisi.

## Gerak

Empat mekanisme, semuanya digerakkan **posisi gulir**, bukan waktu:

| Mekanisme | Dipakai di | Dihitung oleh |
|---|---|---|
| Parallax tiga lapis | Hero | `parallax_offset()` |
| Pinned stage | Section proses kerja & koleksi produk | `scroll_progress()` + `segment_fill()` |
| Reveal masuk | Section berita | IntersectionObserver (CSS) |
| Reveal masuk | Semua section | IntersectionObserver (CSS) |

**Mesin gerak:** Rust → WebAssembly (`rust-engine/`, 1.4 KB). Semua fungsi
easing dan progres dihitung di WASM; ada fallback JavaScript dengan rumus
identik bila WASM gagal dimuat. Lihat `lib/motion-engine.ts`.

### Di mana efek dipasang, dan mengapa

| Section | Efek | Alasan |
|---|---|---|
| Hero | Parallax | Membangun kedalaman di layar pertama, tempat pembaca menilai situs. |
| Produk | Pinned | Koleksi produk: foto kiri, penjelasan kanan, berganti mengikuti gulir. Aktif di semua lebar layar. |
| Layanan | **Tidak ada (polos)** | Dibaca untuk memutuskan. Daftar harus tenang dan bisa dipindai cepat. |
| Proses kerja | Pinned | Enam tahap dibaca berurutan; menahannya di layar membuat pembaca fokus satu tahap. |
| Informasi | Tidak ada | Daftar dokumen dibaca karena judulnya. |
| Berita | Tidak ada (grid) | Dibaca dengan memilih topik; grid memperlihatkan enam judul sekaligus. |
| Tentang & CTA | Reveal saja | Penutup; tidak perlu menarik perhatian lebih dari isinya. |

Aturan: **efek tidak dipasang rata di semua section.** Bagian yang dibaca untuk
mengambil keputusan dibiarkan polos; efek hanya di tempat yang memang
memperkuat isinya.

### Aturan teknis gerak

1. Hanya `transform` dan `opacity` yang dianimasikan. Tidak ada animasi
   `filter`, `blur`, atau properti layout.
2. Satu `requestAnimationFrame` per frame, dijadwalkan hanya saat ada event
   scroll/resize. Tidak ada loop yang berjalan saat halaman diam.
3. `prefers-reduced-motion: reduce` mematikan parallax dan pin; semua isi
   tetap terbaca.
4. Tidak ada scroll hijacking. Halaman selalu digulir normal; pinned memakai
   `position: sticky`, bukan penguncian gulir.
5. Masuk maksimal 340-520ms. Tidak ada gerak yang memblokir input.

## Grid & margin

Satu kontainer untuk seluruh situs (`components/container.tsx`), tiga ukuran:

| Ukuran | Lebar | Dipakai di |
|---|---|---|
| `wide` | 1152px (`max-w-6xl`) | Beranda, daftar, grid kartu |
| `prose` | 768px (`max-w-3xl`) | Teks panjang di dalam halaman baca (bukan kepala) |
| `narrow` | 640px (`max-w-2xl`) | Teks pendek: CTA, legal |

Padding samping sama untuk ketiganya: 20px ponsel, 32px tablet, 40px desktop.
Tepi kiri konten karena itu selalu di tempat yang sama (144px pada layar
1440px), dari beranda sampai halaman detail.

**Kepala halaman detail memakai grid yang sama dengan isinya.** Judul di 8
kolom kiri, ringkasan di 4 kolom kanan — bukan kolom `prose` di tengah. Kalau
kepala dikunci 768px sementara isinya 1152px, tepi kiri judul tidak sejajar
dengan tepi kiri paragraf, dan halaman terbaca "terlalu tengah". Satu garis
lurus dari judul sampai paragraf terakhir adalah yang membuat halaman terasa
rapi.

**Empat halaman detail memakai pola yang sama.** Detail Berita, Informasi,
Portofolio, dan Layanan semuanya: kontainer `wide`, grid 12 kolom di kepala
(judul 8 + ringkasan 4), lalu isi di bawah dengan baris dibatasi 70-72ch.
Halaman detail Layanan adalah yang terakhir disamakan — sebelumnya ia memakai
panel tinta selebar layar dengan kolom `max-w-4xl` di tengah.

**Peta hanya ada di halaman Kontak — satu tempat, tidak lebih.** Riwayatnya:
peta kontur SVG di beranda (tidak bisa diperbesar, tanpa alamat), lalu Google
Maps embed di halaman Tentang, dan akhirnya dipindahkan ke Kontak. Menampilkan
peta di dua halaman membuat keduanya bersaing untuk informasi yang sama.
Halaman Tentang sekarang hanya memuat angka ringkasan dan alamat, dengan satu
tautan ke peta di Kontak.

**Koleksi produk: bingkai rasio tetap, teks terpisah.** Bingkai foto memakai
rasio tetap (16:10 ponsel, 16:9 tablet, 4:3 desktop) dengan `object-cover`,
ditambah batas `max-h` di layar pendek supaya tidak mendorong panel keluar.

Dua kesalahan yang sudah diperbaiki di sini, keduanya terlihat sebagai
"teks tertutup gambar":

1. Bingkai dibuat mengikuti tinggi gambar → panel teks yang `absolute`
   bertabrakan dengan foto.
2. Grid memakai `items-center` dengan tinggi `flex-1` → ketika isi lebih
   tinggi dari kotaknya, ia meluber ke DUA arah dan panel naik menimpa foto.
   Sekarang `items-start` + `content-start` di ponsel; `items-center` hanya
   di `lg` tempat dua kolomnya memang sejajar.

Stage diberi `padding-top` setinggi navbar (76/84/96px) supaya judul dan foto
tidak tertutup bilah atas saat di-pin.

**Halaman Informasi default ke daftar baris.** Dokumen dibaca karena judulnya,
jadi satu baris per dokumen lebih cepat dipindai daripada kartu bergambar.
Tampilan kotak tetap tersedia lewat tombol di kanan atas, tetapi bukan
bawaan.

**Semua heading memakai `.display`.** Tidak ada lagi `font-bold` (700) atau
`font-black` (900) di heading halaman. Bobotnya seragam 600 dengan tracking
-0.03em. Diverifikasi otomatis: 0 heading di luar kelas `display`.

**Form admin menumpuk di ponsel.** Semua grid form dua dan tiga kolom
memakai `grid-cols-1 sm:grid-cols-2/3`; sebelumnya `grid-cols-3` berdesakan
di layar 375px. Tabel sudah dibungkus `overflow-x-auto` dengan fallback kartu
(`lg:hidden`) untuk layar sempit, dan sidebar jadi drawer di bawah `lg`.

**Panel admin memakai token yang sama.** Dashboard dan halaman login admin
tidak punya palet sendiri: permukaan gelapnya `--ink-800` / `--ink-700`, aksennya
rust, hurufnya Inter Tight. Halaman login sebelumnya memakai tema terpisah
(latar biru malam `#060d1a`, aksen teal `#00c8a0`) sehingga terasa seperti
aplikasi lain.

Teks di panel gelap memakai opasitas minimum **`white/60`** (5.69:1 di atas
`#302e2a`). Opasitas `/20` sampai `/40` yang dipakai sebelumnya hanya
1.7-3.7:1 — gagal WCAG dan terbaca sebagai teks yang belum dimuat.

**Semua kepala halaman memakai bentuk yang sama.** `PageHeader` dan `PageHero`
kini identik: latar porselen, eyebrow ber-garis kuningan, judul rata kiri,
satu baris keterangan. Tidak ada lagi panel tinta di kepala halaman — panel
gelap hanya dipakai untuk section CTA dan proses kerja, tempat ia memang
berfungsi sebagai jeda irama.

**Kenapa ini aturan, bukan kebiasaan.** Sebelumnya setiap halaman menulis
lebarnya sendiri. Halaman detail informasi memakai `panel-pad` yang tidak punya
batas lebar, sehingga isinya melebar sampai tepi layar tanpa margin sama
sekali, sementara halaman detail berita mengunci 768px di tengah dan
menyisakan ~340px kosong di kedua sisi. Keduanya sama-sama salah, dengan cara
yang berlawanan.

## Bahasa

Situs ini **tidak menyebut dirinya konsultan**. Kata itu kabur: ia menjelaskan
peran, bukan pekerjaan. Yang ditulis adalah apa yang benar-benar dikerjakan —
"membangun sistem", "memetakan wilayah", "menyusun dokumen teknik" — dan apa
yang diterima klien di akhir: berkas sumber yang bisa dibuka dan dirawat
sendiri.

Nama bidang kerja juga konkret: **Sistem Digital** dan **Pemetaan & Dokumen
Teknik**, bukan "IT Consultant" dan "Engineering Consultant".

Aturan tulis:

1. Sebut pekerjaan, bukan peran. "Kami membangun aplikasi internal", bukan
   "kami adalah mitra transformasi digital".
2. Sebut hasil yang bisa diperiksa. "Berkas DWG/DXF dengan sistem koordinat
   dan metadata", bukan "solusi berkualitas".
3. Tidak ada superlatif tanpa bukti: "terbaik", "terdepan", "tepercaya",
   "one-stop", "end-to-end", "holistik", "sinergi".
4. Tidak ada emoji di antarmuka.
5. Satu kalimat, satu gagasan. Kalau satu paragraf bisa dipotong tanpa
   kehilangan informasi, potong.

## Prinsip komposisi

1. **Satu fokus per layar.** Hero punya satu tombol utama, sisanya mendukung.
2. **Bentuk section dibedakan sesuai isinya.** Layanan memakai tabel dua
   kelompok. Informasi memakai daftar bernomor. Berita memakai kartu bergambar.
   Proses memakai tahap tertahan. Perbedaan bentuk ini disengaja.
3. **Tanpa paket harga.** Layanan bersifat terpusat: lingkup, biaya, dan
   jadwal disusun per proyek dalam Kerangka Acuan Kerja.
4. **Tanpa klaim tanpa bukti.** Tidak ada angka statistik, testimoni, atau
   logo klien yang tidak bisa diverifikasi.
5. **Latar bergantian untuk irama.** Putih → paper → putih → ink → paper →
   putih. Peralihan ini yang membuat halaman panjang terasa berirama tanpa
   perlu dekorasi.

## Larangan

Tidak ada orb, glow berwarna, partikel 3D, atau gradien pelangi. Tidak ada teks
di bawah 10.5px. Tidak ada emoji di teks antarmuka. Tidak ada warna biru.
Tidak ada animasi berjalan terus kecuali indikator progres yang menunjukkan
posisi gulir nyata.

## Berkas terkait

| Berkas | Isi |
|---|---|
| `app/globals.css` | Token warna, bayangan, tipografi, utilitas gerak |
| `lib/motion-engine.ts` | Jembatan WASM + fallback JS |
| `hooks/use-scene.ts` | Driver parallax dan pinned |
| `components/container.tsx` | Satu lebar kolom konten untuk seluruh situs |
| `components/page-header.tsx` | Kepala halaman daftar (Berita, Layanan, Informasi, Portofolio) |
| `components/page-hero.tsx` | Kepala halaman generik + `children` (Kontak, halaman legal) |
| `components/product-collection.tsx` | Koleksi produk: stage pinned, panel penjelasan |
| `rust-engine/src/lib.rs` | Fungsi gerak dalam Rust (dikompilasi ke WASM) |
| `rust-api/src/main.rs` | Kerangka API Axum (belum di-deploy) |
