-- ============================================================
-- Automation berita: jejak sumber + anti-duplikat + kategori baru
-- Jalankan sekali di Supabase SQL Editor sebelum endpoint dipakai.
-- ============================================================

begin;

alter table public.berita add column if not exists source_url      text;
alter table public.berita add column if not exists source_name     text;
alter table public.berita add column if not exists auto_generated  boolean not null default false;
alter table public.berita add column if not exists source          text;

-- Satu sumber hanya boleh menjadi satu artikel.
create unique index if not exists berita_source_url_key
  on public.berita (source_url)
  where source_url is not null;

-- Kategori dua cakupan automation.
insert into public.kategori (scope, slug, label, description, color, sort_order) values
  ('berita', 'it',       'IT',       'Kabar teknologi, sistem informasi, dan pengembangan perangkat lunak.', '#112a46', 5),
  ('berita', 'pemetaan', 'Pemetaan', 'Kabar survei, GIS, penginderaan jauh, dan pengolahan data spasial.',   '#1b3e6b', 6)
on conflict (scope, slug) do nothing;

commit;
