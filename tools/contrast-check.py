"""Glass redesign v2.1: kontras SETELAH komposit, dengan tumpukan latar lengkap.

v2.0 punya tiga cacat yang membuat angka "19/19 LULUS" tidak bisa dipercaya:
  1. Kasus terburuk hanya memakai medan biru meja, padahal .board-page::after
     menuangkan kolam cahaya PUTIH 16% di atasnya. Titik paling terang halaman
     adalah kolam itu, bukan medan biru.
  2. Entri "ice-65" menghitung alpha 0.70, jadi teks /65 tidak pernah diuji.
  3. Footer diuji di atas #112a46, padahal footer sekarang #081420.
v2.1 memperbaiki ketiganya, menambahkan permukaan yang belum pernah diuji
(kapsul header, kartu gelap pekat, panel admin, well input solid), dan memakai
token yang didokumentasikan sebagai sumber angka.
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def over(fg, bg):
    """fg = (r,g,b,a) di atas bg = (r,g,b) solid."""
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


MAT = hexrgb("#0e1c2e")            # --mat
ICE = hexrgb("#f4f6f9")            # --ice
NAVY = hexrgb("#112a46")           # --navy
KAKI = hexrgb("#081420")           # --mat-kaki (footer)

# ── Latar paling terang yang mungkin muncul di belakang panel ──────────────
# urutan lapisan sama dengan .board-page: meja -> medan biru -> kolam cahaya
# putih dari .board-page::after. Kolam inilah kasus terburuk yang dilewat v2.0.
medan = over((32, 96, 168, 0.45), MAT)
terang = over((255, 255, 255, 0.16), medan)

# ── Permukaan publik (nilai = token di app/globals.css) ─────────────────────
# v4.0: pita terang = KERTAS SOLID #f7f6f3, bukan putih tembus pandang.
# Diukur: putih tembus di atas meja navy selalu terbaca abu (0.80 -> 207;
# 0.90 -> 231). Untuk putih butuh 0.97 dan di situ blur tak terlihat.
PITA = hexrgb("#f7f6f3")                             # .band[data-nada="terang"]
panel = PITA                                         # alias: pita terang
panel_hp = PITA
# Kartu di atas pita: isi putih 0.62 (--kaca-kartu), rim tidak mengubah warna
# isi, jadi yang diuji tetap komposit isi.
kartu = over((255, 255, 255, 0.62), PITA)
kartu_hover = over((255, 255, 255, 0.86), PITA)
# Pita gelap = navy pekat; kartu gelap di atasnya memakai isi putih 0.07.
panel_gelap = MAT
panel_gelap_berat = MAT
kartu_gelap = over((17, 42, 70, 0.90), PITA)         # di pita TERANG
kartu_gelap_d = over((255, 255, 255, 0.07), MAT)     # di pita GELAP

# ── Kapsul header: navy 86% (--kaca-header). Diuji di atas DUA latar ────────
# karena header fixed dan apa pun bisa lewat di bawahnya. Kasus terburuknya
# adalah kartu putih nyaris solid (241,242,243) yang ada di dalam panel.
putih_kartu = over((255, 255, 255, 0.94), over((255, 255, 255, 0.55), over((255, 255, 255, 0.88), terang)))
header_terang = over((17, 42, 70, 0.86), putih_kartu)
header_gelap = over((17, 42, 70, 0.86), MAT)
header_tebal = over((17, 42, 70, 0.92), putih_kartu)

# ── Well input solid di dalam panel (permukaan yang v2.0 tidak uji) ─────────
well_ice = ICE                                       # bg-ice pada input cari
well_white = hexrgb("#ffffff")                       # bg-white pada chip/accordion

# ── Panel admin ─────────────────────────────────────────────────────────────
admin_meja = over((244, 246, 249, 0.05), MAT)        # kisi admin di atas meja
admin_panel = over((22, 52, 90, 0.82), admin_meja)   # --kaca-admin
admin_chip = over((27, 62, 107, 0.62), admin_panel)  # --kaca-admin-dalam
# v2.1: well input admin = putih 6% DI ATAS panel admin (bukan atas meja),
# dan halaman login tidak punya kolam cahaya (`.admin-board`, bukan `.board-page`).
admin_well = over((255, 255, 255, 0.06), admin_panel)

TEXT = {
    "navy": NAVY,
    "ink": hexrgb("#2a2b2e"),
    "slate": hexrgb("#5a5c62"),
    "orange-text": hexrgb("#a34b09"),
    "ice": ICE,
    "orange": hexrgb("#f07a26"),
    "orange-soft": hexrgb("#f8b27c"),
    "putih": (255, 255, 255),
    "sukses-teks": (255, 255, 255),
    # teks es dengan alpha: komposit terhadap latar dihitung per kasus lewat fungsi
}


def alpha_ice(a, bg):
    return over((244, 246, 249, a), bg)


def alpha_white(a, bg):
    return over((255, 255, 255, a), bg)


CASES = [
    # ── pasangan lama, sekarang dengan kolam cahaya yang benar ──
    ("navy on kartu",            NAVY,            kartu,            4.5),
    ("ink on kartu",             TEXT["ink"],     kartu,            4.5),
    ("slate on kartu",           TEXT["slate"],   kartu,            4.5),
    ("orange-text on kartu",     TEXT["orange-text"], kartu,        4.5),
    ("navy on kartu hover",      NAVY,            kartu_hover,      4.5),
    ("slate on kartu hover",     TEXT["slate"],   kartu_hover,      4.5),
    ("navy on panel",            NAVY,            panel,            4.5),
    ("slate on panel",           TEXT["slate"],   panel,            4.5),
    ("orange-text on panel HP",  TEXT["orange-text"], panel_hp,     4.5),
    ("ice on panel gelap",       ICE,             panel_gelap,      4.5),
    ("ice-85 on panel gelap",    alpha_ice(.85, panel_gelap), panel_gelap, 4.5),
    ("ice-75 on panel gelap",    alpha_ice(.75, panel_gelap), panel_gelap, 4.5),
    ("ice-70 on panel gelap",    alpha_ice(.70, panel_gelap), panel_gelap, 4.5),
    ("ice-65 on panel gelap",    alpha_ice(.65, panel_gelap), panel_gelap, 4.5),
    ("ice-65 on panel gelap >=768px", alpha_ice(.65, panel_gelap_berat), panel_gelap_berat, 4.5),
    ("ice-65 on navy (footer lama)", alpha_ice(.65, NAVY), NAVY,    4.5),
    ("ice-65 on kaki (footer)",  alpha_ice(.65, KAKI), KAKI,        4.5),
    ("ice-75 on kaki (footer)",  alpha_ice(.75, KAKI), KAKI,        4.5),
    ("orange-soft on panel gelap", TEXT["orange-soft"], panel_gelap, 4.5),
    ("orange-soft on panel gelap berat", TEXT["orange-soft"], panel_gelap_berat, 4.5),
    ("ice on kartu gelap",       ICE,             kartu_gelap,      4.5),
    ("orange-soft on kartu gelap", TEXT["orange-soft"], kartu_gelap, 4.5),
    ("orange-soft eyebrow kartu gelap", TEXT["orange-soft"], kartu_gelap_d, 4.5),
    ("orange on navy (tombol)",  TEXT["orange"],  NAVY,             4.5),
    ("navy on orange (tombol)",  NAVY,            TEXT["orange"],   4.5),

    # ── BLOCKER v2.0: navigasi header di atas permukaan terang ──
    ("NAV ice-75 on kapsul (latar kartu putih)", alpha_ice(.75, header_terang), header_terang, 4.5),
    ("NAV ice    on kapsul (latar kartu putih)", ICE, header_terang, 4.5),
    ("NAV ice-75 on kapsul tebal",               alpha_ice(.75, header_tebal), header_tebal, 4.5),
    ("NAV ice-75 on kapsul (latar meja)",        alpha_ice(.75, header_gelap), header_gelap, 4.5),

    # ── well solid di dalam panel: teks navy/ink di atasnya ──
    ("navy on well input (bg-ice)",              NAVY, well_ice, 4.5),
    ("slate on well input (bg-ice)",             TEXT["slate"], well_ice, 4.5),
    ("navy on well putih (bg-white)",            NAVY, well_white, 4.5),
    ("ice on chip navy aktif",                   ICE, NAVY, 4.5),

    # ── panel admin ──
    ("admin white-65 on panel",                  alpha_white(.65, admin_panel), admin_panel, 4.5),
    ("admin white-70 on panel",                  alpha_white(.70, admin_panel), admin_panel, 4.5),
    ("admin white-75 on panel",                  alpha_white(.75, admin_panel), admin_panel, 4.5),
    ("admin white-95 hover on panel",            alpha_white(.95, admin_panel), admin_panel, 4.5),
    ("admin white-65 on chip",                   alpha_white(.65, admin_chip), admin_chip, 4.5),
    ("admin ice on panel",                       ICE, admin_panel, 4.5),
    ("orange-soft on panel admin",               TEXT["orange-soft"], admin_panel, 3.0),
    ("orange on panel admin (aksen besar)",      TEXT["orange"], admin_panel, 3.0),

    # ── tombol sukses WhatsApp ──
    ("putih on tombol sukses",                   (255, 255, 255), hexrgb("#0d6b38"), 4.5),
    ("sukses-teks on panel admin",               (255, 255, 255), admin_panel, 4.5),

    # ── v2.1: permukaan yang baru masuk token (login admin + galat) ──
    ("bahaya-terang on panel admin",             hexrgb("#f0b3af"), admin_panel, 4.5),
    ("bahaya-terang on blok galat",              hexrgb("#f0b3af"), over((212, 117, 111, 0.10), admin_panel), 4.5),
    ("bahaya-garis on panel admin (batas)",      hexrgb("#d4756f"), admin_panel, 3.0),
    ("ice on well input admin",                  ICE,             admin_well, 4.5),
    ("ice-65 on panel admin",                    alpha_ice(.65, admin_panel), admin_panel, 4.5),
    ("ice-65 placeholder on well admin",         alpha_ice(.65, admin_well), admin_well, 4.5),
    ("ice-55 on kaki (footer lama)",             alpha_ice(.55, KAKI), KAKI, 4.5),
    ("ice-55 on panel gelap (bekas hero)",        alpha_ice(.55, panel_gelap), panel_gelap, 4.5),
    ("ice-70 on panel gelap",                    alpha_ice(.70, panel_gelap), panel_gelap, 4.5),
    # ── v2.1: state semantik hasil sapuan token (menggantikan red-400/emerald-400) ──
    ("sukses-terang on panel admin",             hexrgb("#7fd4a8"), admin_panel, 4.5),
    ("sukses-terang on chip sukses",             hexrgb("#7fd4a8"), over((13, 107, 56, 0.20), admin_panel), 4.5),
    ("peringatan-terang on panel admin",         hexrgb("#e8c07a"), admin_panel, 4.5),
    ("bahaya-terang on chip bahaya",             hexrgb("#f0b3af"), over((179, 38, 30, 0.20), admin_panel), 4.5),
    ("putih on tombol bahaya",                   (255, 255, 255),   hexrgb("#b3261e"), 4.5),
    ("putih on tombol peringatan",               (255, 255, 255),   hexrgb("#8a5a00"), 4.5),
    # ── v4.0: pita kertas + kartu gelap di atasnya ──
    ("navy on pita kertas",                     NAVY,              PITA,              4.5),
    ("ink on pita kertas",                      hexrgb("#2a2b2e"), PITA,              4.5),
    ("slate on pita kertas",                    hexrgb("#5a5c62"), PITA,              4.5),
    ("orange-text on pita kertas",              hexrgb("#a34b09"), PITA,              4.5),
    ("ice on kartu gelap (pita terang)",        ICE,               kartu_gelap,       4.5),
    ("ice/85 on kartu gelap (pita terang)",     alpha_ice(.85, kartu_gelap), kartu_gelap, 4.5),
    ("orange-soft on kartu gelap (pita terang)",hexrgb("#f8b27c"), kartu_gelap,       4.5),
    ("ice on kartu gelap (pita gelap)",         ICE,               kartu_gelap_d,     4.5),
    ("orange-soft on kartu gelap (pita gelap)", hexrgb("#f8b27c"), kartu_gelap_d,     4.5),
    ("navy on kartu kaca",                      NAVY,              kartu,             4.5),
    ("slate on kartu kaca",                     hexrgb("#5a5c62"), kartu,             4.5),
    ("orange-text on kartu kaca",               hexrgb("#a34b09"), kartu,             4.5),
    ("ice on well tenggelam admin",              ICE,               over((3, 10, 20, 0.22), admin_panel), 4.5),
    ("ice-65 on well tenggelam admin",           alpha_ice(.65, over((3, 10, 20, 0.22), admin_panel)), over((3, 10, 20, 0.22), admin_panel), 4.5),
]

fail = 0
print("latar terukur:")
print(f"  meja+medan+kolam = {terang}")
print(f"  panel={panel} kartu={kartu} panel-gelap={panel_gelap}")
print(f"  kapsul-header(di atas kartu putih)={header_terang} (di atas meja)={header_gelap}")
print(f"  panel-admin={admin_panel}")
print()
print(f"{'pasangan':46} {'rasio':>6}  ambang  status")
for name, fg, bg, need in CASES:
    r = ratio(fg, bg)
    ok = r >= need
    fail += 0 if ok else 1
    print(f"{name:46} {r:6.2f}  {need:5.1f}   {'LULUS' if ok else 'GAGAL'}")

print(f"\n{len(CASES) - fail}/{len(CASES)} LULUS")
sys.exit(1 if fail else 0)
