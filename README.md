# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Simulasi yang Tersedia

### 1. Lensa *Praecisio* & Perangkap Angka
- File utama: [lensa-praecisio/index.html](lensa-praecisio/index.html)
- Terhubung langsung ke **Subbab 1.1, 1.2, dan 1.3** buku *Unit 1 – Pengukuran dan Besaran*, dilengkapi **Misi Eksplorasi 3 langkah otomatis** di kedua mode untuk menguji dan membuka rangkuman kesimpulan Subbab 1.1 & 1.2.
- **Mode 1 — Lensa *Praecisio*:** ilustrasi sederhana dan ramah pembaca non-sains atas empat bahan nyata (*Baja Karbon, Aluminium, Kayu Laminasi, Serat Karbon*) yang sifat nyatanya tetap sama. Geser **4 slider bobot nilai (`0%–100%`)** atau pilih **4 sudut pandang** (*Seimbang, Insinyur Pesawat, Kontraktor Hemat, Penjaga Lingkungan*) untuk melihat:
  - Visualisasi **Lensa *Praecisio*** yang secara langsung memangkas aspek bernilai `0%` sementara sifat nyata bahan tetap ada;
  - **Grafik batang peringkat pada acuan bersama (`#1`–`#4`, skor `0–100`)** yang bergeser otomatis dari Baja → Serat Karbon → Kayu tanpa mengubah data bahan;
  - **Kotak Inspeksi Bahan** yang menampilkan keempat sifat nyata bahan yang diklik, memberi cap **`TERPANGKAS`** pada sifat berslider `0%`, serta menegaskan **batas bukti skor**.
- **Mode 2 — Perangkap Angka (Hukum Goodhart):** perbandingan visual berdampingan antara **Hasil Pengukuran (Laporan)** dan **Kondisi Nyata (Lapangan)** pada tiga kasus nyata (**Uji Emisi Mobil**, **Ujian Fisika**, dan **Target Jumlah Buku**). Bandingkan **Tanpa Ukur (0%)**, **Umpan Balik Sehat (20%)**, **Dikejar Target (55%)**, dan **Target Ekstrem (90%)**, lalu aktifkan **Tampilkan Kondisi Nyata** (atau klik panel penutup langsung di layar) untuk membuktikan mengapa pengukuran jujur bermanfaat (`58 → 93`) sekaligus mengapa satu angka tunggal dapat menipu (`94` di laporan vs. `34` di lapangan).
- Dilengkapi putar otomatis / demo perbandingan 5 tahap, reset, inspeksi interaktif, tautan cepat `?mode=2`, dan ekspor gambar PNG.

### 2. Alat Ukur Panjang & Volume
- File utama: [alat-ukur-panjang-volume/index.html](alat-ukur-panjang-volume/index.html)
- **Mode 1 — Alat Ukur Panjang:** eksperimen interaktif membandingkan **Mistar (NST 1 mm)**, **Jangka Sorong (nonius 0,1 mm / 0,05 mm)**, dan **Mikrometer Sekrup (NST 0,01 mm)** pada 5 benda uji nyata + benda acak. Dilengkapi seret rahang/poros langsung di kanvas, **Kaca Pembesar Skala**, uji **kesalahan paralaks**, pelaporan ketidakpastian setengah skala terkecil ($\pm \tfrac{1}{2}\text{ NST}$), dan **Mode Latihan Baca Skala** dengan koreksi otomatis.
- **Mode 2 — Volume dengan Gelas Ukur:** membandingkan **benda beraturan** (*Kubus Aluminium, Balok Kuningan, Silinder Tembaga* — dapat diukur dengan mistar lalu diverifikasi di gelas ukur) dan **benda tak beraturan** (*Batu Andesit, Kunci Logam, Bongkahan Mineral* — diukur lewat **metode perpindahan air**, $V_{\text{benda}} = V_1 - V_0$). Dilengkapi seret-dan-celup benda ke gelas ukur 100 mL, **Pembesar Meniskus Cekung**, uji sudut pandang mata (paralaks meniskus), deteksi luapan $> 100\text{ mL}$, dan **Mode Latihan Hitung Volume**.

## Ruang Simulasi yang Direncanakan

Setiap simulasi ditempatkan pada subfolder tersendiri dan ditautkan pada [halaman utama](index.html):

| No. | Modul Simulasi | Subfolder | Posisi Subbab | Status |
| :-: | :--- | :--- | :--- | :--- |
| 01 | **Lensa *Praecisio* & Perangkap Angka** | [lensa-praecisio/](lensa-praecisio/index.html) | 1.1, 1.2 & 1.3 | **Tersedia** |
| 02 | **Alat Ukur Panjang & Volume** | [alat-ukur-panjang-volume/](alat-ukur-panjang-volume/index.html) | 1.1 & 1.3.5 | **Tersedia** |
| 03 | **Mikroskop Sehelai Rumput** | `mikroskop-rumput/` | 1.3.2 & 1.3.5 | Segera hadir |
| 04 | **Pasar Renaisans vs. Kota Standar** | `pasar-renaisans/` | 1.3.3 | Segera hadir |
| 05 | **Lab Termometer Hasok Chang** | `termometer-chang/` | 1.3.3 & 1.3.2 | Segera hadir |
| 06 | **Misi Eratosthenes: Uji Model & Galat** | `misi-eratosthenes/` | 1.3.3 | Segera hadir |
| 07 | **Krisis *Le Grand K* & Jaringan SI 2019** | `jaringan-si-2019/` | 1.3.4 | Segera hadir |
| 08 | **Detektif Ketidakpastian & Toleransi** | `detektif-ketidakpastian/` | 1.3.5 | Segera hadir |

## Publikasi dengan GitHub Pages

Untuk menayangkan halaman ini secara daring:
1. Buka **Settings → Pages** pada repositori ini.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.

Setelah aktif, halaman utama dapat diakses di `https://bengkelmafia.github.io/Pengukuran-dan-Besaran/`, simulasi pertama di `https://bengkelmafia.github.io/Pengukuran-dan-Besaran/lensa-praecisio/`, dan simulasi kedua di `https://bengkelmafia.github.io/Pengukuran-dan-Besaran/alat-ukur-panjang-volume/`.

---

Tautan terkait:
- [Katalog Simulasi Fisika SMA (Optika)](https://bengkelmafia.github.io/Simulasi-Fisika-SMA/)
- [YouTube BengkelMaFiA](https://www.youtube.com/channel/UCQFua4WLQyzhN3pi0H-nfvA)
- [Instagram @animatematika](https://www.instagram.com/animatematika?vrfl=MTc5ZnBheG8wOHJqcw==)
