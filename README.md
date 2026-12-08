# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Simulasi yang Tersedia

### 1. Lensa *Praecisio* & Abstraksi Ilmiah
- File utama: [lensa-praecisio/index.html](lensa-praecisio/index.html)
- **Mode 1 — Lensa *Praecisio* (Mangga & Neraca):** uji tiga mangga (A = 149 g, B = 153 g, C = 156 g) terhadap syarat dapur minimal 150 g dan daging cukup padat. Bandingkan neraca **Kasar (10 g, ±5 g)** vs. **Teliti (1 g, ±0,5 g)** beserta pita ketidakpastiannya, lalu aktifkan **Uji Tekan & Mutu Buah** untuk melihat langsung sifat fisik yang dipangkas oleh neraca.
- **Mode 2 — Abstraksi Ilmiah (Taman → Model Gaya):** ikuti tiga tingkat abstraksi (*1. Adegan Utuh → 2. Fokus Objek → 3. Model Gaya*) pada tiga peristiwa taman (*Burung di Dahan, Timbangan Pegas, Jungkat-jungkit*), lengkap dengan perbandingan apa yang dipertahankan vs. dipangkas, diagram gaya bebas, skema fisik, dan slider besaran interaktif.

### 2. Alat Ukur Panjang & Volume
- File utama: [alat-ukur-panjang-volume/index.html](alat-ukur-panjang-volume/index.html)
- **Mode 1 — Alat Ukur Panjang:** eksperimen interaktif membandingkan **Mistar (NST 1 mm)**, **Jangka Sorong (nonius 0,1 mm / 0,05 mm)**, dan **Mikrometer Sekrup (NST 0,01 mm)** pada 5 benda uji nyata + benda acak. Dilengkapi seret rahang/poros langsung di kanvas, **Kaca Pembesar Skala**, uji **kesalahan paralaks**, pelaporan ketidakpastian setengah skala terkecil ($\pm \tfrac{1}{2}\text{ NST}$), dan **Mode Latihan Baca Skala** dengan koreksi otomatis.
- **Mode 2 — Volume dengan Gelas Ukur:** membandingkan **benda beraturan** (*Kubus Aluminium, Balok Kuningan, Silinder Tembaga* — dapat diukur dengan mistar lalu diverifikasi di gelas ukur) dan **benda tak beraturan** (*Batu Andesit, Kunci Logam, Bongkahan Mineral* — diukur lewat **metode perpindahan air**, $V_{\text{benda}} = V_1 - V_0$). Dilengkapi seret-dan-celup benda ke gelas ukur 100 mL, **Pembesar Meniskus Cekung**, uji sudut pandang mata (paralaks meniskus), deteksi luapan $> 100\text{ mL}$, dan **Mode Latihan Hitung Volume**.

## Ruang Simulasi yang Direncanakan

Setiap simulasi ditempatkan pada subfolder tersendiri dan ditautkan pada [halaman utama](index.html):

| No. | Modul Simulasi | Subfolder | Posisi Subbab | Status |
| :-: | :--- | :--- | :--- | :--- |
| 01 | **Lensa *Praecisio* & Abstraksi Ilmiah** | [lensa-praecisio/](lensa-praecisio/index.html) | 1.1 & 1.2 | **Tersedia** |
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
