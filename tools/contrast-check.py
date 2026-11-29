"""Kontras WCAG untuk kedua mode — tema Architectural Editorial (v7.0).

Menghitung pasangan teks/latar di KEDUA mode. Angka diambil dari app/tema.css;
kalau token berubah, skrip ini yang menentukan lulus/gagal.

Kenapa dua mode diperiksa terpisah:
  Mode gelap bukan inversi mode terang. Copper dinaikkan kecerlangannya, dan
  teks di atas tombol primer berubah dari putih menjadi arang. Pasangan yang
  lolos di terang bisa gagal di gelap — itu yang terjadi pada v5.0 (copper +
  teks putih = 2,9:1 di mode gelap).
"""
import sys

def hx(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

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

# ── Token per mode (app/tema.css) ──
TERANG = {
    "kertas": hx("#faf9f6"),
    "kertas_naik": hx("#f2f0ea"),
    "kertas_kartu": hx("#ffffff"),
    "tinta": hx("#14130f"),
    "tinta_redup": hx("#5c584f"),
    "tinta_hantu": hx("#8d887d"),
    "copper": hx("#a84e1f"),
    "copper_teks": hx("#a84e1f"),
    "primer_teks": hx("#ffffff"),
}

GELAP = {
    "kertas": hx("#12110e"),
    "kertas_naik": hx("#1a1915"),
    "kertas_kartu": hx("#1f1e19"),
    "tinta": hx("#f5f3ec"),
    "tinta_redup": hx("#a8a49a"),
    "tinta_hantu": hx("#6f6b62"),
    "copper": hx("#e08a5c"),
    "copper_teks": hx("#e08a5c"),
    "primer_teks": hx("#14130f"),
}

CASES = [
    ("tinta di kertas", "tinta", "kertas", 4.5),
    ("tinta di kertas-naik", "tinta", "kertas_naik", 4.5),
    ("tinta di kertas-kartu", "tinta", "kertas_kartu", 4.5),
    ("tinta-redup di kertas", "tinta_redup", "kertas", 4.5),
    ("tinta-redup di kertas-naik", "tinta_redup", "kertas_naik", 4.5),
    ("tinta-redup di kertas-kartu", "tinta_redup", "kertas_kartu", 4.5),
    ("copper-teks di kertas", "copper_teks", "kertas", 4.5),
    ("copper-teks di kertas-naik", "copper_teks", "kertas_naik", 4.5),
    ("copper-teks di kertas-kartu", "copper_teks", "kertas_kartu", 4.5),
    ("teks tombol di copper", "primer_teks", "copper", 4.5),
]

fail = 0
for nama_mode, token in [("TERANG", TERANG), ("GELAP", GELAP)]:
    print(f"\n── mode {nama_mode} ──")
    print(f"{'pasangan':34} {'rasio':>6}  ambang  status")
    for nama, fg, bg, need in CASES:
        r = ratio(token[fg], token[bg])
        ok = r >= need
        fail += 0 if ok else 1
        print(f"{nama:34} {r:6.2f}  {need:5.1f}   {'LULUS' if ok else 'GAGAL'}")

    print("  larangan (bukan teks badan):")
    for nama, fg, bg in [
        ("tinta-hantu di kertas", "tinta_hantu", "kertas"),
        ("tinta-hantu di kertas-kartu", "tinta_hantu", "kertas_kartu"),
    ]:
        print(f"    {nama:32} {ratio(token[fg], token[bg]):6.2f}")

total = len(CASES) * 2
print(f"\n{total - fail}/{total} LULUS (dua mode)")
sys.exit(1 if fail else 0)
