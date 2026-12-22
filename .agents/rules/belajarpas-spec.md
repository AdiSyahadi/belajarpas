---
description: Kontrak spesifikasi produk BelajarPas (Bagian 2, 3A, 3B) berdasarkan soal tes praktik AI Product & Web Developer.
---

# BelajarPas Product & Task Specification Rules

## 1. Identitas & Audiens Produk
- **Nama Produk**: **BelajarPas — Kuis Gaya Belajar** (produk fiktif khusus tes praktik).
- **Target Pengguna**: Siswa SMA dan mahasiswa di Indonesia.
- **Bahasa**: Bahasa Indonesia yang natural, ramah, jelas, tidak kaku, dan tidak menggurui.

## 2. Kontrak Wajib Bagian 3A (Aplikasi Mini)
Alur utama **HARUS** mencakup seluruh elemen berikut secara deterministik:
1. **Layar Pembuka / Mulai Kuis**: Penjelasan singkat apa itu BelajarPas, estimasi durasi (±2 menit), jumlah soal (8 pertanyaan), dan tombol CTA mulai.
2. **Kuis 8 Pertanyaan**:
   - Tepat **8 pertanyaan** kontekstual dengan kehidupan belajar siswa SMA/mahasiswa.
   - Setiap pertanyaan memiliki opsi jawaban yang jelas terpetakan ke gaya belajar **Visual**, **Auditori**, atau **Kinestetik** (hindari label gamblang "Visual/Auditori/Kinestetik" di teks opsi agar hasil objektif).
   - Dilengkapi indikator progres (`1 / 8` s.d. `8 / 8`), tombol kembali (edit jawaban sebelumnya), dan validasi agar user tidak melompat tanpa memilih.
3. **Formulir Nama & Email (Sebelum Hasil)**:
   - Muncul **tepat setelah** pertanyaan ke-8 dijawab dan **sebelum** halaman hasil ditampilkan.
   - Bersifat **dummy / client-side only** (validasi format nama tidak kosong & format email valid, tanpa backend/database/login).
   - Sertakan keterangan transparan yang ramah (misal: data demo tidak disimpan ke server).
4. **Halaman Hasil & Tips Singkat**:
   - Menghitung skor secara deterministik dengan aturan *tie-breaker* yang jelas jika ada skor seri (misal gaya dominan + kombinasi/sekunder).
   - Menampilkan sapaan personal memakai nama user dari formulir, tipe gaya belajar (**Visual**, **Auditori**, atau **Kinestetik**), distribusi skor (`tabular-nums`), deskripsi singkat, dan **tips belajar praktis** khusus gaya tersebut.
   - Tombol "Ulangi Kuis" untuk mencoba kembali dari awal.

## 3. Batasan Privasi, Keamanan, dan Kepatuhan Soal
- **Tanpa Login / Tanpa Database**: Jangan menambah autentikasi, API rahasia, atau penyimpanan data sensitif.
- **Larangan Domain & Kredensial Perusahaan**: Untuk contoh UTM / tracking / demo URL, selalu gunakan domain fiktif (contoh: `https://www.contoh-belajarpas.id/`) dan jangan pernah memakai domain/akun milik perusahaan penyelenggara tes.
- **Dokumentasi Prompt & Langkah Kerja**: Catat ringkasan langkah kerja, tools, dan prompt utama yang dipakai karena dibutuhkan untuk laporan Bagian 3A & Bagian 4.
