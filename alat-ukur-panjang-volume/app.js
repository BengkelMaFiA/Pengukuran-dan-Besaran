'use strict';

function paint() {
  const { w, h, dpr } = dims;
  if (!w || !h) return;
  hitZones = {};
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (state.mode === 1) {
    if (state.tool === 'ruler') paintRulerMode(ctx, w, h);
    else if (state.tool === 'caliper') paintCaliperMode(ctx, w, h);
    else paintMicrometerMode(ctx, w, h);
  } else {
    paintMode2(ctx, w, h);
  }
}

function defaultM1QuizHint() {
  if (state.tool === 'ruler') {
    return 'Pastikan sudut mata 0°, baca tepi kiri (x₁) dan tepi kanan (x₂) pada mistar, lalu ketik selisihnya dalam satuan mm.';
  }
  if (state.tool === 'caliper') {
    return 'Jepit benda terlebih dahulu, baca Skala Utama (SU) di kiri garis 0 nonius dan garis nonius yang paling berimpit, lalu ketik totalnya (mm).';
  }
  return 'Rapatkan ratchet terlebih dahulu, jumlahkan skala utama (atas/bawah) dan skala putar yang sejajar garis sumbu, lalu ketik hasilnya (mm).';
}

function defaultM2QuizHint() {
  return 'Catat V₀ sebelum pencelupan, celupkan benda, pastikan posisi mata sejajar dasar meniskus untuk membaca V₁, lalu hitung V₁ − V₀.';
}

function buildObjectButtons() {
  $('m1ObjectGrid').innerHTML = M1_OBJECTS.map((o) => `
    <button type="button" class="obj-btn" data-m1-obj="${o.id}" aria-pressed="${o.id === state.m1ObjId}">
      <strong>${o.name}</strong>
      <small>${o.id === 'random' ? 'Hasilkan ukuran acak' : (state.m1Quiz ? 'Ukuran disembunyikan' : o.sub)}</small>
    </button>
  `).join('');
  document.querySelectorAll('[data-m1-obj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.m1Obj;
      if (id === 'random') {
        const rnd = M1_OBJECTS.find((x) => x.id === 'random');
        let v = roundToStep(3.2 + Math.random() * 20.5, 0.01);
        // Avoid the ambiguous .96-.99 mm boundary where 0.1 mm vernier wraps SU
        const frac = v - Math.floor(v);
        if (frac >= 0.95) v = roundToStep(Math.floor(v) + 0.92, 0.01);
        rnd.trueMm = v;
        rnd.sub = `Ukuran acak (${fmt(rnd.trueMm, 2)} mm)`;
      }
      state.m1ObjId = id;
      const obj = getM1Obj();
      state.caliperMm = clamp(obj.trueMm + 4.5, obj.trueMm, 45);
      state.microMm = clamp(Math.min(25, obj.trueMm) + 1.8, Math.min(25, obj.trueMm), 25);
      state.m1QuizMsg = ''; state.m1QuizStatus = '';
      syncUI(); scheduleFrame();
    });
  });

  const filteredM2 = M2_OBJECTS.filter((o) => o.category === state.volCat);
  $('m2ObjectGrid').innerHTML = filteredM2.map((o) => `
    <button type="button" class="obj-btn" data-m2-obj="${o.id}" aria-pressed="${o.id === state.m2ObjId}">
      <strong>${o.name}</strong>
      <small>${state.m2Quiz ? 'Ukur pada gelas ukur' : o.sub}</small>
    </button>
  `).join('');
  document.querySelectorAll('[data-m2-obj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.m2ObjId = btn.dataset.m2Obj;
      state.dipped = false;
      state.m2QuizMsg = ''; state.m2QuizStatus = '';
      syncUI(); scheduleFrame();
    });
  });
}

function syncUI() {
  const m1 = state.mode === 1;
  $('tabMode1').setAttribute('aria-selected', String(m1));
  $('tabMode2').setAttribute('aria-selected', String(!m1));
  $('stripMode1').classList.toggle('hidden', !m1);
  $('stripMode2').classList.toggle('hidden', m1);
  $('ctrlMode1').classList.toggle('hidden', !m1);
  $('ctrlMode2').classList.toggle('hidden', m1);
  canvas.classList.toggle('mode2-canvas', !m1);

  $('pageLead').textContent = m1
    ? 'Bandingkan cara kerja dan ketelitian mistar, jangka sorong, dan mikrometer sekrup pada benda yang sama. Amati skala utama, skala halus, serta pengaruh paralaks.'
    : 'Bandingkan pengukuran volume benda beraturan (menggunakan mistar) dan benda tak beraturan menggunakan gelas ukur melalui metode perpindahan air.';

  buildObjectButtons();
  if (m1) syncMode1UI();
  else syncMode2UI();
}

function syncMode1UI() {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  document.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
  $('rulerControls').classList.toggle('hidden', state.tool !== 'ruler');
  $('caliperControls').classList.toggle('hidden', state.tool !== 'caliper');
  $('microControls').classList.toggle('hidden', state.tool !== 'micrometer');

  const pill = $('stagePill');
  pill.classList.remove('is-amber', 'is-warn');

  if (state.tool === 'ruler') {
    $('stageTitle').textContent = 'Mistar · Skala Milimeter & Paralaks';
    $('primaryActionBtn').textContent = 'Tegak Lurus (0°)';
    if (rd.hasParallax) { pill.classList.add('is-warn'); pill.textContent = `Paralaks ${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°`; }
    else pill.textContent = 'Pandangan 0° (Tepat)';
    $('rulerOffsetSlider').value = String(state.rulerOffsetMm);
    $('rulerOffsetVal').textContent = `${fmt(state.rulerOffsetMm / 10, 1)} cm`;
    $('parallaxSlider').value = String(state.parallaxDeg);
    $('parallaxVal').textContent = state.parallaxDeg === 0 ? '0° (Tepat)' : `${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°`;
    $('diagramHelp').innerHTML = '<strong>Interaksi:</strong> Seret benda di atas mistar untuk menguji pembacaan selisih <em>x</em>₂ − <em>x</em>₁, dan ubah sudut mata untuk melihat kesalahan paralaks.';
  } else if (state.tool === 'caliper') {
    $('stageTitle').textContent = `Jangka Sorong · Nonius ${fmt(state.vernierRes, rd.dec)} mm`;
    $('primaryActionBtn').textContent = 'Jepit Benda';
    if (rd.clamped) pill.textContent = '✓ Menjepit benda';
    else { pill.classList.add('is-amber'); pill.textContent = 'Rahang masih longgar'; }
    document.querySelectorAll('[data-vernier]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.vernier) === state.vernierRes)));
    const stepStr = fmt(state.vernierRes, rd.dec);
    $('calStepDown').textContent = `−${stepStr}`;
    $('calStepUp').textContent = `+${stepStr}`;
    $('caliperSlider').min = String(obj.trueMm);
    $('caliperSlider').step = String(state.vernierRes);
    $('caliperSlider').value = String(Math.max(obj.trueMm, state.caliperMm));
    $('caliperPosVal').textContent = state.m1Quiz ? 'Tersembunyi' : `${fmt(rd.readingMm, rd.dec)} mm`;
    $('diagramHelp').innerHTML = '<strong>Interaksi:</strong> Seret rahang geser pada kanvas hingga menjepit benda, lalu amati garis nonius yang paling berimpit pada Kaca Pembesar.';
  } else {
    $('stageTitle').textContent = 'Mikrometer Sekrup · NST 0,01 mm';
    $('primaryActionBtn').textContent = 'Rapatkan Ratchet';
    if (rd.clamped) pill.textContent = '✓ Ratchet klik (ideal)';
    else { pill.classList.add('is-amber'); pill.textContent = 'Poros belum rapat'; }
    const minMic = Math.min(25, obj.trueMm);
    $('microSlider').min = String(minMic);
    $('microSlider').value = String(Math.max(minMic, state.microMm));
    $('microPosVal').textContent = state.m1Quiz ? 'Tersembunyi' : `${fmt(rd.readingMm, 2)} mm`;
    $('diagramHelp').innerHTML = '<strong>Interaksi:</strong> Seret selubung putar ke kiri hingga menyentuh benda (klik ratchet), lalu jumlahkan skala utama dan skala putar.';
  }

  $('m1QuizToggle').checked = state.m1Quiz;
  $('m1QuizBox').classList.toggle('hidden', !state.m1Quiz);
  $('m1QuizFeedback').textContent = state.m1QuizMsg || defaultM1QuizHint();
  $('m1QuizFeedback').className = state.m1QuizMsg ? `quiz-feedback ${state.m1QuizStatus}` : 'quiz-feedback';

  // 4-cell instrument readout strip
  const hiddenVal = '—';
  let s1, s2, s3, s4;
  if (state.tool === 'ruler') {
    const shiftSign = rd.parallaxShift > 0 ? '+' : '';
    s1 = { lbl: 'Hasil Bacaan Mistar', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, 1)} <small>mm</small>`, foot: state.m1Quiz ? 'Hitung x₂ − x₁ dari skala' : `Setara ${fmt(rd.readingMm / 10, 2)} cm`, cls: rd.hasParallax ? 'warn' : 'accent' };
    s2 = { lbl: 'Nilai Skala Terkecil (NST)', val: '1 <small>mm</small>', foot: 'Atau 0,1 cm tiap garis terkecil', cls: '' };
    s3 = { lbl: 'Batas Baca Tunggal (½ NST)', val: '±0,5 <small>mm</small>', foot: 'Setara ±0,05 cm', cls: 'amber' };
    s4 = { lbl: 'Status Paralaks', val: rd.hasParallax ? `${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°` : '0° <small>Tepat</small>', foot: rd.hasParallax ? `Geser bacaan ${shiftSign}${fmt(rd.parallaxShift, 1)} mm` : 'Arah pandang tegak lurus skala', cls: rd.hasParallax ? 'warn' : 'accent' };
  } else if (state.tool === 'caliper') {
    s1 = { lbl: 'Skala Utama (SU)', val: state.m1Quiz ? hiddenVal : `${rd.su} <small>mm</small>`, foot: 'Garis utama di kiri nol nonius', cls: '' };
    s2 = { lbl: 'Skala Nonius (SN)', val: state.m1Quiz ? hiddenVal : `${fmt(rd.snMm, rd.dec)} <small>mm</small>`, foot: state.m1Quiz ? 'Cari garis yang paling lurus' : `Garis ke-${rd.snIndex} × ${fmt(rd.nst, rd.dec)} mm`, cls: 'amber' };
    s3 = { lbl: 'Hasil Ukur Total', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, rd.reportDec)} <small>mm</small>`, foot: state.m1Quiz ? 'Jumlahkan SU + SN' : `Setara ${fmt(rd.readingMm / 10, rd.reportDec + 1)} cm`, cls: rd.clamped ? 'accent' : 'amber' };
    s4 = { lbl: 'Ketidakpastian (½ NST)', val: `±${fmt(rd.unc, rd.reportDec)} <small>mm</small>`, foot: `NST = ${fmt(rd.nst, rd.dec)} mm`, cls: '' };
  } else {
    s1 = { lbl: 'Skala Utama (Selubung)', val: state.m1Quiz ? hiddenVal : `${fmt(rd.sleeveMm, 2)} <small>mm</small>`, foot: 'Garis atas (1 mm) & bawah (0,5 mm)', cls: '' };
    s2 = { lbl: 'Skala Putar (Thimble)', val: state.m1Quiz ? hiddenVal : `${fmt(rd.thimbleMm, 2)} <small>mm</small>`, foot: state.m1Quiz ? 'Garis sejajar sumbu mendatar' : `Skala ${rd.thimbleDiv} × 0,01 mm`, cls: 'amber' };
    s3 = { lbl: 'Hasil Ukur Total', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, 3)} <small>mm</small>`, foot: rd.clamped ? 'Benda terjepit ratchet' : 'Rapatkan poros ke benda', cls: rd.clamped ? 'accent' : 'amber' };
    s4 = { lbl: 'Ketidakpastian (½ NST)', val: '±0,005 <small>mm</small>', foot: 'NST = 0,01 mm', cls: '' };
  }
  $('statsGrid').innerHTML = [s1, s2, s3, s4].map((s) => `
    <div class="stat ${s.cls}">
      <div class="stat-label">${s.lbl}</div>
      <div class="stat-value">${s.val}</div>
      <div class="stat-foot">${s.foot}</div>
    </div>
  `).join('');

  // Lower explanatory panels (accurate SMA & intro university physics, concise)
  if (state.tool === 'ruler') {
    $('analysisTitle').textContent = 'Prinsip Pengukuran dengan Mistar';
    $('analysisCopy').textContent = 'Mistar mengukur panjang secara langsung melalui selisih posisi kedua tepi benda pada skala milimeter dan sentimeter. Jika ujung nol mistar aus, benda dapat diletakkan di sembarang tanda (misalnya 2,0 cm) lalu panjangnya dihitung dari selisih x₂ − x₁.';
    $('analysisInsight').className = rd.hasParallax ? 'insight warn' : 'insight';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.hasParallax ? '!' : 'i'}</span><span>${rd.hasParallax
      ? (state.parallaxDeg > 0
        ? 'Mata berada terlalu ke kanan (+θ) sehingga garis pandang miring ke kiri dan menghasilkan bacaan lebih kecil dari panjang sebenarnya. Luruskan pandangan ke 0°.'
        : 'Mata berada terlalu ke kiri (−θ) sehingga garis pandang miring ke kanan dan menghasilkan bacaan lebih besar dari panjang sebenarnya. Luruskan pandangan ke 0°.')
      : 'Bandingkan benda kecil seperti Kawat Tembaga (1,63 mm) pada ketiga alat: pada mistar ketidakpastian relatifnya sangat besar (±0,5 mm dari 2,0 mm), sehingga diperlukan alat beresolusi lebih tinggi.'}</span>`;
    $('mathTitle').textContent = 'Pelaporan Hasil Ukur Mistar';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = (x₂ − x₁) ± ½ NST'
      : `L = (${fmt(rd.endMm, 1)} − ${fmt(rd.startMm, 1)}) mm = (${fmt(rd.readingMm, 1)} ± 0,5) mm`;
    $('mathNote').textContent = rd.startMm > 0
      ? 'Jumlah angka di belakang koma pada hasil ukur disejajarkan dengan ketidakpastiannya (±0,5 mm). Bila kedua tepi dibaca terpisah (x₁ ≠ 0), ketidakpastian gabungan dua pembacaan meningkat menjadi sekitar ±0,7 mm.'
      : 'Jumlah angka di belakang koma pada hasil ukur disejajarkan dengan ketidakpastian batas baca (±0,5 mm). Selisih di bawah 0,5 mm tidak dapat dipastikan oleh mistar.';
  } else if (state.tool === 'caliper') {
    const isTen = state.vernierRes === 0.1;
    $('analysisTitle').textContent = 'Cara Membaca Jangka Sorong (Skala Nonius)';
    $('analysisCopy').textContent = isTen
      ? 'Pada jangka sorong ketelitian 0,1 mm, panjang 10 bagian skala nonius sama dengan 9 mm pada skala utama (tiap bagian nonius 0,9 mm, lebih pendek 0,1 mm). Garis nonius yang paling berimpit dengan garis skala utama menunjukkan pecahan persepuluhan milimeter.'
      : 'Pada jangka sorong ketelitian 0,05 mm, panjang 20 bagian skala nonius sama dengan 19 mm pada skala utama (tiap bagian nonius 0,95 mm, lebih pendek 0,05 mm). Tanda 1, 2, …, 10 mewakili kelipatan 0,10 mm, sedangkan garis tengah di antaranya menambah 0,05 mm.';
    $('analysisInsight').className = rd.clamped ? 'insight' : 'insight warn';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.clamped ? '✓' : '!'}</span><span>${rd.clamped
      ? 'Rahang luar sudah menjepit benda dengan rapat. Baca garis Skala Utama tepat di sebelah kiri angka 0 nonius, lalu tambahkan nilai garis nonius yang paling lurus.'
      : 'Rahang geser belum menyentuh benda — angka yang terbaca saat ini baru bukaan rahang, bukan ukuran benda. Seret rahang ke kiri atau tekan Jepit Benda.'}</span>`;
    $('mathTitle').textContent = 'Pelaporan Hasil Ukur Jangka Sorong';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = SU + (garis berimpit × NST) ± ½ NST'
      : `L = ${rd.su} mm + (${rd.snIndex} × ${fmt(rd.nst, rd.dec)} mm) = (${fmt(rd.readingMm, rd.reportDec)} ± ${fmt(rd.unc, rd.reportDec)}) mm`;
    $('mathNote').textContent = `Jumlah tempat desimal hasil ukur (${rd.reportDec} angka di belakang koma) disejajarkan dengan ketidakpastian ½ NST = ±${fmt(rd.unc, rd.reportDec)} mm. Sebelum mengukur di lab, rapatkan rahang ke nol untuk mengecek kesalahan titik nol (zero error).`;
  } else {
    $('analysisTitle').textContent = 'Cara Membaca Mikrometer Sekrup';
    $('analysisCopy').textContent = 'Ulir presisi mikrometer maju 0,50 mm dalam satu putaran penuh selubung putar (50 bagian), sehingga NST-nya 0,01 mm. Baca garis atas (kelipatan 1 mm) dan garis bawah (tambahan 0,5 mm) pada skala utama di kiri tepi selubung putar, lalu tambahkan angka skala putar yang sejajar garis sumbu.';
    $('analysisInsight').className = rd.clamped ? 'insight' : 'insight warn';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.clamped ? '✓' : '!'}</span><span>${rd.clamped
      ? 'Pemutar halus (ratchet) menjaga gaya tekan tetap konstan agar benda tipis tidak tertekan berlebihan dan ulir tetap awet. Mikrometer ideal untuk ketebalan atau diameter kecil (≤ 25 mm).'
      : 'Poros geser belum menyentuh benda. Seret selubung putar ke kiri atau tekan Rapatkan Ratchet agar hasil bacaan sesuai ukuran benda.'}</span>`;
    $('mathTitle').textContent = 'Pelaporan Hasil Ukur Mikrometer Sekrup';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = Skala Utama + (Skala Putar × 0,01 mm) ± 0,005 mm'
      : `L = ${fmt(rd.sleeveMm, 2)} mm + (${rd.thimbleDiv} × 0,01 mm) = (${fmt(rd.readingMm, 3)} ± 0,005) mm`;
    $('mathNote').textContent = 'Karena ketidakpastian batas baca mikrometer adalah ±0,005 mm (tiga angka di belakang koma), hasil ukur dilaporkan hingga tiga tempat desimal agar konsisten dengan ketelitian alat.';
  }
}

function syncMode2UI() {
  const rd = computeMode2Reading();
  const obj = rd.obj;
  document.querySelectorAll('[data-volcat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.volcat === state.volCat)));
  document.querySelectorAll('[data-eye]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.eye) === state.eyeMode)));

  $('stageTitle').textContent = obj.category === 'regular'
    ? `Uji Volume · ${obj.name} (Mistar vs. Gelas Ukur)`
    : `Uji Volume · ${obj.name} (Perpindahan Air)`;
  $('primaryActionBtn').textContent = state.dipped ? '↑ Angkat Benda' : '↓ Celupkan Benda';
  $('dipToggleBtn').textContent = state.dipped ? '↑ Angkat Benda dari Air' : '↓ Celupkan Benda ke Air';

  const pill = $('stagePill');
  pill.classList.remove('is-amber', 'is-warn');
  if (rd.overflow) { pill.classList.add('is-warn'); pill.textContent = '⚠ Meluap > 100 mL'; }
  else if (state.eyeMode !== 0) { pill.classList.add('is-amber'); pill.textContent = '⚠ Paralaks meniskus'; }
  else if (state.dipped) pill.textContent = '✓ Benda tercelup penuh';
  else pill.textContent = 'Siap dicelupkan';

  $('waterVolSlider').value = String(state.waterV0);
  $('waterVolVal').textContent = `${fmt(state.waterV0, 1)} mL`;
  $('diagramHelp').innerHTML = '<strong>Interaksi:</strong> Seret benda dari meja kiri ke mulut gelas ukur (atau klik <strong>Celupkan Benda</strong>), lalu baca dasar <strong>meniskus cekung</strong> sejajar mata.';

  $('m2QuizToggle').checked = state.m2Quiz;
  $('m2QuizBox').classList.toggle('hidden', !state.m2Quiz);
  $('m2QuizFeedback').textContent = state.m2QuizMsg || defaultM2QuizHint();
  $('m2QuizFeedback').className = state.m2QuizMsg ? `quiz-feedback ${state.m2QuizStatus}` : 'quiz-feedback';

  const hiddenVal = '—';
  const s1 = obj.category === 'regular'
    ? {
        lbl: 'Volume Geometri (Mistar)',
        val: state.m2Quiz ? hiddenVal : `${fmt(obj.displayVol, 1)} <small>cm³</small>`,
        foot: obj.dimLabel,
        cls: 'accent',
        isText: false
      }
    : {
        lbl: 'Volume Geometri (Mistar)',
        val: 'Tak berlaku',
        foot: 'Bentuk tak beraturan — perlu gelas ukur',
        cls: 'amber',
        isText: true
      };

  const s2 = {
    lbl: 'Volume Awal Air (V₀)',
    val: `${fmt(rd.v0, 1)} <small>mL</small>`,
    foot: (!state.dipped && state.eyeMode !== 0)
      ? `Terbaca ${fmt(rd.readV0, 1)} mL akibat paralaks`
      : 'Diisi sejajar mata (NST 1 mL)',
    cls: (!state.dipped && state.eyeMode !== 0) ? 'warn' : 'water',
    isText: false
  };

  let s3Val, s3Foot, s3Cls, s3Text = false;
  if (!state.dipped) {
    s3Val = 'Belum dicelup';
    s3Foot = 'Celupkan benda untuk membaca V₁';
    s3Cls = '';
    s3Text = true;
  } else if (rd.overflow) {
    s3Val = '> 100 <small>mL</small>';
    s3Foot = 'Melewati batas skala 100 mL';
    s3Cls = 'warn';
  } else if (state.m2Quiz) {
    s3Val = hiddenVal;
    s3Foot = 'Baca langsung pada pembesar meniskus';
    s3Cls = 'water';
  } else {
    s3Val = `${fmt(rd.readV1, 1)} <small>mL</small>`;
    s3Foot = state.eyeMode === 0 ? 'Sejajar dasar meniskus' : `Bias paralaks ${rd.eyeBias > 0 ? '+' : ''}${fmt(rd.eyeBias, 1)} mL`;
    s3Cls = state.eyeMode !== 0 ? 'warn' : 'water';
  }
  const s3 = { lbl: 'Volume Akhir (V₁)', val: s3Val, foot: s3Foot, cls: s3Cls, isText: s3Text };

  let s4Val, s4Foot, s4Cls, s4Text = false;
  if (rd.overflow) {
    s4Val = 'Meluap';
    s4Foot = 'Turunkan V₀ terlebih dahulu';
    s4Cls = 'warn';
    s4Text = true;
  } else if (state.m2Quiz) {
    s4Val = hiddenVal;
    s4Foot = 'Hitung selisih V₁ − V₀';
    s4Cls = '';
  } else if (!state.dipped) {
    s4Val = '—';
    s4Foot = '1 mL = 1 cm³';
    s4Cls = '';
  } else {
    s4Val = `${fmt(rd.measuredDelta, 1)} <small>mL</small>`;
    s4Foot = `Setara ${fmt(rd.measuredDelta, 1)} cm³ (±0,7 mL)`;
    s4Cls = state.eyeMode !== 0 ? 'warn' : 'accent';
  }
  const s4 = { lbl: 'Volume Benda (V₁ − V₀)', val: s4Val, foot: s4Foot, cls: s4Cls, isText: s4Text };

  $('statsGrid').innerHTML = [s1, s2, s3, s4].map((s) => `
    <div class="stat ${s.cls}">
      <div class="stat-label">${s.lbl}</div>
      <div class="stat-value ${s.isText ? 'is-text' : ''}">${s.val}</div>
      <div class="stat-foot">${s.foot}</div>
    </div>
  `).join('');

  $('analysisTitle').textContent = obj.category === 'regular'
    ? 'Perbandingan Ukur Mistar vs. Gelas Ukur'
    : 'Mengukur Benda Tak Beraturan dengan Perpindahan Air';
  $('analysisCopy').textContent = obj.note;

  const insWarn = rd.overflow || state.eyeMode !== 0;
  $('analysisInsight').className = insWarn ? 'insight warn' : 'insight';
  $('analysisInsight').innerHTML = `<span class="insight-mark">${insWarn ? '!' : 'i'}</span><span>${rd.overflow
    ? 'Permukaan air melewati batas skala 100 mL sehingga pembacaan V₁ tidak sah. Turunkan volume awal air V₀ (misalnya ke 50 mL) lalu ulangi pencelupan.'
    : (state.eyeMode > 0
      ? 'Mata terlalu tinggi (menunduk): garis pandang ke dasar meniskus memotong skala dinding kaca depan pada angka yang lebih tinggi (+1,5 mL). Sejajarkan mata dengan dasar meniskus.'
      : (state.eyeMode < 0
        ? 'Mata terlalu rendah (mendongak): garis pandang ke dasar meniskus memotong skala dinding kaca depan pada angka yang lebih rendah (−1,5 mL). Sejajarkan mata dengan dasar meniskus.'
        : 'Air membasahi kaca (adhesi > kohesi) sehingga membentuk meniskus cekung. Volume dibaca sejajar titik terbawah meniskus, dengan syarat benda tenggelam penuh, tidak larut, dan tidak menyerap air.'))}</span>`;

  $('mathTitle').textContent = 'Rumus & Pelaporan Volume';
  if (state.m2Quiz) {
    $('mathFormula').innerHTML = 'V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> &nbsp;(1 mL = 1 cm³)';
    $('mathNote').textContent = 'Catat V₀ sebelum pencelupan dan baca V₁ pada pembesar meniskus sejajar mata, lalu hitung selisihnya.';
  } else if (obj.category === 'regular') {
    $('mathFormula').innerHTML = `${obj.formulaText}<br>V<sub>gelas ukur</sub> = V<sub>1</sub> − V<sub>0</sub> = ${state.dipped && !rd.overflow ? `${fmt(rd.readV1, 1)} − ${fmt(rd.v0, 1)} = (${fmt(rd.measuredDelta, 1)} ± 0,7) mL` : '(celupkan benda untuk uji)'}`;
    $('mathNote').textContent = 'Setiap pembacaan gelas ukur (NST 1 mL) memiliki batas baca ±0,5 mL; selisih dua pembacaan (V₁ − V₀) memiliki ketidakpastian gabungan sekitar ±0,7 mL. Hasil kedua metode bersesuaian dalam batas ketidakpastian bila bebas paralaks.';
  } else {
    $('mathFormula').innerHTML = state.dipped && !rd.overflow
      ? `V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> = ${fmt(rd.readV1, 1)} − ${fmt(rd.v0, 1)} = (${fmt(rd.measuredDelta, 1)} ± 0,7) mL`
      : `V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> &nbsp;(V<sub>0</sub> = ${fmt(rd.v0, 1)} mL — celupkan benda)`;
    $('mathNote').textContent = 'Zat padat yang tenggelam penuh memindahkan volume air tepat sebesar volumenya sendiri (1 mL = 1 cm³). Karena diperoleh dari selisih dua pembacaan (masing-masing ±0,5 mL), ketidakpastian gabungannya sekitar ±0,7 mL.';
  }
}

function stepAnimation(ts) {
  rafId = null;
  const dt = anim.lastTs ? Math.min(0.05, (ts - anim.lastTs) / 1000) : 0.016;
  anim.lastTs = ts;
  let keep = false;

  const snap = prefersReduced();
  if (state.mode === 2) {
    const targetDip = state.dipped ? 1 : 0;
    if (!snap && Math.abs(targetDip - anim.dipFrac) > 0.008) {
      anim.dipFrac += (targetDip - anim.dipFrac) * 0.16;
      keep = true;
    } else anim.dipFrac = targetDip;

    const obj = getM2Obj();
    const targetW = state.waterV0 + anim.dipFrac * obj.volumeMl;
    if (!snap && Math.abs(targetW - anim.waterLevel) > 0.05) {
      anim.waterLevel += (targetW - anim.waterLevel) * 0.18;
      keep = true;
    } else anim.waterLevel = targetW;

    if (anim.bubbles.length > 0) {
      anim.bubbles.forEach((b) => { b.y -= dt * b.vy; b.a -= dt * 0.7; });
      anim.bubbles = anim.bubbles.filter((b) => b.a > 0.02);
      if (anim.bubbles.length > 0) keep = true;
    }
  }

  paint();
  if (keep) rafId = requestAnimationFrame(stepAnimation);
}

function spawnBubbles() {
  if (prefersReduced()) return;
  const drop = hitZones.cylinderDrop;
  const baseY = drop ? drop.y + drop.h - 40 : dims.h * 0.75;
  for (let i = 0; i < 7; i++) {
    anim.bubbles.push({
      rx: 0.25 + Math.random() * 0.5,
      y: baseY - Math.random() * 24,
      r: 2 + Math.random() * 3,
      vy: 42 + Math.random() * 34,
      a: 0.72
    });
  }
}

function scheduleFrame() {
  if (rafId === null) { anim.lastTs = 0; rafId = requestAnimationFrame(stepAnimation); }
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  dims = { w: rect.width, h: rect.height, dpr };
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  paint();
}

function inRect(pt, r) {
  return r && pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
}

function getPt(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener('pointerdown', (e) => {
  const pt = getPt(e);
  if (state.mode === 1) {
    if (state.tool === 'ruler' && inRect(pt, hitZones.rulerObj)) {
      anim.dragging = 'rulerObj'; anim.dragStartPx = pt.x; anim.dragStartVal = state.rulerOffsetMm;
      canvas.setPointerCapture(e.pointerId);
    } else if (state.tool === 'caliper' && inRect(pt, hitZones.caliperJaw)) {
      anim.dragging = 'caliperJaw'; anim.dragStartPx = pt.x; anim.dragStartVal = state.caliperMm;
      canvas.setPointerCapture(e.pointerId);
    } else if (state.tool === 'micrometer' && inRect(pt, hitZones.microThimble)) {
      anim.dragging = 'microThimble'; anim.dragStartPx = pt.x; anim.dragStartVal = state.microMm;
      canvas.setPointerCapture(e.pointerId);
    }
  } else if (inRect(pt, hitZones.m2Obj)) {
    if (state.dipped) {
      state.dipped = false; syncUI(); scheduleFrame();
    } else {
      anim.dragging = 'm2Obj'; anim.dragX = pt.x; anim.dragY = pt.y;
      canvas.setPointerCapture(e.pointerId); paint();
    }
  }
});

canvas.addEventListener('pointermove', (e) => {
  const pt = getPt(e);
  if (!anim.dragging) {
    const hover = (state.mode === 1 && (inRect(pt, hitZones.rulerObj) || inRect(pt, hitZones.caliperJaw) || inRect(pt, hitZones.microThimble)))
      || (state.mode === 2 && inRect(pt, hitZones.m2Obj));
    canvas.style.cursor = hover ? 'grab' : 'default';
    return;
  }
  canvas.style.cursor = 'grabbing';
  if (anim.dragging === 'rulerObj') {
    const dxMm = (pt.x - anim.dragStartPx) / (hitZones.rulerObj ? hitZones.rulerObj.pxPerMm : 10);
    state.rulerOffsetMm = Math.round(clamp(anim.dragStartVal + dxMm, 0, 40));
    syncUI(); paint();
  } else if (anim.dragging === 'caliperJaw') {
    const z = hitZones.caliperJaw;
    const dxMm = (pt.x - anim.dragStartPx) / (z ? z.pxPerMm : 10);
    const minMm = getM1Obj().trueMm;
    state.caliperMm = clamp(roundToStep(anim.dragStartVal + dxMm, state.vernierRes), minMm, 45);
    syncUI(); paint();
  } else if (anim.dragging === 'microThimble') {
    const z = hitZones.microThimble;
    const dxMm = (pt.x - anim.dragStartPx) / (z ? z.pxPerMm : 5);
    const minMm = Math.min(25, getM1Obj().trueMm);
    state.microMm = clamp(roundToStep(anim.dragStartVal + dxMm, 0.01), minMm, 25);
    syncUI(); paint();
  } else if (anim.dragging === 'm2Obj') {
    anim.dragX = pt.x; anim.dragY = pt.y;
    paint();
  }
});

function finishDrag(e) {
  if (!anim.dragging) return;
  if (anim.dragging === 'm2Obj') {
    const pt = getPt(e);
    if (inRect(pt, hitZones.cylinderDrop)) {
      state.dipped = true;
      spawnBubbles();
    }
    anim.dragging = null;
    syncUI(); scheduleFrame();
  } else {
    anim.dragging = null;
    paint();
  }
  canvas.style.cursor = 'default';
}
canvas.addEventListener('pointerup', finishDrag);
canvas.addEventListener('pointercancel', finishDrag);

// Mode switching
function setMode(m) {
  if (state.mode === m) return;
  state.mode = m;
  syncUI();
  requestAnimationFrame(() => { resize(); scheduleFrame(); });
}
$('tabMode1').addEventListener('click', () => setMode(1));
$('tabMode2').addEventListener('click', () => setMode(2));

// Mode 1 controls
document.querySelectorAll('[data-tool]').forEach((b) => {
  b.addEventListener('click', () => {
    state.tool = b.dataset.tool;
    const obj = getM1Obj();
    if (state.tool === 'caliper') state.caliperMm = clamp(obj.trueMm, 0, 45);
    if (state.tool === 'micrometer') state.microMm = clamp(obj.trueMm, 0, 25);
    state.m1QuizMsg = ''; state.m1QuizStatus = '';
    syncUI(); paint();
  });
});

$('rulerOffsetSlider').addEventListener('input', (e) => { state.rulerOffsetMm = Number(e.target.value); syncUI(); paint(); });
$('parallaxSlider').addEventListener('input', (e) => { state.parallaxDeg = Number(e.target.value); syncUI(); paint(); });

document.querySelectorAll('[data-vernier]').forEach((b) => {
  b.addEventListener('click', () => {
    state.vernierRes = Number(b.dataset.vernier);
    const minMm = getM1Obj().trueMm;
    state.caliperMm = Math.max(minMm, state.caliperMm);
    state.m1QuizMsg = ''; state.m1QuizStatus = '';
    syncUI(); paint();
  });
});

$('caliperSlider').addEventListener('input', (e) => {
  state.caliperMm = Math.max(getM1Obj().trueMm, Number(e.target.value));
  syncUI(); paint();
});
document.querySelectorAll('[data-cal-step]').forEach((b) => {
  b.addEventListener('click', () => {
    const dir = Number(b.dataset.calStep);
    const minMm = getM1Obj().trueMm;
    const next = dir < 0
      ? Math.max(minMm, roundToStep(state.caliperMm - state.vernierRes, state.vernierRes))
      : Math.min(45, roundToStep(state.caliperMm + state.vernierRes, state.vernierRes));
    state.caliperMm = next;
    syncUI(); paint();
  });
});
$('calClampBtn').addEventListener('click', () => { state.caliperMm = getM1Obj().trueMm; syncUI(); paint(); });

$('microSlider').addEventListener('input', (e) => {
  state.microMm = Math.max(Math.min(25, getM1Obj().trueMm), Number(e.target.value));
  syncUI(); paint();
});
document.querySelectorAll('[data-mic-step]').forEach((b) => {
  b.addEventListener('click', () => {
    const minMm = Math.min(25, getM1Obj().trueMm);
    state.microMm = clamp(roundToStep(state.microMm + Number(b.dataset.micStep), 0.01), minMm, 25);
    syncUI(); paint();
  });
});
$('micClampBtn').addEventListener('click', () => { state.microMm = Math.min(25, getM1Obj().trueMm); syncUI(); paint(); });

$('m1QuizToggle').addEventListener('change', (e) => {
  state.m1Quiz = e.target.checked;
  state.m1QuizMsg = ''; state.m1QuizStatus = '';
  $('m1QuizInput').value = '';
  syncUI(); paint();
});
$('m1QuizCheck').addEventListener('click', () => {
  const raw = $('m1QuizInput').value.trim().replace(',', '.');
  const val = Number(raw);
  if (!raw || Number.isNaN(val)) {
    state.m1QuizStatus = 'bad';
    state.m1QuizMsg = 'Masukkan angka pembacaan terlebih dahulu (contoh: 23,7).';
    syncUI(); return;
  }
  const rd = computeMode1Reading();
  if (state.tool === 'ruler' && rd.hasParallax) {
    state.m1QuizStatus = 'bad';
    state.m1QuizMsg = 'Sudut pandang mata masih miring (terjadi paralaks). Luruskan pandangan ke 0° terlebih dahulu sebelum mencatat hasil.';
    syncUI(); return;
  }
  if (!rd.clamped) {
    state.m1QuizStatus = 'bad';
    state.m1QuizMsg = 'Rahang atau poros alat belum menjepit benda! Jepit benda terlebih dahulu sebelum mencatat bacaan.';
    syncUI(); return;
  }
  const tol = rd.nst * 0.6;
  if (Math.abs(val - rd.readingMm) <= tol) {
    state.m1QuizStatus = 'ok';
    state.m1QuizMsg = `Tepat! Hasil pembacaan adalah (${fmt(rd.readingMm, rd.reportDec)} ± ${fmt(rd.unc, rd.reportDec)}) mm.`;
  } else {
    state.m1QuizStatus = 'bad';
    const hint = state.tool === 'caliper'
      ? `Periksa kembali: SU di kiri nol nonius = ${rd.su} mm, lalu cari garis nonius paling berimpit (garis ke-${rd.snIndex}).`
      : (state.tool === 'micrometer'
        ? `Periksa kembali: skala utama terbaca ${fmt(rd.sleeveMm, 2)} mm, ditambah skala putar sejajar sumbu (${rd.thimbleDiv} × 0,01 mm).`
        : `Periksa selisih tepi kanan dan kiri mistar (${fmt(rd.endMm, 1)} − ${fmt(rd.startMm, 1)} mm).`);
    state.m1QuizMsg = `Belum tepat (jawabanmu ${fmt(val, rd.dec)} mm). ${hint}`;
  }
  syncUI();
});

// Mode 2 controls
document.querySelectorAll('[data-volcat]').forEach((b) => {
  b.addEventListener('click', () => {
    state.volCat = b.dataset.volcat;
    const first = M2_OBJECTS.find((o) => o.category === state.volCat);
    if (first) state.m2ObjId = first.id;
    state.dipped = false;
    state.m2QuizMsg = ''; state.m2QuizStatus = '';
    syncUI(); scheduleFrame();
  });
});

$('waterVolSlider').addEventListener('input', (e) => {
  state.waterV0 = Number(e.target.value);
  syncUI(); scheduleFrame();
});
document.querySelectorAll('[data-eye]').forEach((b) => {
  b.addEventListener('click', () => {
    state.eyeMode = Number(b.dataset.eye);
    syncUI(); paint();
  });
});
function toggleDip() {
  state.dipped = !state.dipped;
  if (state.dipped) spawnBubbles();
  syncUI(); scheduleFrame();
}
$('dipToggleBtn').addEventListener('click', toggleDip);

$('m2QuizToggle').addEventListener('change', (e) => {
  state.m2Quiz = e.target.checked;
  state.m2QuizMsg = ''; state.m2QuizStatus = '';
  $('m2QuizInput').value = '';
  syncUI(); paint();
});
$('m2QuizCheck').addEventListener('click', () => {
  const raw = $('m2QuizInput').value.trim().replace(',', '.');
  const val = Number(raw);
  const rd = computeMode2Reading();
  if (!state.dipped) {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = 'Celupkan benda ke dalam gelas ukur terlebih dahulu untuk melihat kenaikan air V₁.';
    syncUI(); return;
  }
  if (rd.overflow) {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = 'Air meluap melewati 100 mL! Turunkan volume awal V₀ terlebih dahulu agar V₁ terbaca pada skala.';
    syncUI(); return;
  }
  if (state.eyeMode !== 0) {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = 'Posisi mata belum sejajar dasar meniskus! Pilih "Sejajar mata" terlebih dahulu agar bebas paralaks.';
    syncUI(); return;
  }
  if (!raw || Number.isNaN(val)) {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = 'Masukkan angka volume benda dalam mL atau cm³ (contoh: 20,0).';
    syncUI(); return;
  }
  const expectedVisual = rd.readV1 - rd.v0;
  if (Math.abs(val - expectedVisual) <= 0.6 || Math.abs(val - rd.trueDelta) <= 0.6) {
    state.m2QuizStatus = 'ok';
    state.m2QuizMsg = `Benar! V₁ − V₀ = ${fmt(rd.readV1, 1)} − ${fmt(rd.v0, 1)} = (${fmt(expectedVisual, 1)} ± 0,7) mL.`;
  } else {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = `Belum tepat (jawabanmu ${fmt(val, 1)} mL). Dengan mata sejajar dasar meniskus, V₀ = ${fmt(rd.v0, 1)} mL dan V₁ = ${fmt(rd.readV1, 1)} mL, sehingga V₁ − V₀ = ${fmt(expectedVisual, 1)} mL.`;
  }
  syncUI();
});

// Top action buttons
$('primaryActionBtn').addEventListener('click', () => {
  if (state.mode === 1) {
    if (state.tool === 'ruler') state.parallaxDeg = 0;
    else if (state.tool === 'caliper') state.caliperMm = getM1Obj().trueMm;
    else state.microMm = Math.min(25, getM1Obj().trueMm);
    syncUI(); paint();
  } else {
    toggleDip();
  }
});

$('resetBtn').addEventListener('click', () => {
  if (state.mode === 1) {
    state.m1ObjId = 'plate';
    state.rulerOffsetMm = 0;
    state.parallaxDeg = 0;
    state.vernierRes = 0.1;
    state.caliperMm = 23.70;
    state.microMm = 23.70;
    state.m1Quiz = false;
    state.m1QuizMsg = '';
    syncUI(); paint();
  } else {
    state.volCat = 'regular';
    state.m2ObjId = 'block';
    state.waterV0 = 50;
    state.eyeMode = 0;
    state.dipped = false;
    state.m2Quiz = false;
    state.m2QuizMsg = '';
    syncUI(); scheduleFrame();
  }
});

$('saveBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = state.mode === 1 ? `alat-ukur-${state.tool}-bengkelmafia.png` : 'pengukuran-volume-gelas-ukur-bengkelmafia.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
});

// Deep link support (?mode=2 or ?tool=caliper)
const params = new URLSearchParams(window.location.search);
if (params.get('mode') === '2' || window.location.hash === '#mode2') state.mode = 2;
if (['ruler', 'caliper', 'micrometer'].includes(params.get('tool'))) state.tool = params.get('tool');

new ResizeObserver(resize).observe(canvas);
syncUI();
resize();
scheduleFrame();
