# Pengukuran dan Besaran — BengkelMaFiA

Laboratorium virtual dan ruang eksplorasi kritis berbasis HTML, CSS, dan JavaScript untuk buku teks **Fisika SMA Kelas X — Unit 1: Pengukuran dan Besaran**. Seluruh simulasi dirancang agar dapat dibuka langsung di browser modern tanpa instalasi atau pustaka eksternal.

## Alur Pembelajaran

Halaman ini mendampingi alur materi yang bergerak secara bertahap dari fondasi paling mendasar menuju metrologi saintifik modern:

1. **Wawasan Dunia (*Worldview*):** Aktivitas ilmiah dan pengukuran sebagai bagian dari mandat budaya yang tidak netral (*cult* → *culture*).
2. **Fondasi Filosofis:** Hakikat pengukuran, realitas fisis vs. realitas matematis, empat skala pengukuran, dan batas kuantifikasi.
3. **Jejak Historis & Sosial:** Satuan antropometrik, keadilan timbangan, pengukuran tak langsung, sejarah suhu (*epistemic iteration*), revolusi metrik, dan presisi industri.
4. **Metrologi & Fisika Modern:** Sistem Internasional (SI) 2019 berbasis tujuh konstanta pendefinisi alam, dimensi, paradigma ketidakpastian modern (GUM), alat ukur, dan estimasi orde besaran.

## Ruang Simulasi yang Direncanakan

Setiap simulasi akan ditempatkan pada subfolder tersendiri dan diaktifkan pada [halaman utama](index.html):

| No. | Modul Simulasi | Subfolder Rencana | Posisi Subbab | Status |
| :-: | :--- | :--- | :--- | :--- |
| 01 | **Lensa *Praecisio* & Perangkap Angka** | `lensa-praecisio/` | 1.3.1 & 1.3.2 | Segera hadir |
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

Setelah aktif, halaman utama akan dapat diakses di:
`https://bengkelmafia.github.io/Pengukuran-dan-Besaran/`

## Cara Menambahkan Simulasi Baru

1. Buat subfolder sesuai nama modul (misalnya `termometer-chang/index.html`) dengan tautan kembali ke `../index.html`.
2. Ubah kartu modul terkait pada `index.html` di root dari `<article class="card card--soon">` menjadi tautan aktif `<a class="card" href="termometer-chang/">`.
3. Perbarui status modul pada tabel di `README.md`.

---

Tautan terkait:
- [Katalog Simulasi Fisika SMA (Optika)](https://bengkelmafia.github.io/Simulasi-Fisika-SMA/)
- [YouTube BengkelMaFiA](https://www.youtube.com/channel/UCQFua4WLQyzhN3pi0H-nfvA)
- [Instagram @animatematika](https://www.instagram.com/animatematika?vrfl=MTc5ZnBheG8wOHJqcw==)
