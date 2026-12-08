'use strict';

(() => {
  const CUTOFF = 150;
  const FRUITS = [
    {
      id: 'A', name: 'Mangga A', mass: 149, firm: true,
      cTop: '#8aa83c', cMid: '#c8be38', cBot: '#d9d050', blush: 'rgba(182,190,62,0.35)',
      colour: 'Hijau kekuningan', aroma: 'Samar',
      texture: 'Padat (bisa diiris)'
    },
    {
      id: 'B', name: 'Mangga B', mass: 153, firm: true,
      cTop: '#d49d27', cMid: '#eab83a', cBot: '#e38d2b', blush: 'rgba(216,105,40,0.36)',
      colour: 'Kuning keemasan', aroma: 'Manis dan jelas',
      texture: 'Padat (bisa diiris)'
    },
    {
      id: 'C', name: 'Mangga C', mass: 156, firm: false,
      cTop: '#d97b2c', cMid: '#e59d36', cBot: '#c95335', blush: 'rgba(196,62,48,0.48)',
      colour: 'Kuning kemerahan', aroma: 'Manis dan jelas',
      texture: 'Terlalu lunak (hancur saat diiris)'
    }
  ];

  const st = {
    idx: 0,
    res: 10, // 10 or 1
    inspect: false,
    seen: FRUITS.map(() => ({ r10: false, r1: false, inspect: false }))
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
  const fmtNum = (n, d = 1) => Number(n).toFixed(d).replace('.', ',');
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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

  function drawMango(c, f, cx, cy, scale, dentAmt) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);

    // Soft contact shadow
    c.fillStyle = 'rgba(26, 48, 39, 0.14)';
    c.beginPath();
    c.ellipse(0, 39, 25, 6, 0, 0, Math.PI * 2);
    c.fill();

    // Stem
    c.strokeStyle = '#5c4628';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -35);
    c.quadraticCurveTo(3, -43, 8, -45);
    c.stroke();

    // Small leaf accent
    c.fillStyle = '#4e7c4d';
    c.beginPath();
    c.moveTo(2, -40);
    c.quadraticCurveTo(16, -48, 22, -37);
    c.quadraticCurveTo(11, -32, 2, -40);
    c.fill();

    // Mango silhouette (asymmetric organic curve, with optional soft indentation on right side)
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

    // Warm blush gradient near top/side
    c.save();
    c.clip();
    const bg = c.createRadialGradient(14, -14, 2, 12, -10, 28);
    bg.addColorStop(0, f.blush);
    bg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = bg;
    c.fillRect(-35, -40, 70, 82);

    // Subtle specular highlight
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.beginPath();
    c.ellipse(-11, -13, 6, 13, 0.25, 0, Math.PI * 2);
    c.fill();

    // Tiny botanical lenticel speckles
    c.fillStyle = 'rgba(92, 65, 24, 0.22)';
    for (const [sx, sy] of [[-8, 6], [6, 14], [-3, 22], [11, 2], [-14, 16], [4, -6], [13, 21]]) {
      c.beginPath(); c.arc(sx, sy, 1.1, 0, Math.PI * 2); c.fill();
    }

    // Visual bruise/dent crease when soft mango is pressed
    if (dentAmt > 0.15) {
      c.strokeStyle = 'rgba(130, 44, 24, 0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(24 - d * 1.1, -6);
      c.quadraticCurveTo(18 - d, 4, 22 - d * 0.9, 14);
      c.stroke();
    }
    c.restore();

    // Clean outline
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
    ctx.fillStyle = '#fafbf7';
    ctx.fillRect(0, 0, w, h);

    // Soft laboratory bench horizon
    const benchY = Math.round(h * 0.34);
    ctx.fillStyle = '#eff3ec';
    ctx.fillRect(0, 0, w, benchY);
    ctx.strokeStyle = '#d7e2d9';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, benchY); ctx.lineTo(w, benchY); ctx.stroke();

    // Top row: 3 clickable mango trays
    const gap = compact ? 8 : 14;
    const cardW = (w - pad * 2 - gap * 2) / 3;
    const cardH = benchY - 22;
    FRUITS.forEach((f, i) => {
      const x = pad + i * (cardW + gap);
      const y = 11;
      const active = i === st.idx;
      rr(ctx, x, y, cardW, cardH, 12);
      ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.68)';
      ctx.fill();
      ctx.strokeStyle = active ? '#2e786c' : '#d2ded6';
      ctx.lineWidth = active ? 2.2 : 1.1;
      ctx.stroke();

      const mScale = clamp(Math.min(cardW / 96, (cardH - 28) / 86), 0.55, 0.88);
      drawMango(ctx, f, x + cardW / 2, y + (cardH - 22) * 0.54, mScale, 0);

      ctx.fillStyle = active ? '#1d5950' : '#3a534b';
      ctx.font = `${active ? 800 : 680} ${compact ? 11.5 : 13}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(f.name, x + cardW / 2, y + cardH - 7);

      fruitHits.push({ idx: i, x, y, w: cardW, h: cardH });
    });

    // Lower workbench: Digital Balance + Uncertainty Range + Optional Firmness Probe
    const cur = FRUITS[st.idx];
    const read = roundRead(cur.mass, st.res);
    const low = read - st.res / 2;
    const high = read + st.res / 2;
    const cls = classifyMass(read, st.res);

    const scaleCenterX = st.inspect && !compact ? w * 0.37 : w * 0.5;
    const panY = benchY + Math.round((h - benchY) * 0.41);
    const scaleW = compact ? Math.min(w - pad * 2, 290) : (st.inspect ? Math.min(w * 0.56, 330) : Math.min(w - pad * 2, 370));
    const scaleX = scaleCenterX - scaleW / 2;

    // Mango sitting on balance pan
    const panMangoScale = compact ? 0.86 : 1.04;
    const dentAmt = (st.inspect && !cur.firm) ? pressAnim : 0;
    drawMango(ctx, cur, scaleCenterX, panY - 40 * panMangoScale, panMangoScale, dentAmt);

    // Physical finger/probe test indicator when Lensa Non-Massa is ON
    if (st.inspect) {
      const probeTipX = scaleCenterX + 27 * panMangoScale - dentAmt * 6;
      const probeY = panY - 38 * panMangoScale;
      ctx.save();
      ctx.strokeStyle = cur.firm ? '#2e786c' : '#b4332a';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      // Probe rod pushing gently from right
      ctx.beginPath();
      ctx.moveTo(probeTipX + 42, probeY);
      ctx.lineTo(probeTipX + 6, probeY);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = cur.firm ? '#2e786c' : '#b4332a';
      ctx.beginPath();
      ctx.moveTo(probeTipX + 2, probeY);
      ctx.lineTo(probeTipX + 12, probeY - 5);
      ctx.lineTo(probeTipX + 12, probeY + 5);
      ctx.closePath();
      ctx.fill();
      // Resistance arc or dent cue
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
    const bodyH = 56;
    const bg = ctx.createLinearGradient(0, bodyY, 0, bodyY + bodyH);
    bg.addColorStop(0, '#223d35');
    bg.addColorStop(1, '#162b25');
    rr(ctx, scaleX, bodyY, scaleW, bodyH, 10);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = '#38584e'; ctx.lineWidth = 1.5; ctx.stroke();

    // LCD inner screen
    rr(ctx, scaleX + 12, bodyY + 10, scaleW - 24, bodyH - 20, 6);
    ctx.fillStyle = '#0f201b'; ctx.fill();

    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8db8a5'; ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.fillText(`NERACA ${st.res} g`, scaleX + 22, bodyY + bodyH / 2 - 7);
    ctx.fillStyle = '#6f9c88'; ctx.font = '600 10.5px "Segoe UI", sans-serif';
    ctx.fillText(`= ${fmtNum(read / 1000, st.res === 10 ? 2 : 3)} kg`, scaleX + 22, bodyY + bodyH / 2 + 9);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#dff7d7';
    ctx.font = `700 ${compact ? 22 : 26}px Consolas, "Courier New", monospace`;
    ctx.fillText(`${read} g`, scaleX + scaleW - 22, bodyY + bodyH / 2 + 1);

    // Uncertainty interval bar directly below scale body (generous clearance below LCD)
    const barY = bodyY + bodyH + 29;
    const barW = scaleW - 12;
    const barX = scaleX + 6;
    const minG = 142, maxG = 162;
    const gToX = (g) => barX + clamp((g - minG) / (maxG - minG), 0, 1) * barW;

    // Axis rail
    rr(ctx, barX, barY, barW, 10, 5);
    ctx.fillStyle = '#dde6df'; ctx.fill();

    // Uncertainty interval highlight
    const xLo = gToX(low), xHi = gToX(high);
    const intColor = cls === 'pass' ? '#2e786c' : (cls === 'fail' ? '#b4332a' : '#c6832f');
    rr(ctx, xLo, barY, Math.max(6, xHi - xLo), 10, 4);
    ctx.fillStyle = intColor; ctx.fill();

    // 150 g threshold vertical marker
    const cutX = gToX(CUTOFF);
    ctx.strokeStyle = '#1f332e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cutX, barY - 7); ctx.lineTo(cutX, barY + 17); ctx.stroke();

    // Axis labels (guaranteed clear separation)
    ctx.fillStyle = '#243a34'; ctx.font = '760 10.5px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText('Batas 150 g', cutX, barY - 9);

    ctx.fillStyle = '#536961'; ctx.font = '650 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const rangeTxt = `Rentang massa mungkin: ${fmtNum(low, st.res === 1 ? 1 : 0)} g – ${fmtNum(high, st.res === 1 ? 1 : 0)} g`;
    fitTxt(ctx, rangeTxt, scaleCenterX, barY + 20, scaleW + 10);

    // Side Non-Mass Physical Inspection Card (when Lensa Non-Massa is ON on desktop)
    if (st.inspect && !compact) {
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
        fitTxt(ctx, 'SIFAT DI LUAR NERACA', cardX + 13, cy + 12, cw - 26);

        const rows = [
          ['Kekencangan', cur.firm ? 'Padat · bisa diiris' : 'Terlalu lunak!', cur.firm ? '#1c6355' : '#b4332a'],
          ['Warna kulit', cur.colour, '#3a524b'],
          ['Aroma buah', cur.aroma, '#3a524b']
        ];
        rows.forEach(([k, v, col], idx) => {
          const ry = cy + 38 + idx * 46;
          ctx.fillStyle = '#62776f'; ctx.font = '650 10.5px "Segoe UI", sans-serif';
          ctx.fillText(k, cardX + 13, ry);
          ctx.fillStyle = col; ctx.font = '760 12.5px "Segoe UI", sans-serif';
          fitTxt(ctx, v, cardX + 13, ry + 15, cw - 26);
        });

        // Bottom note
        ctx.fillStyle = '#5c726a'; ctx.font = '600 10.5px "Segoe UI", sans-serif';
        fitTxt(ctx, 'Neraca tidak melihat tekstur buah.', cardX + 13, cy + ch - 24, cw - 26);
      }
    }
  }

  function animatePress() {
    rafId = null;
    const target = st.inspect ? 1 : 0;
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
    if (st.res === 10) s.r10 = true;
    else s.r1 = true;
    if (st.inspect) s.inspect = true;
  }

  function syncUI() {
    markSeen();
    const cur = FRUITS[st.idx];
    const read = roundRead(cur.mass, st.res);
    const cls = classifyMass(read, st.res);

    document.querySelectorAll('#panelMode1 [data-fruit]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.fruit) === st.idx));
    });
    document.querySelectorAll('#panelMode1 [data-res]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.res) === st.res));
    });
    $('m1ResNote').textContent = st.res === 10
      ? 'Neraca 10 g memiliki rentang ketidakpastian ±5 g.'
      : 'Neraca 1 g mempersempit rentang baca menjadi ±0,5 g.';

    const ib = $('m1InspectBtn');
    ib.setAttribute('aria-pressed', String(st.inspect));
    $('m1InspectLabel').textContent = st.inspect ? 'Uji Tekan Aktif (Klik untuk Tutup)' : 'Uji Tekan & Mutu Buah';

    // Status pill & live card
    const pill = $('m1StatusPill');
    const card = $('m1LiveCard');
    pill.classList.remove('is-amber', 'is-warn');
    card.classList.remove('is-amber', 'is-warn');

    if (cls === 'unsure') {
      pill.classList.add('is-amber');
      card.classList.add('is-amber');
      pill.textContent = `${cur.name} · Belum pasti`;
      $('m1LiveVerdict').textContent = 'Belum bisa dipastikan (145–155 g)';
      $('m1LiveCopy').textContent = 'Bacaan 150 g pada neraca 10 g melintasi batas 150 g. Pindah ke neraca Teliti (1 g) untuk memastikan massanya.';
    } else if (cls === 'fail') {
      pill.classList.add('is-warn');
      card.classList.add('is-warn');
      pill.textContent = `${cur.name} · Di bawah batas`;
      $('m1LiveVerdict').textContent = `Jangan kirim (${read} g < 150 g)`;
      $('m1LiveCopy').textContent = 'Seluruh rentang baca berada di bawah 150 g. Mangga ini tidak memenuhi syarat massa pesanan.';
    } else if (!st.inspect) {
      pill.textContent = `${cur.name} · Lolos massa`;
      $('m1LiveVerdict').textContent = `Lolos massa (${read} g ≥ 150 g)`;
      $('m1LiveCopy').textContent = 'Dari neraca saja buah ini tampak layak. Aktifkan Uji Tekan untuk memastikan dagingnya cukup padat untuk diiris!';
    } else if (cur.firm) {
      pill.textContent = `${cur.name} · Layak kirim`;
      $('m1LiveVerdict').textContent = '✓ Layak dikirim ke dapur';
      $('m1LiveCopy').textContent = `Massa ${read} g ≥ 150 g dan daging padat (${cur.colour.toLowerCase()}, aroma ${cur.aroma.toLowerCase()}).`;
    } else {
      pill.classList.add('is-warn');
      card.classList.add('is-warn');
      pill.textContent = `${cur.name} · Terlalu lunak`;
      $('m1LiveVerdict').textContent = '✕ Tolak — daging terlalu lunak';
      $('m1LiveCopy').textContent = `Massa ${read} g paling berat, namun uji tekan membuktikan daging terlalu lunak (${cur.colour.toLowerCase()}, aroma ${cur.aroma.toLowerCase()}). Sifat ini dipangkas neraca!`;
    }

    // 3-Mango auto-updating comparison strip
    $('m1SummaryGrid').innerHTML = FRUITS.map((f, i) => {
      const s = st.seen[i];
      const v10 = s.r10 ? `${roundRead(f.mass, 10)} g` : '—';
      const v1 = s.r1 ? `${f.mass} g` : '—';
      const vTex = s.inspect ? (f.firm ? 'Padat' : 'Terlalu lunak') : 'Belum diuji';
      let badgeTxt = 'Belum diuji', badgeCls = '';
      if (s.r1 && f.mass < CUTOFF) { badgeTxt = 'Tolak (< 150 g)'; badgeCls = 'no'; }
      else if (s.inspect && !f.firm) { badgeTxt = 'Tolak (Lunak)'; badgeCls = 'no'; }
      else if (s.r1 && s.inspect && f.mass >= CUTOFF && f.firm) { badgeTxt = '✓ Layak kirim'; badgeCls = 'ok'; }
      else if (s.r1 || s.r10) { badgeTxt = 'Perlu uji lanjut'; badgeCls = 'amber'; }

      return `
        <div class="mango-card ${i === st.idx ? 'active' : ''}">
          <div class="mango-card-top">
            <strong>${f.name}</strong>
            <span class="badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <div class="mango-meta">
            <span>10 g: <b>${v10}</b></span>
            <span>1 g: <b>${v1}</b></span>
            <span>Tekstur: <b>${vTex}</b></span>
          </div>
        </div>
      `;
    }).join('');

    const allChecked = st.seen.every((s) => s.r1 && s.inspect);
    $('m1Takeaway').innerHTML = allChecked
      ? 'Kamu sudah membuktikan dua hal sekaligus: <strong>(1) ketelitian alat</strong> menentukan apakah bacaan di dekat batas dapat dipastikan (A gugur di 1 g), dan <strong>(2) <em>praecisio</em></strong> berarti neraca hanya menangkap massa sambil memangkas kekencangan buah—sehingga hanya <strong>Mangga B</strong> yang layak dikirim.'
      : 'Mengukur selalu bersifat selektif (<em>praecisio</em> = memangkas): neraca hanya melaporkan massa sesuai ketelitiannya dan membuang sifat lain seperti warna, aroma, dan kekencangan. Uji ketiga mangga dengan neraca <strong>10 g → 1 g</strong> lalu aktifkan <strong>Uji Tekan</strong> untuk menemukan satu mangga yang benar-benar layak dikirim.';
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

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const hit = fruitHits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (hit) {
      st.idx = hit.idx;
      syncUI();
      triggerAnim();
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const hover = fruitHits.some((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  document.querySelectorAll('#panelMode1 [data-fruit]').forEach((b) => {
    b.addEventListener('click', () => { st.idx = Number(b.dataset.fruit); syncUI(); triggerAnim(); });
  });
  document.querySelectorAll('#panelMode1 [data-res]').forEach((b) => {
    b.addEventListener('click', () => { st.res = Number(b.dataset.res); syncUI(); paint(); });
  });
  $('m1InspectBtn').addEventListener('click', () => {
    st.inspect = !st.inspect;
    syncUI();
    triggerAnim();
  });
  $('m1ResetBtn').addEventListener('click', () => {
    st.idx = 0; st.res = 10; st.inspect = false;
    st.seen.forEach((s) => { s.r10 = false; s.r1 = false; s.inspect = false; });
    pressAnim = 0;
    syncUI(); paint();
  });

  new ResizeObserver(resize).observe(canvas);
  window.Sim1Mode1Resize = resize;
  syncUI();
  resize();
})();
