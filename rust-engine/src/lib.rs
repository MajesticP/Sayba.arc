//! Mesin gerak landing page SAYBA ARC.
//!
//! Modul ini sengaja tanpa dependensi (tanpa `wasm-bindgen`) supaya artefaknya
//! kecil dan bisa dipanggil langsung lewat WebAssembly API bawaan browser.
//! Setiap fungsi publik memakai tipe `f32` murni sehingga tidak butuh glue
//! JavaScript tambahan.
//!
//! Semua fungsi di sini murni: masukannya angka, keluarannya angka. Tidak ada
//! state global, jadi urutan pemanggilan tidak pernah memengaruhi hasil.

use core::f32::consts::PI;

/// Nilai absolut.
#[inline]
fn abs_f32(v: f32) -> f32 {
    v.abs()
}

/// Batasi nilai ke rentang [0, 1].
#[inline]
fn clamp01(v: f32) -> f32 {
    if v < 0.0 {
        0.0
    } else if v > 1.0 {
        1.0
    } else {
        v
    }
}

/// Progres gulir ternormalisasi 0..1.
///
/// `pos` adalah posisi gulir saat ini, `start` titik awal, `end` titik akhir.
/// Bila `end <= start` hasilnya 0 (bukan NaN) supaya elemen tidak melompat.
#[no_mangle]
pub extern "C" fn scroll_progress(pos: f32, start: f32, end: f32) -> f32 {
    if end <= start {
        return 0.0;
    }
    clamp01((pos - start) / (end - start))
}

/// Ease-out kubik: cepat di awal, melambat di akhir.
#[no_mangle]
pub extern "C" fn ease_out_cubic(t: f32) -> f32 {
    let t = clamp01(t);
    let inv = 1.0 - t;
    1.0 - inv * inv * inv
}

/// Ease-in-out kubik: halus di kedua ujung.
#[no_mangle]
pub extern "C" fn ease_in_out_cubic(t: f32) -> f32 {
    let t = clamp01(t);
    if t < 0.5 {
        4.0 * t * t * t
    } else {
        let f = -2.0 * t + 2.0;
        1.0 - (f * f * f) / 2.0
    }
}

/// Ease-out eksponensial: dipakai untuk angka yang harus cepat terasa selesai.
#[no_mangle]
pub extern "C" fn ease_out_expo(t: f32) -> f32 {
    let t = clamp01(t);
    if t >= 1.0 {
        1.0
    } else {
        1.0 - exp2_approx(-10.0 * t)
    }
}

/// Perkiraan 2^x tanpa `std`. Cukup akurat untuk animasi (±0.1%).
fn exp2_approx(x: f32) -> f32 {
    // Dekomposisi: 2^x = 2^floor(x) * 2^frac(x), frac dihitung polinomial.
    let floor = x.floor();
    let frac = x - floor;
    // Polinomial minimax derajat 3 untuk 2^f pada [0,1].
    let p = 1.0 + frac * (0.693_147_2 + frac * (0.240_226_5 + frac * 0.055_504_1));
    let scale = pow2i(floor as i32);
    p * scale
}

fn pow2i(n: i32) -> f32 {
    if n >= 0 {
        let mut r = 1.0f32;
        let mut i = 0;
        while i < n {
            r *= 2.0;
            i += 1;
        }
        r
    } else {
        let mut r = 1.0f32;
        let mut i = 0;
        while i < -n {
            r *= 0.5;
            i += 1;
        }
        r
    }
}

/// Geseran parallax dalam piksel.
///
/// `progress` 0..1, `distance` jarak total geseran (px, boleh negatif untuk
/// arah berlawanan). Hasilnya adalah `-distance * progress` sehingga elemen
/// bergerak naik saat halaman digulir turun.
#[no_mangle]
pub extern "C" fn parallax_offset(progress: f32, distance: f32) -> f32 {
    -distance * clamp01(progress)
}

/// Skala yang mengecil/membesar halus mengikuti progres.
///
/// `from` dan `to` adalah skala di awal dan akhir. Nilai dikembalikan dalam
/// bentuk absolut, bukan persen.
#[no_mangle]
pub extern "C" fn scale_at(progress: f32, from: f32, to: f32) -> f32 {
    let t = ease_out_cubic(progress);
    from + (to - from) * t
}

/// Opasitas mengikuti progres, dengan `fade_in` bagian awal dan `fade_out`
/// bagian akhir. Contoh `fade_in = 0.15, fade_out = 0.15` berarti 15% pertama
/// untuk muncul, 15% terakhir untuk menghilang, sisanya penuh.
#[no_mangle]
pub extern "C" fn opacity_window(progress: f32, fade_in: f32, fade_out: f32) -> f32 {
    let p = clamp01(progress);
    let masuk = if fade_in <= 0.0 { 1.0 } else { clamp01(p / fade_in) };
    let keluar = if fade_out <= 0.0 {
        1.0
    } else {
        clamp01((1.0 - p) / fade_out)
    };
    masuk.min(keluar)
}

/// Posisi X track horizontal (negatif = track bergeser ke kiri).
///
/// `progress` 0..1, `track_width` lebar seluruh isi track, `view_width` lebar
/// jendela yang terlihat. Bila isinya lebih sempit dari jendela, hasilnya 0
/// supaya track tidak bergeser tanpa alasan.
#[no_mangle]
pub extern "C" fn horizontal_x(progress: f32, track_width: f32, view_width: f32) -> f32 {
    let max_geser = track_width - view_width;
    if max_geser <= 0.0 {
        return 0.0;
    }
    -max_geser * clamp01(progress)
}

/// Rotasi ringan untuk elemen dekoratif, dalam derajat.
#[no_mangle]
pub extern "C" fn rotate_at(progress: f32, degrees: f32) -> f32 {
    degrees * clamp01(progress)
}

/// Nilai sinus untuk pergerakan mengambang yang mengikuti gulir (bukan waktu),
/// jadi ia tidak pernah berjalan sendiri saat halaman diam.
#[no_mangle]
pub extern "C" fn wave_at(progress: f32, amplitude: f32, cycles: f32) -> f32 {
    sin_approx(clamp01(progress) * cycles * 2.0 * PI) * amplitude
}

/// Perkiraan sinus derajat tinggi untuk animasi. Input dalam radian.
fn sin_approx(x: f32) -> f32 {
    // Reduksi rentang ke [-PI, PI].
    let mut x = x;
    while x > PI {
        x -= 2.0 * PI;
    }
    while x < -PI {
        x += 2.0 * PI;
    }
    // Polinomial Bhaskara (akurasi ~0.0016 untuk |x| <= PI).
    let b = 4.0 / PI;
    let c = -4.0 / (PI * PI);
    let y = b * x + c * x * abs_f32(x);
    0.225 * (abs_f32(y) * y - y) + y
}

/// Indeks slide aktif dari progres track horizontal.
///
/// `count` jumlah slide. Hasilnya 0..count-1.
#[no_mangle]
pub extern "C" fn active_index(progress: f32, count: u32) -> u32 {
    if count == 0 {
        return 0;
    }
    let p = clamp01(progress);
    let idx = (p * count as f32).floor() as u32;
    if idx >= count {
        count - 1
    } else {
        idx
    }
}

/// Jarak antar titik untuk garis konektor animasi (dipakai panel proses).
#[no_mangle]
pub extern "C" fn segment_fill(progress: f32, index: u32, total: u32) -> f32 {
    if total == 0 {
        return 0.0;
    }
    let step = 1.0 / total as f32;
    let start = index as f32 * step;
    clamp01((clamp01(progress) - start) / step)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn progress_clamps() {
        assert_eq!(scroll_progress(50.0, 100.0, 200.0), 0.0);
        assert_eq!(scroll_progress(250.0, 100.0, 200.0), 1.0);
        assert!((scroll_progress(150.0, 100.0, 200.0) - 0.5).abs() < 1e-6);
    }

    #[test]
    fn progress_guards_zero_range() {
        assert_eq!(scroll_progress(10.0, 10.0, 10.0), 0.0);
        assert_eq!(scroll_progress(10.0, 20.0, 10.0), 0.0);
    }

    #[test]
    fn easing_endpoints() {
        assert_eq!(ease_out_cubic(0.0), 0.0);
        assert_eq!(ease_out_cubic(1.0), 1.0);
        assert_eq!(ease_in_out_cubic(0.0), 0.0);
        assert_eq!(ease_in_out_cubic(1.0), 1.0);
        assert_eq!(ease_out_expo(0.0), 0.0);
        assert!((ease_out_expo(1.0) - 1.0).abs() < 1e-6);
    }

    #[test]
    fn horizontal_never_positive() {
        assert_eq!(horizontal_x(0.5, 800.0, 1200.0), 0.0);
        assert!(horizontal_x(1.0, 2000.0, 1200.0) < 0.0);
        assert!((horizontal_x(1.0, 2000.0, 1200.0) + 800.0).abs() < 1e-6);
    }

    #[test]
    fn opacity_window_shape() {
        assert_eq!(opacity_window(0.0, 0.2, 0.2), 0.0);
        assert_eq!(opacity_window(0.5, 0.2, 0.2), 1.0);
        assert_eq!(opacity_window(1.0, 0.2, 0.2), 0.0);
    }

    #[test]
    fn active_index_bounds() {
        assert_eq!(active_index(0.0, 3), 0);
        assert_eq!(active_index(0.5, 3), 1);
        assert_eq!(active_index(1.0, 3), 2);
        assert_eq!(active_index(0.5, 0), 0);
    }
}
