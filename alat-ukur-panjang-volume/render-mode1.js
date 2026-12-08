'use strict';

function drawM1Specimen(c, obj, x, y, w, h) {
  c.save();
  if (obj.shape === 'sphere') {
    const r = Math.max(5, Math.min(w / 2, h / 2));
    const cx = x + w / 2, cy = y + h / 2;
    const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#c6ece4');
    g.addColorStop(0.45, obj.color);
    g.addColorStop(1, '#26544b');
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = g; c.fill();
    c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
  } else if (obj.shape === 'pipe') {
    // Cylindrical pipe shown in side profile: horizontal width = exact outer diameter
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#8d4c24');
    g.addColorStop(0.32, '#ecc0a1');
    g.addColorStop(0.68, obj.color);
    g.addColorStop(1, '#6f3b1c');
    roundRect(c, x, y + 3, w, h - 6, 4);
    c.fillStyle = g; c.fill();
    c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    // Subtle top bore rim indicating hollow pipe
    c.beginPath();
    c.ellipse(x + w / 2, y + 4, Math.max(2, w * 0.44), 3.2, 0, 0, Math.PI * 2);
    c.fillStyle = '#e8d4c3'; c.fill();
    c.strokeStyle = '#7a4524'; c.lineWidth = 1; c.stroke();
    c.beginPath();
    c.ellipse(x + w / 2, y + 4, Math.max(1.2, w * 0.25), 1.8, 0, 0, Math.PI * 2);
    c.fillStyle = '#5c341a'; c.fill();
  } else if (obj.shape === 'wire') {
    const cx = x + w / 2;
    const rx = Math.max(3, w / 2);
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#8d4d20'); g.addColorStop(0.45, '#ebb283'); g.addColorStop(1, '#7e4318');
    roundRect(c, cx - rx, y, rx * 2, h, Math.min(rx, 4));
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.1; c.stroke();
  } else if (obj.shape === 'hex') {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#b3c0ca'); g.addColorStop(0.5, obj.color); g.addColorStop(1, '#52626e');
    roundRect(c, x, y, w, h, 4);
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + 2, y + h * 0.3); c.lineTo(x + w - 2, y + h * 0.3);
    c.moveTo(x + 2, y + h * 0.7); c.lineTo(x + w - 2, y + h * 0.7); c.stroke();
  } else {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#c6d6df'); g.addColorStop(0.45, obj.color); g.addColorStop(1, '#688090');
    roundRect(c, x, y, w, h, 5);
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x + 5, y + 6); c.lineTo(x + w - 5, y + 6); c.stroke();
  }
  c.restore();
}

function paintRulerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 14 : 26;
  const maxMm = 70; // 0 to 7 cm
  const rulerX = pad + 12;
  const rulerW = w - (pad + 12) * 2;
  const pxPerMm = rulerW / maxMm;
  const rulerY = Math.round(h * 0.60);
  const rulerH = compact ? 62 : 72;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Subtle workbench grid
  c.strokeStyle = 'rgba(130,165,152,0.11)'; c.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 28) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
  for (let gy = 24; gy < h; gy += 28) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }

  // Top status bar (clean dedicated lane, never collides with eye or specimen)
  c.fillStyle = '#587068'; c.font = `700 ${compact ? 10.5 : 11.5}px "Segoe UI", sans-serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  fitText(c, `Benda: ${obj.name} · seret horizontal di atas mistar`, pad, 12, w - pad * 2 - 140);
  c.textAlign = 'right';
  c.fillText('Skala 0–7 cm · NST 1 mm', w - pad, 12);

  // Specimen above ruler
  const objX = rulerX + rd.startMm * pxPerMm;
  const objW = obj.trueMm * pxPerMm;
  const objH = obj.shape === 'sphere' ? Math.max(24, Math.min(64, objW)) : 48;
  const gap = 10;
  const objY = rulerY - gap - objH;
  drawM1Specimen(c, obj, objX, objY, objW, objH);
  hitZones.rulerObj = { x: objX - 10, y: objY - 10, w: Math.max(44, objW + 20), h: objH + 20, pxPerMm };

  // Ruler body
  const rg = c.createLinearGradient(0, rulerY, 0, rulerY + rulerH);
  rg.addColorStop(0, '#fdf9ef'); rg.addColorStop(0.55, '#f5ebd6'); rg.addColorStop(1, '#e6d6b8');
  roundRect(c, rulerX - 14, rulerY, rulerW + 28, rulerH, 7);
  c.fillStyle = rg; c.fill();
  c.strokeStyle = '#9b835b'; c.lineWidth = 1.6; c.stroke();

  // Millimeter & centimeter ticks
  for (let mm = 0; mm <= maxMm; mm++) {
    const tx = rulerX + mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 25 : (isHalf ? 17 : 10);
    c.strokeStyle = isCm ? '#2a3a35' : '#586860';
    c.lineWidth = isCm ? 1.6 : 1;
    c.beginPath(); c.moveTo(tx, rulerY); c.lineTo(tx, rulerY + th); c.stroke();
    if (isCm) {
      c.fillStyle = '#273a35'; c.font = `760 ${compact ? 11 : 12.5}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(String(mm / 10), tx, rulerY + th + 4);
    }
  }
  c.fillStyle = '#6f5c3d'; c.font = '700 11px "Segoe UI", sans-serif';
  c.textAlign = 'right'; c.textBaseline = 'bottom';
  c.fillText('cm', rulerX + rulerW + 6, rulerY + rulerH - 8);

  // Reference vertical line at start edge
  c.save();
  c.setLineDash([4, 3]);
  c.strokeStyle = '#2e786c'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(objX, objY + objH); c.lineTo(objX, rulerY + 24); c.stroke();
  c.restore();

  // Eye & Parallax line of sight at right edge of object
  const trueEdgeX = objX + objW;
  const apparentX = clamp(rulerX + rd.exactApparentEnd * pxPerMm, rulerX, rulerX + rulerW);
  const eyeY = Math.max(54, objY - 58);
  const eyeX = clamp(trueEdgeX - Math.tan((state.parallaxDeg * Math.PI) / 180) * (rulerY - eyeY), 40, w - 40);

  c.save();
  c.setLineDash([3, 3]);
  c.strokeStyle = 'rgba(46,120,108,0.45)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(trueEdgeX, objY + objH); c.lineTo(trueEdgeX, rulerY + 25); c.stroke();

  c.setLineDash([]);
  c.strokeStyle = rd.hasParallax ? '#b4332a' : '#2e786c';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(eyeX, eyeY + 10); c.lineTo(trueEdgeX, objY + objH * 0.5); c.lineTo(apparentX, rulerY + 14); c.stroke();

  c.beginPath(); c.arc(apparentX, rulerY + 4, 4.5, 0, Math.PI * 2);
  c.fillStyle = rd.hasParallax ? '#b4332a' : '#2e786c'; c.fill();

  // Eye icon
  c.beginPath();
  c.moveTo(eyeX - 13, eyeY);
  c.quadraticCurveTo(eyeX, eyeY - 10, eyeX + 13, eyeY);
  c.quadraticCurveTo(eyeX, eyeY + 10, eyeX - 13, eyeY);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#b4332a' : '#2e786c'; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.arc(eyeX, eyeY, 4, 0, Math.PI * 2);
  c.fillStyle = rd.hasParallax ? '#b4332a' : '#244f46'; c.fill();

  // Eye pill placed cleanly on whichever side has more room
  const eyeTxt = rd.hasParallax ? `Paralaks ${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°` : 'Tegak lurus (0°)';
  c.font = '740 11px "Segoe UI", sans-serif';
  const etw = Math.ceil(c.measureText(eyeTxt).width) + 16;
  const exBox = (eyeX + 18 + etw < w - 12) ? (eyeX + 18) : clamp(eyeX - 18 - etw, 12, w - etw - 12);
  roundRect(c, exBox, eyeY - 11, etw, 22, 6);
  c.fillStyle = rd.hasParallax ? '#fdf1f0' : '#eaf6f0'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#e2a9a3' : '#a8d1be'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = rd.hasParallax ? '#99251d' : '#1d5d51';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(eyeTxt, exBox + etw / 2, eyeY);
  c.restore();

  // Bottom readout bar
  const callY = rulerY + rulerH + 18;
  if (callY + 42 < h) {
    roundRect(c, pad, callY, w - pad * 2, 40, 10);
    c.fillStyle = rd.hasParallax ? '#fdf4f3' : '#f1f8f4'; c.fill();
    c.strokeStyle = rd.hasParallax ? '#e6bab5' : '#cde2d6'; c.lineWidth = 1.2; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = rd.hasParallax ? '#8c241c' : '#215449';
    c.font = `730 ${compact ? 11.5 : 13}px "Segoe UI", sans-serif`;
    const msg = state.m1Quiz
      ? 'Mode Latihan: baca tepi kiri (x₁) & kanan (x₂), lalu hitung selisihnya.'
      : `x₁ = ${fmt(rd.startMm, 0)} mm · x₂ = ${fmt(rd.endMm, 0)} mm  →  L = (${fmt(rd.readingMm, 0)} ± 0,5) mm`;
    fitText(c, msg, pad + 14, callY + 20, w - pad * 2 - 28);
  }
}

function paintCaliperMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 12 : 22;
  const maxMm = 66; // Guarantees 45 mm opening + 19 mm vernier always stays inside beam
  const beamX = pad + (compact ? 38 : 52);
  const beamW = w - beamX - pad;
  const pxPerMm = beamW / maxMm;
  const beamY = compact ? 64 : 68;
  const beamH = 36;
  const jawPosMm = Math.max(obj.trueMm, state.caliperMm);
  const jawX = beamX + jawPosMm * pxPerMm;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Clean top status row ABOVE caliper — never collides with sliding jaw
  c.font = `740 ${compact ? 10.5 : 11.5}px "Segoe UI", sans-serif`;
  c.textBaseline = 'top';
  c.textAlign = 'left';
  c.fillStyle = rd.clamped ? '#1f6457' : '#8c5319';
  fitText(c, rd.clamped ? '✓ Rahang menjepit benda' : '↔ Seret rahang ke kiri hingga menjepit benda', pad, 12, w - pad * 2 - 125);
  c.textAlign = 'right';
  c.fillStyle = '#5c7069';
  c.fillText('Skala Utama (cm)', w - pad, 12);

  const steelG = c.createLinearGradient(0, beamY - 24, 0, beamY + beamH + 86);
  steelG.addColorStop(0, '#e6ece9'); steelG.addColorStop(0.5, '#f6f9f8'); steelG.addColorStop(1, '#cfd9d5');

  // Fixed jaw (left side at x = beamX)
  c.save();
  c.beginPath();
  c.moveTo(beamX, beamY);
  c.lineTo(beamX, beamY - 24);
  c.lineTo(beamX - 16, beamY - 24);
  c.lineTo(beamX - 22, beamY);
  c.lineTo(beamX - 28, beamY);
  c.lineTo(beamX - 28, beamY + beamH + 54);
  c.lineTo(beamX - 13, beamY + beamH + 80);
  c.lineTo(beamX, beamY + beamH + 80);
  c.closePath();
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#60736d'; c.lineWidth = 1.5; c.stroke();

  // Main horizontal beam
  roundRect(c, beamX, beamY, beamW, beamH, 3);
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#60736d'; c.lineWidth = 1.4; c.stroke();

  // Main scale ticks
  for (let mm = 0; mm <= maxMm; mm++) {
    const tx = beamX + mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 14 : (isHalf ? 10 : 6.5);
    c.strokeStyle = '#263833'; c.lineWidth = isCm ? 1.4 : 0.85;
    c.beginPath(); c.moveTo(tx, beamY + beamH); c.lineTo(tx, beamY + beamH - th); c.stroke();
    if (isCm) {
      c.fillStyle = '#243732'; c.font = `750 ${compact ? 9.5 : 11}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(String(mm / 10), tx, beamY + beamH - th - 2);
    }
  }

  // Specimen clamped between fixed jaw and sliding jaw (guaranteed inside jaw depth!)
  const objW = obj.trueMm * pxPerMm;
  const maxSpecH = 54;
  const objH = obj.shape === 'sphere' ? Math.max(18, Math.min(maxSpecH, objW)) : maxSpecH;
  const objY = beamY + beamH + 22 + (maxSpecH - objH) / 2;
  drawM1Specimen(c, obj, beamX + 1, objY, Math.max(4, objW - 2), objH);

  // Sliding Vernier jaw assembly
  const nDiv = state.vernierRes === 0.1 ? 10 : 20;
  const vernierSpanMm = state.vernierRes === 0.1 ? 9 : 19;
  const sliderW = Math.min(beamX + beamW - jawX, Math.max(vernierSpanMm * pxPerMm + 24, compact ? 84 : 112));
  const vernierG = c.createLinearGradient(0, beamY - 24, 0, beamY + beamH + 84);
  vernierG.addColorStop(0, '#dde7e3'); vernierG.addColorStop(0.5, '#eef5f2'); vernierG.addColorStop(1, '#c3d3cd');

  c.beginPath();
  c.moveTo(jawX, beamY - 24);
  c.lineTo(jawX + 16, beamY - 24);
  c.lineTo(jawX + 22, beamY - 4);
  c.lineTo(jawX + sliderW, beamY - 4);
  c.lineTo(jawX + sliderW, beamY + beamH + 20);
  c.lineTo(jawX + 26, beamY + beamH + 20);
  c.lineTo(jawX + 26, beamY + beamH + 54);
  c.lineTo(jawX + 13, beamY + beamH + 80);
  c.lineTo(jawX, beamY + beamH + 80);
  c.closePath();
  c.fillStyle = vernierG; c.fill();
  c.strokeStyle = rd.clamped ? '#26776a' : '#586e67'; c.lineWidth = rd.clamped ? 2 : 1.5; c.stroke();

  // Window cutout
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(jawX + 4, beamY + 4, Math.max(10, sliderW - 8), beamH - 8);

  // Mini vernier ticks
  const stepMm = vernierSpanMm / nDiv;
  for (let k = 0; k <= nDiv; k++) {
    const vx = jawX + k * stepMm * pxPerMm;
    if (vx > jawX + sliderW - 4) break;
    const major = nDiv === 10 ? (k % 5 === 0) : (k % 2 === 0);
    const isMatch = k === rd.snIndex;
    c.strokeStyle = isMatch ? '#ad6d33' : '#253934';
    c.lineWidth = isMatch ? 2.1 : (major ? 1.2 : 0.85);
    c.beginPath(); c.moveTo(vx, beamY + beamH); c.lineTo(vx, beamY + beamH + (major ? 10 : 6)); c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const kx = jawX + sliderW - 20 + i * 4;
    if (kx > jawX + 28) {
      c.fillStyle = '#738b83';
      c.fillRect(kx, beamY + beamH + 8, 2, 8);
    }
  }

  hitZones.caliperJaw = { x: jawX - 8, y: beamY - 26, w: sliderW + 16, h: beamH + 110, pxPerMm, minMm: obj.trueMm };

  // MAGNIFIED VERNIER INSET (Kaca Pembesar Skala Nonius)
  const boxY = beamY + beamH + 94;
  const boxH = Math.max(142, h - boxY - 12);
  const boxX = pad, boxW = w - pad * 2;
  roundRect(c, boxX, boxY, boxW, boxH, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bed5c8'; c.lineWidth = 1.6; c.stroke();

  c.fillStyle = '#24584d'; c.font = `800 ${compact ? 10.5 : 12}px "Segoe UI", sans-serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  fitText(c, `KACA PEMBESAR · Nonius ${fmt(state.vernierRes, state.vernierRes === 0.1 ? 1 : 2)} mm`, boxX + 14, boxY + 9, boxW - 28);

  const innerX = boxX + 8, innerY = boxY + 28, innerW = boxW - 16, innerH = boxH - 36;
  const zoomLeft = innerX + 26;
  const zoomRight = innerX + innerW - 18;
  const zoomW = zoomRight - zoomLeft;
  const visSpanMm = nDiv === 10 ? 15 : 23;
  const zoomStartMm = Math.max(0, Math.floor(jawPosMm) - 2);
  const zPxPerMm = zoomW / visSpanMm;
  const splitY = innerY + Math.round(innerH * 0.52);

  c.save();
  roundRect(c, innerX, innerY, innerW, innerH, 8);
  c.clip();

  c.fillStyle = '#f5f9f6';
  c.fillRect(innerX, innerY, innerW, splitY - innerY);
  c.fillStyle = '#edf3f0';
  c.fillRect(innerX, splitY, innerW, innerY + innerH - splitY);
  c.strokeStyle = '#79948b'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(innerX, splitY); c.lineTo(innerX + innerW, splitY); c.stroke();

  // Zoomed main scale ticks
  for (let mm = zoomStartMm; mm <= zoomStartMm + visSpanMm + 2; mm++) {
    const tx = zoomLeft + (mm - zoomStartMm) * zPxPerMm;
    if (tx < innerX + 4 || tx > innerX + innerW - 4) continue;
    const isCm = mm % 10 === 0, isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 24 : (isHalf ? 17 : 11);
    c.strokeStyle = mm === rd.su ? '#26776a' : '#2c413b';
    c.lineWidth = mm === rd.su ? 2.4 : (isCm ? 1.8 : 1.1);
    c.beginPath(); c.moveTo(tx, splitY); c.lineTo(tx, splitY - th); c.stroke();
    if (isCm || isHalf) {
      const lx = clamp(tx, innerX + 20, innerX + innerW - 20);
      c.fillStyle = '#253934'; c.font = `750 ${compact ? 10 : 11.5}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(isCm ? `${mm / 10} cm` : `${mm}`, lx, splitY - th - 3);
    }
  }

  // Zoomed Vernier ticks
  for (let k = 0; k <= nDiv; k++) {
    const vMm = jawPosMm + k * stepMm;
    const vx = zoomLeft + (vMm - zoomStartMm) * zPxPerMm;
    if (vx < innerX + 2 || vx > innerX + innerW - 2) continue;
    const isMajor = nDiv === 10 ? true : (k % 2 === 0);
    const isMatch = k === rd.snIndex;
    const th = isMajor ? 20 : 13;
    c.strokeStyle = isMatch ? '#b66920' : (k === 0 ? '#26776a' : '#324841');
    c.lineWidth = isMatch ? 2.8 : (k === 0 ? 2.2 : 1.2);
    c.beginPath(); c.moveTo(vx, splitY); c.lineTo(vx, splitY + th); c.stroke();

    if (isMatch) {
      c.fillStyle = 'rgba(173,109,51,0.16)';
      c.fillRect(vx - 6, innerY + 2, 12, innerH - 4);
    }
    if (isMajor) {
      const lbl = nDiv === 10 ? String(k) : String(k / 2);
      c.fillStyle = isMatch ? '#9e5816' : (k === 0 ? '#1d6558' : '#354d46');
      c.font = `${isMatch || k === 0 ? 800 : 650} ${compact ? 9.5 : 11}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(lbl, vx, splitY + th + 3);
    }
  }

  // Clean pill badges inside zoom footer/header so they never touch tick numbers
  if (!state.m1Quiz) {
    const suTxt = `SU = ${rd.su} mm`;
    c.font = '800 10.5px "Segoe UI", sans-serif';
    const suW = Math.ceil(c.measureText(suTxt).width) + 14;
    roundRect(c, innerX + 8, innerY + 5, suW, 18, 5);
    c.fillStyle = 'rgba(255,255,255,0.92)'; c.fill();
    c.fillStyle = '#1b5f52'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(suTxt, innerX + 15, innerY + 14.5);

    const snTxt = `Berimpit: garis ${rd.snIndex} (+${fmt(rd.snMm, rd.dec)} mm)`;
    const snW = Math.min(innerW - 16, Math.ceil(c.measureText(snTxt).width) + 16);
    const matchMm = jawPosMm + rd.snIndex * stepMm;
    const mx = clamp(zoomLeft + (matchMm - zoomStartMm) * zPxPerMm, innerX + snW / 2 + 6, innerX + innerW - snW / 2 - 6);
    roundRect(c, mx - snW / 2, innerY + innerH - 22, snW, 18, 5);
    c.fillStyle = 'rgba(255,255,255,0.94)'; c.fill();
    c.fillStyle = '#9e5816'; c.textAlign = 'center'; c.textBaseline = 'middle';
    fitText(c, snTxt, mx, innerY + innerH - 12.5, snW - 8);
  } else {
    c.fillStyle = '#7e4b16'; c.font = '740 10.5px "Segoe UI", sans-serif';
    c.textAlign = 'right'; c.textBaseline = 'top';
    fitText(c, 'Mode Latihan: baca SU di kiri nol + garis nonius berimpit', innerX + innerW - 10, innerY + 6, innerW - 20);
  }

  c.restore();
  c.restore();
}

function paintMicrometerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 12 : 22;
  const posMm = Math.max(Math.min(25, obj.trueMm), Math.min(25, state.microMm));

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Top header row (auto-fitted, zero collision)
  c.font = `740 ${compact ? 10.5 : 11.5}px "Segoe UI", sans-serif`;
  c.textBaseline = 'top';
  c.textAlign = 'left';
  c.fillStyle = rd.clamped ? '#1f6457' : '#8c5319';
  fitText(c, rd.clamped ? '✓ Ratchet klik · benda terjepit' : '↔ Seret selubung putar ke kiri', pad, 12, w - pad * 2 - 155);
  c.textAlign = 'right'; c.fillStyle = '#5c726a';
  c.fillText('Maks. 25 mm · NST 0,01 mm', w - pad, 12);

  // Realistic C-frame micrometer
  const axisY = compact ? 90 : 98;
  const anvilX = pad + (compact ? 38 : 68);
  const pxPerMm = clamp((w * 0.28) / 25, 4.0, 8.0);
  const spindleX = anvilX + posMm * pxPerMm;
  const sleeveX = anvilX + 25 * pxPerMm + 20;
  const sleeveW = compact ? 114 : 162;
  const thimbleX = sleeveX + (posMm / 25) * (sleeveW - 22);
  const thimbleW = compact ? 62 : 84;

  c.save();
  c.strokeStyle = '#365850'; c.lineWidth = compact ? 15 : 19; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(anvilX - 10, axisY);
  c.bezierCurveTo(anvilX - 26, axisY + 90, sleeveX + 10, axisY + 90, sleeveX + 8, axisY);
  c.stroke();
  c.strokeStyle = '#5d867b'; c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(anvilX - 10, axisY + 4);
  c.bezierCurveTo(anvilX - 22, axisY + 82, sleeveX + 6, axisY + 82, sleeveX + 5, axisY + 4);
  c.stroke();

  // Anvil
  c.fillStyle = '#cfd9d6'; c.strokeStyle = '#4e635d'; c.lineWidth = 1.4;
  roundRect(c, anvilX - 18, axisY - 9, 18, 18, 2); c.fill(); c.stroke();

  // Specimen clamped between anvil and spindle
  const specW = Math.min(25, obj.trueMm) * pxPerMm;
  const specH = obj.shape === 'wire' ? 44 : Math.max(22, Math.min(50, specW + 14));
  drawM1Specimen(c, obj, anvilX + 1, axisY - specH / 2, Math.max(4, specW - 2), specH);

  // Spindle
  const spG = c.createLinearGradient(0, axisY - 8, 0, axisY + 8);
  spG.addColorStop(0, '#eef3f1'); spG.addColorStop(0.5, '#cbd7d3'); spG.addColorStop(1, '#98aba5');
  c.fillStyle = spG; c.strokeStyle = '#4d635c'; c.lineWidth = 1.3;
  c.fillRect(spindleX, axisY - 8, Math.max(12, sleeveX - spindleX), 16);
  c.strokeRect(spindleX, axisY - 8, Math.max(12, sleeveX - spindleX), 16);

  // Sleeve
  const slG = c.createLinearGradient(0, axisY - 18, 0, axisY + 18);
  slG.addColorStop(0, '#e3ece9'); slG.addColorStop(0.45, '#ffffff'); slG.addColorStop(1, '#c3d2cd');
  roundRect(c, sleeveX, axisY - 18, sleeveW, 36, 4);
  c.fillStyle = slG; c.fill(); c.strokeStyle = '#536a63'; c.lineWidth = 1.4; c.stroke();
  c.strokeStyle = '#253934'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(sleeveX + 6, axisY); c.lineTo(thimbleX, axisY); c.stroke();

  const miniPx = (sleeveW - 22) / 25;
  for (let m = 0; m <= 25; m++) {
    const mx = sleeveX + 8 + m * miniPx;
    if (mx > thimbleX - 1) break;
    c.beginPath(); c.moveTo(mx, axisY); c.lineTo(mx, axisY - (m % 5 === 0 ? 9 : 5)); c.stroke();
    if (m + 0.5 <= posMm) {
      const hx = mx + 0.5 * miniPx;
      if (hx < thimbleX - 1) { c.beginPath(); c.moveTo(hx, axisY); c.lineTo(hx, axisY + 5); c.stroke(); }
    }
  }

  // Thimble
  const thG = c.createLinearGradient(0, axisY - 24, 0, axisY + 24);
  thG.addColorStop(0, '#c8d6d1'); thG.addColorStop(0.35, '#f6faf8'); thG.addColorStop(0.7, '#d9e5e0'); thG.addColorStop(1, '#9fb3ac');
  c.beginPath();
  c.moveTo(thimbleX, axisY - 18);
  c.lineTo(thimbleX + 15, axisY - 24);
  c.lineTo(thimbleX + thimbleW, axisY - 24);
  c.lineTo(thimbleX + thimbleW, axisY + 24);
  c.lineTo(thimbleX + 15, axisY + 24);
  c.lineTo(thimbleX, axisY + 18);
  c.closePath();
  c.fillStyle = thG; c.fill();
  c.strokeStyle = rd.clamped ? '#26776a' : '#4a625b'; c.lineWidth = rd.clamped ? 2 : 1.5; c.stroke();

  c.strokeStyle = 'rgba(55,80,72,0.28)'; c.lineWidth = 1;
  for (let kx = thimbleX + thimbleW * 0.45; kx < thimbleX + thimbleW - 6; kx += 5) {
    c.beginPath(); c.moveTo(kx, axisY - 21); c.lineTo(kx, axisY + 21); c.stroke();
  }
  roundRect(c, thimbleX + thimbleW, axisY - 11, 20, 22, 4);
  c.fillStyle = '#b9cac3'; c.fill(); c.strokeStyle = '#536b63'; c.lineWidth = 1.3; c.stroke();

  hitZones.microThimble = { x: thimbleX - 12, y: axisY - 34, w: thimbleW + 42, h: 68, pxPerMm: miniPx, minMm: Math.min(25, obj.trueMm) };

  // MAGNIFIED MICROMETER SCALE INSET
  const boxY = axisY + 82;
  const boxH = Math.max(150, h - boxY - 12);
  const boxX = pad, boxW = w - pad * 2;
  roundRect(c, boxX, boxY, boxW, boxH, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bed5c8'; c.lineWidth = 1.6; c.stroke();

  c.fillStyle = '#24584d'; c.font = `800 ${compact ? 10.5 : 12}px "Segoe UI", sans-serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  fitText(c, 'KACA PEMBESAR · Skala Selubung (0,5 mm) + Skala Putar (0,01 mm)', boxX + 14, boxY + 9, boxW - 28);

  const innerX = boxX + 10, innerY = boxY + 30, innerW = boxW - 20, innerH = boxH - 40;
  const midY = innerY + innerH * 0.50;
  const edgeX = innerX + Math.round(innerW * 0.62);

  c.save();
  roundRect(c, innerX, innerY, innerW, innerH, 8);
  c.clip();

  const zSlG = c.createLinearGradient(0, innerY, 0, innerY + innerH);
  zSlG.addColorStop(0, '#eef4f1'); zSlG.addColorStop(0.5, '#ffffff'); zSlG.addColorStop(1, '#e0eae5');
  c.fillStyle = zSlG; c.fillRect(innerX, innerY, edgeX - innerX, innerH);

  c.strokeStyle = '#253934'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(innerX + 4, midY); c.lineTo(edgeX, midY); c.stroke();

  const zPx = compact ? 22 : 30;
  const startM = Math.max(0, Math.floor(posMm) - 8);
  for (let m = startM; m <= Math.floor(posMm) + 1; m++) {
    const tx = edgeX - (posMm - m) * zPx;
    if (tx < innerX + 8 || tx > edgeX + 1) continue;
    const is5 = m % 5 === 0;
    c.strokeStyle = m === Math.floor(rd.sleeveMm) ? '#26776a' : '#263833';
    c.lineWidth = is5 ? 2 : 1.4;
    c.beginPath(); c.moveTo(tx, midY); c.lineTo(tx, midY - (is5 ? 26 : 16)); c.stroke();
    if (is5 || m === Math.floor(posMm)) {
      const lx = clamp(tx, innerX + 14, edgeX - 12);
      c.fillStyle = '#243832'; c.font = `760 ${compact ? 10.5 : 12}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(String(m), lx, midY - (is5 ? 29 : 19));
    }
    const halfMm = m + 0.5;
    if (halfMm <= posMm + 0.001) {
      const hx = edgeX - (posMm - halfMm) * zPx;
      if (hx > innerX + 8 && hx <= edgeX + 0.5) {
        c.strokeStyle = Math.abs(halfMm - rd.sleeveMm) < 0.01 ? '#26776a' : '#354d46';
        c.lineWidth = Math.abs(halfMm - rd.sleeveMm) < 0.01 ? 2.4 : 1.4;
        c.beginPath(); c.moveTo(hx, midY); c.lineTo(hx, midY + 16); c.stroke();
        if (Math.abs(halfMm - rd.sleeveMm) < 0.01 && !state.m1Quiz) {
          const lx = clamp(hx, innerX + 18, edgeX - 18);
          c.fillStyle = 'rgba(255,255,255,0.92)';
          roundRect(c, lx - 14, midY + 18, 28, 13, 3); c.fill();
          c.fillStyle = '#1f6457'; c.font = '760 10px "Segoe UI", sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'top';
          c.fillText('+0,5', lx, midY + 19);
        }
      }
    }
  }

  // Rotating thimble right side
  const zThG = c.createLinearGradient(0, innerY, 0, innerY + innerH);
  zThG.addColorStop(0, '#c6d5d0'); zThG.addColorStop(0.25, '#f2f7f5'); zThG.addColorStop(0.52, '#ffffff'); zThG.addColorStop(0.82, '#dbe6e1'); zThG.addColorStop(1, '#aebfb9');
  c.fillStyle = zThG;
  c.fillRect(edgeX, innerY, innerX + innerW - edgeX, innerH);
  c.strokeStyle = '#4c635c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(edgeX, innerY); c.lineTo(edgeX, innerY + innerH); c.stroke();

  const exactDiv = ((posMm % 0.5) / 0.01 + 50) % 50;
  const pxPerDiv = clamp(innerH / 13, 8.5, 13);
  for (let offset = -7; offset <= 7; offset++) {
    const divNum = ((Math.round(exactDiv) + offset) % 50 + 50) % 50;
    const fracOff = (Math.round(exactDiv) + offset) - exactDiv;
    const ty = midY - fracOff * pxPerDiv;
    if (ty < innerY + 6 || ty > innerY + innerH - 22) continue;
    const is5 = divNum % 5 === 0;
    const isCenter = Math.abs(fracOff) < 0.35;
    c.strokeStyle = isCenter ? '#ad6d33' : '#283c36';
    c.lineWidth = isCenter ? 2.4 : (is5 ? 1.6 : 1);
    const tickLen = is5 ? 26 : 15;
    c.beginPath(); c.moveTo(edgeX, ty); c.lineTo(edgeX + tickLen, ty); c.stroke();
    if (is5) {
      c.fillStyle = isCenter ? '#9e5816' : '#253934';
      c.font = `${isCenter ? 800 : 700} ${compact ? 10.5 : 12}px "Segoe UI", sans-serif`;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(String(divNum), edgeX + tickLen + 6, ty);
    }
  }

  // Datum arrow
  c.fillStyle = '#ad6d33';
  c.beginPath(); c.moveTo(edgeX - 10, midY - 4); c.lineTo(edgeX - 2, midY); c.lineTo(edgeX - 10, midY + 4); c.closePath(); c.fill();

  // Clean pill-backed footer labels inside zoom frame (zero overlap)
  if (!state.m1Quiz) {
    c.font = '800 10.5px "Segoe UI", sans-serif';
    const leftTxt = `Selubung: ${fmt(rd.sleeveMm, 2)} mm`;
    const rightTxt = `Putar: ${rd.thimbleDiv} × 0,01 = ${fmt(rd.thimbleMm, 2)} mm`;
    c.fillStyle = 'rgba(255,255,255,0.92)';
    roundRect(c, innerX + 6, innerY + innerH - 22, edgeX - innerX - 12, 18, 4); c.fill();
    roundRect(c, edgeX + 6, innerY + innerH - 22, innerX + innerW - edgeX - 12, 18, 4); c.fill();
    c.fillStyle = '#1b5f52'; c.textAlign = 'left'; c.textBaseline = 'middle';
    fitText(c, leftTxt, innerX + 12, innerY + innerH - 13, edgeX - innerX - 22);
    c.fillStyle = '#9e5816'; c.textAlign = 'right';
    fitText(c, rightTxt, innerX + innerW - 12, innerY + innerH - 13, innerX + innerW - edgeX - 22);
  } else {
    c.fillStyle = '#7e4b16'; c.font = '740 10.5px "Segoe UI", sans-serif';
    c.textAlign = 'left'; c.textBaseline = 'bottom';
    fitText(c, 'Mode Latihan: jumlahkan skala selubung + skala putar sejajar garis', innerX + 10, innerY + innerH - 6, innerW - 20);
  }

  c.restore();
  c.restore();
}
