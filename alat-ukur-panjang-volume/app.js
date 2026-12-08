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
        rnd.trueMm = roundToStep(3.2 + Math.random() * 20.5, 0.01);
        rnd.sub = `Ukuran acak (${fmt(rnd.trueMm, 2)} mm)`;
      }
      state.m1ObjId = id;
      const obj = getM1Obj();
      // Open caliper/micrometer slightly wider so student feels clamping interaction or clamp neatly if already clamped
      state.caliperMm = clamp(obj.trueMm + 4.5, obj.trueMm, 45);
      state.microMm = clamp(Math.min(25, obj.trueMm) + 1.8, Math.min(25, obj.trueMm), 25);
      state.m1QuizMsg = ''; state.m1QuizStatus = '';
      syncUI(); scheduleFrame();
    });
  });

  const filteredM2 = M2_OBJECTS.filter((o) => o.category === state.volCat);
  $('m2ObjectGrid').innerHTML = filteredM2.map((o) => `
    <button type="button" class="obj-btn" data-m2-obj="${o.id}" aria-pressed="${o.id === state.m2ObjId}">
      <span class="obj-tag ${o.category === 'regular' ? 'reg' : 'irreg'}">${o.category === 'regular' ? 'Beraturan' : 'Tak beraturan'}</span>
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
    ? 'Bandingkan ketelitian mistar, jangka sorong, dan mikrometer sekrup pada benda yang sama.'
    : 'Bandingkan pengukuran volume benda beraturan (mistar) dan benda tak beraturan (perpindahan air).';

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
    $('stageTitle').textContent = 'Mistar · NST 1 mm';
    $('primaryActionBtn').textContent = 'Tegak Lurus (0°)';
    if (rd.hasParallax) { pill.classList.add('is-warn'); pill.textContent = `Paralaks ${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°`; }
    else pill.textContent = 'Pandangan 0°';
    $('rulerOffsetSlider').value = String(state.rulerOffsetMm);
    $('rulerOffsetVal').textContent = `${fmt(state.rulerOffsetMm / 10, 1)} cm`;
    $('parallaxSlider').value = String(state.parallaxDeg);
    $('parallaxVal').textContent = state.parallaxDeg === 0 ? '0° (Tepat)' : `${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°`;
    $('diagramHelp').innerHTML = '<span><strong>Cara uji:</strong> Seret benda di atas mistar (uji <em>x</em>₂ − <em>x</em>₁) dan geser sudut mata untuk melihat efek paralaks.</span>';
  } else if (state.tool === 'caliper') {
    $('stageTitle').textContent = `Jangka Sorong · ${fmt(state.vernierRes, state.vernierRes === 0.1 ? 1 : 2)} mm`;
    $('primaryActionBtn').textContent = 'Jepit Benda';
    if (rd.clamped) pill.textContent = '✓ Terjepit';
    else { pill.classList.add('is-amber'); pill.textContent = 'Rahang longgar'; }
    document.querySelectorAll('[data-vernier]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.vernier) === state.vernierRes)));
    $('caliperSlider').min = String(obj.trueMm);
    $('caliperSlider').step = String(state.vernierRes);
    $('caliperSlider').value = String(Math.max(obj.trueMm, state.caliperMm));
    $('caliperPosVal').textContent = state.m1Quiz ? 'Tersembunyi' : `${fmt(rd.readingMm, rd.dec)} mm`;
    $('diagramHelp').innerHTML = '<span><strong>Cara uji:</strong> Seret rahang geser hingga menjepit benda, lalu baca SU dan garis nonius berimpit di Kaca Pembesar.</span>';
  } else {
    $('stageTitle').textContent = 'Mikrometer Sekrup · 0,01 mm';
    $('primaryActionBtn').textContent = 'Rapatkan Ratchet';
    if (rd.clamped) pill.textContent = '✓ Ratchet klik';
    else { pill.classList.add('is-amber'); pill.textContent = 'Poros longgar'; }
    const minMic = Math.min(25, obj.trueMm);
    $('microSlider').min = String(minMic);
    $('microSlider').value = String(Math.max(minMic, state.microMm));
    $('microPosVal').textContent = state.m1Quiz ? 'Tersembunyi' : `${fmt(rd.readingMm, 2)} mm`;
    $('diagramHelp').innerHTML = '<span><strong>Cara uji:</strong> Seret selubung putar ke kiri sampai menyentuh benda, lalu jumlahkan skala selubung + skala putar.</span>';
  }

  $('m1QuizToggle').checked = state.m1Quiz;
  $('m1QuizBox').classList.toggle('hidden', !state.m1Quiz);
  if (state.m1QuizMsg) {
    $('m1QuizFeedback').textContent = state.m1QuizMsg;
    $('m1QuizFeedback').className = `quiz-feedback ${state.m1QuizStatus}`;
  }

  // 4 Stats Cards
  const hiddenVal = '— (Latihan)';
  let s1, s2, s3, s4;
  if (state.tool === 'ruler') {
    s1 = { lbl: 'Hasil Bacaan Mistar', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, 0)} <small>mm</small>`, foot: state.m1Quiz ? 'Hitung x₂ − x₁ dari skala' : `Setara ${fmt(rd.readingMm / 10, 1)} cm`, cls: rd.hasParallax ? 'warn' : 'accent' };
    s2 = { lbl: 'Nilai Skala Terkecil (NST)', val: '1 <small>mm</small>', foot: 'Atau 0,1 cm tiap garis terkecil', cls: '' };
    s3 = { lbl: 'Ketidakpastian Batas Baca', val: '±0,5 <small>mm</small>', foot: 'Setengah dari skala terkecil (½ d)', cls: 'amber' };
    s4 = { lbl: 'Status Paralaks', val: rd.hasParallax ? `${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°` : '0° <small>Tepat</small>', foot: rd.hasParallax ? `Pergeseran semu ${fmt(rd.parallaxShift, 1)} mm` : 'Arah pandang tegak lurus skala', cls: rd.hasParallax ? 'warn' : 'accent' };
  } else if (state.tool === 'caliper') {
    s1 = { lbl: 'Skala Utama (SU)', val: state.m1Quiz ? hiddenVal : `${rd.su} <small>mm</small>`, foot: 'Garis utama tepat di kiri nol nonius', cls: '' };
    s2 = { lbl: 'Skala Nonius (SN)', val: state.m1Quiz ? hiddenVal : `${fmt(rd.snMm, rd.dec)} <small>mm</small>`, foot: state.m1Quiz ? 'Cari garis yang paling lurus' : `Garis ke-${rd.snIndex} × ${fmt(rd.nst, rd.dec)} mm`, cls: 'amber' };
    s3 = { lbl: 'Hasil Ukur Total', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, rd.dec)} <small>mm</small>`, foot: state.m1Quiz ? 'Jumlahkan SU + SN' : `Setara ${fmt(rd.readingMm / 10, rd.dec + 1)} cm`, cls: rd.clamped ? 'accent' : 'amber' };
    s4 = { lbl: 'Ketidakpastian (½ NST)', val: `±${fmt(rd.unc, rd.dec + 1)} <small>mm</small>`, foot: `NST = ${fmt(rd.nst, rd.dec)} mm`, cls: '' };
  } else {
    s1 = { lbl: 'Skala Selubung', val: state.m1Quiz ? hiddenVal : `${fmt(rd.sleeveMm, 2)} <small>mm</small>`, foot: 'Skala atas (1 mm) & bawah (0,5 mm)', cls: '' };
    s2 = { lbl: 'Skala Putar (Thimble)', val: state.m1Quiz ? hiddenVal : `${fmt(rd.thimbleMm, 2)} <small>mm</small>`, foot: state.m1Quiz ? 'Garis sejajar sumbu mendatar' : `Skala ${rd.thimbleDiv} × 0,01 mm`, cls: 'amber' };
    s3 = { lbl: 'Hasil Ukur Total', val: state.m1Quiz ? hiddenVal : `${fmt(rd.readingMm, 2)} <small>mm</small>`, foot: rd.clamped ? 'Benda terjepit ratchet' : 'Rapatkan poros ke benda', cls: rd.clamped ? 'accent' : 'amber' };
    s4 = { lbl: 'Ketidakpastian (½ NST)', val: '±0,005 <small>mm</small>', foot: 'NST = 0,01 mm (paling teliti)', cls: '' };
  }
  $('statsGrid').innerHTML = [s1, s2, s3, s4].map((s) => `
    <div class="stat ${s.cls}">
      <div class="stat-label">${s.lbl}</div>
      <div class="stat-value">${s.val}</div>
      <div class="stat-foot">${s.foot}</div>
    </div>
  `).join('');

  // Lower explanatory panels (concise, crystal clear)
  if (state.tool === 'ruler') {
    $('analysisTitle').textContent = 'Cara Baca Mistar';
    $('analysisChips').innerHTML = '<span class="chip">NST 1 mm</span><span class="chip amber">±0,5 mm</span><span class="chip">Uji paralaks</span>';
    $('analysisCopy').textContent = 'Panjang benda adalah selisih posisi kedua ujungnya (x₂ − x₁). Pandang skala tepat tegak lurus (0°) agar bacaan tidak bergeser.';
    $('analysisInsight').className = rd.hasParallax ? 'insight warn' : 'insight';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.hasParallax ? '!' : 'i'}</span><span>${rd.hasParallax
      ? 'Sudut mata miring menyebabkan kesalahan paralaks sehingga angka bacaan meleset. Kembalikan sudut pandang ke 0°.'
      : 'Uji benda tipis seperti Kawat Tembaga (1,63 mm) di mistar, jangka sorong, lalu mikrometer untuk melihat bedanya ketelitian.'}</span>`;
    $('mathTitle').textContent = 'Hasil Ukur Mistar';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = (x₂ − x₁) ± 0,5 mm'
      : `L = (${fmt(rd.endMm, 0)} − ${fmt(rd.startMm, 0)}) mm = (${fmt(rd.readingMm, 0)} ± 0,5) mm`;
    $('mathNote').textContent = 'Ketidakpastian mistar adalah setengah skala terkecil (±0,5 mm).';
  } else if (state.tool === 'caliper') {
    $('analysisTitle').textContent = 'Cara Baca Jangka Sorong';
    $('analysisChips').innerHTML = `<span class="chip">NST ${fmt(rd.nst, rd.dec)} mm</span><span class="chip amber">±${fmt(rd.unc, rd.dec + 1)} mm</span>`;
    $('analysisCopy').textContent = 'Catat skala utama (SU) tepat di kiri angka 0 nonius, lalu tambahkan garis nonius yang paling lurus berimpit × NST.';
    $('analysisInsight').className = rd.clamped ? 'insight' : 'insight warn';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.clamped ? '✓' : '!'}</span><span>${rd.clamped
      ? 'Rahang sudah rapat. Lihat sorotan hijau (SU) dan cokelat (garis berimpit) pada Kaca Pembesar.'
      : 'Rahang masih longgar — klik Jepit Benda atau seret rahang ke kiri sebelum mencatat bacaan.'}</span>`;
    $('mathTitle').textContent = 'Perhitungan SU + Nonius';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = SU + (garis berimpit × NST)'
      : `L = ${rd.su} mm + (${rd.snIndex} × ${fmt(rd.nst, rd.dec)} mm) = (${fmt(rd.readingMm, rd.dec)} ± ${fmt(rd.unc, rd.dec + 1)}) mm`;
    $('mathNote').textContent = 'Nonius 20 skala (0,05 mm) dua kali lebih rinci daripada nonius 10 skala (0,1 mm).';
  } else {
    $('analysisTitle').textContent = 'Cara Baca Mikrometer Sekrup';
    $('analysisChips').innerHTML = '<span class="chip">NST 0,01 mm</span><span class="chip amber">±0,005 mm</span>';
    $('analysisCopy').textContent = 'Baca garis selubung paling kanan (atas = 1 mm, bawah = +0,5 mm), lalu tambahkan garis skala putar yang sejajar sumbu mendatar × 0,01 mm.';
    $('analysisInsight').className = rd.clamped ? 'insight' : 'insight warn';
    $('analysisInsight').innerHTML = `<span class="insight-mark">${rd.clamped ? '✓' : '!'}</span><span>${rd.clamped
      ? 'Ratchet menjaga tekanan tetap stabil. Ideal untuk ketebalan tipis atau diameter kecil (≤ 25 mm).'
      : 'Poros belum menyentuh benda — klik Rapatkan Ratchet atau seret selubung putar ke kiri.'}</span>`;
    $('mathTitle').textContent = 'Perhitungan Selubung + Putar';
    $('mathFormula').textContent = state.m1Quiz
      ? 'L = Selubung + (Skala Putar × 0,01 mm)'
      : `L = ${fmt(rd.sleeveMm, 2)} mm + (${rd.thimbleDiv} × 0,01 mm) = (${fmt(rd.readingMm, 2)} ± 0,005) mm`;
    $('mathNote').textContent = 'Satu putaran penuh selubung (50 skala) menggeser poros tepat 0,50 mm.';
  }
}

function syncMode2UI() {
  const rd = computeMode2Reading();
  const obj = rd.obj;
  document.querySelectorAll('[data-volcat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.volcat === state.volCat)));
  document.querySelectorAll('[data-eye]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.eye) === state.eyeMode)));

  $('stageTitle').textContent = `Volume · ${obj.name}`;
  $('primaryActionBtn').textContent = state.dipped ? '↑ Angkat Benda' : '↓ Celupkan Benda';
  $('dipToggleBtn').textContent = state.dipped ? '↑ Angkat dari Air' : '↓ Celupkan ke Air';

  const pill = $('stagePill');
  pill.classList.remove('is-amber', 'is-warn');
  if (rd.overflow) { pill.classList.add('is-warn'); pill.textContent = '⚠ Meluap > 100 mL'; }
  else if (state.eyeMode !== 0) { pill.classList.add('is-amber'); pill.textContent = '⚠ Paralaks meniskus'; }
  else if (state.dipped) pill.textContent = '✓ Tercelup penuh';
  else pill.textContent = 'Siap dicelupkan';

  $('waterVolSlider').value = String(state.waterV0);
  $('waterVolVal').textContent = `${state.waterV0} mL`;
  $('diagramHelp').innerHTML = '<span><strong>Cara uji:</strong> Seret benda ke mulut gelas ukur (atau klik <strong>Celupkan Benda</strong>), lalu baca dasar meniskus sejajar mata.</span>';

  $('m2QuizToggle').checked = state.m2Quiz;
  $('m2QuizBox').classList.toggle('hidden', !state.m2Quiz);
  if (state.m2QuizMsg) {
    $('m2QuizFeedback').textContent = state.m2QuizMsg;
    $('m2QuizFeedback').className = `quiz-feedback ${state.m2QuizStatus}`;
  }

  const hiddenVal = '— (Latihan)';
  const geoVal = obj.category === 'regular'
    ? (state.m2Quiz ? hiddenVal : `${fmt(obj.volumeMl, 1)} <small>cm³</small>`)
    : 'Tidak dapat <small>diukur</small>';
  const s1 = {
    lbl: 'Volume Geometri (Mistar)',
    val: geoVal,
    foot: obj.category === 'regular' ? obj.dimLabel : 'Bentuk tak beraturan — perlu gelas ukur',
    cls: obj.category === 'regular' ? 'accent' : 'amber'
  };
  const s2 = {
    lbl: 'Volume Awal Air (V₀)',
    val: `${fmt(rd.v0, 0)} <small>mL</small>`,
    foot: 'Sebelum benda dicelupkan (NST 1 mL)',
    cls: 'water'
  };
  const s3 = {
    lbl: 'Volume Akhir (V₁)',
    val: rd.overflow ? '>100 <small>mL</small>' : (state.dipped ? `${fmt(rd.readV1, 1)} <small>mL</small>` : `${fmt(rd.readV0, 1)} <small>mL</small>`),
    foot: state.eyeMode === 0 ? 'Dibaca sejajar dasar meniskus' : 'Dipengaruhi sudut pandang mata',
    cls: rd.overflow || state.eyeMode !== 0 ? 'warn' : 'water'
  };
  const s4 = {
    lbl: 'Volume Benda (V₁ − V₀)',
    val: rd.overflow ? 'Meluap' : (state.m2Quiz ? hiddenVal : (state.dipped ? `${fmt(rd.measuredDelta, 1)} <small>mL</small>` : 'Belum dicelup')),
    foot: rd.overflow ? 'Kurangi V₀ terlebih dahulu' : '1 mL = 1 cm³ · batas baca ±0,5 mL',
    cls: rd.overflow ? 'warn' : (state.dipped ? 'accent' : '')
  };
  $('statsGrid').innerHTML = [s1, s2, s3, s4].map((s) => `
    <div class="stat ${s.cls}">
      <div class="stat-label">${s.lbl}</div>
      <div class="stat-value">${s.val}</div>
      <div class="stat-foot">${s.foot}</div>
    </div>
  `).join('');

  $('analysisTitle').textContent = obj.category === 'regular'
    ? 'Perbandingan Ukur Mistar vs. Gelas Ukur'
    : 'Mengukur Benda Tak Beraturan dengan Perpindahan Air';
  $('analysisChips').innerHTML = obj.category === 'regular'
    ? '<span class="chip">Benda beraturan</span><span class="chip water">1 mL = 1 cm³</span><span class="chip">Verifikasi dua metode</span>'
    : '<span class="chip amber">Benda tak beraturan</span><span class="chip water">Metode perpindahan air</span><span class="chip">Meniskus cekung</span>';
  $('analysisCopy').textContent = obj.note;

  const insWarn = rd.overflow || state.eyeMode !== 0;
  $('analysisInsight').className = insWarn ? 'insight warn' : 'insight';
  $('analysisInsight').innerHTML = `<span class="insight-mark">${insWarn ? '!' : 'i'}</span><span>${rd.overflow
    ? 'Air meluap melewati batas 100 mL! Turunkan volume awal V₀ agar kenaikan air terbaca utuh.'
    : (state.eyeMode !== 0
      ? 'Posisi mata miring menyebabkan paralaks pada meniskus cekung. Sejajarkan mata dengan dasar lengkungan air.'
      : 'Selalu baca titik terbawah lengkungan meniskus sejajar mata, dengan syarat benda tenggelam penuh dan tidak larut.')}</span>`;

  $('mathTitle').textContent = 'Perhitungan Volume';
  if (state.m2Quiz) {
    $('mathFormula').innerHTML = 'V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> &nbsp;(1 mL = 1 cm³)';
    $('mathNote').textContent = 'Baca V₀ sebelum dicelupkan dan V₁ setelah benda tenggelam, lalu kurangkan keduanya.';
  } else if (obj.category === 'regular') {
    $('mathFormula').innerHTML = `${obj.formulaText}<br>V<sub>gelas ukur</sub> = V<sub>1</sub> − V<sub>0</sub> = ${state.dipped && !rd.overflow ? `${fmt(rd.readV1, 1)} − ${fmt(rd.v0, 0)} = ${fmt(rd.measuredDelta, 1)} mL` : '(belum dicelupkan)'}`;
    $('mathNote').textContent = 'Karena 1 mL = 1 cm³, hasil mistar dan gelas ukur saling menguatkan bila dibaca tanpa paralaks.';
  } else {
    $('mathFormula').innerHTML = state.dipped && !rd.overflow
      ? `V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> = ${fmt(rd.readV1, 1)} − ${fmt(rd.v0, 0)} = ${fmt(rd.measuredDelta, 1)} mL (${fmt(rd.measuredDelta, 1)} cm³)`
      : `V<sub>benda</sub> = V<sub>1</sub> − V<sub>0</sub> &nbsp;(V<sub>0</sub> = ${fmt(rd.v0, 0)} mL)`;
    $('mathNote').textContent = 'Benda yang tenggelam penuh memindahkan volume air tepat sebesar volumenya sendiri.';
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
      y: baseY - Math.random() * 26,
      r: 2 + Math.random() * 3.5,
      vy: 42 + Math.random() * 38,
      a: 0.75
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
    state.caliperMm = roundToStep(clamp(anim.dragStartVal + dxMm, minMm, 45), state.vernierRes);
    syncUI(); paint();
  } else if (anim.dragging === 'microThimble') {
    const z = hitZones.microThimble;
    const dxMm = (pt.x - anim.dragStartPx) / (z ? z.pxPerMm : 5);
    const minMm = Math.min(25, getM1Obj().trueMm);
    state.microMm = roundToStep(clamp(anim.dragStartVal + dxMm, minMm, 25), 0.01);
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
    state.caliperMm = roundToStep(Math.max(getM1Obj().trueMm, state.caliperMm), state.vernierRes);
    syncUI(); paint();
  });
});

$('caliperSlider').addEventListener('input', (e) => {
  state.caliperMm = Math.max(getM1Obj().trueMm, Number(e.target.value));
  syncUI(); paint();
});
document.querySelectorAll('[data-cal-step]').forEach((b) => {
  b.addEventListener('click', () => {
    const minMm = getM1Obj().trueMm;
    state.caliperMm = roundToStep(clamp(state.caliperMm + Number(b.dataset.calStep), minMm, 45), state.vernierRes);
    syncUI(); paint();
  });
});
$('calClampBtn').addEventListener('click', () => { state.caliperMm = roundToStep(getM1Obj().trueMm, state.vernierRes); syncUI(); paint(); });

$('microSlider').addEventListener('input', (e) => {
  state.microMm = Math.max(Math.min(25, getM1Obj().trueMm), Number(e.target.value));
  syncUI(); paint();
});
document.querySelectorAll('[data-mic-step]').forEach((b) => {
  b.addEventListener('click', () => {
    const minMm = Math.min(25, getM1Obj().trueMm);
    state.microMm = roundToStep(clamp(state.microMm + Number(b.dataset.micStep), minMm, 25), 0.01);
    syncUI(); paint();
  });
});
$('micClampBtn').addEventListener('click', () => { state.microMm = roundToStep(Math.min(25, getM1Obj().trueMm), 0.01); syncUI(); paint(); });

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
    state.m1QuizMsg = 'Masukkan angka pembacaan terlebih dahulu (gunakan titik atau koma, contoh: 23,7).';
    syncUI(); return;
  }
  const rd = computeMode1Reading();
  if (!rd.clamped) {
    state.m1QuizStatus = 'bad';
    state.m1QuizMsg = 'Rahang/poros alat belum menjepit benda! Jepit benda terlebih dahulu sebelum mencatat bacaan.';
    syncUI(); return;
  }
  const tol = rd.nst * 0.6;
  if (Math.abs(val - rd.readingMm) <= tol) {
    state.m1QuizStatus = 'ok';
    state.m1QuizMsg = `Tepat! Pembacaan skala adalah ${fmt(rd.readingMm, rd.dec)} ± ${fmt(rd.unc, rd.dec + 1)} mm.`;
  } else {
    state.m1QuizStatus = 'bad';
    const hint = state.tool === 'caliper'
      ? `Periksa kembali: SU di kiri nol nonius = ${rd.su} mm, lalu cari garis nonius yang paling lurus (garis ke-${rd.snIndex}).`
      : (state.tool === 'micrometer'
        ? `Periksa kembali: skala selubung terbaca ${fmt(rd.sleeveMm, 2)} mm, ditambah garis skala putar sejajar sumbu (${rd.thimbleDiv} × 0,01 mm).`
        : `Periksa selisih tepi kanan dan kiri pada mistar (${rd.endMm} − ${rd.startMm} mm), dan pastikan sudut mata 0°.`);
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
  if (!raw || Number.isNaN(val)) {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = 'Masukkan angka volume benda dalam mL atau cm³ (contoh: 20,0).';
    syncUI(); return;
  }
  if (Math.abs(val - rd.obj.volumeMl) <= 0.8) {
    state.m2QuizStatus = 'ok';
    state.m2QuizMsg = `Benar! Volume benda = V₁ − V₀ = ${fmt(rd.v0 + rd.obj.volumeMl, 1)} − ${rd.v0} = ${fmt(rd.obj.volumeMl, 1)} mL (${fmt(rd.obj.volumeMl, 1)} cm³).`;
  } else {
    state.m2QuizStatus = 'bad';
    state.m2QuizMsg = `Belum tepat (jawabanmu ${fmt(val, 1)} mL). Pastikan mata sejajar dasar meniskus, catat V₀ = ${rd.v0} mL dan V₁ = ${fmt(rd.v0 + rd.obj.volumeMl, 1)} mL, lalu hitung V₁ − V₀.`;
  }
  syncUI();
});

// Top action buttons
$('primaryActionBtn').addEventListener('click', () => {
  if (state.mode === 1) {
    if (state.tool === 'ruler') state.parallaxDeg = 0;
    else if (state.tool === 'caliper') state.caliperMm = roundToStep(getM1Obj().trueMm, state.vernierRes);
    else state.microMm = roundToStep(Math.min(25, getM1Obj().trueMm), 0.01);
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
    state.microMm = 5.78;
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
