# PAPAN KERJA — ERGOO Static Website (`ergoo-id.com`)

## 1. Header & Context
- **Project:** Rebuild Website Resmi `https://ergoo-id.com/` (Home Page + Katalog Page + Link Bio Page) dari WordPress ke Static HTML/CSS/JS.
- **Tech Stack:** Vanilla HTML5, CSS3 (Warm Minimalist Ergoo), Vanilla JS (Pagination 10 produk/halaman, Filter Kategori, Search, Sort), Apache `.htaccess` Hardened.
- **Path Repo (Mac):** `/Users/prisariang/Project Live/ergoo-website-static`

## 2. Task Board
| ID | Tugas / Fitur | PIC / Model | Status | Keterangan / Deliverable |
|---|---|---|---|---|
| T1 | Asset Prep (Logo + WebP 21 Produk + Hero + 6 Kategori) | Antigravity | ✅ Selesai | `assets/img/` |
| T2 | Home Page + Katalog Page + Pagination 10 Produk | Antigravity | ✅ Selesai | `index.html`, `katalog/index.html`, `assets/js/` |
| T3 | Rebuild Link Bio (`ergoo-id.com/linkbio`) | Antigravity | ✅ Selesai | `linkbio/index.html` |
| T4 | Hardened `.htaccess` + `404.html` + `build_cpanel_zip.sh` | Antigravity | ✅ Selesai | Siap deploy ke cPanel |
| T5 | Push ke GitHub (`prisaism/ergoo-website-static`) & Preview Localhost | Antigravity + Prisa | 🔄 Menunggu Konfirmasi | Tunggu pilihan Private/Public repo |
| T6 | Archive WordPress lama & Upload ZIP ke `public_html` cPanel | Prisa + Antigravity | ⬜ Belum Mulai | Panduan step-by-step siap |

## 3. Work Log & History
- **2026-12-20:** Initial build lengkap (25 SKU aktif Shopee `@ergoo.yk`, layout ala `qayuart.com/home`, pagination 10/halaman, rebuild `/linkbio/`, `.htaccess` hardened).

## 4. AI Handoff Section
- Semua file siap di `/Users/prisariang/Project Live/ergoo-website-static`.
- Setelah user pilih Private/Public repo, jalankan `gh repo create prisaism/ergoo-website-static --<private|public> --source=. --push`.
