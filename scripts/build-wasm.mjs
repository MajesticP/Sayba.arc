// Bangun WASM bila perkakas Rust tersedia; kalau tidak, pakai berkas yang
// sudah ter-commit di public/wasm/.
//
// Kenapa tidak memanggil cargo langsung seperti sebelumnya: lingkungan build
// Vercel tidak punya target wasm32-unknown-unknown, jadi `cargo build` gagal
// dan seluruh deploy ikut gagal — padahal berkas .wasm hasil build lokal
// sudah ada di repositori dan isinya sama. Di mesin pengembang, cargo tetap
// dipakai supaya perubahan Rust langsung tercermin.
import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs"

const SUMBER = "target/wasm32-unknown-unknown/release/sayba_motion.wasm"
const TUJUAN = "public/wasm/sayba_motion.wasm"

function punya(perintah, argumen) {
  try {
    execFileSync(perintah, argumen, { stdio: "ignore" })
    return true
  } catch {
    return false
  }
}

// Target wasm32 baru terpasang lewat `rustup target add`. Tanpa target itu,
// cargo tetap ada tapi build gagal dengan "can't find crate for std" —
// persis kegagalan yang membuat deploy Vercel pertama jatuh.
function targetWasmTerpasang() {
  if (!punya("rustup", ["--version"])) return false
  try {
    const daftar = execFileSync("rustup", ["target", "list", "--installed"], { encoding: "utf8" })
    return daftar.split(/\r?\n/).some((t) => t.trim() === "wasm32-unknown-unknown")
  } catch {
    return false
  }
}

const adaCargo = punya("cargo", ["--version"])
const bisaBuild = adaCargo && targetWasmTerpasang()

if (bisaBuild) {
  console.log("build:wasm — cargo tersedia, membangun dari rust-engine/")
  execFileSync(
    "cargo",
    ["build", "--release", "--target", "wasm32-unknown-unknown", "-p", "sayba-motion"],
    { stdio: "inherit" }
  )
  if (!existsSync(SUMBER)) {
    console.error(`build:wasm — hasil build tidak ditemukan di ${SUMBER}`)
    process.exit(1)
  }
  mkdirSync("public/wasm", { recursive: true })
  copyFileSync(SUMBER, TUJUAN)
  console.log(`build:wasm — disalin ke ${TUJUAN} (${statSync(TUJUAN).size} byte)`)
} else {
  if (!existsSync(TUJUAN)) {
    console.error(
      "build:wasm — cargo/target wasm32 tidak tersedia DAN public/wasm/sayba_motion.wasm tidak ada.\n" +
      "Jalankan `cargo build --release --target wasm32-unknown-unknown -p sayba-motion` di mesin yang punya Rust, lalu commit hasilnya."
    )
    process.exit(1)
  }
  console.log(
    `build:wasm — cargo tidak tersedia; memakai berkas ter-commit ${TUJUAN} (${statSync(TUJUAN).size} byte)`
  )
}
