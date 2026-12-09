# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Simulasi yang Tersedia

### 1. Lensa *Praecisio* & Abstraksi Ilmiah
- File utama: [lensa-praecisio/index.html](lensa-praecisio/index.html)
- **Mode 1 — Lensa *Praecisio* (Mangga & Neraca):** dimulai dengan tes massa berketelitian **0,01 kg (kasar)** yang membuat dua mangga (A & B = 0,15 kg) belum jelas terhadap batas 0,15 kg, lalu diperjelas pada **0,001 kg (teliti)** hingga B (0,153 kg) dan C (0,156 kg) lolos massa dan dicatat sebagai keputusan Tahap 1. Pada Tahap 2, syarat **kekerasan daging buah** ditambahkan sehingga uji tekan mengeliminasi Mangga C (terlalu lunak), lengkap dengan panel perbandingan keputusan sebelum vs. sesudah kriteria tambahan.
- **Mode 2 — Abstraksi Ilmiah (Taman → Model Gaya):** ikuti tiga tingkat abstraksi (*1. Adegan Utuh → 2. Fokus Objek → 3. Model Gaya*) pada tiga peristiwa taman (*Burung di Dahan, Timbangan Pegas, Jungkat-jungkit*), lengkap dengan perbandingan apa yang dipertahankan vs. dipangkas, diagram gaya bebas, skema fisik, dan slider besaran interaktif.

### 2. Alat Ukur Panjang & Volume
- File utama: [alat-ukur-panjang-volume/index.html](alat-ukur-panjang-volume/index.html)
- **Mode 1 — Alat Ukur Panjang:** eksperimen interaktif membandingkan **Mistar (NST 1 mm)**, **Jangka Sorong (nonius 0,1 mm / 0,05 mm)**, dan **Mikrometer Sekrup (NST 0,01 mm)** pada 5 benda uji nyata + benda acak. Dilengkapi seret rahang/poros langsung di kanvas, **Kaca Pembesar Skala**, uji **kesalahan paralaks**, pelaporan ketidakpastian setengah skala terkecil ($\pm \tfrac{1}{2}\text{ NST}$), dan **Mode Latihan Baca Skala** dengan koreksi otomatis.
- **Mode 2 — Volume dengan Gelas Ukur:** membandingkan **benda beraturan** (*Kubus Aluminium, Balok Kuningan, Silinder Tembaga* — dapat diukur dengan mistar lalu diverifikasi di gelas ukur) dan **benda tak beraturan** (*Batu Andesit, Kunci Logam, Bongkahan Mineral* — diukur lewat **metode perpindahan air**, $V_{\text{benda}} = V_1 - V_0$). Dilengkapi seret-dan-celup benda ke gelas ukur 100 mL, **Pembesar Meniskus Cekung**, uji sudut pandang mata (paralaks meniskus), deteksi luapan $> 100\text{ mL}$, dan **Mode Latihan Hitung Volume**.

## Daftar Modul Aktif

Setiap simulasi ditempatkan pada subfolder tersendiri dan ditautkan langsung pada [halaman utama](index.html):

| No. | Modul Simulasi | Subfolder | Posisi Subbab |
| :-: | :--- | :--- | :--- |
| 01 | **Lensa *Praecisio* & Abstraksi Ilmiah** | [lensa-praecisio/](lensa-praecisio/index.html) | 1.1 & 1.2 |
| 02 | **Alat Ukur Panjang & Volume** | [alat-ukur-panjang-volume/](alat-ukur-panjang-volume/index.html) | 1.1 & 1.3.5 |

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
