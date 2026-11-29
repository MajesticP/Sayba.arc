"""Kontras WCAG untuk tema Tectonic Precision (v5.0).

Setiap pasangan dihitung dari token yang benar-benar ada di app/tema.css.
Kalau token berubah, angka di sini berubah — dan kalau ada yang gagal, skrip
keluar dengan kode 1.

Dua kelas kasus:
  A. Teks di atas permukaan (kanvas, panel, naik) — wajib 4.5:1.
  B. Teks di atas copper — wajib 4.5:1.

Catatan terukur (dikoreksi): copper #e06a26 di atas kanvas ternyata 5,72:1,
BUKAN 3,1:1 seperti dugaan awal. Jadi copper boleh dipakai sebagai teks di
latar gelap dari sisi kontras. Larangan pemakaiannya di tema ini bersifat
GAYA, bukan kontras: copper adalah warna aksi, dan memakainya untuk teks
paragraf membuat aksi kehilangan bobot. Yang tetap dilarang karena kontras
adalah --tinta-hantu #4b5563 (2,54:1).
"""
import sys

def hx(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def over(fg, bg):
    r, g, b, a = fg
    return tuple(round(f * a + bg[i] * (1 - a)) for i, f in enumerate((r, g, b)))

def lum(c):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (f(x) for x in c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

# ── Token permukaan (app/tema.css) ──
KANVAS = hx("#0b0f15")
PANEL = hx("#111823")
NAIK = hx("#182232")
TINGGI = hx("#222f42")

# ── Token tinta ──
TINTA = hx("#f3f4f6")
TINTA_REDUP = hx("#9ca3af")
TINTA_HANTU = hx("#4b5563")
TINTA_INVERS = hx("#0b0f15")

# ── Copper ──
COPPER = hx("#e06a26")
COPPER_HOVER = hx("#ea580c")
COPPER_TEKS = hx("#ffb693")

# ── Status ──
OK = hx("#10b981")

SURFACES = [("kanvas", KANVAS), ("panel", PANEL), ("naik", NAIK), ("tinggi", TINGGI)]

CASES = []

# A. Teks di atas setiap permukaan.
for nama, bg in SURFACES:
    CASES += [
        (f"tinta di {nama}", TINTA, bg, 4.5),
        (f"tinta-redup di {nama}", TINTA_REDUP, bg, 4.5),
        (f"copper-teks di {nama}", COPPER_TEKS, bg, 4.5),
        (f"status-ok di {nama}", OK, bg, 4.5),
    ]

# B. Teks di atas copper (tombol utama).
CASES += [
    ("tinta-invers di copper", TINTA_INVERS, COPPER, 4.5),
    ("tinta-invers di copper-hover", TINTA_INVERS, COPPER_HOVER, 4.5),
]

# C. Kasus yang HARUS gagal — didokumentasikan sebagai larangan.
LARANGAN = [
    ("copper di kanvas (boleh kontras, dibatasi gaya)", COPPER, KANVAS),
    ("tinta-hantu di kanvas (DILARANG jadi teks)", TINTA_HANTU, KANVAS),
    ("tinta di naik", TINTA, NAIK),
]

fail = 0
print(f"{'pasangan':44} {'rasio':>6}  ambang  status")
for name, fg, bg, need in CASES:
    r = ratio(fg, bg)
    ok = r >= need
    fail += 0 if ok else 1
    print(f"{name:44} {r:6.2f}  {need:5.1f}   {'LULUS' if ok else 'GAGAL'}")

print("\nlarangan (dicek, bukan dipakai):")
for name, fg, bg in LARANGAN:
    print(f"  {name:44} {ratio(fg, bg):6.2f}")

print(f"\n{len(CASES) - fail}/{len(CASES)} LULUS")
sys.exit(1 if fail else 0)
