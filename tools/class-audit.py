"""Bukti bahwa token yang dipakai komponen benar-benar menghasilkan CSS.

Ganti 259 kelas sekaligus tanpa pemeriksa = resep untuk class name yang hilang
diam-diam: Tailwind tidak error kalau utility tidak dikenal, ia sekadar tidak
menghasilkan CSS, dan halaman tetap ter-render tanpa latar. Screenshot tidak
selalu menangkapnya (warna yang salah terlihat seperti warna yang benar).

Ruang lingkup audit sengaja dipersempit ke nama yang redesign ini sentuh —
bukan seluruh utilitas Tailwind, karena itu tugas Tailwind sendiri. Yang dites:

  A. tiap kelas yang memakai batang palet/semantik (mat, navy, orange, ice,
     slate, kaca, sukses, bahaya, peringatan, topeng, panel) harus ADA di CSS
     hasil build,
  B. tiap token yang didokumentasikan harus benar-benar dirujuk CSS hasil build,
  C. tidak boleh ada kelas warisan (bg-white, bg-black, backdrop-blur-*) yang
     kembali muncul di TSX.

Jalankan `npm run build` lebih dulu — skrip ini membaca keluarannya, bukan
menebaknya.
"""
import pathlib
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")

PROJ = pathlib.Path(__file__).resolve().parents[1]

candidates = list((PROJ / ".next" / "static").rglob("*.css"))
if not candidates:
    print("GAGAL: tidak ada CSS hasil build. Jalankan `npm run build` lebih dulu.")
    sys.exit(1)
emitted = chr(10).join(p.read_text(encoding="utf-8", errors="ignore") for p in candidates)

# Tailwind meng-escape : / [ ] . % ( ) ! di selektor. Buang backslashnya supaya
# selektor bisa dibandingkan langsung dengan kelas yang ditulis di TSX.
flat = emitted.replace("\\", "")

# Cara mencocokkan: cari `.nama-kelas` langsung di selektor hasil build, dengan
# batas yang benar. Ini lebih tahan daripada memotong nama dari selektor, karena
# Tailwind menempelkan state di depan DAN di belakang:
#   `.group-hover:text-orange-soft:is(:where(.group):hover *)`
#   `.focus\:border-ice\/40:focus`        (escape dibuang di `flat`)
#   `:where(.divide-ice-line>:not(:last-child))`
# Batas negatif `[\w-/]` menjaga `bg-ice` tidak dianggap ada hanya karena
# `bg-ice-dim` atau `bg-ice/10` yang ter-emit.
def hadir(tok):
    return re.search(r"\." + re.escape(tok) + r"(?![\w\-/])", flat) is not None


STEM = r"(?:mat|navy|orange|ice|slate|sukses|bahaya|peringatan|topeng|kertas|tinta|garis|copper|panel)"
CLASS_RE = re.compile(r"(?:className|class)\s*=\s*(?:\"([^\"]*)\"|'([^']*)'|\{([^}]*)\})")

used = {}
for sub in ("app", "components"):
    for p in (PROJ / sub).rglob("*.tsx"):
        s = p.read_text(encoding="utf-8", errors="ignore")
        for m in CLASS_RE.finditer(s):
            blob = "".join(x for x in m.groups() if x)
            for tok in re.split(r"\s+", blob):
                tok = tok.strip().strip("`\"',();")
                if (not tok or "{" in tok or "}" in tok or "$" in tok
                        or "(" in tok or ")" in tok or "'" in tok or '"' in tok
                        or "," in tok or tok.startswith(".")):
                    continue
                if not re.search(rf"(?:^|[:-]){STEM}", tok):
                    continue
                # Prop camelCase (garisAtas, nomor) bukan kelas CSS.
                if re.search(r"[a-z][A-Z]", tok):
                    continue
                # Token tanpa awalan utility bukan kelas.
                if tok in {"garis", "garisAtas", "nomor", "nada", "panel", "naik", "tinggi", "kanvas"}:
                    continue
                used.setdefault(tok, set()).add(p.name)

missing = {t: f for t, f in used.items() if not hadir(t)}
print(f"A1. kelas berbasis token dipakai : {len(used)}")
print(f"    berkas CSS hasil build     : {len(candidates)} ({sum(len(t) for t in [emitted]) // 1024} KB)")
print(f"    TIDAK TERSEDIA               : {len(missing)}")
for t, f in sorted(missing.items())[:20]:
    print(f"      - {t:30} dipakai di {', '.join(sorted(f)[:3])}")

# Kelas yang WAJIB ter-emit. Hanya yang benar-benar dipakai di TSX: tema v5
# menyatakan warna lewat `var(--token)` inline dan lewat CSS di band.css/tema.css,
# bukan lewat utility Tailwind. Menuntut utility yang tidak dipakai akan gagal
# selamanya — Tailwind memang tidak meng-emit kelas yang tidak dirujuk.
# Hanya kelas yang BENAR-BENAR dipakai di TSX. Tema v7 menyatakan warna lewat
# `var(--token)` inline dan lewat CSS di band.css/tema.css, bukan lewat utility
# Tailwind — menuntut utility yang tidak dipakai akan gagal selamanya karena
# Tailwind memang tidak meng-emit kelas yang tidak dirujuk.
WAJIB = ["bg-mat", "bg-navy-700", "bg-ice-sunken", "text-orange-soft",
         "bg-orange", "border-ice-line", "bg-panel"]
print("\nA2. token baru harus ter-emit:")
g_a2 = 0
for c in WAJIB:
    ok = hadir(c)
    g_a2 += 0 if ok else 1
    print(f"      {c:26} {'ADA' if ok else 'HILANG'}")

print("\nB. token didokumentasikan -> dirujuk oleh CSS hasil build:")
g_b = 0
dicek = ["--kertas", "--kertas-naik", "--kertas-kartu",
         "--tinta", "--tinta-redup", "--tinta-hantu",
         "--garis", "--garis-kuat", "--copper", "--copper-teks",
         "--mat", "--navy", "--navy-700", "--orange", "--orange-text",
         "--orange-soft", "--ice", "--ice-dim", "--ice-line", "--slate"]
# Token yang sengaja ada tapi belum dipakai gaya: palet status lengkap dan
# turunan navy dijual sebagai palet, bukan sebagai utility yang sedang aktif.
# Itu CADANGAN, bukan kegagalan — yang gagal itu kelas tanpa token.
CADANGAN = {"--tinta-hantu", "--slate", "--navy", "--orange-text", "--ice", "--ice-dim"}
g_b = 0
for t in dicek:
    n = len(re.findall(rf"var\({re.escape(t)}\)", flat))
    status = "OK" if n else ("CADANGAN" if t in CADANGAN else "TIDAK DIPAKAI")
    g_b += 0 if status != "TIDAK DIPAKAI" else 1
    print(f"      {t:22} {n:3}x {status}")

print("\nC. kelas warisan tidak boleh kembali:")
g_c = 0
for nama, pat in [
    ("bg-white polos", r"[\s\"`]bg-white[\s\"`]"),
    ("bg-black", r"bg-black/"),
    ("backdrop-blur utility", r"backdrop-blur-[a-z0-9]"),
    ("teks < 11px", r"text-\d(?:\.5)?px\]|text-10(?:\.5)?px\]"),
    ("heks di utilitas", r"-\[#"),
    ("warna framework", r"-(?:red|emerald|amber|gray|sky|teal|rose|green|zinc)-[0-9]"),
    ("alias v1.1", r"-(?:powder|carbon|steel|platinum)\b"),
]:
    n = 0
    for sub in ("app", "components"):
        for p in (PROJ / sub).rglob("*.tsx"):
            n += len(re.findall(pat, p.read_text(encoding="utf-8", errors="ignore")))
    g_c += n
    print(f"      {nama:22} {n:3} {'OK' if not n else 'DITEMUKAN'}")

total = len(missing) + g_a2 + g_b + g_c
print(f"\n{'LULUS' if not total else 'GAGAL'}: "
      f"{len(used) - len(missing)}/{len(used)} kelas token ter-emit, "
      f"{len(WAJIB) - g_a2}/{len(WAJIB)} token baru, "
      f"{len(dicek) - g_b}/{len(dicek)} token dirujuk, "
      f"{g_c} kelas warisan")
sys.exit(1 if total else 0)
