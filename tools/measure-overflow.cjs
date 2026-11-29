// Ukur overflow horizontal + jebrol elemen yang melebar, lalu screenshot.
// Chrome-nya kita kendalikan lewat CDP mentah (Node 24 sudah punya WebSocket),
// jadi tidak perlu menambah dependency apa pun ke repo.
//
// Pemakaian: node tools/measure-overflow.mjs <url> <lebar> <nama-output>
const [url, widthArg, out] = process.argv.slice(2)
const W = Number(widthArg || 320)
const H = 900
const PORT = 9333

const { spawn } = require("node:child_process")
const CHROME =
  "C:/Users/nhqm0.FEBRIAN_KASUMA/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"

const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  `--remote-debugging-port=${PORT}`,
  "--no-first-run",
  "--no-default-browser-check",
  // Animasi reveal berbasis IntersectionObserver + translate-x. Kalau diukur
  // sebelum halaman digulir, elemen masih di posisi pra-animasi dan lebarnya
  // terbaca sebagai overflow palsu. Dua cara sekaligus: gulir penuh, lalu
  // paksa reduced-motion supaya state akhir yang diukur.
  "--force-prefers-reduced-motion",
  "--user-data-dir=" + process.env.TEMP + "/qoder-overflow-profile",
  "about:blank",
])

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === "page")
      if (page) return page
    } catch {}
    await sleep(250)
  }
  throw new Error("chrome tidak muncul lewat CDP")
}

function session(wsUrl) {
  const ws = new WebSocket(wsUrl)
  let id = 0
  const pending = new Map()
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
    }
  })
  const ready = new Promise((r) => ws.addEventListener("open", r))
  return {
    ws,
    ready,
    async send(method, params = {}) {
      await ready
      const mid = ++id
      ws.send(JSON.stringify({ id: mid, method, params }))
      return new Promise((resolve, reject) => pending.set(mid, { resolve, reject }))
    },
  }
}

const JS = `(() => {
  const vw = document.documentElement.clientWidth
  const de = document.documentElement
  const lebar = Math.max(de.scrollWidth, document.body.scrollWidth)
  const pelanggar = []
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    if (r.right > vw + 1 || r.left < -1) {
      pelanggar.push({
        tag: el.tagName.toLowerCase(),
        kelas: (el.className || "").toString().slice(0, 120),
        kiri: Math.round(r.left),
        kanan: Math.round(r.right),
        lebar: Math.round(r.width),
        teks: (el.textContent || "").trim().slice(0, 40),
      })
    }
  }
  pelanggar.sort((a, b) => b.kanan - a.kanan)
  return JSON.stringify({ vw, lebar, overflow: lebar - vw, jumlah: pelanggar.length,
    tinggi: document.body.scrollHeight, aksara: (document.body.innerText || "").length,
    atas: pelanggar.slice(0, 12) }, null, 1)
})()`

;(async () => {
  const t = await target()
  const s = session(t.webSocketDebuggerUrl)
  await s.send("Page.enable")
  await s.send("Emulation.setDeviceMetricsOverride", {
    width: W, height: H, deviceScaleFactor: 1, mobile: W < 500,
  })
  await s.send("Page.navigate", { url })
  await sleep(Number(process.env.WAIT_MS || 9000))
  // Gulir penuh supaya IntersectionObserver reveal sempat menyala, lalu kembali
  // ke atas. Tanpa ini, elemen pra-animasi (opacity-0 + translate-x) terhitung
  // sebagai elemen melebar.
  await s.send("Runtime.evaluate", {
    expression: `(async () => {
      const h = document.body.scrollHeight
      for (let y = 0; y <= h; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)) }
      window.scrollTo(0, 0)
      return h
    })()`,
    awaitPromise: true,
  })
  await sleep(1500)
  const res = await s.send("Runtime.evaluate", { expression: JS, returnByValue: true })
  const data = JSON.parse(res.result.value)
  console.log(`lebar viewport : ${data.vw}px`)
  console.log(`lebar dokumen : ${data.lebar}px`)
  console.log(`OVERFLOW      : ${data.overflow}px  (target 0)`)
  console.log(`isi ter-render: ${data.aksara} karakter, tinggi ${data.tinggi}px  (loading.tsx cuma ~120 karakter)`)
  console.log(`elemen melebar: ${data.jumlah}`)
  for (const p of data.atas) {
    console.log(`  ${p.tag}.${p.kelas.slice(0, 60)}  x=${p.kiri}..${p.kanan} w=${p.lebar}  "${p.teks}"`)
  }
  if (out) {
    const shot = await s.send("Page.captureScreenshot", { format: "png" })
    require("node:fs").writeFileSync(out, Buffer.from(shot.data, "base64"))
    console.log(`screenshot    : ${out}`)
  }
  s.ws.close()
  chrome.kill()
  process.exit(data.overflow > 0 ? 1 : 0)
})()
