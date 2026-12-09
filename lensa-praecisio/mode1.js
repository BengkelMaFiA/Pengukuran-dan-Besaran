'use strict';

(() => {
  const CUTOFF = 150; // 0,15 kg
  const FRUITS = [
    {
      id: 'A', name: 'Mangga A', mass: 149, firm: true,
      cTop: '#8aa83c', cMid: '#c8be38', cBot: '#d9d050', blush: 'rgba(182,190,62,0.35)',
      texture: 'Padat · bisa diiris'
    },
    {
      id: 'B', name: 'Mangga B', mass: 153, firm: true,
      cTop: '#d49d27', cMid: '#eab83a', cBot: '#e38d2b', blush: 'rgba(216,105,40,0.36)',
      texture: 'Padat · bisa diiris'
    },
    {
      id: 'C', name: 'Mangga C', mass: 156, firm: false,
      cTop: '#d97b2c', cMid: '#e59d36', cBot: '#c95335', blush: 'rgba(196,62,48,0.48)',
      texture: 'Terlalu lunak (melesak)'
    }
  ];

  const st = {
    stage: 1, // 1: Uji Massa, 2: Uji Kekerasan
    idx: 0,
    res: 10, // 10 g = 0,01 kg | 1 g = 0,001 kg
    draft: [false, false, false],
    rec1: null, // { picks: [bool,bool,bool], res: 10|1 }
    rec2: null, // { picks: [bool,bool,bool] }
    seen: FRUITS.map(() => ({ r10: false, r1: false, firm: false }))
  };
  st.seen[0].r10 = true;

  const $ = (id) => document.getElementById(id);
  const canvas = $('m1Canvas');
  const ctx = canvas.getContext('2d');
  let dims = { w: 720, h: 460, dpr: 1 };
  let fruitHits = [];
  let pressAnim = 0;
  let rafId = null;

  const roundRead = (m, step) => Math.round(m / step) * step;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fmtKg = (g, d) => `${(g / 1000).toFixed(d).replace('.', ',')} kg`;
  const fmtKgNum = (g, d) => (g / 1000).toFixed(d).replace('.', ',');

  function rr(c, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  function fitTxt(c, txt, x, y, maxW) {
    if (maxW && maxW > 12) c.fillText(txt, x, y, maxW);
    else c.fillText(txt, x, y);
  }

  function classifyMass(read, step) {
    if (read + step / 2 <= CUTOFF) return 'fail';
    if (read - step / 2 >= CUTOFF) return 'pass';
    return 'unsure';
  }

  function listNames(picks) {
    const names = FRUITS.filter((_, i) => picks[i]).map((f) => f.name);
    return names.length ? names.join(', ') : 'Tidak ada';
  }

  function drawMango(c, f, cx, cy, scale, dentAmt) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);

    c.fillStyle = 'rgba(26, 48, 39, 0.14)';
    c.beginPath();
    c.ellipse(0, 39, 25, 6, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#5c4628';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -35);
    c.quadraticCurveTo(3, -43, 8, -45);
    c.stroke();

    c.fillStyle = '#4e7c4d';
    c.beginPath();
    c.moveTo(2, -40);
    c.quadraticCurveTo(16, -48, 22, -37);
    c.quadraticCurveTo(11, -32, 2, -40);
    c.fill();

    const d = dentAmt * 7.5;
    const g = c.createRadialGradient(-9, -12, 4, 2, 2, 44);
    g.addColorStop(0, '#f4ee9c');
    g.addColorStop(0.28, f.cMid);
    g.addColorStop(0.75, f.cTop);
    g.addColorStop(1, f.cBot);

    c.beginPath();
    c.moveTo(0, -36);
    c.bezierCurveTo(22, -35, 31 - d, -14, 26 - d * 1.15, 10);
    c.bezierCurveTo(21, 30, 5, 40, -10, 36);
    c.bezierCurveTo(-28, 31, -30, 6, -24, -14);
    c.bezierCurveTo(-19, -29, -12, -36, 0, -36);
    c.closePath();
    c.fillStyle = g;
    c.fill();

    c.save();
    c.clip();
    const bg = c.createRadialGradient(14, -14, 2, 12, -10, 28);
    bg.addColorStop(0, f.blush);
    bg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = bg;
    c.fillRect(-35, -40, 70, 82);

    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.beginPath();
    c.ellipse(-11, -13, 6, 13, 0.25, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = 'rgba(92, 65, 24, 0.22)';
    for (const [sx, sy] of [[-8, 6], [6, 14], [-3, 22], [11, 2], [-14, 16], [4, -6], [13, 21]]) {
      c.beginPath(); c.arc(sx, sy, 1.1, 0, Math.PI * 2); c.fill();
    }

    if (dentAmt > 0.15) {
      c.strokeStyle = 'rgba(130, 44, 24, 0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(24 - d * 1.1, -6);
      c.quadraticCurveTo(18 - d, 4, 22 - d * 0.9, 14);
      c.stroke();
    }
    c.restore();

    c.strokeStyle = 'rgba(68, 56, 26, 0.45)';
    c.lineWidth = 1.3;
    c.stroke();
    c.restore();
  }

  function paint() {
    const { w, h, dpr } = dims;
    if (!w || !h) return;
    fruitHits = [];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const compact = w < 520;
    const pad = compact ? 12 : 20;
    const isFirmStage = st.stage === 2;

    ctx.fillStyle = '#fafbf7';
    ctx.fillRect(0, 0, w, h);

    // Top laboratory bench for 3 clickable mango trays
    const benchY = Math.round(h * 0.34);
    ctx.fillStyle = '#eff3ec';
    ctx.fillRect(0, 0, w, benchY);
    ctx.strokeStyle = '#d7e2d9';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, benchY); ctx.lineTo(w, benchY); ctx.stroke();

    const gap = compact ? 8 : 14;
    const cardW = (w - pad * 2 - gap * 2) / 3;
    const cardH = benchY - 22;

    FRUITS.forEach((f, i) => {
      const x = pad + i * (cardW + gap);
      const y = 11;
      const active = i === st.idx;
      const picked = st.draft[i];
      const removed = isFirmStage && st.rec1 && st.rec1.picks[i] && !picked;

      rr(ctx, x, y, cardW, cardH, 12);
      ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.68)';
      ctx.fill();
      ctx.strokeStyle = active ? '#2e786c' : (picked ? '#82b6a4' : '#d2ded6');
      ctx.lineWidth = active ? 2.2 : 1.2;
      ctx.stroke();

      const mScale = clamp(Math.min(cardW / 96, (cardH - 28) / 86), 0.54, 0.86);
      drawMango(ctx, f, x + cardW / 2, y + (cardH - 22) * 0.55, mScale, 0);

      // Clean corner approval / removal tag
      if (picked || removed) {
        if (compact) {
          const cx = x + cardW - 13;
          const cy = y + 13;
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fillStyle = picked ? '#2e786c' : '#b4332a';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 10px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(picked ? '✓' : '×', cx, cy + 0.5);
        } else {
          const pw = picked ? 48 : 54;
          const px = x + cardW - pw - 6;
          const py = y + 6;
          rr(ctx, px, py, pw, 18, 9);
          ctx.fillStyle = picked ? '#e6f3ec' : '#fdf1f0';
          ctx.fill();
          ctx.strokeStyle = picked ? '#7eb8a3' : '#e4b7b2';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = picked ? '#1d5950' : '#b4332a';
          ctx.font = '760 9.5px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(picked ? '✓ Kirim' : '× Gugur', px + pw / 2, py + 9.5);
        }
      }

      ctx.fillStyle = active ? '#1d5950' : '#3a534b';
      ctx.font = `${active ? 800 : 680} ${compact ? 11.5 : 13}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(f.name, x + cardW / 2, y + cardH - 7);

      fruitHits.push({ idx: i, x, y, w: cardW, h: cardH });
    });

    // Lower workbench: Digital Balance (kg) + Uncertainty Bar + Stage 2 Firmness Probe
    const cur = FRUITS[st.idx];
    const effRes = isFirmStage ? 1 : st.res;
    const dec = effRes === 10 ? 2 : 3;
    const read = roundRead(cur.mass, effRes);
    const low = read - effRes / 2;
    const high = read + effRes / 2;
    const cls = classifyMass(read, effRes);

    const showSideCard = isFirmStage && w >= 600;
    const scaleCenterX = showSideCard ? w * 0.37 : w * 0.5;
    const panY = benchY + Math.round((h - benchY) * (compact ? 0.36 : 0.41));
    const scaleW = compact
      ? Math.min(w - pad * 2, 296)
      : (showSideCard ? Math.min(w * 0.56, 332) : Math.min(w - pad * 2, 376));
    const scaleX = scaleCenterX - scaleW / 2;

    // Mango on pan
    const panMangoScale = compact ? 0.78 : 1.02;
    const dentAmt = (isFirmStage && !cur.firm) ? pressAnim : 0;
    drawMango(ctx, cur, scaleCenterX, panY - 40 * panMangoScale, panMangoScale, dentAmt);

    // Firmness probe in Stage 2
    if (isFirmStage) {
      const probeTipX = scaleCenterX + 27 * panMangoScale - dentAmt * 6;
      const probeY = panY - 38 * panMangoScale;
      ctx.save();
      ctx.strokeStyle = cur.firm ? '#2e786c' : '#b4332a';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(probeTipX + 42, probeY);
      ctx.lineTo(probeTipX + 6, probeY);
      ctx.stroke();

      ctx.fillStyle = cur.firm ? '#2e786c' : '#b4332a';
      ctx.beginPath();
      ctx.moveTo(probeTipX + 2, probeY);
      ctx.lineTo(probeTipX + 12, probeY - 5);
      ctx.lineTo(probeTipX + 12, probeY + 5);
      ctx.closePath();
      ctx.fill();

      ctx.font = '760 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(cur.firm ? 'Padat' : 'Melesak!', probeTipX + 14, probeY - 9);
      ctx.restore();
    }

    // Stainless pan + stem
    rr(ctx, scaleCenterX - scaleW * 0.42, panY, scaleW * 0.84, 8, 4);
    ctx.fillStyle = '#9aaea5'; ctx.fill();
    ctx.fillStyle = '#6c8078';
    ctx.fillRect(scaleCenterX - 18, panY + 8, 36, 9);

    // Balance body
    const bodyY = panY + 17;
    const bodyH = compact ? 48 : 56;
    const bg = ctx.createLinearGradient(0, bodyY, 0, bodyY + bodyH);
    bg.addColorStop(0, '#223d35');
    bg.addColorStop(1, '#162b25');
    rr(ctx, scaleX, bodyY, scaleW, bodyH, 10);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = '#38584e'; ctx.lineWidth = 1.5; ctx.stroke();

    // LCD inner screen (kg primary readout)
    rr(ctx, scaleX + 12, bodyY + (compact ? 8 : 10), scaleW - 24, bodyH - (compact ? 16 : 20), 6);
    ctx.fillStyle = '#0f201b'; ctx.fill();

    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8db8a5'; ctx.font = '700 10.5px "Segoe UI", sans-serif';
    fitTxt(ctx, effRes === 10 ? 'NERACA 0,01 kg' : 'NERACA 0,001 kg', scaleX + 20, bodyY + bodyH / 2 - 7, scaleW * 0.44);
    ctx.fillStyle = '#6f9c88'; ctx.font = '600 10px "Segoe UI", sans-serif';
    fitTxt(ctx, `= ${read} g`, scaleX + 20, bodyY + bodyH / 2 + 8, scaleW * 0.44);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#dff7d7';
    ctx.font = `700 ${compact ? 19 : 23}px Consolas, "Courier New", monospace`;
    fitTxt(ctx, fmtKg(read, dec), scaleX + scaleW - 20, bodyY + bodyH / 2 + 1, scaleW * 0.5);

    // Uncertainty interval bar directly below scale body
    const barY = bodyY + bodyH + (compact ? 25 : 29);
    const barW = scaleW - 12;
    const barX = scaleX + 6;
    const minG = 142, maxG = 162;
    const gToX = (g) => barX + clamp((g - minG) / (maxG - minG), 0, 1) * barW;

    rr(ctx, barX, barY, barW, 10, 5);
    ctx.fillStyle = '#dde6df'; ctx.fill();

    const xLo = gToX(low), xHi = gToX(high);
    const intColor = cls === 'pass' ? '#2e786c' : (cls === 'fail' ? '#b4332a' : '#c6832f');
    rr(ctx, xLo, barY, Math.max(6, xHi - xLo), 10, 4);
    ctx.fillStyle = intColor; ctx.fill();

    const cutX = gToX(CUTOFF);
    ctx.strokeStyle = '#1f332e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cutX, barY - 7); ctx.lineTo(cutX, barY + 17); ctx.stroke();

    ctx.fillStyle = '#243a34'; ctx.font = '760 10.5px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(effRes === 10 ? 'Batas 0,15 kg' : 'Batas 0,150 kg', cutX, barY - 9);

    ctx.fillStyle = '#536961'; ctx.font = '650 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const endDec = effRes === 10 ? 3 : 4;
    const rangeTxt = `Rentang baca: ${fmtKgNum(low, endDec)} – ${fmtKg(high, endDec)}`;
    fitTxt(ctx, rangeTxt, scaleCenterX, barY + (compact ? 15 : 19), scaleW + 14);

    // Stage 2 side inspection card on desktop
    if (showSideCard) {
      const cardX = scaleX + scaleW + 22;
      const cw = w - cardX - pad;
      const cy = benchY + 18;
      const ch = h - cy - 16;
      if (cw >= 160) {
        rr(ctx, cardX, cy, cw, ch, 12);
        ctx.fillStyle = cur.firm ? '#f3faf6' : '#fdf3f2';
        ctx.fill();
        ctx.strokeStyle = cur.firm ? '#b6d8c7' : '#e4b7b2';
        ctx.lineWidth = 1.4; ctx.stroke();

        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillStyle = cur.firm ? '#1d5950' : '#962720';
        ctx.font = '800 10.5px "Segoe UI", sans-serif';
        fitTxt(ctx, 'KRITERIA TAMBAHAN', cardX + 13, cy + 14, cw - 26);

        const massOk = cur.mass >= CUTOFF;
        const rows = [
          ['Uji tekan (kekerasan)', cur.firm ? 'Padat · bisa diiris' : 'Terlalu lunak!', cur.firm ? '#1c6355' : '#b4332a'],
          ['Massa (0,001 kg)', `${fmtKg(cur.mass, 3)} (${massOk ? 'Lolos' : 'Gugur'})`, massOk ? '#1c6355' : '#b4332a'],
          ['Status akhir', massOk && cur.firm ? 'Layak dikirim' : 'Tidak layak', massOk && cur.firm ? '#1c6355' : '#b4332a']
        ];
        rows.forEach(([k, v, col], idx) => {
          const ry = cy + 44 + idx * 48;
          ctx.fillStyle = '#62776f'; ctx.font = '650 10.5px "Segoe UI", sans-serif';
          fitTxt(ctx, k, cardX + 13, ry, cw - 26);
          ctx.fillStyle = col; ctx.font = '760 12.5px "Segoe UI", sans-serif';
          fitTxt(ctx, v, cardX + 13, ry + 16, cw - 26);
        });

        ctx.fillStyle = '#5c726a'; ctx.font = '600 10.5px "Segoe UI", sans-serif';
        fitTxt(ctx, 'Kekerasan tidak terbaca neraca.', cardX + 13, cy + ch - 24, cw - 26);
      }
    }
  }

  function animatePress() {
    rafId = null;
    const target = st.stage === 2 ? 1 : 0;
    if (Math.abs(target - pressAnim) > 0.02) {
      pressAnim += (target - pressAnim) * 0.22;
      paint();
      rafId = requestAnimationFrame(animatePress);
    } else {
      pressAnim = target;
      paint();
    }
  }

  function triggerAnim() {
    if (rafId === null) rafId = requestAnimationFrame(animatePress);
  }

  function markSeen() {
    const s = st.seen[st.idx];
    if (st.stage === 2) {
      s.r1 = true;
      s.firm = true;
    } else if (st.res === 10) {
      s.r10 = true;
    } else {
      s.r1 = true;
    }
  }

  function renderComparison() {
    const card = $('m1CompareCard');
    if (!st.rec1) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const beforeNames = listNames(st.rec1.picks);
    $('m1BeforeVal').textContent = beforeNames;
    $('m1BeforeMeta').textContent = st.rec1.res === 10
      ? 'Dicatat saat neraca 0,01 kg'
      : 'Dicatat saat neraca 0,001 kg';

    const badge = $('m1DeltaBadge');
    badge.className = 'badge';

    if (!st.rec2) {
      $('m1AfterVal').textContent = 'Belum dicatat';
      $('m1AfterMeta').textContent = 'Uji kekerasan tiap mangga, lalu catat keputusan akhir.';
      badge.classList.add('amber');
      badge.textContent = 'Menunggu Tahap 2';
      $('m1CompareNote').textContent = 'Periksa kembali mangga yang kamu setujui di Tahap 1 setelah syarat daging padat ditambahkan.';
      return;
    }

    const afterNames = listNames(st.rec2.picks);
    $('m1AfterVal').textContent = afterNames;
    $('m1AfterMeta').textContent = 'Berdasarkan massa ≥ 0,150 kg & daging padat';

    const removed = FRUITS.filter((_, i) => st.rec1.picks[i] && !st.rec2.picks[i]).map((f) => f.id);
    const added = FRUITS.filter((_, i) => !st.rec1.picks[i] && st.rec2.picks[i]).map((f) => f.id);

    if (removed.length && added.length) {
      badge.classList.add('amber');
      badge.textContent = `Mangga ${removed.join(', ')} dihilangkan · ${added.join(', ')} ditambah`;
    } else if (removed.length) {
      badge.classList.add('no');
      badge.textContent = `Mangga ${removed.join(', ')} dihilangkan`;
    } else if (added.length) {
      badge.classList.add('ok');
      badge.textContent = `Mangga ${added.join(', ')} ditambahkan`;
    } else {
      badge.classList.add('amber');
      badge.textContent = 'Pilihan tidak berubah';
    }

    const exactRight = !st.rec2.picks[0] && st.rec2.picks[1] && !st.rec2.picks[2];
    if (exactRight && removed.includes('C')) {
      $('m1CompareNote').textContent = 'Keputusan berkembang setelah kriteria kekerasan ditambahkan: Mangga C lolos batas 0,150 kg tetapi gugur karena terlalu lunak, sehingga hanya Mangga B yang layak dikirim.';
    } else if (exactRight) {
      $('m1CompareNote').textContent = 'Sesuai bukti: hanya Mangga B (0,153 kg dan padat) yang memenuhi batas massa sekaligus cukup padat untuk diiris.';
    } else if (st.rec2.picks[2]) {
      $('m1CompareNote').textContent = 'Periksa kembali Mangga C: massanya 0,156 kg lolos batas, tetapi dagingnya melesak (terlalu lunak untuk diiris).';
    } else if (st.rec2.picks[0]) {
      $('m1CompareNote').textContent = 'Periksa kembali Mangga A: dagingnya padat, tetapi massanya 0,149 kg berada di bawah batas 0,150 kg.';
    } else {
      $('m1CompareNote').textContent = 'Periksa kembali Mangga B: massanya 0,153 kg ≥ 0,150 kg dan dagingnya cukup padat untuk diiris.';
    }
  }

  function syncUI() {
    markSeen();
    const isFirm = st.stage === 2;
    const effRes = isFirm ? 1 : st.res;
    const dec = effRes === 10 ? 2 : 3;
    const cur = FRUITS[st.idx];
    const read = roundRead(cur.mass, effRes);
    const cls = classifyMass(read, effRes);

    // Stage indicator pills
    const s1Btn = $('m1Step1Btn');
    const s2Btn = $('m1Step2Btn');
    s1Btn.setAttribute('aria-selected', String(!isFirm));
    s1Btn.textContent = st.rec1 ? '1. Uji Massa ✓' : '1. Uji Massa';
    s2Btn.disabled = !st.rec1;
    s2Btn.setAttribute('aria-selected', String(isFirm));
    s2Btn.textContent = st.rec2 ? '2. Uji Kekerasan ✓' : '2. Uji Kekerasan';

    // Goal banner & contextual controls
    const goal = $('m1GoalBanner');
    goal.classList.toggle('is-stage2', isFirm);
    goal.innerHTML = isFirm
      ? '<strong>Syarat tambahan dapur:</strong> massa minimal <strong>0,150 kg</strong> dan daging <strong>cukup padat</strong> untuk diiris.'
      : '<strong>Syarat dapur:</strong> massa minimal <strong>0,15 kg</strong>.';

    $('m1MassCtrl').classList.toggle('hidden', isFirm);
    $('m1FirmInfo').classList.toggle('hidden', !isFirm);
    $('m1CanvasHint').textContent = isFirm
      ? 'Klik mangga A, B, atau C pada gambar untuk melihat hasil uji tekan.'
      : 'Klik mangga A, B, atau C pada gambar untuk menimbangnya.';

    document.querySelectorAll('#panelMode1 [data-res]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.res) === st.res));
    });
    $('m1ResNote').textContent = st.res === 10
      ? 'Rentang baca ±0,005 kg — uji tiap mangga terhadap batas 0,15 kg.'
      : 'Rentang baca ±0,0005 kg — bacaan terhadap batas 0,150 kg kini jelas.';

    // Status pill & live observation box
    const pill = $('m1StatusPill');
    const card = $('m1LiveCard');
    pill.classList.remove('is-amber', 'is-warn');
    card.classList.remove('is-amber', 'is-warn');
    $('m1LiveKicker').textContent = `${cur.name.toUpperCase()} · ${fmtKg(read, dec)}`;

    if (!isFirm) {
      if (cls === 'unsure') {
        pill.classList.add('is-amber');
        card.classList.add('is-amber');
        pill.textContent = `${cur.name} · Belum jelas`;
        $('m1LiveVerdict').textContent = 'Belum bisa dipastikan (0,145–0,155 kg)';
        $('m1LiveCopy').textContent = 'Bacaan 0,15 kg melintasi batas. Ganti ke ketelitian 0,001 kg.';
      } else if (cls === 'fail') {
        pill.classList.add('is-warn');
        card.classList.add('is-warn');
        pill.textContent = `${cur.name} · Gugur massa`;
        $('m1LiveVerdict').textContent = 'Di bawah batas (< 0,150 kg)';
        $('m1LiveCopy').textContent = 'Massa tidak memenuhi syarat minimal dapur.';
      } else {
        pill.textContent = `${cur.name} · Lolos massa`;
        $('m1LiveVerdict').textContent = 'Memenuhi batas massa';
        $('m1LiveCopy').textContent = effRes === 10
          ? 'Seluruh rentang di atas 0,15 kg. Cek pula A & B dengan 0,001 kg.'
          : 'Dari sisi massa, buah ini layak masuk daftar kirim.';
      }
    } else if (cur.mass < CUTOFF) {
      pill.classList.add('is-warn');
      card.classList.add('is-warn');
      pill.textContent = `${cur.name} · Gugur massa`;
      $('m1LiveVerdict').textContent = 'Padat, tetapi massa < 0,150 kg';
      $('m1LiveCopy').textContent = 'Daging cukup padat, namun tetap gugur karena massanya 0,149 kg.';
    } else if (cur.firm) {
      pill.textContent = `${cur.name} · Layak kirim`;
      $('m1LiveVerdict').textContent = '✓ Lolos massa & daging padat';
      $('m1LiveCopy').textContent = 'Memenuhi kedua syarat: 0,153 kg dan utuh saat diiris.';
    } else {
      pill.classList.add('is-warn');
      card.classList.add('is-warn');
      pill.textContent = `${cur.name} · Terlalu lunak`;
      $('m1LiveVerdict').textContent = '✕ Gugur — daging terlalu lunak';
      $('m1LiveCopy').textContent = 'Massa 0,156 kg lolos, tetapi melesak saat ditekan. Hilangkan dari daftar kirim.';
    }

    // Approval pick buttons & record CTA
    $('m1PickLabel').textContent = isFirm
      ? 'Perbarui mangga disetujui kirim'
      : 'Pilih mangga disetujui kirim (Massa saja)';

    document.querySelectorAll('#panelMode1 [data-pick]').forEach((b) => {
      const i = Number(b.dataset.pick);
      b.setAttribute('aria-pressed', String(st.draft[i]));
    });

    const anyPicked = st.draft.some(Boolean);
    const recBtn = $('m1RecordBtn');
    recBtn.disabled = !anyPicked;
    if (!isFirm) {
      recBtn.textContent = st.rec1 ? 'Perbarui & Lanjut Uji Kekerasan →' : 'Setujui & Catat Tahap 1 →';
      $('m1RecordHint').textContent = !anyPicked
        ? 'Centang mangga yang disetujui untuk mencatat keputusan Tahap 1.'
        : (st.res === 10 && !st.seen.some((s) => s.r1)
          ? 'Tip: coba ketelitian 0,001 kg dulu agar A & B jelas.'
          : `Siap dicatat: ${listNames(st.draft)}.`);
    } else {
      recBtn.textContent = st.rec2 ? 'Perbarui Keputusan Akhir' : 'Catat Keputusan Akhir';
      $('m1RecordHint').textContent = !anyPicked
        ? 'Centang minimal 1 mangga untuk mencatat keputusan akhir.'
        : `Pilihan akhir: ${listNames(st.draft)}.`;
    }

    // Comparison card
    renderComparison();

    // 3-Mango compact data strip (clickable to focus mango)
    $('m1SummaryGrid').innerHTML = FRUITS.map((f, i) => {
      const s = st.seen[i];
      const v10 = s.r10 ? fmtKg(roundRead(f.mass, 10), 2) : '—';
      const v1 = s.r1 ? fmtKg(f.mass, 3) : '—';
      const vTex = s.firm ? (f.firm ? 'Padat' : 'Terlalu lunak') : '—';

      let badgeTxt = 'Belum diuji';
      let badgeCls = '';
      if (st.rec2) {
        if (st.rec2.picks[i]) { badgeTxt = '✓ Disetujui akhir'; badgeCls = 'ok'; }
        else if (st.rec1 && st.rec1.picks[i]) { badgeTxt = 'Dihilangkan'; badgeCls = 'no'; }
        else { badgeTxt = 'Tidak dikirim'; badgeCls = ''; }
      } else if (st.rec1) {
        if (s.firm && !f.firm) { badgeTxt = 'Terlalu lunak'; badgeCls = 'no'; }
        else if (st.rec1.picks[i]) { badgeTxt = 'Tahap 1: Kirim'; badgeCls = 'ok'; }
        else { badgeTxt = 'Tahap 1: Tidak'; badgeCls = ''; }
      } else if (s.r1) {
        badgeTxt = f.mass >= CUTOFF ? 'Lolos massa' : 'Gugur massa';
        badgeCls = f.mass >= CUTOFF ? 'ok' : 'no';
      } else if (s.r10) {
        const c10 = classifyMass(roundRead(f.mass, 10), 10);
        badgeTxt = c10 === 'pass' ? 'Lolos massa' : 'Belum jelas';
        badgeCls = c10 === 'pass' ? 'ok' : 'amber';
      }

      const metaItems = [`<span>0,01 kg: <b>${v10}</b></span>`, `<span>0,001 kg: <b>${v1}</b></span>`];
      if (st.stage === 2 || st.rec2) metaItems.push(`<span>Kekerasan: <b>${vTex}</b></span>`);

      return `
        <div class="mango-card ${i === st.idx ? 'active' : ''}" data-card-fruit="${i}">
          <div class="mango-card-top">
            <strong>${f.name}</strong>
            <span class="badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <div class="mango-meta">${metaItems.join('')}</div>
        </div>
      `;
    }).join('');

    $('m1Takeaway').innerHTML = st.rec2
      ? 'Ketelitian alat menentukan kepastian angka ukur, tetapi keputusan tetap bergantung pada <strong>kriteria yang dipilih</strong>—neraca hanya mengukur massa dan memangkas (<em>praecisio</em>) kekerasan buah.'
      : 'Alat ukur selalu selektif (<em>praecisio</em> = memangkas): neraca hanya melaporkan massa sesuai ketelitiannya dan tidak melihat sifat fisik lain.';
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dims = { w: r.width, h: r.height, dpr };
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    paint();
  }

  function selectFruit(i) {
    st.idx = i;
    if (st.stage === 2) pressAnim = 0;
    syncUI();
    triggerAnim();
  }

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const hit = fruitHits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (hit) selectFruit(hit.idx);
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const hover = fruitHits.some((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { selectFruit((st.idx + 1) % FRUITS.length); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { selectFruit((st.idx + FRUITS.length - 1) % FRUITS.length); e.preventDefault(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') { selectFruit(Number(e.key) - 1); }
  });

  $('m1SummaryGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-card-fruit]');
    if (card) selectFruit(Number(card.dataset.cardFruit));
  });

  document.querySelectorAll('#panelMode1 [data-res]').forEach((b) => {
    b.addEventListener('click', () => {
      st.res = Number(b.dataset.res);
      syncUI();
      paint();
    });
  });

  document.querySelectorAll('#panelMode1 [data-pick]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.pick);
      st.draft[i] = !st.draft[i];
      st.idx = i;
      if (st.stage === 2) pressAnim = 0;
      syncUI();
      triggerAnim();
    });
  });

  $('m1RecordBtn').addEventListener('click', () => {
    if (!st.draft.some(Boolean)) return;
    if (st.stage === 1) {
      st.rec1 = { picks: [...st.draft], res: st.res };
      st.rec2 = null;
      st.stage = 2;
      st.res = 1;
      st.draft = [...st.rec1.picks];
      // Focus first approved mango so student immediately inspects it
      const firstApproved = st.draft.indexOf(true);
      if (firstApproved >= 0 && !st.draft[st.idx]) st.idx = firstApproved;
      pressAnim = 0;
      syncUI();
      triggerAnim();
    } else {
      st.rec2 = { picks: [...st.draft] };
      syncUI();
      paint();
      $('m1CompareCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  $('m1Step1Btn').addEventListener('click', () => {
    if (st.stage === 1) return;
    st.stage = 1;
    if (st.rec1) {
      st.draft = [...st.rec1.picks];
      st.res = st.rec1.res;
    }
    pressAnim = 0;
    syncUI();
    paint();
  });

  $('m1Step2Btn').addEventListener('click', () => {
    if (!st.rec1 || st.stage === 2) return;
    st.stage = 2;
    st.res = 1;
    st.draft = st.rec2 ? [...st.rec2.picks] : [...st.rec1.picks];
    pressAnim = 0;
    syncUI();
    triggerAnim();
  });

  $('m1ResetBtn').addEventListener('click', () => {
    st.stage = 1;
    st.idx = 0;
    st.res = 10;
    st.draft = [false, false, false];
    st.rec1 = null;
    st.rec2 = null;
    st.seen.forEach((s) => { s.r10 = false; s.r1 = false; s.firm = false; });
    st.seen[0].r10 = true;
    pressAnim = 0;
    syncUI();
    paint();
  });

  new ResizeObserver(resize).observe(canvas);
  window.Sim1Mode1Resize = resize;
  syncUI();
  resize();
})();
