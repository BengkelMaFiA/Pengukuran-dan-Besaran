'use strict';

// Physics constants & reference specimens
const RULER_GAP_MM = 4.5; // Optical vertical gap between specimen reference edge and ruler markings (mm)
const MENISCUS_PARALLAX_ML = 1.5; // Apparent shift (mL) for non-level viewing against front-wall scale

const M1_OBJECTS = [
  { id: 'plate',  name: 'Keping Aluminium', sub: 'Lebar 23,70 mm',    trueMm: 23.70, shape: 'plate',  color: '#8ba4b4', stroke: '#496373' },
  { id: 'marble', name: 'Kelereng Kaca',    sub: 'Diameter 16,45 mm', trueMm: 16.45, shape: 'sphere', color: '#589b8d', stroke: '#2c5f55' },
  { id: 'pipe',   name: 'Pipa Tembaga',     sub: 'Diameter 12,84 mm', trueMm: 12.84, shape: 'pipe',   color: '#c48155', stroke: '#7a4524' },
  { id: 'bolt',   name: 'Kepala Baut M6',   sub: 'Tebal 5,78 mm',     trueMm: 5.78,  shape: 'hex',    color: '#798996', stroke: '#3c4b57' },
  { id: 'wire',   name: 'Kawat Tembaga',    sub: 'Diameter 1,63 mm',  trueMm: 1.63,  shape: 'wire',   color: '#c97b42', stroke: '#7d441b' },
  { id: 'random', name: 'Benda Acak',       sub: 'Uji ukuran baru',   trueMm: 14.36, shape: 'plate',  color: '#7c8f7b', stroke: '#425642' }
];

const M2_OBJECTS = [
  {
    id: 'cube', category: 'regular', name: 'Kubus Aluminium',
    sub: 's = 2,5 cm', shape: 'cube', dims: { s: 2.5 },
    volumeMl: 15.625, displayVol: 15.6, color: '#9ab1bf', stroke: '#4a6270',
    dimLabel: 's = 2,5 cm',
    formulaText: 'V = s³ = (2,5 cm)³ = 15,625 cm³ ≈ 15,6 cm³',
    note: 'Kubus memiliki rusuk seragam sehingga volumenya dapat dihitung dari pengukuran mistar, lalu diuji kecocokannya dengan metode perpindahan air.'
  },
  {
    id: 'block', category: 'regular', name: 'Balok Kuningan',
    sub: '4,0 × 2,0 × 2,5 cm', shape: 'block', dims: { p: 4.0, l: 2.0, t: 2.5 },
    volumeMl: 20.0, displayVol: 20.0, color: '#c8a15a', stroke: '#7b5c22',
    dimLabel: 'p = 4,0 cm · l = 2,0 cm · t = 2,5 cm',
    formulaText: 'V = p × l × t = 4,0 × 2,0 × 2,5 = 20,0 cm³',
    note: 'Panjang, lebar, dan tinggi balok dapat diukur langsung dengan mistar. Hasil hitungannya bersesuaian dengan kenaikan air di gelas ukur (1 mL = 1 cm³).'
  },
  {
    id: 'cyl', category: 'regular', name: 'Silinder Tembaga',
    sub: 'd = 2,4 cm, t = 4,0 cm', shape: 'cylinder', dims: { d: 2.4, t: 4.0 },
    volumeMl: 18.0956, displayVol: 18.1, color: '#c57d52', stroke: '#784323',
    dimLabel: 'd = 2,4 cm · t = 4,0 cm',
    formulaText: 'V = ¼ π d² t = ¼ × π × (2,4 cm)² × 4,0 cm ≈ 18,1 cm³',
    note: 'Diameter dan tinggi silinder dapat diukur dengan mistar atau jangka sorong; perpindahan air memberi verifikasi langsung dalam satuan mL.'
  },
  {
    id: 'stone', category: 'irregular', name: 'Batu Andesit',
    sub: 'Bentuk tak beraturan', shape: 'stone', dims: null,
    volumeMl: 24.0, displayVol: 24.0, color: '#7d8380', stroke: '#444a47',
    dimLabel: 'Permukaan berlekuk — tidak memiliki sisi seragam',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Batu tidak memiliki panjang, lebar, dan tinggi seragam sehingga mistar tidak dapat menghasilkan volume yang sah. Metode perpindahan air menjadi solusi langsung.'
  },
  {
    id: 'key', category: 'irregular', name: 'Kunci Logam',
    sub: 'Bentuk tak beraturan', shape: 'key', dims: null,
    volumeMl: 14.0, displayVol: 14.0, color: '#b89455', stroke: '#6c5120',
    dimLabel: 'Berlubang & bergerigi — rumus balok tidak berlaku',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Bagian lubang dan gerigi membuat taksiran kotak dari mistar terlalu besar. Saat tercelup penuh, volume air yang terdesak tepat sama dengan volume logamnya.'
  },
  {
    id: 'coral', category: 'irregular', name: 'Bongkahan Mineral',
    sub: 'Bentuk tak beraturan', shape: 'mineral', dims: null,
    volumeMl: 31.0, displayVol: 31.0, color: '#8f7d6e', stroke: '#524439',
    dimLabel: 'Bentuk tak beraturan — ukur lewat perpindahan air',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Perhatikan kapasitas gelas ukur (100 mL): jika volume awal air V₀ lebih dari 69 mL, air akan meluap melewati batas skala sehingga V₁ tidak terbaca.'
  }
];

const state = {
  mode: 1,
  tool: 'ruler', // ruler | caliper | micrometer
  m1ObjId: 'plate',
  rulerOffsetMm: 0,
  parallaxDeg: 0, // negative = eye on left, 0 = perpendicular, positive = eye on right
  vernierRes: 0.1, // 0.1 or 0.05
  caliperMm: 23.70,
  microMm: 23.70,
  m1Quiz: false,
  m1QuizMsg: '',
  m1QuizStatus: '',

  volCat: 'regular',
  m2ObjId: 'block',
  waterV0: 50,
  eyeMode: 0, // +1 = too high (reads higher on front scale), 0 = level, -1 = too low (reads lower)
  dipped: false,
  m2Quiz: false,
  m2QuizMsg: '',
  m2QuizStatus: ''
};

const anim = {
  dipFrac: 0,
  waterLevel: 50,
  lastTs: 0,
  dragging: null, // 'rulerObj' | 'caliperJaw' | 'microThimble' | 'm2Obj'
  dragX: 0,
  dragY: 0,
  dragStartPx: 0,
  dragStartVal: 0,
  bubbles: []
};

let dims = { w: 780, h: 500, dpr: 1 };
let hitZones = {};
let rafId = null;

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const fmt = (n, dec = 1) => Number(n).toFixed(dec).replace('.', ',');

// Consistent canvas typography helper (only 3 weights: 400, 600, 700)
const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const FONT_MONO = 'ui-monospace, "Cascadia Mono", "Consolas", monospace';
function cFont(size, weight = 600, mono = false) {
  return `${weight} ${size}px ${mono ? FONT_MONO : FONT_SANS}`;
}

function getM1Obj() { return M1_OBJECTS.find((o) => o.id === state.m1ObjId) || M1_OBJECTS[0]; }
function getM2Obj() { return M2_OBJECTS.find((o) => o.id === state.m2ObjId) || M2_OBJECTS[0]; }

function roundToStep(val, step) { return Math.round(val / step) * step; }

function computeMode1Reading() {
  const obj = getM1Obj();
  if (state.tool === 'ruler') {
    // True optical parallax geometry:
    // Eye at +theta (RIGHT of right edge) looks downward-left through specimen edge -> apparent reading shifts LEFT (negative shift).
    // Eye at -theta (LEFT of right edge) looks downward-right through specimen edge -> apparent reading shifts RIGHT (positive shift).
    const rad = (state.parallaxDeg * Math.PI) / 180;
    const shiftMm = -RULER_GAP_MM * Math.tan(rad);
    const startMm = state.rulerOffsetMm;
    const exactApparentEnd = startMm + obj.trueMm + shiftMm;
    const roundedEndMm = Math.round(exactApparentEnd); // NST = 1 mm
    const measuredMm = Math.max(0, roundedEndMm - startMm);
    return {
      nst: 1.0,
      unc: 0.5,
      reportDec: 1, // aligns with ±0,5 mm
      clamped: true,
      readingMm: measuredMm,
      exactApparentEnd,
      startMm,
      endMm: roundedEndMm,
      parallaxShift: shiftMm,
      hasParallax: Math.abs(state.parallaxDeg) >= 3,
      dec: 0
    };
  }
  if (state.tool === 'caliper') {
    const step = state.vernierRes;
    const nDiv = step === 0.1 ? 10 : 20;
    const minClamp = obj.trueMm;
    const pos = Math.max(minClamp, state.caliperMm);
    const snapped = roundToStep(pos, step);
    let su = Math.floor(snapped + 1e-9);
    let snIndex = Math.round((snapped - su) / step);
    if (snIndex >= nDiv) { su += 1; snIndex = 0; }
    const clamped = Math.abs(pos - minClamp) <= 0.02;
    const dec = step === 0.1 ? 1 : 2;
    return {
      nst: step,
      unc: step / 2,
      reportDec: dec + 1, // 0,05 -> 2 dec; 0,025 -> 3 dec
      clamped,
      posMm: pos,
      readingMm: snapped,
      su,
      snIndex,
      snMm: snIndex * step,
      dec
    };
  }
  // Micrometer screw gauge (0 - 25,00 mm, pitch 0,50 mm, 50 divisions -> NST 0,01 mm)
  const minClamp = Math.min(25, obj.trueMm);
  const pos = Math.max(minClamp, Math.min(25, state.microMm));
  const snapped = roundToStep(pos, 0.01);
  const halfSteps = Math.floor((snapped + 1e-9) / 0.5);
  const sleeveMm = halfSteps * 0.5;
  let thimbleDiv = Math.round((snapped - sleeveMm) / 0.01);
  if (thimbleDiv >= 50) thimbleDiv = 0;
  const clamped = Math.abs(pos - minClamp) <= 0.015;
  return {
    nst: 0.01,
    unc: 0.005,
    reportDec: 3, // aligns with ±0,005 mm
    clamped,
    posMm: pos,
    readingMm: snapped,
    sleeveMm,
    thimbleDiv,
    thimbleMm: thimbleDiv * 0.01,
    dec: 2
  };
}

function computeMode2Reading() {
  const obj = getM2Obj();
  const v0 = state.waterV0;
  const trueV1 = state.dipped ? v0 + obj.volumeMl : v0;
  const overflow = trueV1 > 100;
  // Optical parallax on graduated cylinder (scale etched on front glass wall, meniscus bottom at center):
  // Eye too high (+1, looking down) -> line of sight hits front wall HIGHER -> reads TOO HIGH (+1,5 mL).
  // Eye too low (-1, looking up) -> line of sight hits front wall LOWER -> reads TOO LOW (-1,5 mL).
  const eyeBias = state.eyeMode * MENISCUS_PARALLAX_ML;
  const readV0 = clamp(roundToStep(v0 + eyeBias, 0.5), 0, 100);
  const readV1 = overflow ? 100 : clamp(roundToStep(trueV1 + eyeBias, 0.5), 0, 100);
  const trueDelta = obj.volumeMl;
  const measuredDelta = state.dipped ? Math.max(0, readV1 - v0) : 0;
  return {
    obj,
    v0,
    trueV1,
    trueDelta,
    overflow,
    eyeBias,
    readV0,
    readV1,
    measuredDelta,
    nst: 1,
    singleUnc: 0.5,
    combinedUnc: 0.7 // sqrt(0.5^2 + 0.5^2) ≈ 0.7 mL for V1 - V0
  };
}

function roundRect(c, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

function wrapCanvasLines(c, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (c.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function fitCanvasText(c, text, maxWidth, baseSize, minSize, weight = 600, mono = false) {
  let size = baseSize;
  c.font = cFont(size, weight, mono);
  while (size > minSize && c.measureText(text).width > maxWidth) {
    size -= 0.5;
    c.font = cFont(size, weight, mono);
  }
  return size;
}

function lerp(a, b, t) { return a + (b - a) * t; }
