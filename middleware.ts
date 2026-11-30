import { NextRequest, NextResponse } from "next/server"
import { createSupabaseMiddleware } from "./lib/supabase-server"

const isDev = process.env.NODE_ENV === "development"

// ── CSP builder ───────────────────────────────────────────────────────────
function buildCsp(nonce: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""

  const directives: string[] = [
    "default-src 'self'",
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    `font-src 'self' https://fonts.gstatic.com`,
    // 'unsafe-inline' is required as fallback for Next.js inline scripts in production.
    // The nonce is still sent for browsers that support it; unsafe-inline is ignored
    // by nonce-capable browsers, so security is not degraded.
    `script-src 'self' 'unsafe-inline' 'nonce-${nonce}' https://va.vercel-scripts.com${isDev ? " 'unsafe-eval'" : ""}`,
    // supabaseUrl covers Supabase Storage image URLs (portfolio image_url field)
    // /api/gdrive-img proxy serves Drive images as same-origin: no external img-src needed beyond lh3
    // /api/img does the same for images pasted from any other site, so the
    // allowlist above can stay narrow instead of growing with every source
    // editors happen to use.
    `img-src 'self' data: ${supabaseUrl}/storage/v1/object/public/ https://lh3.googleusercontent.com https://drive.google.com https://storage.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://*.ggpht.com`,
    `connect-src 'self' ${supabaseUrl} https://docs.google.com https://va.vercel-scripts.com`,
    // Google Maps embed di halaman Tentang Kami. Hanya domain maps.google.com
    // yang diizinkan membingkai halaman ini; tidak ada domain lain.
    `frame-src https://www.google.com https://maps.google.com https://www.google.co.id`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ]

  return directives.join("; ")
}

// ── Middleware ────────────────────────────────────────────────────────────
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64")
  const csp = buildCsp(nonce)

  const isAdminRoute = pathname.startsWith("/admin")
  const isLoginPage = pathname === "/admin/login"

  if (!isAdminRoute) {
    const res = NextResponse.next({
      request: { headers: new Headers({ ...Object.fromEntries(req.headers), "x-nonce": nonce }) },
    })
    res.headers.set("Content-Security-Policy", csp)
    return res
  }

  // Admin routes: session check + CSP
  const res = NextResponse.next({
    request: { headers: new Headers({ ...Object.fromEntries(req.headers), "x-nonce": nonce }) },
  })
  res.headers.set("Content-Security-Policy", csp)

  const supabase = createSupabaseMiddleware(req, res)

  // getSession() reads the JWT from the cookie: no network request to Supabase,
  // so it never triggers the auth rate limit. Sufficient for route-guard redirects.
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const user = session?.user ?? null

  if (isLoginPage && user) {
    return NextResponse.redirect(new URL("/admin", req.url))
  }

  if (!isLoginPage && !user) {
    return NextResponse.redirect(new URL("/admin/login", req.url))
  }

  return res
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.json).*)",
  ],
}