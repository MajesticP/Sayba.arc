"""Perbarui copy layanan di Supabase.

Menulis langsung ke tabel `layanan` lewat service role. Hanya kolom
`description` yang disentuh. Slug, judul, dan gambar tidak diubah.

Catatan: tabel ini TIDAK punya kolom `tags` (dikonfirmasi lewat error
PGRST204). Jadi chip spesialisasi di kartu layanan diambil dari judul
departemen, bukan dari kolom yang tidak ada.
"""
import json
import os
import urllib.request

PROJ = "https://ecbkgcliulpvivdaymxz.supabase.co"
KEY = os.environ["SR"]

DATA = {
    "it-consultant": {
        "description": (
            "Kami membangun sistem yang dipakai sehari-hari: aplikasi internal, "
            "portal layanan, dashboard, dan integrasi antar-sistem. Mulai dari "
            "perancangan basis data sampai antarmuka, dikerjakan satu tim dan "
            "diserahkan lengkap dengan kode sumber serta dokumentasinya."
        ),
    },
    "engineering-consultant": {
        "description": (
            "Pekerjaan lapangan yang berujung pada dokumen yang bisa dipakai: "
            "peta tematik, model terrain, gambar kerja, dan berkas CAD/GIS yang "
            "sesuai standar instansi. Data diambil dengan alat ukur terkalibrasi, "
            "bukan diperkirakan dari citra."
        ),
    },
}

for slug, body in DATA.items():
    req = urllib.request.Request(
        f"{PROJ}/rest/v1/layanan?slug=eq.{slug}",
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        method="PATCH",
        headers={
            "apikey": KEY,
            "Authorization": f"Bearer {KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        },
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        rows = json.load(r)
        for row in rows:
            print("ok", row["slug"], "|", (row.get("description") or "")[:60])
