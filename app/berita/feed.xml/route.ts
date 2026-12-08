import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { siteConfig } from "@/lib/data"

export const dynamic = "force-dynamic"

const kabur = (teks: string) =>
  teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

export async function GET() {
  const { data } = await supabase
    .from("berita")
    .select("title, slug, excerpt, published_at")
    .eq("status", "active")
    .order("published_at", { ascending: false })
    .limit(30)

  const item = (a: { title: string; slug: string; excerpt: string | null; published_at: string }) => {
    const tautan = `${siteConfig.url}/berita/${a.slug}`
    return `    <item>
      <title>${kabur(a.title)}</title>
      <link>${tautan}</link>
      <guid isPermaLink="true">${tautan}</guid>
      <pubDate>${new Date(a.published_at).toUTCString()}</pubDate>
      <description>${kabur(a.excerpt ?? "")}</description>
    </item>`
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Berita SAYBA ARC</title>
    <link>${siteConfig.url}/berita</link>
    <description>Catatan proyek, panduan teknis, dan kabar kerja SAYBA ARC, studio IT dan pemetaan di Pontianak.</description>
    <language>id-ID</language>
    <atom:link href="${siteConfig.url}/berita/feed.xml" rel="self" type="application/rss+xml" />
${(data ?? []).map(item).join("\n")}
  </channel>
</rss>`

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
