'use strict';

function drawM2ObjectShape(c, obj, cx, cy, scale) {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);
  if (obj.shape === 'cube') {
    const s = 54, d = 14;
    // Top face
    c.beginPath(); c.moveTo(-s / 2, -s / 2); c.lineTo(-s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2, -s / 2); c.closePath();
    c.fillStyle = '#c5d6e0'; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    // Right face
    c.beginPath(); c.moveTo(s / 2, -s / 2); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, s / 2 - d); c.lineTo(s / 2, s / 2); c.closePath();
    c.fillStyle = '#7590a1'; c.fill(); c.stroke();
    // Front face
    c.fillStyle = obj.color; c.fillRect(-s / 2, -s / 2, s, s); c.strokeRect(-s / 2, -s / 2, s, s);
  } else if (obj.shape === 'block') {
    const bw = 74, bh = 46, d = 14;
    c.beginPath(); c.moveTo(-bw / 2, -bh / 2); c.lineTo(-bw / 2 + d, -bh / 2 - d); c.lineTo(bw / 2 + d, -bh / 2 - d); c.lineTo(bw / 2, -bh / 2); c.closePath();
    c.fillStyle = '#e5c98a'; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.moveTo(bw / 2, -bh / 2); c.lineTo(bw / 2 + d, -bh / 2 - d); c.lineTo(bw / 2 + d, bh / 2 - d); c.lineTo(bw / 2, bh / 2); c.closePath();
    c.fillStyle = '#a37e3c'; c.fill(); c.stroke();
    c.fillStyle = obj.color; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.strokeRect(-bw / 2, -bh / 2, bw, bh);
  } else if (obj.shape === 'cylinder') {
    const rw = 24, ch = 68;
    const g = c.createLinearGradient(-rw, 0, rw, 0);
    g.addColorStop(0, '#965833'); g.addColorStop(0.35, '#e2a37c'); g.addColorStop(0.75, obj.color); g.addColorStop(1, '#7c4523');
    c.beginPath();
    c.moveTo(-rw, -ch / 2); c.lineTo(-rw, ch / 2);
    c.ellipse(0, ch / 2, rw, 8, 0, Math.PI, 0, true);
    c.lineTo(rw, -ch / 2); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.ellipse(0, -ch / 2, rw, 8, 0, 0, Math.PI * 2);
    c.fillStyle = '#dfa37d'; c.fill(); c.stroke();
  } else if (obj.shape === 'stone') {
    const g = c.createRadialGradient(-10, -10, 4, 0, 0, 44);
    g.addColorStop(0, '#a9b0ac'); g.addColorStop(0.6, obj.color); g.addColorStop(1, '#525855');
    c.beginPath();
    c.moveTo(-32, 6); c.bezierCurveTo(-36, -14, -18, -30, 2, -26);
    c.bezierCurveTo(22, -28, 36, -10, 32, 10);
    c.bezierCurveTo(28, 28, 8, 30, -10, 26);
    c.bezierCurveTo(-28, 28, -34, 18, -32, 6);
    c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.6; c.stroke();
    // Natural stone facets/speckles
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.beginPath(); c.ellipse(-10, -8, 9, 5, -0.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(30,36,34,0.22)';
    c.beginPath(); c.arc(10, 8, 4, 0, Math.PI * 2); c.arc(-6, 12, 3, 0, Math.PI * 2); c.fill();
  } else if (obj.shape === 'key') {
    const g = c.createLinearGradient(-34, -18, 34, 18);
    g.addColorStop(0, '#dfc17f'); g.addColorStop(0.5, obj.color); g.addColorStop(1, '#846429');
    c.fillStyle = g; c.strokeStyle = obj.stroke; c.lineWidth = 1.5;
    c.beginPath(); c.arc(-20, 0, 17, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(-20, 0, 7, 0, Math.PI * 2); c.fillStyle = '#fbfcf9'; c.fill(); c.stroke();
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-4, -5); c.lineTo(34, -5); c.lineTo(34, 4); c.lineTo(27, 4); c.lineTo(27, 12);
    c.lineTo(20, 12); c.lineTo(20, 6); c.lineTo(14, 6); c.lineTo(14, 13); c.lineTo(7, 13);
    c.lineTo(7, 4); c.lineTo(-4, 4); c.closePath();
    c.fill(); c.stroke();
  } else {
    // Irregular mineral chunk
    const g = c.createLinearGradient(-34, -30, 34, 30);
    g.addColorStop(0, '#c0ae9c'); g.addColorStop(0.55, obj.color); g.addColorStop(1, '#5d4e42');
    c.beginPath();
    c.moveTo(-30, 16); c.lineTo(-34, -4); c.lineTo(-16, -28); c.lineTo(2, -16);
    c.lineTo(18, -32); c.lineTo(34, -8); c.lineTo(26, 22); c.lineTo(4, 28); c.lineTo(-14, 22);
    c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-16, -28); c.lineTo(-6, 4); c.lineTo(18, -32); c.stroke();
  }
  c.restore();
}

function paintMode2(c, w, h) {
  const rd = computeMode2Reading();
  const obj = rd.obj;
  const stacked = w < 540;
  const pad = stacked ? 10 : 16;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Two zones: Left = Ruler Inspection Bench; Right = Graduated Cylinder + Meniscus Zoom
  const leftRect = stacked
    ? { x: pad, y: pad, w: w - pad * 2, h: Math.round(h * 0.34) }
    : { x: pad, y: pad, w: Math.round((w - pad * 3) * 0.42), h: h - pad * 2 };
  const rightRect = stacked
    ? { x: pad, y: leftRect.y + leftRect.h + 10, w: w - pad * 2, h: h - (leftRect.y + leftRect.h + 10) - pad }
    : { x: leftRect.x + leftRect.w + pad, y: pad, w: w - (leftRect.x + leftRect.w + pad * 2), h: h - pad * 2 };

  // LEFT BENCH CARD: Uji Ukur dengan Mistar
  roundRect(c, leftRect.x, leftRect.y, leftRect.w, leftRect.h, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#d3e2d9'; c.lineWidth = 1.3; c.stroke();

  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = '#1f5e52'; c.font = '800 11px "Segoe UI", sans-serif';
  c.fillText('MEJA UJI MISTAR (GEOMETRI)', leftRect.x + 12, leftRect.y + 10);
  c.fillStyle = '#60756d'; c.font = '500 11px "Segoe UI", sans-serif';
  c.fillText(obj.category === 'regular' ? 'Sisi teratur · dapat dihitung dari mistar' : 'Bentuk tak beraturan · mistar tidak cukup', leftRect.x + 12, leftRect.y + 24);

  // Mini bench ruler along bottom of left card
  const brY = leftRect.y + leftRect.h - (stacked ? 44 : 58);
  const brX = leftRect.x + 18, brW = leftRect.w - 36;
  roundRect(c, brX, brY, brW, 24, 4);
  c.fillStyle = '#f6ecd7'; c.fill(); c.strokeStyle = '#a28a61'; c.lineWidth = 1.1; c.stroke();
  const cmCount = 6;
  const cmPx = (brW - 16) / cmCount;
  for (let i = 0; i <= cmCount * 5; i++) {
    const tx = brX + 8 + (i / 5) * cmPx;
    const isCm = i % 5 === 0;
    c.strokeStyle = '#3a4a43'; c.lineWidth = isCm ? 1.3 : 0.8;
    c.beginPath(); c.moveTo(tx, brY); c.lineTo(tx, brY + (isCm ? 11 : 6)); c.stroke();
    if (isCm) {
      c.fillStyle = '#3a4a43'; c.font = '700 9.5px "Segoe UI", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(String(i / 5), tx, brY + 12);
    }
  }

  const benchObjX = leftRect.x + leftRect.w * 0.5;
  const benchObjY = brY - (stacked ? 38 : 66);

  // Status pill inside Left Bench Card
  const noteY = brY + 29;
  c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillStyle = obj.category === 'regular' ? '#1e6456' : '#9b4a16';
  c.font = `730 ${stacked ? 10 : 11}px "Segoe UI", sans-serif`;
  c.fillText(obj.category === 'regular' ? obj.dimLabel : '✕ Tidak dapat dihitung dengan p × l × t', leftRect.x + leftRect.w / 2, noteY);

  // RIGHT CARD: Gelas Ukur 100 mL + Kaca Pembesar Meniskus
  roundRect(c, rightRect.x, rightRect.y, rightRect.w, rightRect.h, 12);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = rd.overflow ? '#e0a59f' : '#c8dde8'; c.lineWidth = 1.4; c.stroke();

  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = '#256185'; c.font = '800 11px "Segoe UI", sans-serif';
  const headerWidth = rightRect.w - 24;
  const headerTitle = stageLines(c, 'GELAS UKUR 100 mL · PERPINDAHAN AIR', headerWidth);
  stageDrawLines(c, headerTitle, rightRect.x + 12, rightRect.y + 10, 15);
  c.fillStyle = '#5c736d'; c.font = '550 11px "Segoe UI", sans-serif';
  const headerHint = stageLines(c, 'Seret benda ke gelas ukur atau tekan Celupkan.', headerWidth);
  stageDrawLines(c, headerHint, rightRect.x + 12, rightRect.y + 12 + headerTitle.length * 15, 15);

  // Cylinder geometry, below the full header on narrow screens.
  const cylW = stacked ? (w < 320 ? 64 : 78) : Math.min(98, rightRect.w * 0.28);
  const cylX = rightRect.x + (stacked ? 22 : 36);
  const cylTop = rightRect.y + Math.max(50, 18 + (headerTitle.length + headerHint.length) * 15);
  const cylBot = rightRect.y + rightRect.h - 24;
  const cylH = Math.max(150, cylBot - cylTop);
  const scaleTop = cylTop + 18;
  const scaleBot = cylBot - 12;
  const scaleH = scaleBot - scaleTop;
  const volToY = (ml) => scaleBot - (clamp(ml, 0, 104) / 100) * scaleH;

  hitZones.cylinderDrop = { x: cylX - 24, y: cylTop - 20, w: cylW + 48, h: cylH + 34 };

  // Cylinder base foot
  c.fillStyle = '#d8e6ec'; c.strokeStyle = '#7395a6'; c.lineWidth = 1.4;
  roundRect(c, cylX - 14, cylBot - 4, cylW + 28, 10, 4); c.fill(); c.stroke();

  // Cylinder back glass
  c.fillStyle = 'rgba(234, 245, 250, 0.45)';
  c.fillRect(cylX, cylTop, cylW, cylH - 4);

  // Water fill animated to anim.waterLevel
  const curWaterY = volToY(anim.waterLevel);
  const menDip = 4.5; // concave meniscus curves up at edges
  c.save();
  c.beginPath();
  c.rect(cylX + 2, cylTop + 2, cylW - 4, cylH - 6);
  c.clip();

  const wg = c.createLinearGradient(cylX, curWaterY, cylX + cylW, cylBot);
  wg.addColorStop(0, 'rgba(72, 148, 194, 0.48)');
  wg.addColorStop(0.5, 'rgba(58, 134, 182, 0.36)');
  wg.addColorStop(1, 'rgba(42, 107, 150, 0.56)');
  c.beginPath();
  c.moveTo(cylX, curWaterY - menDip);
  c.quadraticCurveTo(cylX + cylW / 2, curWaterY + menDip, cylX + cylW, curWaterY - menDip);
  c.lineTo(cylX + cylW, cylBot);
  c.lineTo(cylX, cylBot);
  c.closePath();
  c.fillStyle = wg; c.fill();

  // Submerged object inside cylinder when dipping / dipped
  if (anim.dipFrac > 0.01 && anim.dragging !== 'm2Obj') {
    const subY = lerp(cylTop - 24, cylBot - 36, anim.dipFrac);
    const subScale = clamp((cylW - 22) / 80, 0.52, 0.82);
    drawM2ObjectShape(c, obj, cylX + cylW / 2, subY, subScale);
  }

  // Subtle rising bubbles during dip
  anim.bubbles.forEach((b) => {
    c.beginPath(); c.arc(cylX + b.rx * cylW, b.y, b.r, 0, Math.PI * 2);
    c.fillStyle = `rgba(255,255,255,${b.a})`; c.fill();
  });

  // Meniscus bright rim
  c.strokeStyle = '#256c96'; c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cylX + 1, curWaterY - menDip);
  c.quadraticCurveTo(cylX + cylW / 2, curWaterY + menDip, cylX + cylW - 1, curWaterY - menDip);
  c.stroke();

  // Reference dashed line for V0
  const v0Y = volToY(rd.v0);
  if (anim.dipFrac > 0.05) {
    c.setLineDash([4, 3]);
    c.strokeStyle = 'rgba(38, 119, 106, 0.72)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(cylX, v0Y); c.lineTo(cylX + cylW, v0Y); c.stroke();
    c.setLineDash([]);
  }
  c.restore();

  // Glass walls + pouring lip
  c.strokeStyle = '#628799'; c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cylX - 5, cylTop - 3); c.lineTo(cylX, cylTop + 4);
  c.lineTo(cylX, cylBot - 4); c.lineTo(cylX + cylW, cylBot - 4);
  c.lineTo(cylX + cylW, cylTop + 4); c.lineTo(cylX + cylW + 4, cylTop - 2);
  c.stroke();
  // Specular glass highlight
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(cylX + 5, cylTop + 8, 5, cylH - 22);

  // Cylinder graduation ticks (0 to 100 mL)
  for (let ml = 10; ml <= 100; ml += 2) {
    const ty = volToY(ml);
    const is10 = ml % 10 === 0, is5 = ml % 10 === 5;
    const tw = is10 ? 18 : (is5 ? 12 : 7);
    c.strokeStyle = is10 ? '#243c47' : '#587584';
    c.lineWidth = is10 ? 1.4 : 0.85;
    c.beginPath(); c.moveTo(cylX + cylW - tw, ty); c.lineTo(cylX + cylW, ty); c.stroke();
    if (is10) {
      c.fillStyle = '#25424f'; c.font = '730 9.5px "Segoe UI", sans-serif';
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText(String(ml), cylX + cylW - tw - 4, ty);
    }
  }

  // Delta V bracket beside cylinder when dipped
  if (anim.dipFrac > 0.7 && !rd.overflow) {
    const bx = cylX - 10;
    c.strokeStyle = '#ad6d33'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(bx + 4, v0Y); c.lineTo(bx, v0Y); c.lineTo(bx, curWaterY); c.lineTo(bx + 4, curWaterY); c.stroke();
  }

  // MAGNIFIED MENISCUS INSET (right side of rightRect)
  const zoomX = cylX + cylW + (stacked ? 12 : 24);
  const zoomW = rightRect.x + rightRect.w - zoomX - 12;
  const zoomY = cylTop + 4;
  const summaryTitle = rd.overflow ? '⚠ AIR MELUAP (> 100 mL)' : state.m2Quiz ? 'MODE LATIHAN AKTIF' :
    `V₀ = ${fmt(rd.v0, 0)}\u00a0mL · V₁ = ${fmt(rd.readV1, 1)}\u00a0mL`;
  const summaryText = rd.overflow ? 'Turunkan V₀ agar V₁ ≤ 100 mL.' : state.m2Quiz ?
    (state.dipped ? 'Baca V₁ di meniskus, lalu hitung V₁ − V₀.' : 'Catat V₀ lalu celupkan benda.') :
    (state.dipped ? `ΔV = ${fmt(rd.measuredDelta, 1)}\u00a0mL (=\u00a0${fmt(rd.measuredDelta, 1)}\u00a0cm³)` : 'Belum dicelupkan');
  const summaryTitleFont = '780 11px "Segoe UI", sans-serif';
  const summaryTextFont = rd.overflow || state.m2Quiz ? '650 10.5px "Segoe UI", sans-serif' : '760 11.5px "Segoe UI", sans-serif';
  c.font = summaryTitleFont;
  const summaryTitleLines = stageLines(c, summaryTitle, zoomW - 20);
  c.font = summaryTextFont;
  const summaryTextLines = stageLines(c, summaryText, zoomW - 20);
  const sumH = 22 + (summaryTitleLines.length + summaryTextLines.length) * 15;
  const zoomH = Math.min(182, rightRect.y + rightRect.h - zoomY - sumH - 24);
  roundRect(c, zoomX, zoomY, zoomW, zoomH, 11);
  c.fillStyle = '#f8fbfd'; c.fill();
  c.strokeStyle = rd.overflow ? '#d98a83' : '#b7d2e2'; c.lineWidth = 1.5; c.stroke();

  c.fillStyle = '#215778'; c.font = '800 10px "Segoe UI", sans-serif';
  c.textAlign = 'left';
  const zoomTitle = stageLines(c, 'PEMBESAR MENISKUS', zoomW - 20);
  stageDrawLines(c, zoomTitle, zoomX + 10, zoomY + 8, 14);
  const menFont = '740 10px "Segoe UI", sans-serif';
  const menTxt = state.eyeMode === 0 ? '✓ Sejajar dasar meniskus' :
    (state.eyeMode === -1 ? 'Terlalu tinggi · bacaan lebih rendah' : 'Terlalu rendah · bacaan lebih tinggi');
  c.font = menFont;
  const menLines = stageLines(c, menTxt, zoomW - 18);
  const menY = zoomY + zoomH - 7 - menLines.length * 14;
  const zTop = zoomY + 12 + zoomTitle.length * 14, zBot = menY - 5;
  const zMid = (zTop + zBot) / 2;
  const centerVol = anim.waterLevel;
  const pxPerMl = (zBot - zTop) / 14; // show +-7 mL window

  c.save();
  roundRect(c, zoomX + 8, zTop, zoomW - 16, zBot - zTop, 7);
  c.clip();

  c.fillStyle = '#ffffff'; c.fillRect(zoomX + 8, zTop, zoomW - 16, zBot - zTop);

  // Zoomed water with pronounced concave meniscus bottom at zMid
  const zMenBottom = zMid;
  const zCurve = 12;
  c.beginPath();
  c.moveTo(zoomX + 8, zMenBottom - zCurve);
  c.quadraticCurveTo(zoomX + zoomW / 2, zMenBottom + zCurve, zoomX + zoomW - 8, zMenBottom - zCurve);
  c.lineTo(zoomX + zoomW - 8, zBot);
  c.lineTo(zoomX + 8, zBot);
  c.closePath();
  c.fillStyle = 'rgba(68, 146, 194, 0.36)'; c.fill();
  c.strokeStyle = '#256c96'; c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(zoomX + 8, zMenBottom - zCurve);
  c.quadraticCurveTo(zoomX + zoomW / 2, zMenBottom + zCurve, zoomX + zoomW - 8, zMenBottom - zCurve);
  c.stroke();

  // Eye sight line drawn behind tick labels
  const sightY = zMid - rd.eyeBias * pxPerMl;
  const eyeStartY = zMid + (state.eyeMode === -1 ? -28 : (state.eyeMode === 1 ? 28 : 0));
  c.setLineDash([4, 3]);
  c.strokeStyle = state.eyeMode === 0 ? '#26776a' : '#b4332a';
  c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(zoomX + 12, eyeStartY); c.lineTo(zoomX + zoomW - 12, sightY); c.stroke();
  c.setLineDash([]);

  // Zoomed 1 mL ticks & crisp pill-backed labels
  const minTick = Math.max(0, Math.floor(centerVol) - 8);
  const maxTick = Math.min(100, Math.ceil(centerVol) + 8);
  for (let ml = minTick; ml <= maxTick; ml++) {
    const ty = zMid - (ml - centerVol) * pxPerMl;
    const is10 = ml % 10 === 0, is5 = ml % 5 === 0;
    const tw = is10 ? 28 : (is5 ? 20 : 12);
    c.strokeStyle = is10 ? '#1f3b47' : '#52707e';
    c.lineWidth = is10 ? 1.6 : 1;
    c.beginPath(); c.moveTo(zoomX + zoomW - 8 - tw, ty); c.lineTo(zoomX + zoomW - 8, ty); c.stroke();
    if (is5 && ty >= zTop + 8 && ty <= zBot - 8) {
      const lbl = `${ml}`;
      const lx = zoomX + zoomW - 12 - tw;
      c.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(c, lx - 22, ty - 7, 24, 14, 3); c.fill();
      c.fillStyle = '#233f4b'; c.font = `${is10 ? 780 : 650} 10.5px "Segoe UI", sans-serif`;
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText(lbl, lx, ty);
    }
  }
  c.restore();

  // Caption and readout use their own bands instead of sharing the drawn scale.
  c.textAlign = 'center'; c.font = menFont;
  c.fillStyle = state.eyeMode === 0 ? '#1d5d50' : '#9d271f';
  stageDrawLines(c, menLines, zoomX + zoomW / 2, menY, 14);

  const sumY = zoomY + zoomH + 12;
  roundRect(c, zoomX, sumY, zoomW, sumH, 10);
  c.fillStyle = rd.overflow ? '#fdf1f0' : '#f2f8f5'; c.fill();
  c.strokeStyle = rd.overflow ? '#e5b6b1' : '#cde2d6'; c.lineWidth = 1.2; c.stroke();
  c.textAlign = 'left'; c.fillStyle = rd.overflow ? '#8f241c' : '#215449';
  c.font = summaryTitleFont;
  stageDrawLines(c, summaryTitleLines, zoomX + 10, sumY + 9, 15);
  c.font = summaryTextFont;
  if (!rd.overflow && !state.m2Quiz) c.fillStyle = '#8d591e';
  stageDrawLines(c, summaryTextLines, zoomX + 10, sumY + 12 + summaryTitleLines.length * 15, 15);

  // Draw Draggable Object on Left Bench OR ghost blueprint + submerged object in cylinder
  const benchScale = stacked ? 0.72 : 0.92;
  if (anim.dragging === 'm2Obj') {
    drawM2ObjectShape(c, obj, anim.dragX, anim.dragY, 0.88);
    c.save();
    c.setLineDash([5, 4]);
    c.strokeStyle = '#2e786c'; c.lineWidth = 2;
    roundRect(c, cylX - 10, cylTop - 16, cylW + 20, 44, 10); c.stroke();
    c.restore();
  } else if (anim.dipFrac < 0.05) {
    drawM2ObjectShape(c, obj, benchObjX, benchObjY, benchScale);
    if (obj.category === 'regular') {
      c.save();
      c.strokeStyle = '#2e786c'; c.lineWidth = 1.4;
      const halfW = obj.shape === 'block' ? 37 * benchScale : (obj.shape === 'cube' ? 27 * benchScale : 24 * benchScale);
      const dimY = benchObjY + (obj.shape === 'cylinder' ? 40 : 32) * benchScale;
      c.beginPath(); c.moveTo(benchObjX - halfW, dimY); c.lineTo(benchObjX + halfW, dimY); c.stroke();
      c.restore();
    } else {
      // Dashed bounding box showing why ruler p x l x t fails on irregular solid
      c.save();
      c.setLineDash([4, 3]);
      c.strokeStyle = '#b66920'; c.lineWidth = 1.3;
      roundRect(c, benchObjX - 38 * benchScale, benchObjY - 34 * benchScale, 76 * benchScale, 68 * benchScale, 4); c.stroke();
      c.restore();
    }
    hitZones.m2Obj = { x: benchObjX - 48, y: benchObjY - 46, w: 96, h: 92 };
  } else {
    // Show subtle blueprint ghost on bench so left card stays balanced & informative while submerged
    c.save();
    c.globalAlpha = 0.24;
    drawM2ObjectShape(c, obj, benchObjX, benchObjY, benchScale);
    c.globalAlpha = 1;
    const badgeTxt = obj.category === 'regular' ? 'Sedang diuji di gelas ukur →' : 'Diukur lewat perpindahan air →';
    c.font = '740 10.5px "Segoe UI", sans-serif';
    const bw = Math.min(leftRect.w - 24, Math.ceil(c.measureText(badgeTxt).width) + 18);
    const by = stacked ? leftRect.y + 42 : benchObjY - 58;
    roundRect(c, benchObjX - bw / 2, by, bw, 22, 999);
    c.fillStyle = obj.category === 'regular' ? '#e7f4ee' : '#fcf4e8'; c.fill();
    c.strokeStyle = obj.category === 'regular' ? '#9bcab8' : '#e4c497'; c.lineWidth = 1.1; c.stroke();
    c.fillStyle = obj.category === 'regular' ? '#1c5d50' : '#8a4f16';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(badgeTxt, benchObjX, by + 11.5);
    c.restore();
    hitZones.m2Obj = { x: cylX, y: cylBot - 68, w: cylW, h: 64 };
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
