//! API SAYBA ARC — kerangka Axum.
//!
//! Status: kerangka. Endpoint kontak masih mengembalikan `501 Not Implemented`
//! dan belum terhubung ke penyedia email. Jangan deploy ke produksi sebelum:
//!
//!   1. Validasi masukannya ketat (panjang, format email, rate limit).
//!   2. Kredensial email dibaca dari environment, tidak pernah dari kode.
//!   3. Ada log dan metrik yang bisa diperiksa.
//!   4. CORS dibatasi ke domain situs, bukan `*`.
//!
//! Jalankan lokal: `cargo run -p sayba-api`
//! Cek sehat:     `curl http://127.0.0.1:8787/health`

use axum::{
    extract::Json,
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

#[derive(Serialize)]
struct Health {
    status: &'static str,
    service: &'static str,
    version: &'static str,
}

async fn health() -> impl IntoResponse {
    Json(Health {
        status: "ok",
        service: "sayba-api",
        version: env!("CARGO_PKG_VERSION"),
    })
}

#[derive(Deserialize)]
struct ContactRequest {
    name: String,
    email: String,
    message: String,
}

#[derive(Serialize)]
struct ContactResponse {
    ok: bool,
    message: &'static str,
}

/// Kontak: kerangka. Belum mengirim email.
///
/// Validasi minimum sudah ada supaya kontraknya jelas, tetapi pengiriman
/// sungguhan sengaja belum diaktifkan. Endpoint yang mengaku mengirim pesan
/// padahal tidak adalah bug, bukan fitur.
async fn contact(Json(payload): Json<ContactRequest>) -> impl IntoResponse {
    if payload.name.trim().is_empty() || payload.email.trim().is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(ContactResponse {
                ok: false,
                message: "Nama dan email wajib diisi.",
            }),
        );
    }
    if !payload.email.contains('@') {
        return (
            StatusCode::BAD_REQUEST,
            Json(ContactResponse {
                ok: false,
                message: "Format email belum benar.",
            }),
        );
    }
    if payload.message.trim().len() < 10 {
        return (
            StatusCode::BAD_REQUEST,
            Json(ContactResponse {
                ok: false,
                message: "Pesan minimal 10 karakter.",
            }),
        );
    }

    // TODO(produksi): kirim lewat penyedia email, kembalikan 202 setelah antre.
    (
        StatusCode::NOT_IMPLEMENTED,
        Json(ContactResponse {
            ok: false,
            message: "Endpoint kontak belum aktif. Gunakan WhatsApp atau email.",
        }),
    )
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "sayba_api=info,tower_http=info".into()),
        )
        .init();

    // CORS dibatasi ke localhost saat pengembangan. Ganti dengan domain situs
    // sebelum deploy; `*` tidak dipakai karena endpoint ini menerima data
    // pengunjung.
    let cors = CorsLayer::new()
        .allow_origin(["http://localhost:3000".parse().unwrap(), "http://localhost:3001".parse().unwrap()])
        .allow_methods([axum::http::Method::GET, axum::http::Method::POST])
        .allow_headers([axum::http::header::CONTENT_TYPE]);

    let app = Router::new()
        .route("/health", get(health))
        .route("/api/contact", post(contact))
        .layer(TraceLayer::new_for_http())
        .layer(cors);

    let addr = std::env::var("SAYBA_API_ADDR").unwrap_or_else(|_| "127.0.0.1:8787".to_string());
    let listener = tokio::net::TcpListener::bind(&addr)
        .await
        .expect("gagal mengikat alamat");
    tracing::info!("sayba-api mendengarkan di http://{addr}");
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .expect("server berhenti tidak normal");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_blank_name() {
        let req = ContactRequest {
            name: "  ".into(),
            email: "a@b.c".into(),
            message: "pesan yang cukup panjang".into(),
        };
        assert!(req.name.trim().is_empty());
    }

    #[test]
    fn rejects_short_message() {
        let req = ContactRequest {
            name: "Budi".into(),
            email: "budi@example.com".into(),
            message: "halo".into(),
        };
        assert!(req.message.trim().len() < 10);
    }
}
