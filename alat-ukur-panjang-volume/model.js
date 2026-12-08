'use strict';

const M1_OBJECTS = [
  { id: 'plate',  name: 'Keping Aluminium', sub: 'Lebar 23,70 mm', trueMm: 23.70, shape: 'plate',  color: '#8ba4b4', stroke: '#496373' },
  { id: 'marble', name: 'Kelereng Kaca',    sub: 'Diameter 16,45 mm', trueMm: 16.45, shape: 'sphere', color: '#589b8d', stroke: '#2c5f55' },
  { id: 'pipe',   name: 'Pipa Tembaga',     sub: 'Diameter 12,84 mm', trueMm: 12.84, shape: 'pipe',   color: '#c48155', stroke: '#7a4524' },
  { id: 'bolt',   name: 'Kepala Baut M6',   sub: 'Tebal 5,78 mm', trueMm: 5.78,  shape: 'hex',    color: '#798996', stroke: '#3c4b57' },
  { id: 'wire',   name: 'Kawat Tembaga',    sub: 'Diameter 1,63 mm', trueMm: 1.63,  shape: 'wire',   color: '#c97b42', stroke: '#7d441b' },
  { id: 'random', name: 'Benda Acak',       sub: 'Uji ukuran baru', trueMm: 14.36, shape: 'plate',  color: '#7c8f7b', stroke: '#425642' }
];

const M2_OBJECTS = [
  {
    id: 'cube', category: 'regular', name: 'Kubus Aluminium',
    sub: 's = 2,5 cm', shape: 'cube', dims: { s: 2.5 },
    volumeMl: 15.6, color: '#9ab1bf', stroke: '#4a6270',
    dimLabel: 's = 2,5 cm',
    formulaText: 'V = s³ = (2,5 cm)³ = 15,6 cm³',
    note: 'Kubus memiliki panjang sisi seragam yang dapat diukur langsung dengan mistar, lalu hasilnya diuji melalui perpindahan air.'
  },
  {
    id: 'block', category: 'regular', name: 'Balok Kuningan',
    sub: '4,0 × 2,0 × 2,5 cm', shape: 'block', dims: { p: 4.0, l: 2.0, t: 2.5 },
    volumeMl: 20.0, color: '#c8a15a', stroke: '#7b5c22',
    dimLabel: 'p = 4,0 cm · l = 2,0 cm · t = 2,5 cm',
    formulaText: 'V = p × l × t = 4,0 × 2,0 × 2,5 = 20,0 cm³',
    note: 'Panjang, lebar, dan tinggi balok dapat diukur langsung dengan mistar. Volume hitungannya cocok dengan selisih kenaikan air (20 mL = 20 cm³).'
  },
  {
    id: 'cyl', category: 'regular', name: 'Silinder Tembaga',
    sub: 'd = 2,4 cm, t = 4,0 cm', shape: 'cylinder', dims: { d: 2.4, t: 4.0 },
    volumeMl: 18.1, color: '#c57d52', stroke: '#784323',
    dimLabel: 'd = 2,4 cm · t = 4,0 cm',
    formulaText: 'V = ¼ π d² t = ¼ × 3,14 × (2,4)² × 4,0 ≈ 18,1 cm³',
    note: 'Diameter dan tinggi silinder dapat diukur dengan mistar/jangka sorong; perpindahan air memberi verifikasi langsung dalam satuan mL.'
  },
  {
    id: 'stone', category: 'irregular', name: 'Batu Andesit',
    sub: 'Bentuk tak beraturan', shape: 'stone', dims: null,
    volumeMl: 24.0, color: '#7d8380', stroke: '#444a47',
    dimLabel: 'Permukaan berlekuk — tidak memiliki sisi tetap',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Batu tidak memiliki panjang, lebar, dan tinggi yang seragam sehingga mistar tidak dapat menghasilkan volume yang sah. Metode perpindahan air menjadi solusi langsung.'
  },
  {
    id: 'key', category: 'irregular', name: 'Kunci Logam',
    sub: 'Bentuk tak beraturan', shape: 'key', dims: null,
    volumeMl: 14.0, color: '#b89455', stroke: '#6c5120',
    dimLabel: 'Berlubang & bergerigi — tidak dapat dihitung dengan rumus balok',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Bagian lubang dan gerigi kunci membuat perkiraan kotak mistar terlalu besar. Saat tercelup penuh, air yang terdesak tepat sama dengan volume logamnya.'
  },
  {
    id: 'coral', category: 'irregular', name: 'Bongkahan Mineral',
    sub: 'Bentuk tak beraturan', shape: 'mineral', dims: null,
    volumeMl: 31.0, color: '#8f7d6e', stroke: '#524439',
    dimLabel: 'Tonjolan acak — volume hanya terukur lewat perpindahan air',
    formulaText: 'V_benda = V₁ − V₀',
    note: 'Perhatikan pula kapasitas gelas ukur (100 mL): jika volume awal air V₀ terlalu tinggi (di atas 69 mL), air akan meluap melewati skala!'
  }
];

const state = {
  mode: 1,
  tool: 'ruler', // ruler | caliper | micrometer
  m1ObjId: 'plate',
  rulerOffsetMm: 0,
  parallaxDeg: 0,
  vernierRes: 0.1, // 0.1 or 0.05
  caliperMm: 23.70,
  microMm: 5.78,
  m1Quiz: false,
  m1QuizMsg: '',
  m1QuizStatus: '',

  volCat: 'regular',
  m2ObjId: 'block',
  waterV0: 50,
  eyeMode: 0, // -1 high, 0 level, +1 low
  dipped: false,
  m2Quiz: false,
  m2QuizMsg: '',
  m2QuizStatus: ''
};

const anim = {
  dipFrac: 0,
  waterLevel: 50,
  ripplePhase: 0,
  lastTs: 0,
  dragging: null, // 'rulerObj' | 'caliperJaw' | 'microThimble' | 'm2Obj'
  dragX: 0,
  dragY: 0,
  dragStartPx: 0,
  dragStartVal: 0,
  bubbles: []
};

let dims = { w: 780, h: 480, dpr: 1 };
let hitZones = {};
let rafId = null;

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const fmt = (n, dec = 1) => Number(n).toFixed(dec).replace('.', ',');

function getM1Obj() { return M1_OBJECTS.find((o) => o.id === state.m1ObjId) || M1_OBJECTS[0]; }
function getM2Obj() { return M2_OBJECTS.find((o) => o.id === state.m2ObjId) || M2_OBJECTS[0]; }

function roundToStep(val, step) { return Math.round(val / step) * step; }

function computeMode1Reading() {
  const obj = getM1Obj();
  if (state.tool === 'ruler') {
    // Parallax shifts apparent reading when eye is not perpendicular to ruler scale
    // Assume specimen thickness / scale gap ~ 3.5 mm -> shift = 3.5 * tan(theta)
    const shiftMm = 3.6 * Math.tan((state.parallaxDeg * Math.PI) / 180);
    const startMm = state.rulerOffsetMm;
    const apparentEndMm = startMm + obj.trueMm + shiftMm;
    const roundedEndMm = Math.round(apparentEndMm); // NST = 1 mm
    const measuredMm = Math.max(0, roundedEndMm - startMm);
    return {
      nst: 1.0,
      unc: 0.5,
      clamped: true,
      readingMm: measuredMm,
      exactApparentEnd: apparentEndMm,
      startMm,
      endMm: roundedEndMm,
      parallaxShift: shiftMm,
      hasParallax: Math.abs(state.parallaxDeg) >= 3,
      dec: 0
    };
  }
  if (state.tool === 'caliper') {
    const step = state.vernierRes;
    const minClamp = obj.trueMm;
    const pos = Math.max(minClamp, state.caliperMm);
    const snapped = roundToStep(pos, step);
    const su = Math.floor(snapped + 1e-9);
    const frac = Math.max(0, snapped - su);
    const snIndex = Math.round(frac / step);
    const clamped = Math.abs(pos - minClamp) <= 0.08;
    return {
      nst: step,
      unc: step / 2,
      clamped,
      readingMm: snapped,
      su,
      snIndex,
      snMm: snIndex * step,
      dec: step === 0.1 ? 1 : 2
    };
  }
  // Micrometer (max 25 mm)
  const minClamp = Math.min(25, obj.trueMm);
  const pos = Math.max(minClamp, Math.min(25, state.microMm));
  const snapped = roundToStep(pos, 0.01);
  const halfSteps = Math.floor((snapped + 1e-9) / 0.5);
  const sleeveMm = halfSteps * 0.5;
  const thimbleDiv = Math.round((snapped - sleeveMm) / 0.01);
  const clamped = Math.abs(pos - minClamp) <= 0.015;
  return {
    nst: 0.01,
    unc: 0.005,
    clamped,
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
  // Parallax on meniscus: eye too high reads LOWER than bottom of meniscus, eye too low reads HIGHER
  const eyeBias = state.eyeMode === -1 ? -1.5 : (state.eyeMode === 1 ? 1.5 : 0);
  const readV0 = clamp(roundToStep(v0 + eyeBias, 0.5), 0, 100);
  const readV1 = overflow ? 100 : clamp(roundToStep(trueV1 + eyeBias, 0.5), 0, 100);
  const measuredDelta = state.dipped ? Math.max(0, readV1 - v0) : 0;
  return {
    obj,
    v0,
    trueV1,
    overflow,
    eyeBias,
    readV0,
    readV1,
    measuredDelta,
    nst: 1,
    unc: 0.5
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
