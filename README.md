# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Simulasi yang Tersedia

### 1. Lensa *Praecisio* & Perangkap Angka
- File utama: [lensa-praecisio/index.html](lensa-praecisio/index.html)
- **Mode 1 — Lensa *Praecisio*:** ilustrasi sederhana dan ramah pembaca non-sains atas empat bahan nyata (*Baja Karbon, Aluminium, Kayu Laminasi, Serat Karbon*) yang sifat nyatanya tetap sama. Geser **4 slider bobot nilai (`0%–100%`)** atau pilih **4 sudut pandang** (*Seimbang, Insinyur Pesawat, Kontraktor Hemat, Penjaga Lingkungan*) untuk melihat:
  - Visualisasi **Lensa *Praecisio*** yang secara langsung memangkas aspek bernilai `0%` sementara sifat nyata bahan tetap ada;
  - **Grafik batang peringkat (`#1`–`#4`, skor `0–100`)** yang bergeser otomatis dari Baja → Serat Karbon → Kayu tanpa mengubah data bahan;
  - **Kotak Inspeksi Bahan** yang menampilkan keempat sifat nyata bahan yang diklik dan memberi cap **`TERPANGKAS`** pada sifat berslider `0%`, disertai ringkasan kesimpulan langsung di bawah grafik.
- **Mode 2 — Perangkap Angka (Hukum Goodhart):** perbandingan visual berdampingan antara **Hasil Pengukuran (Laporan)** dan **Kondisi Nyata (Lapangan)** pada dua cerita sehari-hari (**Uji Emisi Mobil** dan **Ujian Soal Fisika**). Geser tekanan mengejar angka tunggal (`0%–100%`) atau pilih **Sehat (20%)**, **Mulai Dikejar (55%)**, dan **Ekstrem (90%)**, lalu aktifkan **Tampilkan Kondisi Nyata** (atau klik panel penutup langsung di layar) untuk membandingkan skor laporan yang tampak sama-sama tinggi (`93–94`) dengan realitas sebenarnya di lapangan (`93` vs. `34`).
- Dilengkapi putar otomatis / demo perbandingan, reset, inspeksi interaktif, dan ekspor gambar PNG.

## Ruang Simulasi yang Direncanakan

Setiap simulasi ditempatkan pada subfolder tersendiri dan ditautkan pada [halaman utama](index.html):

| No. | Modul Simulasi | Subfolder | Posisi Subbab | Status |
| :-: | :--- | :--- | :--- | :--- |
| 01 | **Lensa *Praecisio* & Perangkap Angka** | [lensa-praecisio/](lensa-praecisio/index.html) | 1.3.1 & 1.3.2 | **Tersedia** |
| 02 | **Mikroskop Sehelai Rumput** | `mikroskop-rumput/` | 1.3.2 & 1.3.5 | Segera hadir |
| 03 | **Pasar Renaisans vs. Kota Standar** | `pasar-renaisans/` | 1.3.3 | Segera hadir |
| 04 | **Lab Termometer Hasok Chang** | `termometer-chang/` | 1.3.3 & 1.3.2 | Segera hadir |
| 05 | **Misi Eratosthenes: Uji Model & Galat** | `misi-eratosthenes/` | 1.3.3 | Segera hadir |
| 06 | **Krisis *Le Grand K* & Jaringan SI 2019** | `jaringan-si-2019/` | 1.3.4 | Segera hadir |
| 07 | **Detektif Ketidakpastian & Toleransi** | `detektif-ketidakpastian/` | 1.3.5 | Segera hadir |
| 08 | **Bedah Nonius, Mikrometer & Paralaks** | `bedah-alat-ukur/` | 1.3.5 | Segera hadir |

## Publikasi dengan GitHub Pages

Untuk menayangkan halaman ini secara daring:
1. Buka **Settings → Pages** pada repositori ini.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.

Setelah aktif, halaman utama dapat diakses di `https://bengkelmafia.github.io/Pengukuran-dan-Besaran/` dan simulasi pertama berada di `https://bengkelmafia.github.io/Pengukuran-dan-Besaran/lensa-praecisio/`.

---

Tautan terkait:
- [Katalog Simulasi Fisika SMA (Optika)](https://bengkelmafia.github.io/Simulasi-Fisika-SMA/)
- [YouTube BengkelMaFiA](https://www.youtube.com/channel/UCQFua4WLQyzhN3pi0H-nfvA)
- [Instagram @animatematika](https://www.instagram.com/animatematika?vrfl=MTc5ZnBheG8wOHJqcw==)
