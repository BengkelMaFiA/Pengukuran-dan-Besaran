'use strict';

function drawM1Specimen(c, obj, x, y, w, h) {
  c.save();
  if (obj.shape === 'sphere') {
    const r = w / 2;
    const cx = x + r, cy = y + h / 2;
    const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#c6ece4');
    g.addColorStop(0.45, obj.color);
    g.addColorStop(1, '#26544b');
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = g; c.fill();
    c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
  } else if (obj.shape === 'pipe') {
    const r = w / 2;
    const cx = x + r, cy = y + h / 2;
    const g = c.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#ecc0a1'); g.addColorStop(0.55, obj.color); g.addColorStop(1, '#7c4423');
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
    c.fillStyle = '#f5f8f5'; c.fill(); c.strokeStyle = '#6c3e20'; c.lineWidth = 1.2; c.stroke();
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
    c.beginPath();
    c.moveTo(x + 2, y + h * 0.3); c.lineTo(x + w - 2, y + h * 0.3);
    c.moveTo(x + 2, y + h * 0.7); c.lineTo(x + w - 2, y + h * 0.7);
    c.stroke();
  } else {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#c6d6df'); g.addColorStop(0.45, obj.color); g.addColorStop(1, '#688090');
    roundRect(c, x, y, w, h, 4);
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(x + 5, y + 6); c.lineTo(x + w - 5, y + 6); c.stroke();
  }
  c.restore();
}

function drawEyeIcon(c, x, y, alert) {
  c.save();
  c.beginPath();
  c.moveTo(x - 13, y);
  c.quadraticCurveTo(x, y - 10, x + 13, y);
  c.quadraticCurveTo(x, y + 10, x - 13, y);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = alert ? '#ab2e26' : '#256a5f'; c.lineWidth = 1.7; c.stroke();
  c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2);
  c.fillStyle = alert ? '#ab2e26' : '#1f4e46'; c.fill();
  c.restore();
}

function paintRulerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 12 : 24;
  const maxMm = 70; // 0 to 7 cm
  const rulerX = pad + 12;
  const rulerW = w - (pad + 12) * 2;
  const pxPerMm = rulerW / maxMm;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Subtle millimeter workbench grid
  c.strokeStyle = 'rgba(120, 152, 140, 0.10)'; c.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 28) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
  for (let gy = 24; gy < h; gy += 28) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }

  // Dedicated top header bar (zero collision with eye or sightline)
  const dirLabel = state.parallaxDeg > 0 ? 'Kanan' : 'Kiri';
  const badgeTxt = rd.hasParallax
    ? (compact
      ? `Paralaks ${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°`
      : `Paralaks ${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}° (${dirLabel})`)
    : (compact ? '0° · Tepat' : 'Pandangan tegak lurus (0°)');
  c.font = cFont(compact ? 10.5 : 12, 700);
  const badgeW = Math.ceil(c.measureText(badgeTxt).width) + 16;
  const badgeX = w - pad - badgeW;
  const headerY = 12;

  roundRect(c, badgeX, headerY, badgeW, 24, 6);
  c.fillStyle = rd.hasParallax ? '#fcf0ef' : '#e8f3ee'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#e4b5b0' : '#b4d4c6'; c.lineWidth = 1.1; c.stroke();
  c.fillStyle = rd.hasParallax ? '#ab2e26' : '#1a4e46';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(badgeTxt, badgeX + badgeW / 2, headerY + 12);

  const leftTitle = compact ? `${obj.name} · seret` : `${obj.name} · seret horizontal di atas mistar`;
  const maxLeftW = Math.max(80, badgeX - pad - 10);
  fitCanvasText(c, leftTitle, maxLeftW, compact ? 11.5 : 13, 8.5, 700);
  c.fillStyle = '#1f322e';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(leftTitle, pad, headerY + 12);

  // Compute bottom callout height dynamically first so ruler always sits comfortably above it
  const callMsg = state.m1Quiz
    ? 'Mode Latihan: baca tepi kiri (x₁) dan kanan (x₂) pada mistar dalam mm, lalu hitung selisihnya.'
    : `Tepi kiri x₁ = ${fmt(rd.startMm, 1)} mm · Tepi kanan x₂ = ${fmt(rd.endMm, 1)} mm  →  L = (${fmt(rd.readingMm, 1)} ± 0,5) mm`;
  const callInnerW = w - pad * 2 - 24;
  c.font = cFont(compact ? 11 : 12, 600, !state.m1Quiz);
  const callLines = wrapCanvasLines(c, callMsg, callInnerW);
  const callLineH = compact ? 15 : 17;
  const callH = callLines.length * callLineH + 16;
  const callY = h - callH - 12;

  const rulerH = compact ? 62 : 70;
  const rulerY = callY - rulerH - 16;

  // Optical standoff height: exact match to RULER_GAP_MM so Eye -> Specimen Edge -> Ruler is 100% straight!
  const gapPx = RULER_GAP_MM * pxPerMm;
  const edgeRefY = rulerY - gapPx;
  const objX = rulerX + rd.startMm * pxPerMm;
  const objW = obj.trueMm * pxPerMm;
  const objH = obj.shape === 'sphere' || obj.shape === 'pipe'
    ? Math.max(24, Math.min(64, objW))
    : clamp(gapPx + 8, 30, 52);
  const objY = obj.shape === 'sphere' || obj.shape === 'pipe'
    ? Math.min(rulerY - 6 - objH, edgeRefY - objH * 0.5)
    : edgeRefY;
  drawM1Specimen(c, obj, objX, objY, objW, objH);
  hitZones.rulerObj = { x: objX - 10, y: objY - 10, w: Math.max(44, objW + 20), h: objH + 20, pxPerMm };

  // Ruler body (satin metric scale)
  const rg = c.createLinearGradient(0, rulerY, 0, rulerY + rulerH);
  rg.addColorStop(0, '#fdf9ef'); rg.addColorStop(0.55, '#f5ebd6'); rg.addColorStop(1, '#e6d6b8');
  roundRect(c, rulerX - 12, rulerY, rulerW + 24, rulerH, 6);
  c.fillStyle = rg; c.fill();
  c.strokeStyle = '#9b835b'; c.lineWidth = 1.4; c.stroke();

  // Millimeter & centimeter ticks
  for (let mm = 0; mm <= maxMm; mm++) {
    const tx = rulerX + mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 24 : (isHalf ? 17 : 10);
    c.strokeStyle = isCm ? '#243530' : '#586860';
    c.lineWidth = isCm ? 1.5 : 0.95;
    c.beginPath(); c.moveTo(tx, rulerY); c.lineTo(tx, rulerY + th); c.stroke();
    if (isCm) {
      c.fillStyle = '#243530'; c.font = cFont(compact ? 11 : 12, 700, true);
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(String(mm / 10), tx, rulerY + th + 4);
    }
  }
  c.fillStyle = '#6f5c3d'; c.font = cFont(11, 600);
  c.textAlign = 'right'; c.textBaseline = 'bottom';
  c.fillText('Skala cm · NST = 1 mm', rulerX + rulerW + 4, rulerY + rulerH - 7);

  // Start edge perpendicular reference line
  c.save();
  c.setLineDash([4, 3]);
  c.strokeStyle = '#256a5f'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(objX, objY + objH); c.lineTo(objX, rulerY + 24); c.stroke();

  // Right edge: true perpendicular reference vs. actual collinear sightline
  const trueEdgeX = objX + objW;
  const apparentX = clamp(rulerX + rd.exactApparentEnd * pxPerMm, rulerX, rulerX + rulerW);
  const rad = (state.parallaxDeg * Math.PI) / 180;
  const eyeY = Math.max(headerY + 42, Math.min(objY - 34, edgeRefY - (compact ? 42 : 58)));
  const eyeX = trueEdgeX + Math.tan(rad) * (edgeRefY - eyeY);

  // Faint true perpendicular reference line from specimen edge down to ruler
  c.setLineDash([3, 3]);
  c.strokeStyle = 'rgba(37, 106, 95, 0.45)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(trueEdgeX, edgeRefY); c.lineTo(trueEdgeX, rulerY + 26); c.stroke();

  // Straight collinear ray from Eye -> (trueEdgeX, edgeRefY) -> (apparentX, rulerY)
  c.setLineDash([]);
  c.strokeStyle = rd.hasParallax ? '#ab2e26' : '#256a5f';
  c.lineWidth = 1.9;
  c.beginPath();
  c.moveTo(eyeX, eyeY + 8);
  c.lineTo(apparentX, rulerY);
  c.stroke();

  // Small crisp pivot dot at specimen reference edge & marker dot on ruler scale
  c.beginPath(); c.arc(trueEdgeX, edgeRefY, 3, 0, Math.PI * 2);
  c.fillStyle = '#1f322e'; c.fill();
  c.beginPath(); c.arc(apparentX, rulerY + 2, 4.2, 0, Math.PI * 2);
  c.fillStyle = rd.hasParallax ? '#ab2e26' : '#256a5f'; c.fill();
  c.restore();

  drawEyeIcon(c, eyeX, eyeY, rd.hasParallax);

  // Draw bottom callout bar
  roundRect(c, pad, callY, w - pad * 2, callH, 8);
  c.fillStyle = rd.hasParallax ? '#fcf0ef' : '#eff6f2'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#e4b5b0' : '#c6ddd1'; c.lineWidth = 1.1; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = rd.hasParallax ? '#8c241c' : '#1a4e46';
  c.font = cFont(compact ? 11 : 12, 600, !state.m1Quiz);
  callLines.forEach((ln, idx) => {
    c.fillText(ln, pad + 12, callY + 8 + idx * callLineH);
  });
}

function paintCaliperMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 12 : 22;
  const maxMm = 68; // fits max 45 mm opening + 19 mm vernier slider completely inside canvas
  const beamX = pad + (compact ? 26 : 36);
  const beamW = w - beamX - pad - 4;
  const pxPerMm = beamW / maxMm;
  const beamY = compact ? 52 : 56;
  const beamH = 34;
  const jawPosMm = rd.posMm;
  const jawX = beamX + jawPosMm * pxPerMm;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Dedicated top header bar (never collides with sliding jaw or beam)
  const statusTxt = rd.clamped
    ? '✓ Rahang menjepit benda'
    : (compact ? '↔ Seret rahang ke kiri' : '↔ Seret rahang geser ke kiri untuk menjepit');
  const rightTxt = 'Skala Utama (cm)';
  c.font = cFont(11, 600);
  const rightW = c.measureText(rightTxt).width;
  c.fillStyle = '#5a6d66'; c.textAlign = 'right'; c.textBaseline = 'top';
  c.fillText(rightTxt, w - pad, 12);

  fitCanvasText(c, statusTxt, Math.max(100, w - pad * 2 - rightW - 14), compact ? 11 : 12, 10, 700);
  c.fillStyle = rd.clamped ? '#1a4e46' : '#9c5b22';
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(statusTxt, pad, 12);

  // Brushed steel gradient
  const steelG = c.createLinearGradient(0, beamY - 22, 0, beamY + beamH + 84);
  steelG.addColorStop(0, '#e5ebe8'); steelG.addColorStop(0.5, '#f6f9f8'); steelG.addColorStop(1, '#cdd8d4');

  // Fixed jaw (left side at x <= beamX)
  c.save();
  c.beginPath();
  c.moveTo(beamX, beamY);
  c.lineTo(beamX, beamY - 22);
  c.lineTo(beamX - 14, beamY - 22);
  c.lineTo(beamX - 20, beamY);
  c.lineTo(beamX - 24, beamY);
  c.lineTo(beamX - 24, beamY + beamH + 54);
  c.lineTo(beamX - 11, beamY + beamH + 78);
  c.lineTo(beamX, beamY + beamH + 78);
  c.closePath();
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#5c706a'; c.lineWidth = 1.4; c.stroke();

  // Main horizontal beam
  roundRect(c, beamX, beamY, beamW, beamH, 3);
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#5c706a'; c.lineWidth = 1.3; c.stroke();

  // Main scale ticks along bottom edge of beam
  for (let mm = 0; mm <= maxMm; mm++) {
    const tx = beamX + mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 13 : (isHalf ? 9 : 6);
    c.strokeStyle = '#243530'; c.lineWidth = isCm ? 1.3 : 0.85;
    c.beginPath(); c.moveTo(tx, beamY + beamH); c.lineTo(tx, beamY + beamH - th); c.stroke();
    if (isCm) {
      c.fillStyle = '#243530'; c.font = cFont(compact ? 10 : 11, 700, true);
      c.textBaseline = 'bottom';
      if (mm === 0) {
        c.textAlign = 'left';
        c.fillText('0', tx + 3, beamY + beamH - th - 2);
      } else {
        c.textAlign = 'center';
        c.fillText(String(mm / 10), tx, beamY + beamH - th - 2);
      }
    }
  }

  // Specimen clamped between fixed jaw (beamX) and sliding jaw (jawX)
  const objW = obj.trueMm * pxPerMm;
  const objH = obj.shape === 'sphere' || obj.shape === 'pipe' ? Math.max(20, Math.min(62, objW)) : 50;
  const objY = beamY + beamH + 22 + (52 - objH) / 2;
  drawM1Specimen(c, obj, beamX + 1, objY, Math.max(4, objW - 2), objH);

  // Sliding Vernier jaw assembly
  const nDiv = state.vernierRes === 0.1 ? 10 : 20;
  const vernierSpanMm = state.vernierRes === 0.1 ? 9 : 19;
  const sliderW = Math.min(beamX + beamW - jawX, vernierSpanMm * pxPerMm + (compact ? 14 : 20));
  const vernierG = c.createLinearGradient(0, beamY - 22, 0, beamY + beamH + 80);
  vernierG.addColorStop(0, '#dde7e3'); vernierG.addColorStop(0.5, '#eef5f2'); vernierG.addColorStop(1, '#c3d3cd');

  c.beginPath();
  c.moveTo(jawX, beamY - 22);
  c.lineTo(jawX + 14, beamY - 22);
  c.lineTo(jawX + 19, beamY - 3);
  c.lineTo(jawX + sliderW, beamY - 3);
  c.lineTo(jawX + sliderW, beamY + beamH + 19);
  c.lineTo(jawX + 22, beamY + beamH + 19);
  c.lineTo(jawX + 22, beamY + beamH + 54);
  c.lineTo(jawX + 11, beamY + beamH + 78);
  c.lineTo(jawX, beamY + beamH + 78);
  c.closePath();
  c.fillStyle = vernierG; c.fill();
  c.strokeStyle = rd.clamped ? '#256a5f' : '#586e67'; c.lineWidth = rd.clamped ? 1.8 : 1.4; c.stroke();

  // Window showing main scale inside slider
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(jawX + 3, beamY + 4, Math.max(10, sliderW - 6), beamH - 8);

  // Mini Vernier ticks on lower ledge of sliding jaw
  const stepMm = vernierSpanMm / nDiv;
  for (let k = 0; k <= nDiv; k++) {
    const vx = jawX + k * stepMm * pxPerMm;
    const major = nDiv === 10 ? (k % 5 === 0) : (k % 2 === 0);
    const isMatch = !state.m1Quiz && k === rd.snIndex;
    c.strokeStyle = isMatch ? '#9c5b22' : '#243530';
    c.lineWidth = isMatch ? 1.9 : (major ? 1.2 : 0.8);
    c.beginPath(); c.moveTo(vx, beamY + beamH); c.lineTo(vx, beamY + beamH + (major ? 10 : 6)); c.stroke();
  }

  hitZones.caliperJaw = { x: jawX - 8, y: beamY - 26, w: Math.max(48, sliderW + 16), h: beamH + 110, pxPerMm, minMm: obj.trueMm };

  // MAGNIFIED VERNIER INSET (Kaca Pembesar Skala Nonius)
  const boxY = beamY + beamH + 92;
  const boxH = Math.max(152, h - boxY - 12);
  const boxX = pad, boxW = w - pad * 2;
  roundRect(c, boxX, boxY, boxW, boxH, 10);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bfd4c8'; c.lineWidth = 1.4; c.stroke();

  // Header inside magnifier
  const magTitle = compact
    ? `KACA PEMBESAR · Utama (mm) & Nonius ${fmt(state.vernierRes, rd.dec)} mm`
    : `KACA PEMBESAR · Skala Utama (mm) & Nonius ${fmt(state.vernierRes, rd.dec)} mm`;
  fitCanvasText(c, magTitle, boxW - 24, compact ? 10.5 : 12, 8.5, 700);
  c.fillStyle = '#1a4e46'; c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(magTitle, boxX + 12, boxY + 9);

  // Dedicated scale viewport & separate footer strip (ZERO text over ticks!)
  const vpTop = boxY + 28;
  const footerH = 28;
  const vpBot = boxY + boxH - footerH - 6;
  const vpH = Math.max(82, vpBot - vpTop);
  const splitY = vpTop + Math.round(vpH * 0.52);

  const zoomLeft = boxX + (compact ? 22 : 30);
  const zoomRight = boxX + boxW - (compact ? 18 : 24);
  const zoomW = zoomRight - zoomLeft;
  const visSpanMm = nDiv === 10 ? 14 : 23;
  const zoomStartMm = Math.max(0, Math.floor(jawPosMm) - 2);
  const zPxPerMm = zoomW / visSpanMm;

  c.save();
  roundRect(c, boxX + 8, vpTop, boxW - 16, vpH, 7);
  c.clip();

  // Upper main scale band & lower vernier band
  c.fillStyle = '#f6faf7';
  c.fillRect(boxX + 8, vpTop, boxW - 16, splitY - vpTop);
  c.fillStyle = '#edf3ef';
  c.fillRect(boxX + 8, splitY, boxW - 16, vpBot - splitY);
  c.strokeStyle = '#79948b'; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(boxX + 8, splitY); c.lineTo(boxX + boxW - 8, splitY); c.stroke();

  // Zoomed main scale ticks (consistent mm units only!)
  const show5Lbl = 5 * zPxPerMm >= 34;
  for (let mm = zoomStartMm; mm <= zoomStartMm + visSpanMm + 2; mm++) {
    const tx = zoomLeft + (mm - zoomStartMm) * zPxPerMm;
    if (tx < boxX + 12 || tx > boxX + boxW - 12) continue;
    const is10 = mm % 10 === 0, is5 = mm % 5 === 0 && !is10;
    const th = is10 ? 22 : (is5 ? 16 : 11);
    const isSuTick = !state.m1Quiz && mm === rd.su;
    c.strokeStyle = isSuTick ? '#256a5f' : '#263a35';
    c.lineWidth = isSuTick ? 2.4 : (is10 ? 1.7 : 1);
    c.beginPath(); c.moveTo(tx, splitY); c.lineTo(tx, splitY - th); c.stroke();
    if (is10 || (is5 && show5Lbl)) {
      c.fillStyle = isSuTick ? '#1a4e46' : '#243732';
      c.font = cFont(compact ? 10 : 11, is10 ? 700 : 600, true);
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(String(mm), tx, splitY - th - 3);
    }
  }

  // Zoomed Vernier scale ticks
  for (let k = 0; k <= nDiv; k++) {
    const vMm = jawPosMm + k * stepMm;
    const vx = zoomLeft + (vMm - zoomStartMm) * zPxPerMm;
    if (vx < boxX + 10 || vx > boxX + boxW - 10) continue;
    const isMajor = nDiv === 10 ? true : (k % 2 === 0);
    const isMatch = !state.m1Quiz && k === rd.snIndex;
    const th = isMajor ? 20 : 12;

    if (isMatch) {
      c.fillStyle = 'rgba(156, 91, 34, 0.14)';
      c.fillRect(vx - 5, vpTop + 2, 10, vpH - 4);
    }

    c.strokeStyle = isMatch ? '#9c5b22' : (k === 0 ? '#256a5f' : '#2e443e');
    c.lineWidth = isMatch ? 2.6 : (k === 0 ? 2.1 : 1.1);
    c.beginPath(); c.moveTo(vx, splitY); c.lineTo(vx, splitY + th); c.stroke();

    if (isMajor) {
      const lbl = nDiv === 10 ? String(k) : String(k / 2);
      c.fillStyle = isMatch ? '#9c5b22' : (k === 0 ? '#1a4e46' : '#354d46');
      c.font = cFont(compact ? 9.5 : 11, (isMatch || k === 0) ? 700 : 600, true);
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(lbl, vx, splitY + th + 3);
    }
  }
  c.restore();

  // Dedicated footer bar below scale viewport
  const footY = vpBot + 4;
  roundRect(c, boxX + 8, footY, boxW - 16, footerH - 2, 6);
  c.fillStyle = state.m1Quiz ? '#fbf3e6' : '#f2f7f4'; c.fill();

  const footTxt = state.m1Quiz
    ? (compact
      ? 'Latihan: baca SU (kiri 0) + garis nonius paling berimpit.'
      : 'Mode Latihan: baca SU (mm) di kiri garis 0 nonius, lalu cari garis nonius yang paling berimpit.')
    : (compact
      ? `SU ${rd.su} + SN ${fmt(rd.snMm, rd.dec)} = (${fmt(rd.readingMm, rd.reportDec)} ± ${fmt(rd.unc, rd.reportDec)}) mm`
      : `SU = ${rd.su} mm  ·  Nonius = garis ke-${rd.snIndex} (+${fmt(rd.snMm, rd.dec)} mm)  →  (${fmt(rd.readingMm, rd.reportDec)} ± ${fmt(rd.unc, rd.reportDec)}) mm`);
  fitCanvasText(c, footTxt, boxW - 28, compact ? 10 : 11.5, 8.5, 600, !state.m1Quiz);
  c.fillStyle = state.m1Quiz ? '#9c5b22' : '#1a4e46';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(footTxt, boxX + boxW / 2, footY + (footerH - 2) / 2);

  c.restore();
}

function paintMicrometerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 12 : 22;
  const posMm = rd.posMm;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Dedicated top header bar (guaranteed no collision)
  const rightHdr = compact ? 'Maks. 25 mm · 0,01 mm' : 'Skala maks. 25,00 mm · NST 0,01 mm';
  const leftHdr = rd.clamped
    ? '✓ Ratchet klik (ideal)'
    : (compact ? '↔ Seret selubung putar' : '↔ Seret selubung putar ke kiri hingga rapat');
  c.font = cFont(compact ? 10.5 : 11.5, 600);
  const rightHdrW = c.measureText(rightHdr).width;
  c.fillStyle = '#5a6d66'; c.textAlign = 'right'; c.textBaseline = 'top';
  c.fillText(rightHdr, w - pad, 12);

  fitCanvasText(c, leftHdr, Math.max(90, w - pad * 2 - rightHdrW - 12), compact ? 10.5 : 11.5, 9.5, 700);
  c.fillStyle = rd.clamped ? '#1a4e46' : '#9c5b22';
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(leftHdr, pad, 12);

  // Responsive horizontal layout: fits 0..25 mm + thimble + ratchet strictly within [pad, w - pad]
  const axisY = compact ? 84 : 94;
  const availW = w - pad * 2;
  const leftM = compact ? 22 : 34;
  const ratchetW = compact ? 14 : 20;
  const thimbleW = compact ? 52 : 76;
  const shoulderW = 16;
  const usable = Math.max(120, availW - leftM - thimbleW - ratchetW - shoulderW);
  const gapMaxW = usable * 0.48;
  const sleeveTravelW = usable * 0.52;
  const pxPerMm = gapMaxW / 25;
  const anvilX = pad + leftM;
  const spindleX = anvilX + posMm * pxPerMm;
  const sleeveX = anvilX + gapMaxW + shoulderW;
  const sleeveW = sleeveTravelW + 14;
  const thimbleX = sleeveX + (posMm / 25) * sleeveTravelW;

  // C-Frame bow
  c.save();
  const bowDepth = compact ? 72 : 84;
  c.strokeStyle = '#365850'; c.lineWidth = compact ? 13 : 18; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(anvilX - 8, axisY);
  c.bezierCurveTo(anvilX - 20, axisY + bowDepth, sleeveX + 8, axisY + bowDepth, sleeveX + 6, axisY);
  c.stroke();
  c.strokeStyle = '#5d867b'; c.lineWidth = compact ? 3 : 4;
  c.beginPath();
  c.moveTo(anvilX - 8, axisY + 3);
  c.bezierCurveTo(anvilX - 17, axisY + bowDepth - 8, sleeveX + 5, axisY + bowDepth - 8, sleeveX + 4, axisY + 3);
  c.stroke();

  // Anvil (poros tetap)
  c.fillStyle = '#cfd9d6'; c.strokeStyle = '#4e635d'; c.lineWidth = 1.3;
  roundRect(c, anvilX - 16, axisY - 8, 16, 16, 2); c.fill(); c.stroke();

  // Specimen clamped between anvil and spindle
  const specW = Math.min(25, obj.trueMm) * pxPerMm;
  const specH = obj.shape === 'wire' ? 40 : Math.max(22, Math.min(48, specW + 14));
  drawM1Specimen(c, obj, anvilX + 1, axisY - specH / 2, Math.max(4, specW - 2), specH);

  // Spindle (poros geser)
  const spG = c.createLinearGradient(0, axisY - 7, 0, axisY + 7);
  spG.addColorStop(0, '#eef3f1'); spG.addColorStop(0.5, '#cbd7d3'); spG.addColorStop(1, '#98aba5');
  c.fillStyle = spG; c.strokeStyle = '#4d635c'; c.lineWidth = 1.2;
  c.fillRect(spindleX, axisY - 7, Math.max(10, sleeveX - spindleX), 14);
  c.strokeRect(spindleX, axisY - 7, Math.max(10, sleeveX - spindleX), 14);

  // Sleeve (selubung utama)
  const slG = c.createLinearGradient(0, axisY - 16, 0, axisY + 16);
  slG.addColorStop(0, '#e3ece9'); slG.addColorStop(0.45, '#ffffff'); slG.addColorStop(1, '#c3d2cd');
  roundRect(c, sleeveX, axisY - 16, sleeveW, 32, 4);
  c.fillStyle = slG; c.fill(); c.strokeStyle = '#536a63'; c.lineWidth = 1.3; c.stroke();

  // Datum line & mini ticks on sleeve
  c.strokeStyle = '#243530'; c.lineWidth = 1.1;
  c.beginPath(); c.moveTo(sleeveX + 6, axisY); c.lineTo(thimbleX, axisY); c.stroke();
  const miniPx = sleeveTravelW / 25;
  for (let m = 0; m <= 25; m++) {
    const mx = sleeveX + 6 + m * miniPx;
    if (mx > thimbleX - 1) break;
    c.beginPath(); c.moveTo(mx, axisY); c.lineTo(mx, axisY - (m % 5 === 0 ? 8 : 5)); c.stroke();
    if (m + 0.5 <= posMm) {
      const hx = mx + 0.5 * miniPx;
      if (hx < thimbleX - 1) { c.beginPath(); c.moveTo(hx, axisY); c.lineTo(hx, axisY + 5); c.stroke(); }
    }
  }

  // Thimble (selubung putar)
  const thG = c.createLinearGradient(0, axisY - 22, 0, axisY + 22);
  thG.addColorStop(0, '#c8d6d1'); thG.addColorStop(0.35, '#f6faf8'); thG.addColorStop(0.7, '#d9e5e0'); thG.addColorStop(1, '#9fb3ac');
  c.beginPath();
  c.moveTo(thimbleX, axisY - 16);
  c.lineTo(thimbleX + 13, axisY - 22);
  c.lineTo(thimbleX + thimbleW, axisY - 22);
  c.lineTo(thimbleX + thimbleW, axisY + 22);
  c.lineTo(thimbleX + 13, axisY + 22);
  c.lineTo(thimbleX, axisY + 16);
  c.closePath();
  c.fillStyle = thG; c.fill();
  c.strokeStyle = rd.clamped ? '#256a5f' : '#4a625b'; c.lineWidth = rd.clamped ? 1.8 : 1.4; c.stroke();

  c.strokeStyle = 'rgba(55, 80, 72, 0.28)'; c.lineWidth = 1;
  for (let kx = thimbleX + thimbleW * 0.45; kx < thimbleX + thimbleW - 5; kx += 5) {
    c.beginPath(); c.moveTo(kx, axisY - 19); c.lineTo(kx, axisY + 19); c.stroke();
  }
  // Ratchet knob
  roundRect(c, thimbleX + thimbleW, axisY - 10, ratchetW, 20, 4);
  c.fillStyle = '#b9cac3'; c.fill(); c.strokeStyle = '#536b63'; c.lineWidth = 1.2; c.stroke();

  hitZones.microThimble = { x: thimbleX - 10, y: axisY - 30, w: thimbleW + ratchetW + 20, h: 60, pxPerMm: miniPx, minMm: Math.min(25, obj.trueMm) };

  // MAGNIFIED MICROMETER SCALE INSET
  const boxY = axisY + bowDepth - 4;
  const boxH = Math.max(160, h - boxY - 12);
  const boxX = pad, boxW = w - pad * 2;
  roundRect(c, boxX, boxY, boxW, boxH, 10);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bfd4c8'; c.lineWidth = 1.4; c.stroke();

  const magTitle = compact
    ? 'KACA PEMBESAR · Utama (0,5 mm) + Putar (0,01 mm)'
    : 'KACA PEMBESAR · Skala Utama (0,5 mm) + Skala Putar (0,01 mm)';
  fitCanvasText(c, magTitle, boxW - 24, compact ? 10.5 : 12, 8.5, 700);
  c.fillStyle = '#1a4e46'; c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(magTitle, boxX + 12, boxY + 9);

  // Separate clipped scale viewport & dedicated footer bar (NEVER collides with thimble numbers!)
  const vpTop = boxY + 28;
  const footerH = 28;
  const vpBot = boxY + boxH - footerH - 6;
  const vpH = Math.max(92, vpBot - vpTop);
  const midY = vpTop + vpH * 0.52;
  const edgeX = boxX + Math.round(boxW * 0.60);

  c.save();
  roundRect(c, boxX + 8, vpTop, boxW - 16, vpH, 7);
  c.clip();

  // Sleeve left half
  const zSlG = c.createLinearGradient(0, vpTop, 0, vpBot);
  zSlG.addColorStop(0, '#eef4f1'); zSlG.addColorStop(0.5, '#ffffff'); zSlG.addColorStop(1, '#e0eae5');
  c.fillStyle = zSlG; c.fillRect(boxX + 8, vpTop, edgeX - (boxX + 8), vpH);

  // Horizontal datum line
  c.strokeStyle = '#243530'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(boxX + 12, midY); c.lineTo(edgeX, midY); c.stroke();

  // Sleeve ticks (1 mm above datum, 0,5 mm below datum) with collision-free labels
  const zPx = compact ? 22 : 30;
  const startM = Math.max(0, Math.floor(posMm) - 8);
  const drawnLabelXs = [];

  for (let m = startM; m <= Math.floor(posMm); m++) {
    const tx = edgeX - (posMm - m) * zPx;
    if (tx < boxX + 14 || tx > edgeX + 0.5) continue;
    const is5 = m % 5 === 0;
    const highlightInt = !state.m1Quiz && m === Math.floor(rd.sleeveMm);
    c.strokeStyle = highlightInt ? '#256a5f' : '#263833';
    c.lineWidth = highlightInt ? 2.2 : (is5 ? 1.8 : 1.3);
    c.beginPath(); c.moveTo(tx, midY); c.lineTo(tx, midY - (is5 ? 24 : 16)); c.stroke();

    if (is5) {
      const lbl = String(m);
      c.font = cFont(compact ? 11 : 12, 700, true);
      const tw = c.measureText(lbl).width;
      const rightLimit = edgeX - 5;
      let lx = tx;
      let align = 'center';
      if (tx + tw / 2 > rightLimit) {
        lx = rightLimit;
        align = 'right';
      }
      c.fillStyle = highlightInt ? '#1a4e46' : '#243832';
      c.textAlign = align; c.textBaseline = 'bottom';
      c.fillText(lbl, lx, midY - 27);
      drawnLabelXs.push(align === 'right' ? lx - tw / 2 : lx);
    }

    // Half-millimeter tick below datum line
    const halfMm = m + 0.5;
    if (halfMm <= posMm + 0.001) {
      const hx = edgeX - (posMm - halfMm) * zPx;
      if (hx > boxX + 14 && hx <= edgeX + 0.5) {
        const isActiveHalf = !state.m1Quiz && Math.abs(halfMm - rd.sleeveMm) < 0.01;
        c.strokeStyle = isActiveHalf ? '#256a5f' : '#354d46';
        c.lineWidth = isActiveHalf ? 2.3 : 1.3;
        c.beginPath(); c.moveTo(hx, midY); c.lineTo(hx, midY + 16); c.stroke();
        if (isActiveHalf && hx <= edgeX - 6) {
          const lx = Math.min(hx, edgeX - 18);
          c.fillStyle = 'rgba(255,255,255,0.92)';
          roundRect(c, lx - 15, midY + 18, 30, 14, 3); c.fill();
          c.fillStyle = '#1a4e46'; c.font = cFont(10, 700, true);
          c.textAlign = 'center'; c.textBaseline = 'top';
          c.fillText('+0,5', lx, midY + 19);
        }
      }
    }
  }

  // Label current integer mm tick only if not a multiple of 5 and safely spaced from any 5-mm label
  const curInt = Math.floor(posMm);
  if (curInt % 5 !== 0) {
    const tx = edgeX - (posMm - curInt) * zPx;
    const lbl = String(curInt);
    c.font = cFont(compact ? 10.5 : 11.5, 600, true);
    const tw = c.measureText(lbl).width;
    const rightLimit = edgeX - 5;
    const lx = tx + tw / 2 > rightLimit ? rightLimit : tx;
    const centerEst = tx + tw / 2 > rightLimit ? lx - tw / 2 : lx;
    const clear = drawnLabelXs.every((dx) => Math.abs(dx - centerEst) >= 24);
    if (clear && tx > boxX + 20) {
      c.fillStyle = '#4a6058';
      c.textAlign = tx + tw / 2 > rightLimit ? 'right' : 'center';
      c.textBaseline = 'bottom';
      c.fillText(lbl, lx, midY - 19);
    }
  }

  // Rotating thimble drum on right of edgeX
  const zThG = c.createLinearGradient(0, vpTop, 0, vpBot);
  zThG.addColorStop(0, '#c6d5d0'); zThG.addColorStop(0.25, '#f2f7f5'); zThG.addColorStop(0.52, '#ffffff'); zThG.addColorStop(0.82, '#dbe6e1'); zThG.addColorStop(1, '#aebfb9');
  c.fillStyle = zThG;
  c.fillRect(edgeX, vpTop, boxX + boxW - 8 - edgeX, vpH);
  c.strokeStyle = '#4c635c'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(edgeX, vpTop); c.lineTo(edgeX, vpBot); c.stroke();

  // Thimble graduations (increasing upward: 5 above 0, 45 below 0 — matches right-hand micrometer screw)
  const exactDiv = ((posMm % 0.5) / 0.01 + 50) % 50;
  const pxPerDiv = clamp(vpH / 12, 8.5, 13);
  for (let offset = -7; offset <= 7; offset++) {
    const divNum = ((Math.round(exactDiv) + offset) % 50 + 50) % 50;
    const fracOff = (Math.round(exactDiv) + offset) - exactDiv;
    const ty = midY - fracOff * pxPerDiv;
    if (ty < vpTop + 8 || ty > vpBot - 8) continue;
    const is5 = divNum % 5 === 0;
    const isCenter = !state.m1Quiz && Math.abs(fracOff) < 0.35;
    c.strokeStyle = isCenter ? '#9c5b22' : '#263a35';
    c.lineWidth = isCenter ? 2.3 : (is5 ? 1.5 : 1);
    const tickLen = is5 ? 26 : 15;
    c.beginPath(); c.moveTo(edgeX, ty); c.lineTo(edgeX + tickLen, ty); c.stroke();
    if (is5) {
      c.fillStyle = isCenter ? '#9c5b22' : '#243732';
      c.font = cFont(compact ? 11 : 12, isCenter ? 700 : 600, true);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(String(divNum), edgeX + tickLen + 6, ty);
    }
  }

  // Datum arrow on sleeve pointing to active thimble graduation
  c.fillStyle = state.m1Quiz ? '#4a6058' : '#9c5b22';
  c.beginPath();
  c.moveTo(edgeX - 9, midY - 4); c.lineTo(edgeX - 2, midY); c.lineTo(edgeX - 9, midY + 4);
  c.closePath(); c.fill();

  c.restore();

  // Dedicated footer bar below scale viewport
  const footY = vpBot + 4;
  roundRect(c, boxX + 8, footY, boxW - 16, footerH - 2, 6);
  c.fillStyle = state.m1Quiz ? '#fbf3e6' : '#f2f7f4'; c.fill();

  const footTxt = state.m1Quiz
    ? (compact
      ? 'Latihan: skala utama (atas/bawah) + skala putar sejajar sumbu.'
      : 'Mode Latihan: jumlahkan skala utama (atas/bawah) + skala putar sejajar sumbu.')
    : (compact
      ? `Utama ${fmt(rd.sleeveMm, 2)} + Putar ${fmt(rd.thimbleMm, 2)} = (${fmt(rd.readingMm, 3)} ± 0,005) mm`
      : `Skala utama = ${fmt(rd.sleeveMm, 2)} mm  ·  Skala putar = ${rd.thimbleDiv} × 0,01 = ${fmt(rd.thimbleMm, 2)} mm`);
  fitCanvasText(c, footTxt, boxW - 28, compact ? 10 : 11.5, 8.5, 600, !state.m1Quiz);
  c.fillStyle = state.m1Quiz ? '#9c5b22' : '#1a4e46';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(footTxt, boxX + boxW / 2, footY + (footerH - 2) / 2);

  c.restore();
}
