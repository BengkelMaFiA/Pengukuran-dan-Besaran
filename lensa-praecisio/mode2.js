'use strict';

(() => {
  const $ = (id) => document.getElementById(id);

  // Mode 1 / Mode 2 tab navigation
  const tabs = [
    { btn: $('tabMode1'), panel: $('panelMode1'), lead: 'Uji bagaimana alat ukur hanya menangkap satu sifat sambil memangkas sifat lainnya.' },
    { btn: $('tabMode2'), panel: $('panelMode2'), lead: 'Amati bagaimana fisika menyederhanakan adegan nyata menjadi objek utama dan model gaya yang terukur.' }
  ];
  function setAppMode(idx) {
    tabs.forEach((t, i) => {
      const on = i === idx;
      t.btn.setAttribute('aria-selected', String(on));
      t.panel.hidden = !on;
    });
    $('pageLead').textContent = tabs[idx].lead;
    requestAnimationFrame(() => {
      if (idx === 0 && window.Sim1Mode1Resize) window.Sim1Mode1Resize();
      if (idx === 1) resize();
    });
  }
  tabs.forEach((t, i) => t.btn.addEventListener('click', () => setAppMode(i)));

  // ==================== MODE 2: ABSTRAKSI ILMIAH ====================
  const G = 9.81;
  const K_SPRING = 200;
  const M_LEFT = 30, M_RIGHT = 24, D_LEFT = 1.2, M_BOARD = 12, L_BOARD = 4.4;

  const CASES = {
    bird: {
      title: 'Burung di Dahan',
      box: { x: 0.06, y: 0.24, w: 0.22, h: 0.26 },
      guide: [
        'Adegan taman lengkap memuat pohon, pedagang, dan anak bermain. Klik kotak fokus atau pindah ke Tingkat 2.',
        'Latar taman disingkirkan. Kini hanya tersisa burung dan dahan yang bersentuhan dengan kedua kakinya.',
        'Burung dimodelkan sebagai satu titik massa. Geser massanya untuk melihat keseimbangan berat dan gaya kontak dahan.'
      ],
      keep: ['Seluruh adegan taman yang utuh', 'Burung dan dahan penopangnya', 'Massa burung, gaya berat, dan gaya kontak dahan'],
      drop: ['Belum ada yang dipangkas', 'Awan, bukit, pedagang, jungkat-jungkit, dan daun jauh', 'Bentuk sayap, warna bulu, tekstur kulit kayu, dan angin'],
      varLabel: 'Massa burung', unit: 'g', range: [40, 160, 10, 80], dec: 0,
      question: 'Jika massa burung bertambah tetapi ia tetap diam di dahan, gaya apa yang ikut membesar? Bagaimana cara menguji anggapan bahwa burung diam?',
      assumption: 'Asumsi model: g = 9,81 m/s²; burung diperlakukan sebagai partikel diam; gaya kontak kedua kaki digabung menjadi satu gaya normal ke atas.'
    },
    scale: {
      title: 'Timbangan Pegas',
      box: { x: 0.42, y: 0.26, w: 0.16, h: 0.34 },
      guide: [
        'Di kios buah tergantung kantong pada timbangan pegas. Perhatikan bagian yang memanjang saat menahan beban.',
        'Kios dan pedagang disingkirkan. Fokus hanya pada pegas, pengait, dan kantong buah yang tergantung.',
        'Geser massa kantong buah untuk mengamati tarikan pengait dan pertambahan panjang pegas ΔL.'
      ],
      keep: ['Seluruh adegan taman dan kios buah', 'Pegas timbangan, pengait, dan kantong buah', 'Massa beban, gaya tarik pegas, dan pertambahan panjang ΔL'],
      drop: ['Belum ada yang dipangkas', 'Pedagang, atap kios, meja buah, dan latar taman', 'Jenis buah, warna kantong, dan massa pegas sendiri'],
      varLabel: 'Massa kantong buah', unit: 'kg', range: [0.25, 1.25, 0.05, 0.75], dec: 2,
      question: 'Jika massa kantong buah digandakan, bagaimana perubahan pertambahan panjang pegas ΔL menurut model? Bagaimana cara mengujinya di laboratorium?',
      assumption: 'Asumsi model: g = 9,81 m/s²; pegas ideal bermassa nol dengan konstanta k = 200 N/m sehingga ΔL = mg / k.'
    },
    seesaw: {
      title: 'Jungkat-jungkit',
      box: { x: 0.60, y: 0.44, w: 0.36, h: 0.42 },
      guide: [
        'Dua anak dengan massa berbeda bermain jungkat-jungkit. Perhatikan posisi duduk masing-masing dari tumpuan.',
        'Taman di sekitar disingkirkan. Fokus hanya pada papan, poros tumpuan, dan kedua anak.',
        'Geser jarak anak kanan (24 kg) dari tumpuan untuk menyeimbangkan anak kiri (30 kg di 1,2 m).'
      ],
      keep: ['Seluruh adegan taman bermain', 'Papan, poros tumpuan, dan posisi kedua anak', 'Massa, jarak lengan momen, gaya poros, dan arah putar awal'],
      drop: ['Belum ada yang dipangkas', 'Pohon, gazebo, pedagang, dan bukit latar', 'Ekspresi wajah, pakaian, gesekan poros, dan kelenturan papan'],
      varLabel: 'Jarak anak kanan', unit: 'm', range: [0.8, 2.0, 0.05, 1.25], dec: 2,
      question: 'Anak kanan lebih ringan (24 kg dibanding 30 kg). Di jarak berapa dari poros ia harus duduk agar papan tepat seimbang?',
      assumption: 'Asumsi model: g = 9,81 m/s²; papan seragam 12 kg (4,4 m), poros tanpa gesekan; anak kiri 30 kg di 1,2 m, anak kanan 24 kg dapat digeser. Diagram berlaku sesaat dilepas dari posisi mendatar.'
    }
  };
  Object.values(CASES).forEach((c) => { c.val = c.range[3]; });

  const st = { key: 'bird', level: 1, view: 'free' };
  const canvas = $('m2Canvas');
  const pen = canvas.getContext('2d');
  let dims = { w: 720, h: 468, dpr: 1 };

  const fmt = (n, d = 2) => Number(n).toFixed(d).replace('.', ',');
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function computePhysics() {
    const v = CASES[st.key].val;
    if (st.key === 'bird') {
      const w = (v / 1000) * G;
      return {
        weight: w, support: w, balanced: true,
        tiles: [['Berat burung', `${fmt(w, 2)} N`], ['Gaya kontak dahan', `${fmt(w, 2)} N`]],
        result: 'Burung diam — gaya ke atas sama besar dengan beratnya (ΣF = 0).'
      };
    }
    if (st.key === 'scale') {
      const w = v * G;
      const stretch = w / K_SPRING;
      return {
        weight: w, support: w, stretch, balanced: true,
        tiles: [['Berat kantong', `${fmt(w, 2)} N`], ['Tarikan pengait', `${fmt(w, 2)} N`], ['Regangan ΔL', `${fmt(stretch * 100, 2)} cm`]],
        result: `Kantong diam; pegas memanjang ${fmt(stretch * 100, 2)} cm sebanding dengan beban.`
      };
    }
    const wL = M_LEFT * G, wR = M_RIGHT * G, wB = M_BOARD * G;
    const tauL = wL * D_LEFT, tauR = wR * v;
    const netTau = tauL - tauR;
    const totalM = M_LEFT + M_RIGHT + M_BOARD;
    const firstMom = M_RIGHT * v - M_LEFT * D_LEFT;
    const inertia = (M_BOARD * L_BOARD * L_BOARD) / 12 + M_LEFT * D_LEFT * D_LEFT + M_RIGHT * v * v;
    const aCmY = (netTau / inertia) * (firstMom / totalM);
    const reaction = totalM * (G + aCmY);
    const dir = Math.abs(netTau) < 1e-4 ? 0 : -Math.sign(netTau);
    return {
      wL, wR, wB, reaction, dir, balanced: dir === 0,
      tiles: [
        ['Momen kiri', `${fmt(tauL, 1)} N·m`],
        ['Momen kanan', `${fmt(tauR, 1)} N·m`],
        ['Gaya poros', `${fmt(reaction, 1)} N`]
      ],
      result: dir === 0
        ? '✓ Papan tepat seimbang! Momen kiri dan kanan saling meniadakan.'
        : (dir === 1 ? 'Sisi kanan mulai turun (momen kanan lebih besar).' : 'Sisi kiri mulai turun (momen kiri lebih besar).')
    };
  }

  // ---- Drawing Primitives (Editorial Pen-and-Ink Style) ----
  const INK = '#232a27';
  const MID = '#66726d';
  const FAINT = '#b8c3bd';

  function line(x1, y1, x2, y2, col = INK, lw = 2.2) {
    pen.strokeStyle = col; pen.lineWidth = lw;
    pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.stroke();
  }
  function arrow(x1, y1, x2, y2, col = INK, lw = 2.8) {
    line(x1, y1, x2, y2, col, lw);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const h = Math.max(8, lw * 3.1);
    pen.fillStyle = col;
    pen.beginPath();
    pen.moveTo(x2, y2);
    pen.lineTo(x2 - h * Math.cos(ang - 0.44), y2 - h * Math.sin(ang - 0.44));
    pen.lineTo(x2 - h * Math.cos(ang + 0.44), y2 - h * Math.sin(ang + 0.44));
    pen.closePath();
    pen.fill();
  }
  function labelPill(x, y, txt, align = 'center', size = 14, col = INK) {
    pen.save();
    pen.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
    pen.textAlign = align;
    pen.textBaseline = 'middle';
    pen.lineWidth = 4.5;
    pen.strokeStyle = '#ffffff';
    pen.strokeText(txt, x, y);
    pen.fillStyle = col;
    pen.fillText(txt, x, y);
    pen.restore();
  }
  function dimSpan(x1, x2, y, txt) {
    line(x1, y, x2, y, MID, 1.4);
    line(x1, y - 6, x1, y + 6, MID, 1.4);
    line(x2, y - 6, x2, y + 6, MID, 1.4);
    labelPill((x1 + x2) / 2, y + 17, txt, 'center', 13, '#33423c');
  }

  // Reusable delicate ink paths
  function drawBirdInk(cx, cy, sc, alpha = 1) {
    pen.save();
    pen.translate(cx, cy);
    pen.scale(sc, sc);
    pen.globalAlpha = alpha;
    pen.fillStyle = alpha > 0.5 ? '#f2f4f2' : 'transparent';
    pen.strokeStyle = INK;
    pen.lineWidth = 2.2;
    pen.lineJoin = 'round';
    pen.beginPath();
    pen.moveTo(-48, 28);
    pen.lineTo(-24, 8);
    pen.bezierCurveTo(-24, -4, -15, -16, -2, -20);
    pen.bezierCurveTo(6, -24, 10, -34, 20, -36);
    pen.bezierCurveTo(32, -38, 41, -30, 42, -21);
    pen.lineTo(54, -18);
    pen.lineTo(42, -13);
    pen.bezierCurveTo(38, 1, 28, 13, 14, 19);
    pen.bezierCurveTo(-2, 24, -18, 22, -36, 33);
    pen.closePath();
    if (alpha > 0.5) pen.fill();
    pen.stroke();
    // Wing feather stroke
    pen.beginPath();
    pen.moveTo(-20, 8); pen.quadraticCurveTo(-2, -9, 18, -3);
    pen.quadraticCurveTo(8, 11, -14, 14);
    pen.stroke();
    // Eye & legs
    if (alpha > 0.5) {
      pen.fillStyle = INK;
      pen.beginPath(); pen.arc(32, -25, 2.5, 0, Math.PI * 2); pen.fill();
    }
    pen.beginPath();
    pen.moveTo(6, 20); pen.lineTo(4, 34); pen.lineTo(13, 36);
    pen.moveTo(18, 16); pen.lineTo(17, 32); pen.lineTo(26, 34);
    pen.stroke();
    pen.restore();
  }

  function drawBagInk(cx, cy, sc, alpha = 1) {
    pen.save();
    pen.translate(cx, cy);
    pen.scale(sc, sc);
    pen.globalAlpha = alpha;
    pen.strokeStyle = INK;
    pen.lineWidth = 2.2;
    pen.fillStyle = alpha > 0.5 ? '#f3f5f2' : 'transparent';
    // Handle & knot
    pen.beginPath();
    pen.moveTo(0, -36); pen.bezierCurveTo(-5, -45, 5, -45, 0, -36);
    pen.moveTo(-8, -28); pen.quadraticCurveTo(0, -32, 8, -28);
    pen.lineTo(6, -22);
    pen.bezierCurveTo(22, -6, 30, 12, 23, 28);
    pen.bezierCurveTo(15, 40, -15, 40, -23, 28);
    pen.bezierCurveTo(-30, 12, -22, -6, -6, -22);
    pen.closePath();
    if (alpha > 0.5) pen.fill();
    pen.stroke();
    // Fruit contours inside translucent bag
    pen.lineWidth = 1.4;
    pen.beginPath();
    pen.arc(-9, 14, 9, 0.3, Math.PI * 1.4);
    pen.moveTo(17, 17); pen.arc(8, 17, 9, -0.5, Math.PI * 1.1);
    pen.stroke();
    pen.restore();
  }

  function drawRiderInk(cx, cy, sc, mirror, alpha = 1) {
    pen.save();
    pen.translate(cx, cy);
    pen.scale(mirror ? -sc : sc, sc);
    pen.globalAlpha = alpha;
    pen.strokeStyle = INK;
    pen.lineWidth = 2.1;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    // Head + hair tuft
    pen.beginPath(); pen.arc(0, -76, 11.5, 0, Math.PI * 2);
    if (alpha > 0.5) { pen.fillStyle = '#f8f9f7'; pen.fill(); }
    pen.stroke();
    if (alpha > 0.5) {
      pen.fillStyle = '#38423e';
      pen.beginPath();
      pen.arc(-2, -79, 10.5, Math.PI * 0.95, Math.PI * 2.05);
      pen.closePath();
      pen.fill();
    }
    // Shirt torso silhouette
    pen.beginPath();
    pen.moveTo(-6, -64);
    pen.quadraticCurveTo(-16, -45, -13, -18);
    pen.lineTo(10, -18);
    pen.quadraticCurveTo(14, -44, 6, -64);
    pen.closePath();
    if (alpha > 0.5) { pen.fillStyle = '#e7ece8'; pen.fill(); }
    pen.stroke();
    // Seated shorts/legs & shoes
    pen.beginPath();
    pen.moveTo(-12, -18);
    pen.lineTo(-10, -4);
    pen.lineTo(12, -4);
    pen.quadraticCurveTo(21, 1, 22, 19);
    pen.lineTo(31, 20);
    pen.lineTo(31, 24);
    pen.lineTo(16, 23);
    pen.lineTo(13, 3);
    pen.lineTo(-8, 2);
    pen.closePath();
    if (alpha > 0.5) { pen.fillStyle = '#d8e0db'; pen.fill(); }
    pen.stroke();
    // Arm gripping seesaw handle
    pen.beginPath();
    pen.moveTo(4, -55);
    pen.lineTo(17, -38);
    pen.lineTo(31, -34);
    pen.stroke();
    pen.restore();
  }

  // ---- LEVEL 1: Editorial Monochrome Ink-Wash Park Panorama ----
  function paintLevel1(w, h) {
    // Soft warm monochrome sky wash
    const skyG = pen.createLinearGradient(0, 0, 0, h * 0.68);
    skyG.addColorStop(0, '#f4f7f4');
    skyG.addColorStop(1, '#fcfdfb');
    pen.fillStyle = skyG;
    pen.fillRect(0, 0, w, h);

    // Soft clouds in upper right
    pen.fillStyle = 'rgba(220,228,223,0.45)';
    pen.strokeStyle = '#cfd8d3'; pen.lineWidth = 1;
    for (const [cx, cy, s] of [[0.62, 0.14, 1], [0.84, 0.19, 0.85]]) {
      pen.beginPath();
      pen.arc(w * cx, h * cy, 18 * s, Math.PI * 0.9, Math.PI * 2.1);
      pen.arc(w * cx + 18 * s, h * cy - 4 * s, 21 * s, Math.PI, Math.PI * 2.05);
      pen.arc(w * cx + 38 * s, h * cy + 1 * s, 15 * s, Math.PI * 1.1, Math.PI * 2.1);
      pen.closePath(); pen.fill(); pen.stroke();
    }

    // Distant rolling hills (layered ink wash)
    pen.fillStyle = '#e9efeb';
    pen.beginPath();
    pen.moveTo(0, h * 0.65);
    pen.quadraticCurveTo(w * 0.22, h * 0.49, w * 0.48, h * 0.57);
    pen.quadraticCurveTo(w * 0.76, h * 0.45, w, h * 0.55);
    pen.lineTo(w, h * 0.68); pen.lineTo(0, h * 0.68); pen.closePath();
    pen.fill();
    pen.strokeStyle = '#bec9c3'; pen.lineWidth = 1.2; pen.stroke();

    // Distant park trees & gazebo silhouette
    pen.fillStyle = '#dce4df'; pen.strokeStyle = '#aab7b0'; pen.lineWidth = 1.1;
    for (const [tx, ty, tr] of [[0.63, 0.52, 16], [0.66, 0.54, 13], [0.88, 0.50, 18], [0.92, 0.52, 14]]) {
      pen.beginPath(); pen.arc(w * tx, h * ty, tr, 0, Math.PI * 2); pen.fill(); pen.stroke();
    }
    const gx = w * 0.75, gy = h * 0.54;
    pen.fillStyle = '#e7ede9'; pen.strokeStyle = '#9aa8a0'; pen.lineWidth = 1.2;
    pen.beginPath(); pen.moveTo(gx - 28, gy); pen.lineTo(gx, gy - 17); pen.lineTo(gx + 28, gy); pen.closePath(); pen.fill(); pen.stroke();
    line(gx - 20, gy, gx - 20, gy + 24, '#9aa8a0', 1.3);
    line(gx + 20, gy, gx + 20, gy + 24, '#9aa8a0', 1.3);
    line(gx - 22, gy + 15, gx + 22, gy + 15, '#9aa8a0', 1);

    // Park meadow & flagstone path
    const gndG = pen.createLinearGradient(0, h * 0.65, 0, h);
    gndG.addColorStop(0, '#edf2ec'); gndG.addColorStop(1, '#e1e8e2');
    pen.fillStyle = gndG; pen.fillRect(0, h * 0.65, w, h * 0.35);
    line(0, h * 0.65, w, h * 0.65, '#aebbb3', 1.3);
    // Subtle path flagstones & grass tufts
    pen.strokeStyle = '#c1ccc5'; pen.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const rx = (i + 0.4) * (w / 16);
      const ry = h * (0.70 + (i % 3) * 0.085);
      pen.beginPath(); pen.moveTo(rx, ry); pen.lineTo(rx + 15, ry); pen.stroke();
      if (i % 2 === 0) {
        pen.beginPath(); pen.moveTo(rx + 4, ry); pen.lineTo(rx + 1, ry - 6);
        pen.moveTo(rx + 7, ry); pen.lineTo(rx + 9, ry - 7); pen.stroke();
      }
    }

    // LEFT: Textured tree trunk, organic scalloped leafy crown, gnarled branch & songbird
    pen.fillStyle = '#dde4df'; pen.strokeStyle = '#3d4843'; pen.lineWidth = 1.9;
    pen.beginPath();
    pen.moveTo(w * 0.01, h * 0.90);
    pen.quadraticCurveTo(w * 0.055, h * 0.72, w * 0.055, h * 0.16);
    pen.lineTo(w * 0.115, h * 0.16);
    pen.quadraticCurveTo(w * 0.112, h * 0.70, w * 0.155, h * 0.90);
    pen.closePath();
    pen.fill(); pen.stroke();
    // Bark hatching lines
    pen.strokeStyle = '#7e8c85'; pen.lineWidth = 1;
    for (const [bx, by1, by2] of [[0.072, 0.24, 0.46], [0.095, 0.48, 0.76], [0.068, 0.62, 0.84]]) {
      line(w * bx, h * by1, w * bx, h * by2, '#7e8c85', 1);
    }
    // Organic scalloped canopy silhouette (single unified path, not crude overlapping circles)
    pen.fillStyle = '#d7e2da'; pen.strokeStyle = '#4c5953'; pen.lineWidth = 1.6;
    pen.beginPath();
    pen.moveTo(-4, h * 0.24);
    pen.bezierCurveTo(w * 0.02, h * 0.04, w * 0.12, h * 0.02, w * 0.17, h * 0.07);
    pen.bezierCurveTo(w * 0.24, h * 0.03, w * 0.30, h * 0.12, w * 0.26, h * 0.20);
    pen.bezierCurveTo(w * 0.21, h * 0.26, w * 0.12, h * 0.25, w * 0.06, h * 0.26);
    pen.lineTo(-4, h * 0.24);
    pen.closePath(); pen.fill(); pen.stroke();
    // Leaf clusters
    pen.strokeStyle = '#6c7c74'; pen.lineWidth = 1.2;
    for (const [lx, ly] of [[0.08, 0.12], [0.16, 0.14], [0.22, 0.13], [0.12, 0.19]]) {
      pen.beginPath(); pen.arc(w * lx, h * ly, 10, 0.2, Math.PI * 1.1); pen.stroke();
    }
    // Tapered branch + twig leaves
    pen.fillStyle = '#63706a'; pen.strokeStyle = '#2d3733'; pen.lineWidth = 1.6;
    pen.beginPath();
    pen.moveTo(w * 0.095, h * 0.43);
    pen.quadraticCurveTo(w * 0.18, h * 0.41, w * 0.265, h * 0.365);
    pen.lineTo(w * 0.268, h * 0.374);
    pen.quadraticCurveTo(w * 0.18, h * 0.425, w * 0.095, h * 0.45);
    pen.closePath(); pen.fill(); pen.stroke();
    // Tiny sprig leaves at tip of branch
    pen.fillStyle = '#cdd8d0'; pen.strokeStyle = '#4f5e57'; pen.lineWidth = 1;
    pen.beginPath(); pen.ellipse(w * 0.255, h * 0.352, 8, 3.5, -0.5, 0, Math.PI * 2); pen.fill(); pen.stroke();
    pen.beginPath(); pen.ellipse(w * 0.270, h * 0.382, 7, 3, 0.4, 0, Math.PI * 2); pen.fill(); pen.stroke();
    drawBirdInk(w * 0.175, h * 0.34, clamp(w / 1080, 0.42, 0.64), 1);

    // CENTER: Wooden fruit stall with striped awning, vendor, fruit baskets & hanging spring scale
    const sx = w * 0.305, sw = w * 0.275, sy = h * 0.28, sh = h * 0.56;
    // Awning roof with subtle stripes
    pen.fillStyle = '#dde5df'; pen.strokeStyle = '#38433e'; pen.lineWidth = 1.8;
    pen.beginPath();
    pen.moveTo(sx - 12, sy + 20); pen.lineTo(sx + 12, sy - 10);
    pen.lineTo(sx + sw - 12, sy - 10); pen.lineTo(sx + sw + 12, sy + 20);
    pen.closePath(); pen.fill(); pen.stroke();
    for (let k = 1; k < 5; k++) {
      const f = k / 5;
      line(sx + 12 + (sw - 24) * f, sy - 10, sx - 12 + (sw + 24) * f, sy + 20, '#8a9891', 1);
    }
    // Wooden posts
    line(sx + 8, sy + 20, sx + 8, sy + sh, '#3c4742', 3);
    line(sx + sw - 8, sy + 20, sx + sw - 8, sy + sh, '#3c4742', 3);
    // Vendor sketch (hair, collar, apron, arms behind counter)
    const vx = sx + sw * 0.35, vy = sy + sh * 0.42;
    pen.fillStyle = '#f5f7f5'; pen.strokeStyle = '#3d4743'; pen.lineWidth = 1.6;
    pen.beginPath(); pen.arc(vx, vy - 20, 11.5, 0, Math.PI * 2); pen.fill(); pen.stroke();
    pen.fillStyle = '#3b4540';
    pen.beginPath(); pen.arc(vx, vy - 22, 11, Math.PI * 0.95, Math.PI * 2.05); pen.closePath(); pen.fill();
    pen.fillStyle = '#e8ede9';
    pen.beginPath();
    pen.moveTo(vx - 19, sy + sh * 0.58);
    pen.quadraticCurveTo(vx - 17, vy - 5, vx - 5, vy - 7);
    pen.lineTo(vx + 5, vy - 7);
    pen.quadraticCurveTo(vx + 17, vy - 5, vx + 19, sy + sh * 0.58);
    pen.closePath(); pen.fill(); pen.stroke();
    // Counter wood planks + fruit crates
    pen.fillStyle = '#e7ede8'; pen.strokeStyle = '#3c4742'; pen.lineWidth = 1.7;
    pen.fillRect(sx + 4, sy + sh * 0.58, sw - 8, sh * 0.42);
    pen.strokeRect(sx + 4, sy + sh * 0.58, sw - 8, sh * 0.42);
    line(sx + 4, sy + sh * 0.72, sx + sw - 4, sy + sh * 0.72, '#99a8a0', 1);
    line(sx + 4, sy + sh * 0.86, sx + sw - 4, sy + sh * 0.86, '#99a8a0', 1);
    // Fruit basket on counter
    pen.fillStyle = '#d3ddd6'; pen.strokeStyle = '#4a5751'; pen.lineWidth = 1.3;
    for (let fi = 0; fi < 5; fi++) {
      pen.beginPath(); pen.arc(sx + 24 + fi * 10, sy + sh * 0.56 - (fi % 2) * 3, 5.5, 0, Math.PI * 2); pen.fill(); pen.stroke();
    }
    // Hanging spring scale & fruit bag
    const hx = sx + sw * 0.73, hy = sy + 20;
    line(hx, hy, hx, hy + 16, INK, 1.9);
    pen.fillStyle = '#ffffff'; pen.strokeStyle = INK; pen.lineWidth = 1.6;
    pen.fillRect(hx - 7, hy + 16, 14, 34); pen.strokeRect(hx - 7, hy + 16, 14, 34);
    for (let t = 0; t < 5; t++) line(hx - 3, hy + 22 + t * 6, hx + 3, hy + 22 + t * 6, MID, 1);
    line(hx, hy + 50, hx, hy + 68, INK, 1.8);
    drawBagInk(hx, hy + 88, clamp(w / 1360, 0.38, 0.54), 1);

    // RIGHT: Wooden seesaw with handles & two seated children
    const px = w * 0.79, py = h * 0.72;
    pen.fillStyle = '#dce3de'; pen.strokeStyle = '#3d4743'; pen.lineWidth = 1.9;
    pen.beginPath(); pen.moveTo(px, py); pen.lineTo(px - 22, py + 48); pen.lineTo(px + 22, py + 48); pen.closePath();
    pen.fill(); pen.stroke();
    pen.save();
    pen.translate(px, py);
    pen.rotate(-0.14);
    pen.fillStyle = '#e7ece8';
    pen.fillRect(-w * 0.145, -5, w * 0.29, 10);
    pen.strokeRect(-w * 0.145, -5, w * 0.29, 10);
    // Handles on plank
    line(-w * 0.068, -5, -w * 0.068, -22, INK, 1.8);
    line(w * 0.068, -5, w * 0.068, -22, INK, 1.8);
    const rs = clamp(w / 1180, 0.45, 0.62);
    drawRiderInk(-w * 0.105, -5, rs, false, 1);
    drawRiderInk(w * 0.105, -5, rs, true, 1);
    pen.restore();

    // Dashed focus frame around selected event
    const cur = CASES[st.key];
    const bx = cur.box.x * w, by = cur.box.y * h, bw = cur.box.w * w, bh = cur.box.h * h;
    pen.save();
    pen.strokeStyle = '#ffffff'; pen.lineWidth = 5;
    pen.strokeRect(bx, by, bw, bh);
    pen.setLineDash([7, 5]);
    pen.strokeStyle = '#2e786c'; pen.lineWidth = 2.4;
    pen.strokeRect(bx, by, bw, bh);
    pen.restore();

    labelPill(Math.min(w - 75, Math.max(75, bx + bw / 2)), Math.max(18, by - 12), `Fokus: ${cur.title}`, 'center', 12.5, '#1d5950');
  }

  // ---- LEVEL 2: Isolated Objects Ink Study ----
  function paintLevel2(w, h) {
    pen.fillStyle = '#ffffff';
    pen.fillRect(0, 0, w, h);

    // Quiet minimalist border cue showing background was stripped
    pen.fillStyle = '#7b8d85';
    pen.font = '650 11px "Segoe UI", sans-serif';
    pen.textAlign = 'left'; pen.textBaseline = 'top';
    pen.fillText('Latar taman dipangkas — hanya objek yang berinteraksi dipertahankan', 16, 12);

    const cx = w / 2, cy = h * 0.54;
    if (st.key === 'bird') {
      // Textured bare branch + perched bird
      pen.strokeStyle = '#4c5752'; pen.lineWidth = 7; pen.lineCap = 'round';
      pen.beginPath();
      pen.moveTo(w * 0.14, cy + 58);
      pen.quadraticCurveTo(cx, cy + 44, w * 0.86, cy + 28);
      pen.stroke();
      drawBirdInk(cx - 10, cy - 16, clamp(w / 400, 1.25, 1.85), 1);

      // Clean callouts
      labelPill(cx - 110, cy - 82, 'Objek 1: Burung', 'center', 13.5, '#1d5950');
      labelPill(w * 0.72, cy + 62, 'Objek 2: Dahan penopang', 'center', 13.5, '#3b4a45');
      // Contact highlight dot
      pen.strokeStyle = '#ad6d33'; pen.lineWidth = 2; pen.setLineDash([4, 3]);
      pen.beginPath(); pen.arc(cx + 8, cy + 43, 22, 0, Math.PI * 2); pen.stroke();
      pen.setLineDash([]);
      labelPill(cx + 12, cy + 82, 'Titik kontak kaki & dahan', 'center', 12, '#8c5215');
    } else if (st.key === 'scale') {
      const topY = 58;
      line(cx - 80, topY, cx + 80, topY, INK, 4);
      // Coiled spring
      pen.strokeStyle = INK; pen.lineWidth = 2.4;
      pen.beginPath();
      pen.moveTo(cx, topY); pen.lineTo(cx, topY + 20);
      const turns = 7, botS = cy - 42;
      for (let i = 1; i < turns * 2; i++) {
        pen.lineTo(cx + (i % 2 ? -18 : 18), topY + 20 + ((botS - topY - 20) * i) / (turns * 2));
      }
      pen.lineTo(cx, botS); pen.lineTo(cx, botS + 20); pen.stroke();
      drawBagInk(cx, botS + 78, clamp(w / 460, 1.15, 1.55), 1);

      labelPill(cx - 95, (topY + botS) / 2, 'Objek 1: Pegas & pengait', 'right', 13, '#3b4a45');
      labelPill(cx + 82, botS + 74, 'Objek 2: Kantong buah', 'left', 13, '#1d5950');
    } else {
      const py = cy + 36;
      pen.fillStyle = '#eff3f0'; pen.strokeStyle = '#6c7974'; pen.lineWidth = 2;
      pen.beginPath(); pen.moveTo(cx, py); pen.lineTo(cx - 38, py + 76); pen.lineTo(cx + 38, py + 76); pen.closePath();
      pen.fill(); pen.stroke();

      const half = Math.min(w * 0.36, 220);
      pen.fillStyle = '#e7ece8'; pen.strokeStyle = INK; pen.lineWidth = 2.2;
      pen.fillRect(cx - half, py - 6, half * 2, 12);
      pen.strokeRect(cx - half, py - 6, half * 2, 12);

      const rs = clamp(w / 640, 0.85, 1.15);
      drawRiderInk(cx - half * 0.62, py - 6, rs, false, 1);
      drawRiderInk(cx + half * 0.62, py - 6, rs, true, 1);

      labelPill(cx - half * 0.62, py - 115 * rs, 'Anak kiri (30 kg)', 'center', 13, '#1d5950');
      labelPill(cx + half * 0.62, py - 115 * rs, 'Anak kanan (24 kg)', 'center', 13, '#1d5950');
      labelPill(cx, py + 94, 'Poros tumpuan di tengah papan', 'center', 12.5, '#8c5215');
    }
  }

  // ---- LEVEL 3: Exact Physics Free-Body Diagram & Schematic ----
  function paintLevel3(w, h) {
    pen.fillStyle = '#ffffff';
    pen.fillRect(0, 0, w, h);
    const phys = computePhysics();
    const val = CASES[st.key].val;
    const free = st.view === 'free';

    // Coordinate axes in bottom-left for Free-Body Diagrams
    if (free) {
      const ax = 40, ay = h - 38;
      arrow(ax, ay, ax + 34, ay, MID, 1.6);
      arrow(ax, ay, ax, ay - 34, MID, 1.6);
      labelPill(ax + 44, ay, 'x', 'center', 12.5, MID);
      labelPill(ax, ay - 45, 'y', 'center', 12.5, MID);
    }

    const cx = w / 2, cy = h * 0.50;

    if (st.key === 'bird') {
      if (free) {
        drawBirdInk(cx, cy, 1.25, 0.16);
        const len = clamp(phys.weight * 75, 42, h * 0.34);
        arrow(cx, cy, cx, cy - len, '#2e786c', 3);
        arrow(cx, cy, cx, cy + len, INK, 3);
        pen.fillStyle = INK; pen.beginPath(); pen.arc(cx, cy, 5.5, 0, Math.PI * 2); pen.fill();
        labelPill(cx + 16, cy - len + 6, `Gaya kontak (${fmt(phys.support, 2)} N)`, 'left', 13.5, '#1d5950');
        labelPill(cx + 16, cy + len - 6, `Gaya berat (${fmt(phys.weight, 2)} N)`, 'left', 13.5, INK);
      } else {
        const supY = cy + 36;
        drawBirdInk(cx, supY - 46, 1.35, 0.24);
        line(w * 0.20, supY, w * 0.80, supY, '#7d8a85', 3);
        for (let hx = w * 0.24; hx < w * 0.78; hx += 28) line(hx, supY + 4, hx - 9, supY + 13, '#b8c3bd', 1.4);
        labelPill(cx, supY - 108, `Burung (${fmt(val, 0)} g)`, 'center', 14, '#1d5950');
        labelPill(w * 0.76, supY + 28, 'Dahan penopang', 'right', 13, MID);
      }
      return;
    }

    if (st.key === 'scale') {
      if (free) {
        drawBagInk(cx, cy, 1.2, 0.16);
        const len = clamp(phys.weight * 10.5, 44, h * 0.35);
        arrow(cx, cy, cx, cy - len, '#2e786c', 3);
        arrow(cx, cy, cx, cy + len, INK, 3);
        pen.fillStyle = INK; pen.beginPath(); pen.arc(cx, cy, 5.5, 0, Math.PI * 2); pen.fill();
        labelPill(cx + 16, cy - len + 6, `Tarikan pengait (${fmt(phys.support, 2)} N)`, 'left', 13.5, '#1d5950');
        labelPill(cx + 16, cy + len - 6, `Gaya berat (${fmt(phys.weight, 2)} N)`, 'left', 13.5, INK);
      } else {
        const sx = w * 0.44, top = 44, unloaded = Math.round(h * 0.44);
        const end = unloaded + phys.stretch * (h * 2.1);
        line(sx - 90, top, sx + 90, top, INK, 4.5);
        const cTop = top + 18, cBot = end - 10, turns = 8;
        pen.strokeStyle = INK; pen.lineWidth = 2.4;
        pen.beginPath(); pen.moveTo(sx, top); pen.lineTo(sx, cTop);
        for (let i = 1; i < turns * 2; i++) {
          pen.lineTo(sx + (i % 2 ? -16 : 16), cTop + ((cBot - cTop) * i) / (turns * 2));
        }
        pen.lineTo(sx, cBot); pen.lineTo(sx, end); pen.stroke();

        const bagY = end + 46;
        line(sx, end, sx, bagY - 34, MID, 1.8);
        drawBagInk(sx, bagY, 0.92, 0.25);
        labelPill(sx - 28, (cTop + cBot) / 2, 'Pegas', 'right', 13, MID);
        labelPill(sx, Math.min(h - 16, bagY + 46), `Kantong (${fmt(val, 2)} kg)`, 'center', 13, '#1d5950');

        pen.save();
        pen.setLineDash([5, 4]);
        line(sx + 22, unloaded, sx + 96, unloaded, MID, 1.4);
        line(sx + 22, end, sx + 96, end, '#ad6d33', 1.4);
        pen.restore();
        arrow(sx + 88, unloaded, sx + 88, end, '#ad6d33', 2.2);
        labelPill(sx + 100, unloaded - 10, 'Posisi tanpa beban', 'left', 12, MID);
        labelPill(sx + 100, (unloaded + end) / 2, `ΔL = ${fmt(phys.stretch * 100, 2)} cm`, 'left', 13, '#8c5215');
      }
      return;
    }

    // SEESAW (ZERO-COLLISION GUARANTEED EVEN AT d = 0.80 m!)
    const pxPerM = clamp((w - 140) / L_BOARD, 72, 118);
    const pivot = cx;
    const halfBeam = (L_BOARD / 2) * pxPerM;
    const xL = pivot - D_LEFT * pxPerM;
    const xR = pivot + val * pxPerM;
    const beamY = Math.round(h * 0.46);

    if (free) {
      // Faint beam & riders
      pen.fillStyle = 'rgba(130, 148, 140, 0.16)';
      pen.strokeStyle = 'rgba(40, 56, 50, 0.22)'; pen.lineWidth = 1.6;
      pen.fillRect(pivot - halfBeam, beamY - 5, halfBeam * 2, 10);
      pen.strokeRect(pivot - halfBeam, beamY - 5, halfBeam * 2, 10);
      drawRiderInk(xL, beamY - 5, 0.78, false, 0.18);
      drawRiderInk(xR, beamY - 5, 0.78, true, 0.18);

      // Dimension rails at bottom
      const dimY = h - 48;
      pen.save(); pen.setLineDash([4, 5]);
      for (const gx of [xL, pivot, xR]) line(gx, beamY + 8, gx, dimY, '#aeb9b3', 1.2);
      pen.restore();
      dimSpan(xL, pivot, dimY, `${fmt(D_LEFT, 1)} m`);
      dimSpan(pivot, xR, dimY, `${fmt(val, 2)} m`);

      // Scaled force arrows
      const fScale = clamp((h * 0.24) / 680, 0.16, 0.23);
      const yL = beamY + fScale * phys.wL;
      const yR = beamY + fScale * phys.wR;
      const yB = beamY + fScale * phys.wB;
      const yP = beamY - fScale * phys.reaction;

      arrow(xL, beamY, xL, yL, INK, 2.8);
      arrow(xR, beamY, xR, yR, INK, 2.8);
      arrow(pivot, beamY, pivot, yB, '#52655f', 2.4);
      arrow(pivot, beamY, pivot, yP, '#2e786c', 3);
      for (const gx of [xL, pivot, xR]) {
        pen.fillStyle = INK; pen.beginPath(); pen.arc(gx, beamY, 4.2, 0, Math.PI * 2); pen.fill();
      }

      // Staggered non-overlapping labels (even when xR is closest at 0.80 m!)
      labelPill(xL - 8, yL + 16, 'Berat kiri', 'right', 12.5, INK);
      labelPill(pivot, yB + 16, 'Berat papan', 'center', 12, '#4d615b');
      labelPill(xR + 8, yR + 16, 'Berat kanan', 'left', 12.5, INK);
      labelPill(pivot + 14, yP + 8, `Gaya poros (${fmt(phys.reaction, 0)} N)`, 'left', 13, '#1d5950');
    } else {
      // Physical schematic with fulcrum triangle and turning arc
      const triY = beamY + 6;
      pen.fillStyle = '#eff3f0'; pen.strokeStyle = '#8b9993'; pen.lineWidth = 1.8;
      pen.beginPath(); pen.moveTo(pivot, triY); pen.lineTo(pivot - 34, triY + 66); pen.lineTo(pivot + 34, triY + 66); pen.closePath();
      pen.fill(); pen.stroke();

      pen.fillStyle = 'rgba(130,148,140,0.22)'; pen.strokeStyle = INK; pen.lineWidth = 2;
      pen.fillRect(pivot - halfBeam, beamY - 5, halfBeam * 2, 10);
      pen.strokeRect(pivot - halfBeam, beamY - 5, halfBeam * 2, 10);
      drawRiderInk(xL, beamY - 5, 0.80, false, 0.25);
      drawRiderInk(xR, beamY - 5, 0.80, true, 0.25);
      pen.fillStyle = INK; pen.beginPath(); pen.arc(pivot, beamY, 4.5, 0, Math.PI * 2); pen.fill();

      labelPill(xL, beamY - 90, `${M_LEFT} kg`, 'center', 13.5, '#1d5950');
      labelPill(xR, beamY - 90, `${M_RIGHT} kg`, 'center', 13.5, '#1d5950');
      dimSpan(xL, pivot, h - 48, `${fmt(D_LEFT, 1)} m`);
      dimSpan(pivot, xR, h - 48, `${fmt(val, 2)} m`);

      if (phys.dir === 0) {
        labelPill(pivot, 42, '✓ Seimbang (Στ = 0)', 'center', 14.5, '#1d5950');
      } else {
        const turn = phys.dir;
        const rad = 64;
        const a0 = -Math.PI / 2 - turn * 0.48;
        const a1 = -Math.PI / 2 + turn * 0.56;
        pen.strokeStyle = '#ad6d33'; pen.lineWidth = 2.8;
        pen.beginPath(); pen.arc(pivot, beamY, rad, a0, a1, turn < 0); pen.stroke();
        const tx = pivot + rad * Math.cos(a1), ty = beamY + rad * Math.sin(a1);
        const hAng = a1 + (turn * Math.PI) / 2;
        pen.fillStyle = '#ad6d33';
        pen.beginPath();
        pen.moveTo(tx, ty);
        pen.lineTo(tx - 10 * Math.cos(hAng - 0.45), ty - 10 * Math.sin(hAng - 0.45));
        pen.lineTo(tx - 10 * Math.cos(hAng + 0.45), ty - 10 * Math.sin(hAng + 0.45));
        pen.closePath(); pen.fill();
        labelPill(pivot, 42, turn === 1 ? 'Kanan mulai turun →' : '← Kiri mulai turun', 'center', 14, '#8c5215');
      }
    }
  }

  function paint() {
    const { w, h, dpr } = dims;
    if (!w || !h) return;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    if (st.level === 1) paintLevel1(w, h);
    else if (st.level === 2) paintLevel2(w, h);
    else paintLevel3(w, h);
  }

  function syncUI() {
    const cur = CASES[st.key];
    const lvlNames = ['1 · Adegan Utuh', '2 · Fokus Objek', '3 · Model Gaya'];
    $('m2StageTitle').textContent = cur.title;
    $('m2StagePill').textContent = lvlNames[st.level - 1];

    document.querySelectorAll('#panelMode2 [data-case]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.case === st.key));
    });
    document.querySelectorAll('#panelMode2 [data-level]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.level) === st.level));
    });
    document.querySelectorAll('#panelMode2 [data-view]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.view === st.view));
    });

    $('m2Guide').textContent = cur.guide[st.level - 1];
    $('m2KeepText').textContent = cur.keep[st.level - 1];
    $('m2DropText').textContent = cur.drop[st.level - 1];
    $('m2CaseQuestion').textContent = cur.question;
    $('m2Assumption').textContent = cur.assumption;

    const isModel = st.level === 3;
    $('m2ModelControls').classList.toggle('hidden', !isModel);

    if (isModel) {
      const sl = $('m2Slider');
      sl.min = String(cur.range[0]);
      sl.max = String(cur.range[1]);
      sl.step = String(cur.range[2]);
      sl.value = String(cur.val);
      $('m2SliderLabel').textContent = cur.varLabel;
      $('m2SliderVal').textContent = `${fmt(cur.val, cur.dec)} ${cur.unit}`;

      const phys = computePhysics();
      $('m2Readouts').innerHTML = phys.tiles.map(([lbl, val]) => `
        <div class="readout-tile"><span>${lbl}</span><strong>${val}</strong></div>
      `).join('');
      const rb = $('m2ResultBanner');
      rb.textContent = phys.result;
      rb.className = phys.balanced ? 'result-banner' : 'result-banner is-amber';
      $('m2Caption').textContent = st.view === 'free'
        ? 'Diagram gaya: garis samar hanya menandai bentuk objek; panah menunjukkan gaya luar pada sistem.'
        : 'Skema fisik: memperlihatkan hubungan geometri dan besaran yang diukur.';
    } else if (st.level === 1) {
      $('m2Caption').textContent = 'Klik langsung kotak peristiwa di taman (atau tombol di kanan atas) untuk mengganti fokus.';
    } else {
      $('m2Caption').textContent = `Tampak dekat ${cur.title.toLowerCase()} setelah latar taman yang tidak relevan disingkirkan.`;
    }
    paint();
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

  // Click directly on park hotspots in Level 1
  canvas.addEventListener('click', (e) => {
    if (st.level !== 1) return;
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    for (const [k, c] of Object.entries(CASES)) {
      if (nx >= c.box.x && nx <= c.box.x + c.box.w && ny >= c.box.y && ny <= c.box.y + c.box.h) {
        st.key = k;
        syncUI();
        return;
      }
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    if (st.level !== 1) { canvas.style.cursor = 'default'; return; }
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const hit = Object.values(CASES).some((c) => nx >= c.box.x && nx <= c.box.x + c.box.w && ny >= c.box.y && ny <= c.box.y + c.box.h);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  document.querySelectorAll('#panelMode2 [data-case]').forEach((b) => {
    b.addEventListener('click', () => { st.key = b.dataset.case; syncUI(); });
  });
  document.querySelectorAll('#panelMode2 [data-level]').forEach((b) => {
    b.addEventListener('click', () => { st.level = Number(b.dataset.level); syncUI(); });
  });
  document.querySelectorAll('#panelMode2 [data-view]').forEach((b) => {
    b.addEventListener('click', () => { st.view = b.dataset.view; syncUI(); });
  });
  $('m2Slider').addEventListener('input', (e) => {
    CASES[st.key].val = Number(e.target.value);
    syncUI();
  });

  new ResizeObserver(resize).observe(canvas);
  const params = new URLSearchParams(window.location.search);
  const startMode = (params.get('mode') === '2' || window.location.hash.toLowerCase() === '#mode2') ? 1 : 0;
  syncUI();
  setAppMode(startMode);
})();
