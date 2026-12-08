'use strict';

function drawM2ObjectShape(c, obj, cx, cy, scale) {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);
  if (obj.shape === 'cube') {
    const s = 54, d = 14;
    c.beginPath(); c.moveTo(-s / 2, -s / 2); c.lineTo(-s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2, -s / 2); c.closePath();
    c.fillStyle = '#c5d6e0'; c.fill(); c.strokeStyle = obj.stroke; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.moveTo(s / 2, -s / 2); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, s / 2 - d); c.lineTo(s / 2, s / 2); c.closePath();
    c.fillStyle = '#7590a1'; c.fill(); c.stroke();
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

function drawMiniEye(c, x, y, alert) {
  c.save();
  c.beginPath();
  c.moveTo(x - 9, y);
  c.quadraticCurveTo(x, y - 7, x + 9, y);
  c.quadraticCurveTo(x, y + 7, x - 9, y);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = alert ? '#ab2e26' : '#256a5f'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.arc(x + 2, y, 2.8, 0, Math.PI * 2);
  c.fillStyle = alert ? '#ab2e26' : '#1a4e46'; c.fill();
  c.restore();
}

function paintMode2(c, w, h) {
  const rd = computeMode2Reading();
  const obj = rd.obj;
  const stacked = w < 560;
  const pad = stacked ? 10 : 14;

  c.fillStyle = '#fbfcf9'; c.fillRect(0, 0, w, h);

  // Two zones: Left = Ruler Inspection Bench; Right = Graduated Cylinder + Front-Wall Meniscus Zoom
  const leftRect = stacked
    ? { x: pad, y: pad, w: w - pad * 2, h: Math.round(h * 0.34) }
    : { x: pad, y: pad, w: Math.round((w - pad * 3) * 0.38), h: h - pad * 2 };
  const rightRect = stacked
    ? { x: pad, y: leftRect.y + leftRect.h + 10, w: w - pad * 2, h: h - (leftRect.y + leftRect.h + 10) - pad }
    : { x: leftRect.x + leftRect.w + pad, y: pad, w: w - (leftRect.x + leftRect.w + pad * 2), h: h - pad * 2 };

  // LEFT BENCH CARD: Meja Uji Mistar
  roundRect(c, leftRect.x, leftRect.y, leftRect.w, leftRect.h, 10);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#d2ded6'; c.lineWidth = 1.2; c.stroke();

  const leftPad = 12;
  const leftTextW = leftRect.w - leftPad * 2;
  c.textAlign = 'left'; c.textBaseline = 'top';
  fitCanvasText(c, 'MEJA UJI MISTAR (GEOMETRI)', leftTextW, 11, 9.5, 700);
  c.fillStyle = '#1a4e46';
  c.fillText('MEJA UJI MISTAR (GEOMETRI)', leftRect.x + leftPad, leftRect.y + 10);

  const leftSub = obj.category === 'regular'
    ? 'Sisi teratur · dapat dihitung dari mistar'
    : 'Bentuk tak beraturan · mistar tidak cukup';
  fitCanvasText(c, leftSub, leftTextW, 11, 9.5, 400);
  c.fillStyle = '#5a6d66';
  c.fillText(leftSub, leftRect.x + leftPad, leftRect.y + 25);

  // Mini bench ruler along bottom of left card
  const brY = leftRect.y + leftRect.h - (stacked ? 42 : 56);
  const brX = leftRect.x + 14, brW = leftRect.w - 28;
  roundRect(c, brX, brY, brW, 22, 4);
  c.fillStyle = '#f6ecd7'; c.fill(); c.strokeStyle = '#a28a61'; c.lineWidth = 1.1; c.stroke();
  const cmCount = 6;
  const cmPx = (brW - 16) / cmCount;
  for (let i = 0; i <= cmCount * 5; i++) {
    const tx = brX + 8 + (i / 5) * cmPx;
    const isCm = i % 5 === 0;
    c.strokeStyle = '#3a4a43'; c.lineWidth = isCm ? 1.2 : 0.75;
    c.beginPath(); c.moveTo(tx, brY); c.lineTo(tx, brY + (isCm ? 10 : 5)); c.stroke();
    if (isCm) {
      c.fillStyle = '#3a4a43'; c.font = cFont(9.5, 700, true);
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(String(i / 5), tx, brY + 11);
    }
  }

  const benchObjX = leftRect.x + leftRect.w * 0.5;
  const benchObjY = stacked ? (leftRect.y + 42 + (brY - (leftRect.y + 42)) * 0.52) : (brY - 66);

  // Caption under mini bench ruler (auto-fitted!)
  const noteTxt = obj.category === 'regular' ? obj.dimLabel : '✕ Tidak dapat dihitung dengan p × l × t';
  fitCanvasText(c, noteTxt, leftTextW, stacked ? 10.5 : 11, 9, 600);
  c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillStyle = obj.category === 'regular' ? '#1a4e46' : '#9c5b22';
  c.fillText(noteTxt, leftRect.x + leftRect.w / 2, brY + 26);

  // RIGHT CARD: Gelas Ukur 100 mL + Pembesar Meniskus
  roundRect(c, rightRect.x, rightRect.y, rightRect.w, rightRect.h, 10);
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = rd.overflow ? '#e0a59f' : '#c6dbe6'; c.lineWidth = 1.3; c.stroke();

  const rightPad = 12;
  const rightTextW = rightRect.w - rightPad * 2;
  c.textAlign = 'left'; c.textBaseline = 'top';
  fitCanvasText(c, 'GELAS UKUR 100 mL · PERPINDAHAN AIR', rightTextW, 11, 9.5, 700);
  c.fillStyle = '#2a6a91';
  c.fillText('GELAS UKUR 100 mL · PERPINDAHAN AIR', rightRect.x + rightPad, rightRect.y + 10);

  const rightSub = 'Seret benda ke gelas ukur atau tekan tombol Celupkan';
  fitCanvasText(c, rightSub, rightTextW, 11, 9.5, 400);
  c.fillStyle = '#5a6d66';
  c.fillText(rightSub, rightRect.x + rightPad, rightRect.y + 25);

  // Cylinder geometry
  const cylW = stacked ? Math.min(72, rightRect.w * 0.25) : Math.min(90, rightRect.w * 0.25);
  const cylX = rightRect.x + (stacked ? 20 : 28);
  const cylTop = rightRect.y + 48;
  const cylBot = rightRect.y + rightRect.h - 20;
  const cylH = Math.max(130, cylBot - cylTop);
  const scaleTop = cylTop + 16;
  const scaleBot = cylBot - 10;
  const scaleH = scaleBot - scaleTop;
  const volToY = (ml) => scaleBot - (clamp(ml, 0, 104) / 100) * scaleH;

  hitZones.cylinderDrop = { x: cylX - 20, y: cylTop - 18, w: cylW + 40, h: cylH + 30 };

  // Cylinder base foot
  c.fillStyle = '#d8e6ec'; c.strokeStyle = '#7395a6'; c.lineWidth = 1.3;
  roundRect(c, cylX - 12, cylBot - 4, cylW + 24, 9, 4); c.fill(); c.stroke();

  // Cylinder back glass
  c.fillStyle = 'rgba(234, 245, 250, 0.45)';
  c.fillRect(cylX, cylTop, cylW, cylH - 4);

  // Water fill animated to anim.waterLevel
  const curWaterY = volToY(anim.waterLevel);
  const menDip = 4;
  c.save();
  c.beginPath();
  c.rect(cylX + 2, cylTop + 2, cylW - 4, cylH - 6);
  c.clip();

  const wg = c.createLinearGradient(cylX, curWaterY, cylX + cylW, cylBot);
  wg.addColorStop(0, 'rgba(72, 148, 194, 0.46)');
  wg.addColorStop(0.5, 'rgba(58, 134, 182, 0.34)');
  wg.addColorStop(1, 'rgba(42, 107, 150, 0.54)');
  c.beginPath();
  c.moveTo(cylX, curWaterY - menDip);
  c.quadraticCurveTo(cylX + cylW / 2, curWaterY + menDip, cylX + cylW, curWaterY - menDip);
  c.lineTo(cylX + cylW, cylBot);
  c.lineTo(cylX, cylBot);
  c.closePath();
  c.fillStyle = wg; c.fill();

  // Submerged object inside cylinder — guaranteed to sit strictly underwater!
  if (anim.dipFrac > 0.01 && anim.dragging !== 'm2Obj') {
    const waterDepth = Math.max(26, cylBot - 6 - (curWaterY + menDip + 4));
    const maxObjScaleW = (cylW - 18) / 78;
    const maxObjScaleH = (waterDepth - 6) / 68;
    const subScale = clamp(Math.min(maxObjScaleW, maxObjScaleH), 0.34, 0.78);
    const restedY = cylBot - 6 - 30 * subScale;
    const subY = lerp(cylTop - 18, restedY, anim.dipFrac);
    drawM2ObjectShape(c, obj, cylX + cylW / 2, subY, subScale);
  }

  // Rising air bubbles during dip
  anim.bubbles.forEach((b) => {
    c.beginPath(); c.arc(cylX + b.rx * cylW, b.y, b.r, 0, Math.PI * 2);
    c.fillStyle = `rgba(255,255,255,${b.a})`; c.fill();
  });

  // Meniscus rim
  c.strokeStyle = '#256c96'; c.lineWidth = 1.9;
  c.beginPath();
  c.moveTo(cylX + 1, curWaterY - menDip);
  c.quadraticCurveTo(cylX + cylW / 2, curWaterY + menDip, cylX + cylW - 1, curWaterY - menDip);
  c.stroke();

  // Dashed reference line for V0 when dipped
  const v0Y = volToY(rd.v0);
  if (anim.dipFrac > 0.05) {
    c.setLineDash([4, 3]);
    c.strokeStyle = 'rgba(37, 106, 95, 0.72)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(cylX, v0Y); c.lineTo(cylX + cylW, v0Y); c.stroke();
    c.setLineDash([]);
  }
  c.restore();

  // Glass walls + pouring lip
  c.strokeStyle = '#628799'; c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(cylX - 4, cylTop - 3); c.lineTo(cylX, cylTop + 4);
  c.lineTo(cylX, cylBot - 4); c.lineTo(cylX + cylW, cylBot - 4);
  c.lineTo(cylX + cylW, cylTop + 4); c.lineTo(cylX + cylW + 4, cylTop - 2);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(cylX + 4, cylTop + 8, 4, cylH - 22);

  // Cylinder graduation ticks (proper 10 mL major, 5 mL medium, 2 mL minor)
  for (let ml = 5; ml <= 100; ml += 1) {
    const is10 = ml % 10 === 0;
    const is5 = ml % 10 === 5;
    const is2 = ml % 2 === 0;
    if (!is10 && !is5 && !is2) continue;
    const ty = volToY(ml);
    const tw = is10 ? 16 : (is5 ? 11 : 6);
    c.strokeStyle = is10 ? '#243c47' : '#5b7887';
    c.lineWidth = is10 ? 1.3 : (is5 ? 1.05 : 0.75);
    c.beginPath(); c.moveTo(cylX + cylW - tw, ty); c.lineTo(cylX + cylW, ty); c.stroke();
    if (is10) {
      c.fillStyle = '#25424f'; c.font = cFont(9.5, 700, true);
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText(String(ml), cylX + cylW - tw - 3, ty);
    }
  }

  // Delta-V bracket beside cylinder when dipped
  if (anim.dipFrac > 0.7 && !rd.overflow) {
    const bx = cylX - 9;
    c.strokeStyle = '#9c5b22'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(bx + 4, v0Y); c.lineTo(bx, v0Y); c.lineTo(bx, curWaterY); c.lineTo(bx + 4, curWaterY); c.stroke();
  }

  // MAGNIFIED MENISCUS INSET (True Front-Wall Optical Cross-Section!)
  const zoomX = cylX + cylW + (stacked ? 12 : 20);
  const zoomW = Math.max(132, rightRect.x + rightRect.w - zoomX - 10);
  const zoomY = cylTop;
  const sumTargetH = 54;
  const zoomH = Math.max(142, cylBot - zoomY - sumTargetH - 12);
  roundRect(c, zoomX, zoomY, zoomW, zoomH, 9);
  c.fillStyle = '#f8fbfd'; c.fill();
  c.strokeStyle = rd.overflow ? '#d98a83' : '#b7d2e2'; c.lineWidth = 1.3; c.stroke();

  const menHdr = zoomW < 225 ? 'PEMBESAR MENISKUS' : 'PEMBESAR MENISKUS (SKALA DINDING DEPAN)';
  fitCanvasText(c, menHdr, zoomW - 18, 10, 8.5, 700);
  c.fillStyle = '#2a6a91'; c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(menHdr, zoomX + 9, zoomY + 7);

  const zTop = zoomY + 23;
  const zBot = zoomY + zoomH - 25;
  const zMid = (zTop + zBot) / 2;
  const centerVol = anim.waterLevel;
  const pxPerMl = (zBot - zTop) / 14; // ±7 mL vertical window

  c.save();
  roundRect(c, zoomX + 7, zTop, zoomW - 14, zBot - zTop, 6);
  c.clip();

  c.fillStyle = '#ffffff'; c.fillRect(zoomX + 7, zTop, zoomW - 14, zBot - zTop);

  // Horizontal layout inside meniscus cutaway:
  // [Eye (left)] ---> [Front Glass Wall w/ Scale] ---> [Water Column w/ Concave Meniscus Center]
  const eyeAreaW = stacked ? 30 : 38;
  const wallX = zoomX + 7 + eyeAreaW;
  const tubeRight = zoomX + zoomW - 7;
  const tubeW = tubeRight - wallX;
  const menCenterX = wallX + tubeW * 0.56;

  // Draw zoomed water column with pronounced concave meniscus bottom at (menCenterX, zMid)
  const zCurve = 11;
  c.beginPath();
  c.moveTo(wallX, zMid - zCurve);
  c.quadraticCurveTo(menCenterX, zMid + zCurve, tubeRight, zMid - zCurve);
  c.lineTo(tubeRight, zBot);
  c.lineTo(wallX, zBot);
  c.closePath();
  c.fillStyle = 'rgba(68, 146, 194, 0.34)'; c.fill();
  c.strokeStyle = '#256c96'; c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(wallX, zMid - zCurve);
  c.quadraticCurveTo(menCenterX, zMid + zCurve, tubeRight, zMid - zCurve);
  c.stroke();

  // Front glass wall line separating observer side from water column
  c.strokeStyle = '#6b8fa1'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(wallX, zTop); c.lineTo(wallX, zBot); c.stroke();

  // Zoomed 1 mL scale ticks etched on FRONT glass wall (pointing right into cylinder)
  const minTick = Math.max(0, Math.floor(centerVol) - 8);
  const maxTick = Math.min(100, Math.ceil(centerVol) + 8);
  for (let ml = minTick; ml <= maxTick; ml++) {
    const ty = zMid - (ml - centerVol) * pxPerMl;
    const is10 = ml % 10 === 0, is5 = ml % 5 === 0;
    const tw = is10 ? 20 : (is5 ? 14 : 9);
    c.strokeStyle = is10 ? '#1f3b47' : '#52707e';
    c.lineWidth = is10 ? 1.5 : 0.95;
    c.beginPath(); c.moveTo(wallX, ty); c.lineTo(wallX + tw, ty); c.stroke();
    if (is5) {
      const lx = wallX + tw + 4;
      c.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(c, lx - 2, ty - 7, 23, 14, 3); c.fill();
      c.fillStyle = '#213d49'; c.font = cFont(10, is10 ? 700 : 600, true);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(String(ml), lx, ty);
    }
  }

  // True straight optical sightline: Eye -> Front Wall Scale (apparent reading!) -> Bottom of Meniscus
  // Because front wall lies BETWEEN eye and meniscus center:
  // Eye too high -> hits front wall ABOVE zMid (higher mL, +1.5 mL)
  // Eye too low  -> hits front wall BELOW zMid (lower mL, -1.5 mL)
  const eyeX = zoomX + 7 + eyeAreaW * 0.45;
  const sightY = zMid - rd.eyeBias * pxPerMl; // higher mL = smaller canvas y
  const tExt = (menCenterX - eyeX) / Math.max(12, menCenterX - wallX);
  const rawEyeY = zMid + tExt * (sightY - zMid);
  const eyeY = clamp(rawEyeY, zTop + 12, zBot - 12);

  // Horizontal true meniscus bottom reference line
  if (state.eyeMode !== 0) {
    c.setLineDash([2, 3]);
    c.strokeStyle = 'rgba(37, 106, 95, 0.45)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(wallX, zMid); c.lineTo(menCenterX, zMid); c.stroke();
  }

  // Straight collinear ray from Eye through Front Scale to Bottom of Meniscus
  c.setLineDash([4, 3]);
  c.strokeStyle = state.eyeMode === 0 ? '#256a5f' : '#ab2e26';
  c.lineWidth = 1.7;
  c.beginPath();
  c.moveTo(eyeX + 8, eyeY);
  c.lineTo(menCenterX, zMid);
  c.stroke();
  c.setLineDash([]);

  // Apparent reading dot on front wall scale & meniscus bottom anchor dot
  const wallHitY = eyeY + ((wallX - eyeX) / (menCenterX - eyeX)) * (zMid - eyeY);
  c.beginPath(); c.arc(wallX, wallHitY, 3.6, 0, Math.PI * 2);
  c.fillStyle = state.eyeMode === 0 ? '#256a5f' : '#ab2e26'; c.fill();
  c.beginPath(); c.arc(menCenterX, zMid, 3, 0, Math.PI * 2);
  c.fillStyle = '#256c96'; c.fill();

  drawMiniEye(c, eyeX, eyeY, state.eyeMode !== 0);
  c.restore();

  // Footer caption inside meniscus zoom box (strictly auto-fitted!)
  const menTxt = state.eyeMode === 0
    ? '✓ Sejajar dasar meniskus'
    : (state.eyeMode > 0 ? '⚠ Mata terlalu tinggi (+1,5 mL)' : '⚠ Mata terlalu rendah (−1,5 mL)');
  fitCanvasText(c, menTxt, zoomW - 14, 10.5, 8.5, 700);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = state.eyeMode === 0 ? '#1a4e46' : '#ab2e26';
  c.fillText(menTxt, zoomX + zoomW / 2, zoomY + zoomH - 12);

  // Summary readout box below meniscus zoom inset
  const sumY = zoomY + zoomH + 10;
  const sumH = Math.max(50, rightRect.y + rightRect.h - sumY - 10);
  if (sumH >= 44) {
    roundRect(c, zoomX, sumY, zoomW, sumH, 9);
    c.fillStyle = rd.overflow ? '#fcf0ef' : '#f2f7f4'; c.fill();
    c.strokeStyle = rd.overflow ? '#e4b5b0' : '#c6ddd1'; c.lineWidth = 1.2; c.stroke();

    const sPad = 10;
    const sMaxW = zoomW - sPad * 2;
    c.textAlign = 'left'; c.textBaseline = 'top';

    if (rd.overflow) {
      fitCanvasText(c, '⚠ AIR MELUAP (> 100 mL)', sMaxW, 11, 9.5, 700);
      c.fillStyle = '#ab2e26';
      c.fillText('⚠ AIR MELUAP (> 100 mL)', zoomX + sPad, sumY + 8);
      fitCanvasText(c, 'Turunkan V₀ agar V₁ ≤ 100 mL.', sMaxW, 10.5, 9, 400);
      c.fillText('Turunkan V₀ agar V₁ ≤ 100 mL.', zoomX + sPad, sumY + 26);
    } else if (state.m2Quiz) {
      fitCanvasText(c, 'MODE LATIHAN AKTIF', sMaxW, 10.5, 9.5, 700);
      c.fillStyle = '#9c5b22';
      c.fillText('MODE LATIHAN AKTIF', zoomX + sPad, sumY + 8);
      const qHint = state.dipped ? 'Baca V₁ di meniskus, hitung V₁ − V₀.' : 'Catat V₀ lalu celupkan benda.';
      fitCanvasText(c, qHint, sMaxW, 10.5, 8.5, 400);
      c.fillStyle = '#3a5049';
      c.fillText(qHint, zoomX + sPad, sumY + 25);
    } else if (!state.dipped) {
      const line1 = `Air awal V₀ = ${fmt(rd.v0, 1)} mL`;
      const line2 = state.eyeMode === 0
        ? 'Celupkan benda untuk ukur V₁'
        : `Terbaca ${fmt(rd.readV0, 1)} mL (paralaks)`;
      fitCanvasText(c, line1, sMaxW, 11, 9.5, 700, true);
      c.fillStyle = '#1a4e46';
      c.fillText(line1, zoomX + sPad, sumY + 8);
      fitCanvasText(c, line2, sMaxW, 10.5, 8.5, 600);
      c.fillStyle = state.eyeMode === 0 ? '#5a6d66' : '#ab2e26';
      c.fillText(line2, zoomX + sPad, sumY + 26);
    } else {
      const line1 = `V₀ = ${fmt(rd.v0, 1)} mL · V₁ = ${fmt(rd.readV1, 1)} mL`;
      const line2 = `ΔV = ${fmt(rd.measuredDelta, 1)} mL (= ${fmt(rd.measuredDelta, 1)} cm³)`;
      fitCanvasText(c, line1, sMaxW, 11, 9, 600, true);
      c.fillStyle = '#1a4e46';
      c.fillText(line1, zoomX + sPad, sumY + 8);
      fitCanvasText(c, line2, sMaxW, 11.5, 9, 700, true);
      c.fillStyle = state.eyeMode === 0 ? '#9c5b22' : '#ab2e26';
      c.fillText(line2, zoomX + sPad, sumY + 26);
    }
  }

  // Draggable object on left bench OR ghost blueprint when submerged
  const benchScale = stacked ? 0.64 : 0.88;
  if (anim.dragging === 'm2Obj') {
    drawM2ObjectShape(c, obj, anim.dragX, anim.dragY, 0.82);
    c.save();
    c.setLineDash([5, 4]);
    c.strokeStyle = '#256a5f'; c.lineWidth = 1.8;
    roundRect(c, cylX - 8, cylTop - 14, cylW + 16, 40, 8); c.stroke();
    c.restore();
  } else if (anim.dipFrac < 0.05) {
    drawM2ObjectShape(c, obj, benchObjX, benchObjY, benchScale);
    if (obj.category === 'regular') {
      c.save();
      c.strokeStyle = '#256a5f'; c.lineWidth = 1.3;
      const halfW = obj.shape === 'block' ? 37 * benchScale : (obj.shape === 'cube' ? 27 * benchScale : 24 * benchScale);
      const dimY = benchObjY + (obj.shape === 'cylinder' ? 40 : 32) * benchScale;
      c.beginPath(); c.moveTo(benchObjX - halfW, dimY); c.lineTo(benchObjX + halfW, dimY); c.stroke();
      c.restore();
    } else {
      c.save();
      c.setLineDash([4, 3]);
      c.strokeStyle = '#9c5b22'; c.lineWidth = 1.2;
      roundRect(c, benchObjX - 38 * benchScale, benchObjY - 34 * benchScale, 76 * benchScale, 68 * benchScale, 4); c.stroke();
      c.restore();
    }
    hitZones.m2Obj = { x: benchObjX - 46, y: benchObjY - 44, w: 92, h: 88 };
  } else {
    c.save();
    c.globalAlpha = 0.22;
    drawM2ObjectShape(c, obj, benchObjX, benchObjY, benchScale);
    c.globalAlpha = 1;
    const badgeTxt = obj.category === 'regular' ? 'Sedang diuji di gelas ukur →' : 'Diukur lewat perpindahan air →';
    fitCanvasText(c, badgeTxt, leftTextW - 14, 10.5, 9, 600);
    const bw = Math.min(leftTextW, Math.ceil(c.measureText(badgeTxt).width) + 18);
    const by = stacked ? leftRect.y + 44 : Math.max(leftRect.y + 46, benchObjY - 56);
    roundRect(c, benchObjX - bw / 2, by, bw, 22, 999);
    c.fillStyle = obj.category === 'regular' ? '#e8f3ee' : '#fbf3e6'; c.fill();
    c.strokeStyle = obj.category === 'regular' ? '#b4d4c6' : '#e2c59f'; c.lineWidth = 1; c.stroke();
    c.fillStyle = obj.category === 'regular' ? '#1a4e46' : '#9c5b22';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(badgeTxt, benchObjX, by + 11);
    c.restore();
    hitZones.m2Obj = { x: cylX, y: cylBot - 68, w: cylW, h: 64 };
  }
}
