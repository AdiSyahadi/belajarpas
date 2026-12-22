---
description: Kontrak spesifikasi produk BelajarPas (Bagian 2, 3A, 3B) berdasarkan soal tes praktik AI Product & Web Developer.
---

# BelajarPas Product & Task Specification Rules

## 1. Identitas, Audiens & Nada Bahasa
- **Nama Produk**: **BelajarPas — Kuis Gaya Belajar** (produk fiktif khusus tes praktik).
- **Target Pengguna**: Siswa SMA dan mahasiswa di Indonesia.
- **Bahasa & Tone**: Bahasa Indonesia yang santai, *relatable*, ringan dengan sentuhan humor *deadpan* ala komik strip keseharian pelajar, namun tetap jelas, sopan, dan mudah dipahami (tidak alay dan tidak mengaburkan pertanyaan kuis).

## 2. Kontrak Wajib Bagian 3A (Aplikasi Mini)
Alur utama **HARUS** mencakup seluruh elemen berikut secara deterministik:
1. **Layar Pembuka / Mulai Kuis**: Comic strip singkat (maksimal 4 panel) yang relatable tentang masalah salah gaya belajar, estimasi durasi (±2 menit), jumlah soal (8 pertanyaan), dan tombol CTA mulai.
2. **Kuis 8 Pertanyaan**:
   - Tepat **8 pertanyaan** kontekstual dengan kehidupan belajar siswa SMA/mahasiswa.
   - Setiap pertanyaan memiliki opsi jawaban yang jelas terpetakan ke gaya belajar **Visual**, **Auditori**, atau **Kinestetik** (hindari label gamblang "Visual/Auditori/Kinestetik" di teks opsi agar hasil objektif).
   - Dilengkapi indikator progres (`01 / 08` s.d. `08 / 08`), tombol kembali (edit jawaban sebelumnya), dan validasi agar user tidak melompat tanpa memilih.
3. **Formulir Nama & Email (Sebelum Hasil)**:
   - Muncul **tepat setelah** pertanyaan ke-8 dijawab dan **sebelum** halaman hasil ditampilkan.
   - Bersifat **dummy / client-side only** (validasi nama `>= 2` huruf & format email valid, tanpa backend/database/login).
   - Sertakan keterangan transparan yang ramah bahwa data demo tidak disimpan ke server.
4. **Halaman Hasil & Tips Singkat**:
   - Menghitung skor secara deterministik dengan aturan *tie-breaker* yang jelas jika ada skor seri (menampilkan catatan profil kombinasi).
   - Menampilkan sapaan personal memakai nama user dari formulir, tipe gaya belajar (**Visual**, **Auditori**, atau **Kinestetik**), distribusi skor (`tabular-nums`), ilustrasi komik orisinal sesuai gaya belajar, deskripsi singkat, dan **tips belajar praktis** khusus gaya tersebut.
   - Tombol "Ulangi Kuis" untuk mencoba kembali dari awal.

## 3. Batasan Privasi, Hak Cipta, dan Kepatuhan Soal
- **Tanpa Login / Tanpa Database**: Jangan menambah autentikasi, API rahasia, atau penyimpanan data sensitif.
- **Hak Cipta Ilustrasi**: Seluruh ilustrasi komik strip harus 100% orisinal (terinspirasi gaya minimalis Tahilalats, bukan menyalin/menjiplak karya atau karakter berhak cipta).
- **Larangan Domain & Kredensial Perusahaan**: Untuk contoh UTM / tracking / demo URL, selalu gunakan domain fiktif (contoh: `https://www.contoh-belajarpas.id/`) dan jangan pernah memakai domain/akun milik perusahaan penyelenggara tes.
- **Dokumentasi Prompt & Langkah Kerja**: Catat ringkasan langkah kerja, tools, dan prompt utama yang dipakai karena dibutuhkan untuk laporan Bagian 3A & Bagian 4.
