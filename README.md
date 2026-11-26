# Dompet Keluarga — Anggaran Rumah Tangga

Dompet Keluarga adalah perencana anggaran rumah tangga offline-first yang berjalan sepenuhnya di browser. Situs statis ini menggunakan mata uang Rupiah (IDR) dan menyimpan semua data di localStorage — tanpa server, tanpa akun, dan tidak memerlukan koneksi internet setelah dimuat pertama kali.

## Cara menjalankan

**Layanan lokal (development):**
```bash
npx serve app -l 8080
```
Buka http://localhost:8080 di browser.

**Build untuk produksi (menghasilkan dossier.json):**
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
Hasil build berada di folder `out/` siap disubmit ke make.fun.

## Fitur

- **Dashboard** — ringkasan saldo, pemasukan, pengeluaran, dan progres tabungan
- **Perencana** — atur anggaran bulanan per kategori dengan batas dan realisasi
- **Transaksi** — catat pemasukan dan pengeluaran dengan kategori, tanggal, dan catatan
- **Halaman Kategori** — kelola kategori kustom, ikon, dan batas anggaran
- **Tujuan Tabungan** — buat target tabungan dengan deadline dan pelacakan progres
- **Perbandingan Bulanan** — grafik tren pemasukan vs pengeluaran antar bulan
- **Panduan** — petunjuk penggunaan dan tips mengelola keuangan rumah tangga
- **Metodologi** — penjelasan pendekatan perhitungan dan asumsi yang digunakan
- **Sumber** — daftar referensi data dan standar yang dipakai
- **Glosarium** — kamus istilah keuangan rumah tangga
- **Mode Gelap** — tema gelap/terang mengikuti preferensi sistem atau toggle manual

## Sumber data

- **BPS Susenas Maret 2024** — Survei Sosial Ekonomi Nasional, data pengeluaran konsumsi rumah tangga Indonesia
- **UMP DKI Jakarta 2025** (Kepgub 829/2024) — Upah Minimum Provinsi DKI Jakarta tahun 2025, ditetapkan melalui Keputusan Gubernur Nomor 829 Tahun 2024

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Gendon1/household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Gendon1/household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

https://make.fun/bounty/best-household-budget-site-20261126-1457