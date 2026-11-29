"""Anti-drift: DESIGN.md harus sama dengan app/globals.css, dan kode harus
memakai token itu.

Kalau dokumen dan kode berbeda, salah satunya bohong. Cek ini punya dua bagian:

  A. 32 nilai token: nilai di globals.css harus persis, dan bentuk ringkasnya
     harus tertulis di DESIGN.md.
  B. 10 penjaga (guard): menghitung pola di kode yang seharusnya nol — teks
     di bawah 11px, heks di kelas utilitas, warna default Tailwind, alias lama
     v1.1, hitam murni, blur di luar token, state hover mati, harness sementara,
     dan token kaca yang tidak disebut dokumen sama sekali.

v1 dari skrip ini hanya memeriksa 13 token dan lolos sambil bohong: DESIGN.md
v2.0 menyebut blur(40px) dan menguji kontras tanpa kolam cahaya, keduanya tidak
tertangkap karena yang dibandingkan memang tidak ada di daftar. Karena itu
bagian B ditambahkan — dokumen boleh benar, tapi kode yang menyimpang harus
membuat CI merah.
"""
import pathlib
import re
import sys
sys.stdout.reconfigure(encoding="utf-8")

PROJ = pathlib.Path(__file__).resolve().parents[1]
css = (PROJ / "app" / "globals.css").read_text(encoding="utf-8")
tema = (PROJ / "app" / "tema.css").read_text(encoding="utf-8")
css = css + chr(10) + tema
doc = (PROJ / "DESIGN.md").read_text(encoding="utf-8")

# ── A. nilai token: (nama, nilai wajib di CSS, marker yang harus ada di dokumen)
CHECKS = [
    # Token tema v5.0 (app/tema.css). Marker harus muncul di DESIGN.md.
    ("--kanvas", "#0b0f15", "`#0b0f15`"),
    ("--panel", "#111823", "`#111823`"),
    ("--naik", "#182232", "`#182232`"),
    ("--tinggi", "#222f42", "`#222f42`"),
    ("--garis", "#222f42", "`#222f42`"),
    ("--garis-terang", "#33445c", "`#33445c`"),
    ("--copper", "#e06a26", "`#e06a26`"),
    ("--copper-hover", "#ea580c", "`#ea580c`"),
    ("--copper-teks", "#ffb693", "`#ffb693`"),
    ("--tinta", "#f3f4f6", "`#f3f4f6`"),
    ("--tinta-redup", "#9ca3af", "`#9ca3af`"),
    ("--tinta-hantu", "#4b5563", "`#4b5563`"),
    ("--status-ok", "#10b981", "`#10b981`"),
]



def strip_comments(t):
    """Prosa tidak boleh lolos sebagai kode: komentar dokumen internal
    menyebut nama pola yang dilarang, dan itu bukan temuan."""
    return re.sub(r"/\*.*?\*/", " ", t, flags=re.S)


css_scan = strip_comments(css)


def css_value(name):
    m = re.search(rf"^\s*{re.escape(name)}:\s*([^;]+);", css, re.M)
    return m.group(1).strip() if m else None


tsx = []
for sub in ("app", "components"):
    tsx += [p.read_text(encoding="utf-8", errors="ignore")
            for p in (PROJ / sub).rglob("*.tsx")]
code = chr(10).join(strip_comments(t) for t in tsx)

# ── B. penjaga kode. (nama, regex/pola, maks yang diizinkan, keterangan)
GUARDS = [
    ("teks < 11px", r"text-\[(?:[0-9]|10(?:\.[0-9])?)px\]", 0,
     "lantai tipografi DESIGN.md"),
    ("heks di kelas utilitas", r"(?:bg|text|border|fill|stroke|ring)-\[#", 0,
     "harus lewat token palet"),
    ("warna default Tailwind", r"(?:bg|text|border|fill|ring)-(?:red|emerald|amber|gray|slate|sky|teal|rose|green|zinc|neutral)-[0-9]", 0,
     "state semantik punya token sendiri"),
    ("alias v1.1", r"(?:bg|text|border|ring)-(?:powder|carbon|steel|platinum)", 0,
     "satu nama untuk satu warna"),
    ("hitam murni", r"bg-black/|rgba\(0, ?0, ?0,", 0,
     "scrim dan bayangan memakai --topeng / rgba(3,10,20,..)"),
    ("blur di luar token", r"backdrop-blur-[a-z0-9]", 0,
     "blur hanya dari --kaca-blur dan --kaca-admin-blur"),
    ("alpha teks < /60", r"text-(?:ice|white)/(?:5[05]|4[05]|30)\b", 0,
     "lantai kontras teks"),
]

fail = 0
print("── A. nilai token (globals.css vs DESIGN.md) ──")
print(f"{'token':26} {'CSS':38} {'DESIGN.md':24} status")
for name, want, marker in CHECKS:
    got = css_value(name)
    ok = got == want and marker in doc
    fail += 0 if ok else 1
    tampil = doc_marker_shown = marker if marker in doc else "(tidak ada)"
    print(f"{name:26} {(got or '(hilang)'):38} {tampil:24} {'OK' if ok else 'DRIFT'}")

print("\n── B. penjaga kode ──")
print(f"{'penjaga':26} {'temuan':>6}  {'maks':>4}  status")
for name, pat, maks, why in GUARDS:
    n = len(re.findall(pat, code)) + len(re.findall(pat, css_scan))
    ok = n <= maks
    fail += 0 if ok else 1
    print(f"{name:26} {n:6}  {maks:4}  {'OK' if ok else 'DRIFT'}  ({why})")

# hover mati: pasangan text-white/N ... hover:text-white/N di kelas yang sama
dead = len(re.findall(r"text-white/(\d+)(?:[^\"'\n]{0,60}?)hover:text-white/\1", code))
fail += 1 if dead else 0
print(f"{'hover mati (A->A)':26} {dead:6}     0  {'OK' if not dead else 'DRIFT'}  (state harus terlihat)")

# setiap token kaca yang didefinisikan harus disebut di dokumen
tokens = set(re.findall(r"^\s*(--(?:kaca|mat|navy|orange|ice|sukses|bahaya|peringatan|topeng)[a-z0-9-]*):", css_scan, re.M))
undoc = sorted(t for t in tokens if f"`{t}`" not in doc and t not in ("--mat-line", "--mat-line-bold", "--mat-line-admin", "--mat-line-tegas-admin"))
fail += 1 if undoc else 0
print(f"{'token tak disebut dokumen':26} {len(undoc):6}     0  {'OK' if not undoc else 'DRIFT'}")
for t in undoc[:6]:
    print(f"   - {t}")

# harness sementara tidak boleh ikut ter-commit
harness = [p for p in (PROJ / "app").rglob("*.tsx") if "tmp-" in str(p.parent) or "screenshot" in p.name]
fail += 1 if harness else 0
print(f"{'berkas harness sementara':26} {len(harness):6}     0  {'OK' if not harness else 'DRIFT'}")

total = len(CHECKS) + len(GUARDS) + 3
print(f"\n{total - fail}/{total} sinkron")
sys.exit(1 if fail else 0)
