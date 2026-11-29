"""Semua halaman harus termuat, dan kelas lama tidak boleh ikut terkirim.

Dua hal yang dicek, keduanya dari server produksi (`npm run start`), bukan dari
source:

  A. status code per rute. redesign tidak boleh mengubah routing maupun data —
     kalau ada rute publik yang jadi 500, yang rusak bukan warnanya.
  B. HTML yang benar-benar sampai ke browser. class-audit.py memeriksa berkas
     CSS hasil build; pemeriksaan ini menutup sisi lain: kalau ada `bg-white`
     polos, `bg-black/`, `backdrop-blur-*`, warna framework, atau alias v1.1
     yang masih ter-render, artinya masih ada jalur yang belum dibersihkan.

Rute dinamis dengan slug palsu ikut dites karena justru di situ empty state
desain dipakai — halaman harus tetap 200 dan tetap memakai token.

Jalankan `npm run build && npm run start` lebih dulu.
"""
import pathlib
import re
import sys
import urllib.error
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")

BASE = "http://127.0.0.1:3000"
PROJ = pathlib.Path(__file__).resolve().parents[1]

# (rute, status yang diharapkan, catatan)
RUTE = [
    ("/", 200, "beranda"),
    ("/about", 200, "tentang"),
    ("/services", 200, "layanan"),
    ("/portfolio", 200, "portofolio"),
    ("/berita", 200, "berita"),
    ("/informasi", 200, "informasi"),
    ("/contact", 200, "kontak"),
    ("/kebijakan-privasi", 200, "kebijakan privasi"),
    ("/syarat-ketentuan", 200, "syarat & ketentuan"),
    ("/sanggahan", 200, "sanggahan"),
    ("/admin/login", 200, "login admin"),
    ("/services/tidak-ada", 200, "detail palsu -> empty state"),
    ("/portfolio/tidak-ada", 200, "detail palsu -> empty state"),
    ("/berita/tidak-ada", 200, "detail palsu -> empty state"),
    ("/informasi/tidak-ada", 200, "detail palsu -> empty state"),
    ("/admin", 307, "tanpa sesi -> dialihkan ke login"),
    ("/rute-yang-tidak-ada", 404, "halaman tidak ditemukan"),
]

# Kelas yang dilarang muncul di HTML ter-render. `bg-white/` boleh (resep well
# input yang didokumentasikan), `bg-white` polos tidak.
DILARANG = [
    ("bg-white polos", r"class=" + '"[^"]*\bbg-white\b(?!/)'),
    ("bg-black/", r'class="[^"]*\bbg-black/'),
    ("backdrop-blur utility", r'class="[^"]*\bbackdrop-blur-[a-z0-9]'),
    ("warna framework", r'class="[^"]*(?:bg|text|border)-(?:red|green|blue|emerald|amber|gray|slate|sky|teal|rose|zinc|neutral)-[0-9]'),
    ("alias v1.1", r'class="[^"]*(?:bg|text|border)-(?:powder|carbon|steel|platinum)'),
    ("teks < 11px", r'class="[^"]*text-\[(?:[0-9]|10(?:\.[0-9])?)px\]'),
]

HARUS_ADA = [
    # Tema v5: yang harus ada adalah kanvas dan tokennya, bukan kaca.
    ("token kanvas di HTML", "--kanvas"),
    ("token copper di CSS ter-link", "--copper"),
    ("kelas kartu tema", "kartu"),
]


class TanpaRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


opener = urllib.request.build_opener(TanpaRedirect())
gagal = 0
lulus = 0
badan = {}

print("── A. status code ──")
for path, harap, ket in RUTE:
    want = harap
    try:
        res = opener.open(BASE + path, timeout=45)
        code, html = res.status, res.read().decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        code, html = e.code, e.read().decode("utf-8", "ignore")
    except Exception as e:  # server mati bukan kegagalan desain
        print(f"      {path:26} SERVER TIDAK TERHUBUNG: {e}")
        gagal += 1
        continue
    badan[path] = html
    ok = code == want
    lulus += 1 if ok else 0
    gagal += 0 if ok else 1
    print(f"      {path:26} {code} (mau {want})  {'OK' if ok else 'BEDA'}  {ket}")

print("\n── B. kelas terlarang di HTML ──")
n_dilarang = 0
for nama, pat in DILARANG:
    n = sum(len(re.findall(pat, h)) for h in badan.values())
    n_dilarang += n
    lulus += 1 if not n else 0
    gagal += 1 if n else 0
    print(f"      {nama:24} {n:3} {'OK' if not n else 'DITEMUKAN'}")

print("\n── C. yang harus ada ──")
css_link = ""
for p in pathlib.Path(PROJ / ".next" / "static").rglob("*.css"):
    css_link += p.read_text(encoding="utf-8", errors="ignore")
for nama, penanda in HARUS_ADA:
    src = css_link if "CSS" in nama else "".join(badan.values())
    ada = penanda in src
    lulus += 1 if ada else 0
    gagal += 0 if ada else 1
    print(f"      {nama:24} {'ADA' if ada else 'HILANG'}")

print(f"\n{lulus}/{lulus + gagal} OK")
sys.exit(1 if gagal else 0)
