# PAPAN KERJA — ERGOO Static Website (`ergoo-id.com`)

## 1. Header & Context
- **Project:** Rebuild Website Resmi `https://ergoo-id.com/` (Home Page + Katalog + Detail Produk + Link Bio) dari WordPress ke Static HTML/CSS/JS.
- **Tech Stack:** Vanilla HTML5, CSS3 (Warm Minimalist Ergoo), Vanilla JS (Pagination 9 Desktop / 8 Mobile, 8 Kategori Dropdown + Search Modal + Sort Harga, Detail Produk `/produk/` + Popup Pengiriman/Garansi), Apache `.htaccess` Hardened.
- **Repo GitHub (Public):** `https://github.com/prisaism/ergoo-website-static`
- **GitHub Pages Live Preview:** `https://prisaism.github.io/ergoo-website-static/`
- **Path Repo (Mac):** `/Users/prisariang/Project Live/ergoo-website-static`

## 2. Task Board
| ID | Tugas / Fitur | PIC / Model | Status | Keterangan / Deliverable |
|---|---|---|---|---|
| T1 | Asset Prep (Logo, Favicon, 3 Hero Composite Google Flow Desktop & Mobile, 6 Cover Kategori 2:1, WebP Produk & 27 Foto Review) | Antigravity | ✅ Selesai | `assets/img/` |
| T2 | Home Page + Katalog Inline (`Semua Kategori`, `Sort Harga`, `Search Modal`) + 2 Pill `Keunggulan ERGOO` & `Garansi Kepuasan` + FAQ | Antigravity | ✅ Selesai | `index.html`, `katalog/index.html`, `assets/js/` |
| T3 | Halaman Detail `/produk/` (Ukuran Dinamis, Harga Live Shopee `20 Des 2026` + Notes, Popup Pengiriman/Garansi, 27 Testimoni Persegi) | Antigravity | ✅ Selesai | `produk/index.html`, `assets/js/app.js`, `assets/js/products.js` |
| T4 | Rebuild Link Bio (`ergoo-id.com/linkbio`) & Hardened `.htaccess` + `404.html` + `build_cpanel_zip.sh` | Antigravity | ✅ Selesai | Siap deploy ke cPanel |
| T5 | Push v1 ke GitHub Pages (`prisaism/ergoo-website-static`) | Antigravity + Prisa | ✅ Selesai | Live preview GitHub Pages |
| T6 | Konfirmasi Harga Jual Langsung ke Owner & Archive WordPress lama + Upload ZIP ke `public_html` cPanel | Prisa + Antigravity | ⬜ Belum Mulai | Lanjut besok setelah review owner |

## 3. Work Log & History
- **2026-12-20 (Initial):** Build awal 25 SKU aktif Shopee `@ergoo.yk`, layout ala `qayuart.com/home`, rebuild `/linkbio/`, `.htaccess` hardened, push awal ke `prisaism/ergoo-website-static`.
- **2026-12-20 (v1 Polish & Push):**
  - Hero desktop full-width (`100dvh`) dengan 3 ruangan Google Flow + composite pixel-perfect produk asli (`CA12`, `CA4`, `KAL-AKJ`) & directional lighting/shadow matching; hero mobile full-bleed `100dvh`.
  - Header full-transparent 0% opacity (desktop & mobile) dengan dead-center nav 4 menu (`Beranda`, `Kategori`, `Katalog Produk`, `FAQ`), icon Shopee & tombol `Chat Admin` mocha, mobile bottom nav.
  - 2 pill tabs (`Keunggulan ERGOO` & `Garansi Kepuasan`), 6 kartu kategori `2:1` (terakhir `Semua Kategori`), 4 Tahap QC (Yogyakarta), serta 5 FAQ accordion.
  - Katalog 28 produk (memecah 4 Kaligrafi Persegi: `KAL-AK3B`, `KAL-AKD`, `KAL-SD3B`, `KAL-AH`), inline filter + popup search + sort Termurah/Termahal, harga live Shopee Seller Center (`20 Des 2026`) + disclaimer notes, popup Pengiriman & Garansi, dan 27 testimoni asli Shopee lengkap foto terpasang.

## 4. AI Handoff Section
- **Next Steps Besok:**
  1. Konfirmasi harga jual langsung (WA/website) ke owner dan update `price` / `sizePrices` di `assets/js/products.js` (saat ini masih pakai harga live Shopee `2026-12-20`).
  2. Setelah ACC owner, jalankan `./build_cpanel_zip.sh` dan pandu archive WordPress lama + upload ke `public_html` cPanel `ergoo-id.com`.
