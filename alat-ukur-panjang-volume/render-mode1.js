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
    const cx = x + w / 2, cy = y + h / 2;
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

// Shared helpers for annotations on the instrument diagrams. Measure using the font
// that will draw the label; reserve a separate band from the moving scales.
function stageLines(c, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(/[ \t\n]+/)) {
    const next = line ? line + ' ' + word : word;
    if (line && c.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function stageDrawLines(c, lines, x, y, lineHeight = 16) {
  c.textBaseline = 'top';
  lines.forEach((line, index) => c.fillText(line, x, y + index * lineHeight));
}

function paintRulerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 16 : 30;
  const maxMm = 70; // 0 to 7 cm
  const rulerX = pad + 12;
  const rulerW = w - (pad + 12) * 2;
  const pxPerMm = rulerW / maxMm;
  const rulerH = compact ? 64 : 74;
  const readFont = `730 ${compact ? 11.5 : 13}px "Segoe UI", sans-serif`;
  c.font = readFont;
  const message = state.m1Quiz
    ? 'Mode Latihan: baca posisi kedua tepi benda, lalu hitung selisihnya (mm).'
    : `x₁ = ${fmt(rd.startMm, 0)} mm  ·  x₂ = ${fmt(rd.endMm, 0)} mm  →  L = ${fmt(rd.readingMm, 0)} ± 0,5 mm (${fmt(rd.readingMm / 10, 1)} cm)`;
  const readLines = stageLines(c, message, w - 2 * pad - 28);
  const callH = readLines.length * 16 + 20;
  const rulerY = Math.min(h * 0.56, h - rulerH - callH - 36);

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Subtle workbench grid
  c.strokeStyle = 'rgba(130,165,152,0.12)'; c.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 28) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
  for (let gy = 24; gy < h; gy += 28) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }

  // Draw Specimen sitting cleanly above the ruler
  const objX = rulerX + rd.startMm * pxPerMm;
  const objW = obj.trueMm * pxPerMm;
  const objH = obj.shape === 'sphere' || obj.shape === 'pipe' ? Math.max(26, Math.min(72, objW)) : 52;
  const gap = 10;
  const objY = rulerY - gap - objH;
  drawM1Specimen(c, obj, objX, objY, objW, objH);
  hitZones.rulerObj = { x: objX - 10, y: objY - 10, w: Math.max(44, objW + 20), h: objH + 20, pxPerMm };

  // Specimen label
  c.textAlign = 'left';
  c.fillStyle = '#25433c'; c.font = `750 ${compact ? 11.5 : 13}px "Segoe UI", sans-serif`;
  stageDrawLines(c, stageLines(c, `${obj.name} · seret mendatar`, w - 2 * pad), pad, 14);

  // Ruler body (satin wood/acrylic metric scale)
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
    const th = isCm ? 26 : (isHalf ? 18 : 11);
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
  c.fillText('cm · NST = 1 mm', rulerX + rulerW + 6, rulerY + rulerH - 8);

  // Reference vertical line at start edge
  c.save();
  c.setLineDash([4, 3]);
  c.strokeStyle = '#2e786c'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(objX, objY + objH); c.lineTo(objX, rulerY + 24); c.stroke();
  c.restore();

  // Eye & Parallax line of sight at the right edge of the object
  const trueEdgeX = objX + objW;
  const apparentX = clamp(rulerX + rd.exactApparentEnd * pxPerMm, rulerX, rulerX + rulerW);
  const eyeY = Math.max(36, objY - 46);
  const eyeX = clamp(trueEdgeX - Math.tan((state.parallaxDeg * Math.PI) / 180) * (rulerY - eyeY), 46, w - 46);

  // True perpendicular dashed reference
  c.save();
  c.setLineDash([3, 3]);
  c.strokeStyle = 'rgba(46,120,108,0.45)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(trueEdgeX, objY + objH); c.lineTo(trueEdgeX, rulerY + 26); c.stroke();

  // Actual sight ray from eye through right edge down to ruler
  c.setLineDash([]);
  c.strokeStyle = rd.hasParallax ? '#b4332a' : '#2e786c';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(eyeX, eyeY + 10); c.lineTo(trueEdgeX, objY + objH * 0.5); c.lineTo(apparentX, rulerY + 14); c.stroke();

  // Marker dot on ruler
  c.beginPath(); c.arc(apparentX, rulerY + 4, 4.5, 0, Math.PI * 2);
  c.fillStyle = rd.hasParallax ? '#b4332a' : '#2e786c'; c.fill();

  // Eye icon
  c.beginPath();
  c.moveTo(eyeX - 14, eyeY);
  c.quadraticCurveTo(eyeX, eyeY - 11, eyeX + 14, eyeY);
  c.quadraticCurveTo(eyeX, eyeY + 11, eyeX - 14, eyeY);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#b4332a' : '#2e786c'; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.arc(eyeX, eyeY, 4.2, 0, Math.PI * 2);
  c.fillStyle = rd.hasParallax ? '#b4332a' : '#244f46'; c.fill();

  // Eye label pill
  const eyeTxt = rd.hasParallax ? `Paralaks (${state.parallaxDeg > 0 ? '+' : ''}${state.parallaxDeg}°)` : 'Pandangan tegak lurus (0°)';
  c.font = '740 11px "Segoe UI", sans-serif';
  const etw = Math.ceil(c.measureText(eyeTxt).width) + 16;
  const rightBox = eyeX + 20;
  const leftBox = eyeX - 20 - etw;
  const fitsRight = rightBox + etw <= w - 10;
  const fitsLeft = leftBox >= 10;
  const exBox = fitsRight ? rightBox : fitsLeft ? leftBox : clamp(eyeX - etw / 2, 10, w - etw - 10);
  const pillY = fitsRight || fitsLeft ? eyeY : eyeY - 26;
  roundRect(c, exBox, pillY - 11, etw, 22, 6);
  c.fillStyle = rd.hasParallax ? '#fdf1f0' : '#eaf6f0'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#e2a9a3' : '#a8d1be'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = rd.hasParallax ? '#99251d' : '#1d5d51';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(eyeTxt, exBox + etw / 2, pillY);
  c.restore();

  // The readout stays below the instrument, including in quiz mode.
  const callY = rulerY + rulerH + 18;
  roundRect(c, pad, callY, w - pad * 2, callH, 10);
  c.fillStyle = rd.hasParallax ? '#fdf4f3' : '#f1f8f4'; c.fill();
  c.strokeStyle = rd.hasParallax ? '#e6bab5' : '#cde2d6'; c.lineWidth = 1.2; c.stroke();
  c.textAlign = 'left';
  c.fillStyle = rd.hasParallax ? '#8c241c' : '#215449';
  c.font = readFont;
  stageDrawLines(c, readLines, pad + 14, callY + 10);
}

function paintCaliperMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 14 : 24;
  const maxMm = 52;
  const beamX = pad + (compact ? 42 : 58);
  const beamW = w - beamX - pad;
  const pxPerMm = beamW / maxMm;
  const beamY = compact ? 64 : 68;
  const beamH = 38;
  const jawPosMm = Math.max(obj.trueMm, state.caliperMm);
  const jawX = beamX + jawPosMm * pxPerMm;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Brushed steel gradient
  const steelG = c.createLinearGradient(0, beamY - 26, 0, beamY + beamH + 92);
  steelG.addColorStop(0, '#e6ece9'); steelG.addColorStop(0.5, '#f6f9f8'); steelG.addColorStop(1, '#cfd9d5');

  // Fixed upper & lower jaw (left side at x = beamX)
  c.save();
  c.beginPath();
  c.moveTo(beamX, beamY);
  c.lineTo(beamX, beamY - 28);
  c.lineTo(beamX - 18, beamY - 28);
  c.lineTo(beamX - 24, beamY);
  c.lineTo(beamX - 30, beamY);
  c.lineTo(beamX - 30, beamY + beamH + 58);
  c.lineTo(beamX - 14, beamY + beamH + 86);
  c.lineTo(beamX, beamY + beamH + 86);
  c.closePath();
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#60736d'; c.lineWidth = 1.5; c.stroke();

  // Main horizontal beam
  roundRect(c, beamX, beamY, beamW, beamH, 3);
  c.fillStyle = steelG; c.fill();
  c.strokeStyle = '#60736d'; c.lineWidth = 1.4; c.stroke();

  // Main scale ticks (bottom edge of beam)
  for (let mm = 0; mm <= maxMm; mm++) {
    const tx = beamX + mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 15 : (isHalf ? 11 : 7);
    c.strokeStyle = '#263833'; c.lineWidth = isCm ? 1.4 : 0.9;
    c.beginPath(); c.moveTo(tx, beamY + beamH); c.lineTo(tx, beamY + beamH - th); c.stroke();
    if (isCm) {
      c.fillStyle = '#243732'; c.font = `750 ${compact ? 10 : 11.5}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(String(mm / 10), tx, beamY + beamH - th - 2);
    }
  }
  c.fillStyle = '#5c7069'; c.font = '700 10.5px "Segoe UI", sans-serif';
  c.textAlign = 'right'; c.textBaseline = 'bottom';
  c.fillText('Skala Utama (cm)', beamX + beamW - 2, beamY - 6);

  // Specimen placed between fixed jaw (beamX) and sliding jaw (jawX)
  const objW = obj.trueMm * pxPerMm;
  const objH = obj.shape === 'sphere' || obj.shape === 'pipe' ? Math.max(22, Math.min(68, objW)) : 56;
  const objY = beamY + beamH + 26 + (56 - objH) / 2;
  drawM1Specimen(c, obj, beamX + 1, objY, Math.max(4, objW - 2), objH);

  // Sliding Vernier jaw assembly
  const nDiv = state.vernierRes === 0.1 ? 10 : 20;
  const vernierSpanMm = state.vernierRes === 0.1 ? 9 : 19;
  const sliderW = Math.max(vernierSpanMm * pxPerMm + 28, compact ? 92 : 122);
  const vernierG = c.createLinearGradient(0, beamY - 26, 0, beamY + beamH + 90);
  vernierG.addColorStop(0, '#dde7e3'); vernierG.addColorStop(0.5, '#eef5f2'); vernierG.addColorStop(1, '#c3d3cd');

  c.beginPath();
  c.moveTo(jawX, beamY - 28);
  c.lineTo(jawX + 18, beamY - 28);
  c.lineTo(jawX + 24, beamY - 4);
  c.lineTo(jawX + sliderW, beamY - 4);
  c.lineTo(jawX + sliderW, beamY + beamH + 22);
  c.lineTo(jawX + 28, beamY + beamH + 22);
  c.lineTo(jawX + 28, beamY + beamH + 58);
  c.lineTo(jawX + 14, beamY + beamH + 86);
  c.lineTo(jawX, beamY + beamH + 86);
  c.closePath();
  c.fillStyle = vernierG; c.fill();
  c.strokeStyle = rd.clamped ? '#26776a' : '#586e67'; c.lineWidth = rd.clamped ? 2 : 1.5; c.stroke();

  // Window cutout to show main scale through slider
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(jawX + 4, beamY + 4, sliderW - 8, beamH - 8);

  // Vernier scale ticks along top of lower slider ledge
  const stepMm = vernierSpanMm / nDiv;
  for (let k = 0; k <= nDiv; k++) {
    const vx = jawX + k * stepMm * pxPerMm;
    const major = nDiv === 10 ? (k % 5 === 0) : (k % 2 === 0);
    const isMatch = k === rd.snIndex;
    c.strokeStyle = isMatch ? '#ad6d33' : '#253934';
    c.lineWidth = isMatch ? 2.1 : (major ? 1.3 : 0.9);
    c.beginPath(); c.moveTo(vx, beamY + beamH); c.lineTo(vx, beamY + beamH + (major ? 11 : 7)); c.stroke();
  }
  // Thumb grip knurl on sliding jaw
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#738b83';
    c.fillRect(jawX + sliderW - 22 + i * 4, beamY + beamH + 9, 2, 9);
  }

  hitZones.caliperJaw = { x: jawX - 8, y: beamY - 30, w: sliderW + 16, h: beamH + 120, pxPerMm, minMm: obj.trueMm };

  // Label drag cue
  c.fillStyle = rd.clamped ? '#1f6457' : '#8c5319';
  c.font = '740 11px "Segoe UI", sans-serif';
  c.textAlign = 'left'; c.textBaseline = 'top';
  const jawNote = rd.clamped ? '✓ Rahang menjepit benda' : '↔ Seret rahang ke kiri untuk menjepit';
  stageDrawLines(c, stageLines(c, jawNote, w - 2 * pad), pad, 14);

  // MAGNIFIED VERNIER INSET (Kaca Pembesar Skala Nonius)
  const boxY = beamY + beamH + 102;
  const boxH = Math.max(138, h - boxY - 14);
  const boxX = pad, boxW = w - pad * 2;
  roundRect(c, boxX, boxY, boxW, boxH, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bed5c8'; c.lineWidth = 1.6; c.stroke();

  c.fillStyle = '#24584d'; c.font = `800 ${compact ? 10.5 : 12}px "Segoe UI", sans-serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(`KACA PEMBESAR SKALA · Nonius ${fmt(state.vernierRes, state.vernierRes === 0.1 ? 1 : 2)} mm`, boxX + 14, boxY + 10);

  // Zoomed coordinate frame centered around the Vernier span
  const zoomLeft = boxX + 18, zoomRight = boxX + boxW - 18;
  const zoomW = zoomRight - zoomLeft;
  const visSpanMm = nDiv === 10 ? 15 : 23;
  const zoomStartMm = Math.max(0, Math.floor(jawPosMm) - 2);
  const zPxPerMm = zoomW / visSpanMm;
  // Keep the legend below the scales, not in the clipped drawing area.
  const legendFont = '740 11px "Segoe UI", sans-serif';
  const legendText = state.m1Quiz
    ? 'Mode Latihan: temukan skala utama di kiri nol serta garis nonius yang berimpit.'
    : `SU = ${rd.su} mm  ·  Garis ${rd.snIndex} berimpit (+${fmt(rd.snMm, rd.dec)} mm)`;
  c.font = legendFont;
  const legendLines = stageLines(c, legendText, boxW - 28);
  const legendY = boxY + boxH - legendLines.length * 16 - 10;
  const scaleTop = boxY + 28;
  const scaleBottom = legendY - 6;
  const splitY = Math.round((scaleTop + scaleBottom) / 2);

  c.save();
  roundRect(c, boxX + 8, scaleTop, boxW - 16, scaleBottom - scaleTop, 8);
  c.clip();

  // Upper main scale band
  c.fillStyle = '#f5f9f6';
  c.fillRect(boxX + 8, boxY + 28, boxW - 16, splitY - (boxY + 28));
  // Lower vernier band
  c.fillStyle = '#edf3f0';
  c.fillRect(boxX + 8, splitY, boxW - 16, scaleBottom - splitY);
  c.strokeStyle = '#79948b'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(boxX + 8, splitY); c.lineTo(boxX + boxW - 8, splitY); c.stroke();

  // Draw zoomed main scale ticks
  for (let mm = zoomStartMm; mm <= zoomStartMm + visSpanMm + 2; mm++) {
    const tx = zoomLeft + (mm - zoomStartMm) * zPxPerMm;
    const isCm = mm % 10 === 0, isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 26 : (isHalf ? 19 : 13);
    c.strokeStyle = mm === rd.su ? '#26776a' : '#2c413b';
    c.lineWidth = mm === rd.su ? 2.4 : (isCm ? 1.8 : 1.1);
    c.beginPath(); c.moveTo(tx, splitY); c.lineTo(tx, splitY - th); c.stroke();
    if (isCm || isHalf) {
      c.fillStyle = '#253934'; c.font = `750 ${compact ? 10 : 12}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      const label = isCm ? `${mm / 10} cm` : String(mm);
      const half = c.measureText(label).width / 2;
      if (tx - half >= boxX + 10 && tx + half <= boxX + boxW - 10) {
        c.fillText(label, tx, splitY - th - 3);
      }
    }
  }

  // Draw zoomed Vernier ticks
  for (let k = 0; k <= nDiv; k++) {
    const vMm = jawPosMm + k * stepMm;
    const vx = zoomLeft + (vMm - zoomStartMm) * zPxPerMm;
    const isMajor = nDiv === 10 ? true : (k % 2 === 0);
    const isMatch = k === rd.snIndex;
    const th = isMajor ? 22 : 14;
    c.strokeStyle = isMatch ? '#b66920' : (k === 0 ? '#26776a' : '#324841');
    c.lineWidth = isMatch ? 2.8 : (k === 0 ? 2.2 : 1.2);
    c.beginPath(); c.moveTo(vx, splitY); c.lineTo(vx, splitY + th); c.stroke();

    if (isMatch) {
      // Highlight vertical coincidence alignment beam
      c.fillStyle = 'rgba(173,109,51,0.16)';
      c.fillRect(vx - 6, boxY + 30, 12, boxH - 40);
    }
    if (isMajor) {
      const lbl = nDiv === 10 ? String(k) : String(k / 2);
      c.fillStyle = isMatch ? '#9e5816' : (k === 0 ? '#1d6558' : '#354d46');
      c.font = `${isMatch || k === 0 ? 800 : 650} ${compact ? 9.5 : 11}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'top';
      const half = c.measureText(lbl).width / 2;
      if (vx - half >= boxX + 10 && vx + half <= boxX + boxW - 10) {
        c.fillText(lbl, vx, splitY + th + 3);
      }
    }
  }

  c.restore();
  c.fillStyle = state.m1Quiz ? '#7e4b16' : '#1b5f52';
  c.font = legendFont;
  c.textAlign = 'left';
  stageDrawLines(c, legendLines, boxX + 14, legendY);
  c.restore();
}

function paintMicrometerMode(c, w, h) {
  const obj = getM1Obj();
  const rd = computeMode1Reading();
  const compact = w < 520;
  const pad = compact ? 14 : 24;
  const posMm = Math.max(Math.min(25, obj.trueMm), Math.min(25, state.microMm));

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Top half: Realistic C-frame micrometer with anvil, specimen, spindle, sleeve, thimble, ratchet
  const headFont = '740 11.5px "Segoe UI", sans-serif';
  c.font = headFont;
  const status = rd.clamped ? '✓ Ratchet klik · benda terjepit' : '↔ Geser selubung hingga menyentuh benda';
  const limits = 'Skala maks. 25,00 mm · NST 0,01 mm';
  const headerW = w - 2 * pad;
  const inlineHeader = c.measureText(status).width + c.measureText(limits).width + 20 <= headerW;
  const statusLines = stageLines(c, status, headerW);
  const limitLines = stageLines(c, limits, headerW);
  const headerRows = inlineHeader ? 1 : statusLines.length + limitLines.length;
  const axisY = Math.max(compact ? 91 : 100, 67 + headerRows * 16);
  const k = compact ? Math.min(1, headerW / 375) : 1;
  const anvilX = pad + (compact ? 42 * k : 76);
  const pxPerMm = compact ? 4.2 * k : clamp((w * 0.28) / 25, 4.2, 8.2);
  const spindleX = anvilX + posMm * pxPerMm;
  const sleeveX = anvilX + 25 * pxPerMm + 22 * k;
  const sleeveW = compact ? 124 * k : 168;
  const thimbleX = sleeveX + (posMm / 25) * (sleeveW - 22 * k);
  const thimbleW = compact ? 68 * k : 88;

  // C-Frame bow
  c.save();
  c.strokeStyle = '#365850'; c.lineWidth = compact ? 16 : 20; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(anvilX - 10, axisY);
  c.bezierCurveTo(anvilX - 28, axisY + 95, sleeveX + 10, axisY + 95, sleeveX + 8, axisY);
  c.stroke();
  c.strokeStyle = '#5d867b'; c.lineWidth = 4;
  c.beginPath();
  c.moveTo(anvilX - 10, axisY + 4);
  c.bezierCurveTo(anvilX - 24, axisY + 86, sleeveX + 6, axisY + 86, sleeveX + 5, axisY + 4);
  c.stroke();

  // Anvil (poros tetap)
  c.fillStyle = '#cfd9d6'; c.strokeStyle = '#4e635d'; c.lineWidth = 1.4;
  roundRect(c, anvilX - 18, axisY - 9, 18, 18, 2); c.fill(); c.stroke();

  // Specimen clamped between anvilX and spindleX
  const specW = Math.min(25, obj.trueMm) * pxPerMm;
  const specH = obj.shape === 'wire' ? 46 : Math.max(24, Math.min(54, specW + 16));
  drawM1Specimen(c, obj, anvilX + 1, axisY - specH / 2, Math.max(4, specW - 2), specH);

  // Spindle (poros geser)
  const spG = c.createLinearGradient(0, axisY - 8, 0, axisY + 8);
  spG.addColorStop(0, '#eef3f1'); spG.addColorStop(0.5, '#cbd7d3'); spG.addColorStop(1, '#98aba5');
  c.fillStyle = spG; c.strokeStyle = '#4d635c'; c.lineWidth = 1.3;
  c.fillRect(spindleX, axisY - 8, Math.max(12, sleeveX - spindleX), 16);
  c.strokeRect(spindleX, axisY - 8, Math.max(12, sleeveX - spindleX), 16);

  // Sleeve (selubung utama)
  const slG = c.createLinearGradient(0, axisY - 18, 0, axisY + 18);
  slG.addColorStop(0, '#e3ece9'); slG.addColorStop(0.45, '#ffffff'); slG.addColorStop(1, '#c3d2cd');
  roundRect(c, sleeveX, axisY - 18, sleeveW, 36, 4);
  c.fillStyle = slG; c.fill(); c.strokeStyle = '#536a63'; c.lineWidth = 1.4; c.stroke();
  // Datum line on sleeve
  c.strokeStyle = '#253934'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(sleeveX + 6, axisY); c.lineTo(thimbleX, axisY); c.stroke();

  // Mini ticks on sleeve
  const miniPx = (sleeveW - 22 * k) / 25;
  for (let m = 0; m <= 25; m++) {
    const mx = sleeveX + 8 + m * miniPx;
    if (mx > thimbleX - 1) break;
    c.beginPath(); c.moveTo(mx, axisY); c.lineTo(mx, axisY - (m % 5 === 0 ? 9 : 5)); c.stroke();
    if (m + 0.5 <= posMm) {
      const hx = mx + 0.5 * miniPx;
      if (hx < thimbleX - 1) { c.beginPath(); c.moveTo(hx, axisY); c.lineTo(hx, axisY + 5); c.stroke(); }
    }
  }

  // Thimble (selubung putar)
  const thG = c.createLinearGradient(0, axisY - 25, 0, axisY + 25);
  thG.addColorStop(0, '#c8d6d1'); thG.addColorStop(0.35, '#f6faf8'); thG.addColorStop(0.7, '#d9e5e0'); thG.addColorStop(1, '#9fb3ac');
  c.beginPath();
  c.moveTo(thimbleX, axisY - 18);
  c.lineTo(thimbleX + 16, axisY - 25);
  c.lineTo(thimbleX + thimbleW, axisY - 25);
  c.lineTo(thimbleX + thimbleW, axisY + 25);
  c.lineTo(thimbleX + 16, axisY + 25);
  c.lineTo(thimbleX, axisY + 18);
  c.closePath();
  c.fillStyle = thG; c.fill();
  c.strokeStyle = rd.clamped ? '#26776a' : '#4a625b'; c.lineWidth = rd.clamped ? 2 : 1.5; c.stroke();

  // Knurling texture on right half of thimble
  c.strokeStyle = 'rgba(55,80,72,0.28)'; c.lineWidth = 1;
  for (let kx = thimbleX + thimbleW * 0.45; kx < thimbleX + thimbleW - 6; kx += 5) {
    c.beginPath(); c.moveTo(kx, axisY - 22); c.lineTo(kx, axisY + 22); c.stroke();
  }
  // Ratchet knob
  roundRect(c, thimbleX + thimbleW, axisY - 11, 22 * k, 22, 4);
  c.fillStyle = '#b9cac3'; c.fill(); c.strokeStyle = '#536b63'; c.lineWidth = 1.3; c.stroke();

  hitZones.microThimble = { x: thimbleX - 12, y: axisY - 34, w: thimbleW + 44, h: 68, pxPerMm: miniPx, minMm: Math.min(25, obj.trueMm) };

  c.font = headFont;
  c.fillStyle = rd.clamped ? '#1f6457' : '#8c5319';
  c.textAlign = 'left';
  stageDrawLines(c, statusLines, pad, 12);
  c.fillStyle = '#5c726a';
  c.textAlign = inlineHeader ? 'right' : 'left';
  stageDrawLines(c, limitLines, inlineHeader ? w - pad : pad, inlineHeader ? 12 : 12 + statusLines.length * 16);

  const boxY = axisY + 86;
  const boxX = pad, boxW = w - pad * 2, boxH = h - boxY - 14;
  roundRect(c, boxX, boxY, boxW, boxH, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#bed5c8'; c.lineWidth = 1.6; c.stroke();

  c.fillStyle = '#24584d'; c.font = '800 11.5px "Segoe UI", sans-serif';
  c.textAlign = 'left';
  const title = stageLines(c, 'Kaca Pembesar · Selubung (0,5 mm) dan Skala Putar (0,01 mm)', boxW - 28);
  stageDrawLines(c, title, boxX + 14, boxY + 10);

  const captionFont = '760 11px "Segoe UI", sans-serif';
  c.font = captionFont;
  const captionA = stageLines(c, state.m1Quiz
    ? 'Mode Latihan: jumlahkan bacaan selubung dan skala putar yang sejajar garis.'
    : `Selubung = ${fmt(rd.sleeveMm, 2)} mm`, boxW - 28);
  const captionB = state.m1Quiz ? [] : stageLines(c,
    `Skala putar = ${rd.thimbleDiv} × 0,01 = ${fmt(rd.thimbleMm, 2)} mm`, boxW - 28);
  const captionY = boxY + boxH - 10 - (captionA.length + captionB.length) * 16;
  const innerY = boxY + 15 + title.length * 16;
  const innerH = captionY - 7 - innerY;
  const midY = innerY + innerH * 0.52;
  const edgeX = boxX + Math.round(boxW * 0.62);

  c.save();
  roundRect(c, boxX + 10, innerY, boxW - 20, innerH, 8);
  c.clip();

  // Sleeve left section
  const zSlG = c.createLinearGradient(0, innerY, 0, innerY + innerH);
  zSlG.addColorStop(0, '#eef4f1'); zSlG.addColorStop(0.5, '#ffffff'); zSlG.addColorStop(1, '#e0eae5');
  c.fillStyle = zSlG; c.fillRect(boxX + 10, innerY, edgeX - (boxX + 10), innerH);

  // Horizontal datum line
  c.strokeStyle = '#253934'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(boxX + 14, midY); c.lineTo(edgeX, midY); c.stroke();

  // Sleeve ticks positioned relative to posMm at edgeX
  const zPx = compact ? 22 : 30; // px per 1 mm on magnified sleeve
  const startM = Math.max(0, Math.floor(posMm) - 8);
  for (let m = startM; m <= Math.floor(posMm) + 1; m++) {
    const tx = edgeX - (posMm - m) * zPx;
    if (tx < boxX + 14 || tx > edgeX + 1) continue;
    const is5 = m % 5 === 0;
    c.strokeStyle = m === Math.floor(rd.sleeveMm) ? '#26776a' : '#263833';
    c.lineWidth = is5 ? 2 : 1.4;
    c.beginPath(); c.moveTo(tx, midY); c.lineTo(tx, midY - (is5 ? 28 : 18)); c.stroke();
    if (is5 || m === Math.floor(posMm)) {
      c.fillStyle = '#243832'; c.font = `760 ${compact ? 11 : 12.5}px "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText(String(m), tx, midY - (is5 ? 31 : 21));
    }
    // Half millimeter tick below datum line
    const halfMm = m + 0.5;
    if (halfMm <= posMm + 0.001) {
      const hx = edgeX - (posMm - halfMm) * zPx;
      if (hx > boxX + 14 && hx <= edgeX + 0.5) {
        c.strokeStyle = Math.abs(halfMm - rd.sleeveMm) < 0.01 ? '#26776a' : '#354d46';
        c.lineWidth = Math.abs(halfMm - rd.sleeveMm) < 0.01 ? 2.4 : 1.4;
        c.beginPath(); c.moveTo(hx, midY); c.lineTo(hx, midY + 18); c.stroke();
        if (Math.abs(halfMm - rd.sleeveMm) < 0.01 && !state.m1Quiz) {
          const lx = Math.min(hx, edgeX - 18);
          c.fillStyle = 'rgba(255,255,255,0.92)';
          roundRect(c, lx - 14, midY + 20, 28, 13, 3); c.fill();
          c.fillStyle = '#1f6457'; c.font = '760 10px "Segoe UI", sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'top';
          c.fillText('+0,5', lx, midY + 21);
        }
      }
    }
  }

  // Rotating thimble cylinder on right side of edgeX
  const zThG = c.createLinearGradient(0, innerY, 0, innerY + innerH);
  zThG.addColorStop(0, '#c6d5d0'); zThG.addColorStop(0.25, '#f2f7f5'); zThG.addColorStop(0.52, '#ffffff'); zThG.addColorStop(0.82, '#dbe6e1'); zThG.addColorStop(1, '#aebfb9');
  c.fillStyle = zThG;
  c.fillRect(edgeX, innerY, boxX + boxW - 10 - edgeX, innerH);
  c.strokeStyle = '#4c635c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(edgeX, innerY); c.lineTo(edgeX, innerY + innerH); c.stroke();

  // Thimble graduations wrapping modulo 50 around current thimble value
  const exactDiv = ((posMm % 0.5) / 0.01 + 50) % 50;
  const pxPerDiv = clamp(innerH / 13, 8.5, 13);
  for (let offset = -7; offset <= 7; offset++) {
    const divNum = ((Math.round(exactDiv) + offset) % 50 + 50) % 50;
    const fracOff = (Math.round(exactDiv) + offset) - exactDiv;
    const ty = midY - fracOff * pxPerDiv;
    if (ty < innerY + 4 || ty > innerY + innerH - 4) continue;
    const is5 = divNum % 5 === 0;
    const isCenter = Math.abs(fracOff) < 0.35;
    c.strokeStyle = isCenter ? '#ad6d33' : '#283c36';
    c.lineWidth = isCenter ? 2.4 : (is5 ? 1.6 : 1);
    const tickLen = is5 ? 28 : 16;
    c.beginPath(); c.moveTo(edgeX, ty); c.lineTo(edgeX + tickLen, ty); c.stroke();
    if (is5) {
      c.fillStyle = isCenter ? '#9e5816' : '#253934';
      c.font = `${isCenter ? 800 : 700} ${compact ? 11 : 12.5}px "Segoe UI", sans-serif`;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(String(divNum), edgeX + tickLen + 6, ty);
    }
  }

  // Highlight arrow at datum line on thimble
  c.fillStyle = '#ad6d33';
  c.beginPath(); c.moveTo(edgeX - 10, midY - 4); c.lineTo(edgeX - 2, midY); c.lineTo(edgeX - 10, midY + 4); c.closePath(); c.fill();

  c.restore();
  c.fillStyle = state.m1Quiz ? '#7e4b16' : '#1b5f52';
  c.font = captionFont; c.textAlign = 'left';
  stageDrawLines(c, captionA, boxX + 14, captionY);
  c.fillStyle = '#9e5816';
  stageDrawLines(c, captionB, boxX + 14, captionY + captionA.length * 16);
  c.restore();
}
