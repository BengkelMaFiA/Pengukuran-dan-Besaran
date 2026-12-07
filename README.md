# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Simulasi yang Tersedia

### 1. Lensa *Praecisio* & Perangkap Angka
- File utama: [lensa-praecisio/index.html](lensa-praecisio/index.html)
- **Mode 1 — Lensa *Praecisio*:** bandingkan empat bahan nyata (*Baja Karbon, Aluminium, Kayu Laminasi, Serat Karbon*) yang sifat fisis objektifnya tetap (`σ`, `ρ`, biaya relatif, dan emisi karbon produksi). Geser **4 slider bobot nilai (`0%–100%`)** atau pilih **5 lensa peran** untuk mengamati:
  - **Mekanisme optik Lensa *Praecisio*** (diafragma buka-tutup yang memangkas sinar sifat fisis bernilai `0%` sementara realitas fisis di kiri tetap tak berubah);
  - **Grafik batang peringkat skor total (`0–100`)** yang mengurutkan `#1`–`#4` secara langsung dengan segmen kontribusi tiap kriteria;
  - **Kotak Inspeksi Bahan** interaktif yang menampilkan keempat sifat fisis bahan yang diklik dan memberi cap **`TERPANGKAS`** pada setiap sifat berslider `0%`;
  - **Peta Realitas Fisis Tetap (Diagram Ashby)** (`σ vs. ρ` linear dan `CO₂ vs. Biaya` logaritmik) yang membuktikan posisi fisis keempat bahan tidak pernah berpindah;
  - Panel ekspansi berisi model matematis/normalisasi, tabel rujukan data, dan **verifikasi analitis otomatis (Self-Check)**.
- **Mode 2 — Perangkap Angka (Hukum Goodhart):** bandingkan 3 cara memakai angka tolok ukur (umpan balik sehat, mulai dikejar target, hingga dijadikan tujuan tunggal) pada dua kasus (Uji Emisi Kendaraan dan Ujian Soal Rutin Fisika), lalu aktifkan sakelar **Buka tirai** untuk membandingkan angka laporan dengan kualitas sesungguhnya.
- Dilengkapi tur peran otomatis, reset, inspeksi bahan klik/keyboard, dan ekspor gambar PNG.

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
