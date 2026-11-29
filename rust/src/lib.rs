//! Geometri proyeksi isometrik untuk visual hero SAYBA ARC.
//!
//! Kenapa ini Rust/WASM dan bukan JavaScript:
//!
//! Visual hero adalah bangunan isometrik berisi ~40 balok. Tiap balok punya
//! 8 titik sudut = 320 titik, dan tiap titik harus diproyeksikan, diurutkan
//! menurut kedalaman, lalu disusun menjadi poligon. Itu pekerjaan numerik
//! murni tanpa DOM: tepat di tempat WASM menang.
//!
//! Tapi ini BUKAN alasan utama. Alasan utamanya adalah UKURAN: fungsi di sini
//! dikompilasi menjadi ~2 KB WASM, jauh lebih kecil daripada pustaka 3D
//! JavaScript mana pun (three.js ~600 KB). Untuk situs yang harus ringan di
//! jaringan seluler Kalimantan Barat, itu selisih yang menentukan.
//!
//! Antarmuka sengaja C-ABI polos, tanpa `wasm-bindgen`:
//!   - tidak ada glue JS yang dihasilkan, tidak ada dependensi build tambahan
//!   - modul cukup `WebAssembly.instantiate` lalu panggil ekspornya
//!   - memori dipakai bersama lewat pointer yang dialokasikan di sini
//!
//! Kalau WASM gagal dimuat (browser lama, CSP, jaringan), sisi JS punya
//! fallback murni JavaScript yang menghasilkan geometri identik. Situs tidak
//! pernah bergantung pada WASM untuk bisa tampil.

#![no_std]

use core::panic::PanicInfo;

#[panic_handler]
fn panic(_: &PanicInfo) -> ! {
    // Tidak ada alokasi, tidak ada unwinding: hentikan saja.
    loop {}
}

/// Kapasitas buffer: 48 balok × 8 sudut × 3 sumbu (x, y, z) = 1152 f32.
const KAPASITAS: usize = 48 * 8 * 3;

static mut BUF: [f32; KAPASITAS] = [0.0; KAPASITAS];

/// Penanda versi antarmuka. Sisi JS memeriksa ini sebelum memakai modul,
/// supaya build lama tidak pernah dipakai dengan harapan baru.
#[unsafe(no_mangle)]
pub extern "C" fn versi() -> u32 {
    1
}

/// Pointer ke buffer hasil. Sisi JS membuat `Float32Array` di atas memori ini.
#[unsafe(no_mangle)]
pub extern "C" fn buffer_ptr() -> *const f32 {
    core::ptr::addr_of!(BUF) as *const f32
}

#[unsafe(no_mangle)]
pub extern "C" fn buffer_len() -> usize {
    KAPASITAS
}

/// Proyeksi isometrik satu titik ruang ke bidang layar.
///
/// Sudut pandang tetap 30°, sama dengan gambar teknik isometrik: sumbu X
/// turun ke kanan, sumbu Y turun ke kiri, sumbu Z tegak. Ini bukan pilihan
/// gaya — isometrik sejati berarti ketiga sumbu terukur sama panjang, jadi
/// bangunan tidak tampak memendek ke satu arah.
#[inline]
fn proyeksi(x: f32, y: f32, z: f32, skala: f32) -> (f32, f32) {
    // cos(30°) = 0.8660254, sin(30°) = 0.5
    const C: f32 = 0.866_025_4;
    const S: f32 = 0.5;
    let sx = (x - y) * C * skala;
    let sy = (x + y) * S * skala - z * skala;
    (sx, sy)
}

/// Bangun geometri bangunan.
///
/// `skala` mengatur besar hasil dalam satuan layar. `lebar`/`tinggi` tidak
/// dipakai untuk proyeksi (proyeksi tidak butuh viewport), tapi diteruskan
/// supaya sisi JS bisa meminta kepadatan yang berbeda di layar kecil.
///
/// Mengembalikan jumlah titik yang ditulis. Tiap titik = 2 f32 (x, y) setelah
/// proyeksi. Buffer juga menyimpan kedalaman di slot ketiga per titik, supaya
/// sisi JS bisa mengurutkan balok dari belakang ke depan tanpa menghitung
/// ulang.
#[unsafe(no_mangle)]
pub extern "C" fn bangun(skala: f32, rapat: u32) -> usize {
    // Denah bangunan: grid balok 2 lantai. `rapat` = 0 menyederhanakan
    // (layar kecil / reduced motion), 1 = lengkap.
    let mut n = 0usize;

    // Lantai dasar: pelat.
    n = tambah_balok(n, -2.4, -1.8, 0.0, 2.4, 1.8, 0.35, skala);
    // Lantai dua: pelat lebih kecil, menjorok.
    n = tambah_balok(n, -2.0, -1.5, 1.6, 2.0, 1.5, 0.28, skala);

    // Kolom struktur: empat sudut, dua tingkat.
    let kolom = [
        (-2.2, -1.6), (2.2, -1.6), (2.2, 1.6), (-2.2, 1.6),
        (-1.85, -1.35), (1.85, -1.35), (1.85, 1.35), (-1.85, 1.35),
    ];
    for (i, (cx, cy)) in kolom.iter().enumerate() {
        let z0 = if i < 4 { 0.0 } else { 1.6 };
        n = tambah_balok(n, cx - 0.09, cy - 0.09, z0, cx + 0.09, cy + 0.09, z0 + 1.6, skala);
    }

    if rapat > 0 {
        // Kisi fasad: garis tipis di dua sisi, penanda "ini bangunan, bukan kotak".
        let mut x = -2.1f32;
        while x <= 2.1 {
            n = tambah_balok(n, x - 0.02, 1.55, 0.35, x + 0.02, 1.62, 1.55, skala);
            n = tambah_balok(n, x - 0.02, -1.62, 0.35, x + 0.02, -1.55, 1.55, skala);
            x += 0.7;
        }
        // Atap: bidang miring disederhanakan jadi pelat tipis bertingkat.
        n = tambah_balok(n, -2.1, -1.6, 3.2, 2.1, 1.6, 3.34, skala);
        // Inti layanan: balok tegak di tengah, penanda "sistem".
        n = tambah_balok(n, -0.35, -0.35, 0.35, 0.35, 0.35, 3.9, skala);
    }

    n
}

/// Tulis satu balok (8 sudut) ke buffer, terurut agar sisi yang terlihat
/// digambar belakangan. Mengembalikan jumlah titik setelah penambahan.
fn tambah_balok(
    n: usize,
    x0: f32, y0: f32, z0: f32,
    x1: f32, y1: f32, z1: f32,
    skala: f32,
) -> usize {
    if n + 8 > KAPASITAS / 3 {
        return n;
    }
    let sudut = [
        (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
        (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1),
    ];
    let mut i = 0usize;
    while i < 8 {
        let (x, y, z) = sudut[i];
        let (sx, sy) = proyeksi(x, y, z, skala);
        let idx = (n + i) * 3;
        unsafe {
            BUF[idx] = sx;
            BUF[idx + 1] = sy;
            // Kedalaman: makin besar x+y, makin dekat ke kamera.
            BUF[idx + 2] = x + y - z * 0.5;
        }
        i += 1;
    }
    n + 8
}
