'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const panel = $('panelMode2');
  const stage = $('m2Stage');
  const canvas = $('m2Canvas');
  const slider = $('m2Slider');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = (n, decimals = 2) => n.toFixed(decimals).replace('.', ',');
  const G = 9.81, K = 200;
  const LEFT = 30, RIGHT = 24, BOARD = 12, LENGTH = 4.4, DISTANCE = 1.2;
  const cases = {
    bird: {
      title: 'Burung di dahan',
      question: 'Mengapa burung tidak jatuh?',
      guide: 'Perhatikan kedua kaki burung yang bertumpu pada dahan. Burung tetap diam meski Bumi menariknya ke bawah.',
      object: 'Dahan mendorong kaki burung ke atas. Untuk menjelaskan mengapa burung diam, kita perlu membandingkan dorongan itu dengan beratnya.',
      context: 'Ada pohon, kios buah, dan anak-anak yang sedang bermain.',
      focus: 'Burung, dahan, dan tempat kedua kaki menyentuh dahan.',
      keep: 'Massa burung, gaya berat, dan gaya kontak dari dahan.',
      drop: 'Warna bulu, bentuk sayap, dan tekstur kulit kayu.',
      label: 'Massa burung', unit: 'g', min: 40, max: 160, step: 10, initial: 80, digits: 0,
      discuss: 'Jika massa burung menjadi dua kali lipat dan burung tetap diam, bagaimana gaya kontak dahan berubah?',
      assumption: 'Burung diam di dahan mendatar. Dorongan dahan pada dua kaki digabung menjadi satu gaya kontak. Hambatan udara diabaikan.',
      formula: 'Berat W = mg. Karena resultan gaya nol, gaya kontak sama besar dengan berat. Gunakan massa dalam kilogram.'
    },
    scale: {
      title: 'Timbangan pegas',
      question: 'Apa yang membuat pegas memanjang?',
      guide: 'Di kios buah, sebuah kantong menggantung pada pengait. Amati pegas di antara atap kios dan kantong.',
      object: 'Beban menarik pegas ke bawah. Setelah kantong diam, tarikan pengait ke atas sama besar dengan berat kantong beserta isinya.',
      context: 'Pedagang, buah-buahan, atap kios, dan pepohonan terlihat di sekitar timbangan.',
      focus: 'Pegas, pengait, dan kantong berisi buah.',
      keep: 'Massa kantong beserta isinya, tarikan pegas, dan pertambahan panjang pegas.',
      drop: 'Warna kantong, jenis buah, dan massa pegas.',
      label: 'Massa kantong buah', unit: 'kg', min: .25, max: 1.25, step: .05, initial: .75, digits: 2,
      discuss: 'Bandingkan beban 0,50 kg dan 1,00 kg. Berapa kali lipat pertambahan panjang pegasnya?',
      assumption: 'Pegas ideal memiliki konstanta k = 200 N/m. Massa pegas dan pengait diabaikan. Setiap gambar menunjukkan keadaan setelah kantong berhenti bergerak.',
      formula: 'Tarikan pegas F = kΔL. Saat setimbang, F = mg sehingga pertambahan panjang ΔL = mg/k.'
    },
    seesaw: {
      title: 'Jungkat-jungkit',
      question: 'Bisakah dua anak yang berbeda massa seimbang?',
      guide: 'Anak di kanan lebih ringan. Perhatikan letak tempat duduk kedua anak terhadap poros di tengah papan.',
      object: 'Anak kiri bermassa 30 kg dan duduk 1,2 m dari poros. Anak kanan bermassa 24 kg. Jarak duduknya menentukan sisi mana yang turun.',
      context: 'Dua anak bermain di dekat kios buah dan pohon.',
      focus: 'Kedua anak, papan, dan poros di tengahnya.',
      keep: 'Massa, jarak tiap anak dari poros, dan gaya pada papan serta kedua anak.',
      drop: 'Warna pakaian, gesekan poros, dan kelenturan papan.',
      label: 'Jarak anak kanan', unit: 'm', min: .8, max: 2, step: .05, initial: 1.25, digits: 2,
      discuss: 'Di mana anak kanan harus duduk agar papan seimbang? Mengapa jaraknya perlu lebih besar daripada jarak anak kiri?',
      assumption: 'Model meninjau papan dan kedua anak saat dilepas dari posisi mendatar. Papan seragam bermassa 12 kg dan panjangnya 4,4 m. Anak dianggap massa titik dan poros tanpa gesekan.',
      formula: 'Momen gaya = berat × jarak dari poros. Berat papan bekerja di poros sehingga momennya nol. Ketika papan mulai berputar, gaya poros memperhitungkan percepatan pusat massa.'
    }
  };

  let key, level, view;
  function physics() {
    const v = cases[key].value;
    if (key !== 'seesaw') {
      const weight = G * (key === 'bird' ? v / 1000 : v);
      const stretch = weight / K;
      const rows = [
        [key === 'bird' ? 'Berat burung' : 'Berat kantong', fmt(weight) + ' N'],
        [key === 'bird' ? 'Gaya kontak dahan' : 'Tarikan pengait', fmt(weight) + ' N']
      ];
      if (key === 'scale') rows.push(['Pertambahan panjang', fmt(stretch * 100) + ' cm']);
      return { weight, stretch, rows, balanced: true,
        result: key === 'bird'
          ? 'Burung tetap diam. Gaya kontak dan berat sama besar, dengan arah berlawanan.'
          : 'Kantong setimbang. Semakin besar massanya, semakin panjang pegasnya.' };
    }
    const left = G * LEFT * DISTANCE, right = G * RIGHT * v;
    const imbalance = RIGHT * v - LEFT * DISTANCE;
    const inertia = BOARD * LENGTH ** 2 / 12 + LEFT * DISTANCE ** 2 + RIGHT * v ** 2;
    // Reaction at release from horizontal. The centre of mass accelerates down
    // by g * imbalance² / (total mass * inertia) when the torques differ.
    const reaction = G * (LEFT + RIGHT + BOARD - imbalance ** 2 / inertia);
    const balanced = Math.abs(imbalance) < 1e-8;
    const side = imbalance > 0 ? 'kanan' : 'kiri';
    return { reaction, balanced, imbalance,
      rows: [['Momen kiri', fmt(left, 1) + ' N·m'], ['Momen kanan', fmt(right, 1) + ' N·m'], ['Gaya poros', fmt(reaction, 1) + ' N']],
      result: balanced ? 'Papan seimbang. Kedua momen sama besar dan berlawanan arah.'
        : `Sisi ${side} mulai turun karena momennya lebih besar. Geser anak kanan hingga seimbang.` };
  }

  const up = '#087766', down = '#bb4a22', ink = '#20413d';
  const line = (x, y, a, b, color = '#79938c', width = 2, dash = '') =>
    `<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash || 'none'}"/>`;
  const label = (x, y, text, anchor = 'middle', color = ink) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" class="annotation">${text}</text>`;
  const dot = (x, y, color = ink, r = 7) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="2.5"/>`;
  function vector(x, y, dy, color) {
    const end = y + dy, base = end - Math.sign(dy) * 16;
    return line(x, y, x, base, color, 6) +
      `<path d="M${x} ${end}l-10 ${base-end}h20Z" fill="${color}"/>`;
  }

  function drawSpring(stretch) {
    // Both the tip of the spring and the top of the load use the same endpoint.
    const end = 124 + stretch * 1540;
    let wire = 'M0 0V18';
    for (let i = 1; i <= 18; i++) {
      wire += `L${i % 2 ? -22 : 22} ${18 + (end - 35) * i / 19}`;
    }
    wire += `L0 ${end-17}V${end}q-19 17 0 23q15 0 11-12`;
    $('scaleArt').innerHTML = `
      <rect x="-84" y="-7" width="168" height="14" rx="5" fill="#3c605e"/>
      <path d="${wire}" fill="none" stroke="url(#metalHook)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <use href="#fruitBag" y="${end + 20}"/>`;
    return end;
  }

  // One metre along the board corresponds to 140 drawing units.
  const PX = 140, pivot = 400, beam = 250;
  const leftX = pivot - DISTANCE * PX;
  function drawBoard(rightX, imbalance) {
    const half = LENGTH * PX / 2;
    const tilt = level === 1 ? Math.sign(imbalance) * 7 : 0;
    $('seesawArt').innerHTML = `
      <use href="#fulcrum"/>
      <g transform="rotate(${tilt})">
        <rect x="${-half}" y="-10" width="${2*half}" height="23" rx="6" fill="#9c482b"/>
        <rect x="${-half}" y="-10" width="${2*half}" height="13" rx="5" fill="#ed9e47"/>
        <use href="#leftRider" transform="translate(${leftX-pivot} -10)"/>
        <use href="#rightRider" transform="translate(${rightX-pivot} -10) scale(-1 1)"/>
        ${dot(0, 0, '#215456', 14)}
      </g>`;
  }

  function focusLabels(end) {
    if (key === 'bird') {
      return line(444, 100, 540, 60) + dot(444, 100) + label(552, 63, 'Burung', 'start') +
        line(261, 292, 185, 363) + dot(261, 292) + label(176, 374, 'Dahan', 'end') +
        `<ellipse cx="409" cy="279" rx="62" ry="26" fill="#ffbf4a38" stroke="#b6641e" stroke-width="4" stroke-dasharray="8 6"/>` +
        line(438, 303, 493, 377, down) + label(503, 387, 'Titik kontak', 'start', down);
    }
    if (key === 'scale') {
      return line(377, 130, 266, 106) + dot(377, 130) + label(253, 111, 'Pegas', 'end') +
        line(410, end + 66, 504, 194) + dot(410, end + 66) + label(515, 200, 'Pengait', 'start') +
        line(350, 353, 298, 382) + dot(350, 353) + label(288, 390, 'Kantong buah', 'end');
    }
    return label(leftX, 71, '30 kg') + label(pivot + cases.seesaw.value * PX, 71, '24 kg') +
      line(400, beam, 400, 388) + dot(400, beam) + label(400, 422, 'Poros tumpuan');
  }

  function pointDiagram(p) {
    const dy = p.weight * (key === 'bird' ? 112 : 14);
    return vector(400, 240, -dy, up) + vector(400, 240, dy, down) + dot(400, 240, ink, 10) +
      label(436, 220 - dy, p.rows[1][0], 'start', up) + label(436, 262 - dy, p.rows[1][1], 'start', up) +
      label(436, 238 + dy, 'Gaya berat', 'start', down) + label(436, 280 + dy, p.rows[0][1], 'start', down) +
      line(240, 240, 381, 240, '#91aba2', 2, '6 6') +
      label(225, 247, key === 'bird' ? 'Burung' : 'Kantong', 'end');
  }

  function physicalView(p, end) {
    if (key === 'bird') {
      // The two forces on the point-mass model share a line of action.
      const len = p.weight * 104;
      return line(400, 205 - len, 400, 205 + len, '#ffffff', 10) +
        vector(400, 205, -len, up) + vector(400, 205, len, down) + dot(400, 205) +
        line(412, 205 - len, 532, 63, up, 2, '6 6') +
        label(546, 56, 'Gaya kontak', 'start', up) + label(546, 98, p.rows[1][1], 'start', up) +
        line(388, 205 + len, 297, 380, down, 2, '6 6') +
        label(282, 377, 'Gaya berat', 'end', down) + label(282, 419, p.rows[0][1], 'end', down);
    }
    const y0 = 48 + 124, y = 48 + end;
    return line(355, y0, 516, y0, ink, 2, '6 5') + line(355, y, 516, y, down, 2, '6 5') +
      line(478, y0, 478, y, down, 4) + line(469, y0, 487, y0, down, 4) + line(469, y, 487, y, down, 4) +
      label(502, y0 - 15, 'Tanpa beban', 'start') +
      label(502, y + 36, 'ΔL = ' + p.rows[2][1], 'start', down) +
      label(258, 114, 'Pegas', 'end') + label(265, y + 117, fmt(cases.scale.value) + ' kg', 'end');
  }

  function boardDiagram(rightX, p) {
    const dim = 393;
    let graphic = line(leftX, dim, rightX, dim);
    for (const x of [leftX, pivot, rightX]) {
      graphic += line(x, beam + 14, x, dim, '#adc2b6', 2, '5 6') + line(x, dim-8, x, dim+8);
    }
    graphic += label((leftX + pivot)/2, 435, '1,2 m') +
      label((rightX + pivot)/2, 435, fmt(cases.seesaw.value) + ' m');
    if (view === 'scheme') {
      const turn = p.balanced ? 'Seimbang' : (p.imbalance > 0 ? 'Kanan turun' : 'Kiri turun');
      const x = p.imbalance > 0 ? 721 : 79;
      return graphic + label(leftX, 78, '30 kg') + label(rightX, 78, '24 kg') +
        label(400, 128, turn, 'middle', p.balanced ? up : down) +
        (p.balanced ? '' : vector(x, beam + 4, 81, down));
    }
    // All four forces on the board + children use the same length per newton.
    const scale = .235;
    const forces = [[leftX, LEFT], [pivot, BOARD], [rightX, RIGHT]];
    graphic += line(92, beam, 708, beam, '#48605b', 9) +
      vector(pivot, beam, -p.reaction * scale, up) + label(pivot, 63, 'Gaya poros', 'middle', up);
    for (const [x, m] of forces) {
      graphic += vector(x, beam, m * G * scale, down) + dot(x, beam);
    }
    return graphic + label(leftX, 360, 'Berat kiri', 'middle', down) +
      label(pivot, 314, 'Berat papan', 'middle', down) +
      label(Math.max(rightX, 565), 360, 'Berat kanan', 'middle', down);
  }

  // Each subject moves from its position in the park to the isolated view.
  const poses = {
    bird: ['translate(152px, 210px)', 'translate(400px, 280px) scale(2.42)'],
    scale: ['translate(436px, 211px) scale(.302)', 'translate(400px, 48px)'],
    seesaw: ['translate(638px, 355px) scale(.47)', `translate(${pivot}px, ${beam}px)`]
  };
  function draw(p) {
    const full = level === 1;
    const free = level === 3 && view === 'free';
    const rightX = pivot + cases.seesaw.value * PX;
    const end = drawSpring(key === 'scale' ? p.stretch : cases.scale.value * G / K);
    drawBoard(rightX, RIGHT * cases.seesaw.value - LEFT * DISTANCE);
    $('park').style.opacity = full ? 1 : 0;
    for (const [name, pose] of Object.entries(poses)) {
      const art = $(name + 'Art');
      const focus = !full && key === name;
      art.style.transform = focus ? pose[1] : pose[0];
      art.style.opacity = full || (focus && !free) ? 1 : 0;
    }
    let drawing = '';
    if (level === 2) drawing = focusLabels(end);
    if (level === 3) drawing = key === 'seesaw' ? boardDiagram(rightX, p)
      : free ? pointDiagram(p) : physicalView(p, end);
    $('diagram').innerHTML = drawing;
    canvas.setAttribute('aria-label', full ? 'Taman dengan burung di dahan, kios buah, dan dua anak di jungkat-jungkit.'
      : level === 2 ? cases[key].focus
      : `${cases[key].title}. ${p.rows.map(row => row.join(' ')).join('. ')}. ${p.result}`);
  }

  const valueLabel = v => fmt(v, cases[key].digits) + ' ' + cases[key].unit;
  function updateModel() {
    const c = cases[key];
    const p = physics();
    draw(p);
    $('m2SliderVal').textContent = valueLabel(c.value);
    slider.value = c.value;
    slider.setAttribute('aria-valuetext', valueLabel(c.value));
    slider.style.setProperty('--progress', (c.value - c.min) / (c.max - c.min) * 100 + '%');
    $('m2Readouts').innerHTML = p.rows.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('m2ResultBanner').classList.toggle('unbalanced', !p.balanced);
    $('m2ResultBanner').textContent = p.result;
  }

  function render() {
    const c = cases[key];
    const hint = {
      bird: 'Ubah massa burung dan bandingkan panjang kedua panah gaya.',
      scale: 'Ubah massa kantong dan amati panjang pegas pada skema fisik.',
      seesaw: view === 'scheme' ? 'Geser anak kanan di gambar untuk mencari titik seimbang.' : 'Geser panah berat anak kanan untuk mencari titik seimbang.'
    };
    $('m2Instruction').textContent = level === 1
      ? 'Ketuk tanda + untuk mengamati objek lebih dekat.'
      : level === 2 ? 'Amati bagian yang saling berinteraksi.' : hint[key];
    stage.dataset.step = level;
    stage.dataset.event = key;
    $('m2Spots').hidden = level !== 1;
    $('m2Observation').hidden = level === 3;
    $('m2Next').hidden = level === 3;
    $('m2ModelControls').hidden = level !== 3;
    $('m2StageTitle').textContent = c.title;
    $('m2Question').textContent = c.question;
    $('m2Guide').textContent = level === 1 ? c.guide : c.object;
    $('m2KeepHeading').textContent = level === 1 ? 'Pusat perhatian' : 'Dipertahankan dalam model';
    $('m2DropHeading').textContent = level === 1 ? 'Di sekitar objek' : 'Diabaikan dalam model';
    $('m2KeepText').textContent = level === 1 ? c.focus : c.keep;
    $('m2DropText').textContent = level === 1 ? c.context : c.drop;
    $('m2Next').querySelector('span').textContent = level === 1 ? 'Fokus pada objek' : 'Lihat model gaya';
    $('m2CaseQuestion').textContent = c.discuss;
    $('m2Assumption').textContent = c.assumption;
    $('m2Formula').textContent = c.formula + ' Percepatan gravitasi g = 9,81 m/s².';
    for (const button of panel.querySelectorAll('button[data-level]')) {
      button.setAttribute('aria-current', Number(button.dataset.level) === level ? 'step' : 'false');
    }
    for (const button of panel.querySelectorAll('button[data-case]')) {
      button.setAttribute('aria-pressed', String(button.dataset.case === key));
    }
    for (const button of panel.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
    $('m2SliderLabel').textContent = c.label;
    slider.min = c.min;
    slider.max = c.max;
    slider.step = c.step;
    panel.querySelector('.m2-limits').firstElementChild.textContent = valueLabel(c.min);
    panel.querySelector('.m2-limits').lastElementChild.textContent = valueLabel(c.max);
    updateModel();
    if (!motion.matches && !panel.hidden) {
      $('diagram').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: 110, fill: 'backwards' });
    }
  }

  function goTo(next, focus = false) {
    level = next;
    render();
    if (focus) panel.querySelector(`button[data-level="${level}"]`).focus({ preventScroll: true });
    if (stage.getBoundingClientRect().top < 0) panel.querySelector('.steps').scrollIntoView({ block: 'start' });
  }

  function reset() {
    for (const c of Object.values(cases)) c.value = c.initial;
    key = 'bird';
    view = 'free';
    goTo(1);
  }
  $('m2Reset').addEventListener('click', reset);
  $('m2Next').addEventListener('click', () => goTo(level + 1, true));
  panel.querySelectorAll('button[data-level]').forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.level))));
  panel.querySelectorAll('button[data-case]').forEach(b => b.addEventListener('click', () => {
    key = b.dataset.case;
    render();
  }));
  panel.querySelectorAll('[data-focus]').forEach(b => b.addEventListener('click', () => {
    key = b.dataset.focus;
    goTo(2, true);
  }));
  panel.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    render();
  }));
  slider.addEventListener('input', () => {
    cases[key].value = slider.valueAsNumber;
    updateModel();
  });

  // The drawing and the range control share the same stops, including 1.50 m.
  let dragId = null;
  function moveSeat(e) {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
    const c = cases.seesaw;
    const n = Math.round((pt.x - pivot) / PX / c.step);
    c.value = Math.max(c.min, Math.min(c.max, Number((n * c.step).toFixed(2))));
    updateModel();
  }
  canvas.addEventListener('pointerdown', e => {
    if (key !== 'seesaw' || level !== 3 || !e.isPrimary || e.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    if (e.clientX < rect.left + rect.width / 2) return;
    dragId = e.pointerId;
    canvas.setPointerCapture(dragId);
    moveSeat(e);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === dragId && key === 'seesaw' && level === 3) moveSeat(e);
  });
  canvas.addEventListener('lostpointercapture', () => { dragId = null; });

  const tabs = [$('tabMode1'), $('tabMode2')];
  function switchTab(index) {
    tabs.forEach((tab, i) => {
      const active = index === i;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      $(tab.getAttribute('aria-controls')).hidden = !active;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => switchTab(i));
    tab.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const target = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - i;
      switchTab(target);
      tabs[target].focus();
    });
  });
  reset();
  const params = new URLSearchParams(location.search);
  switchTab(params.get('mode') === '2' || location.hash.toLowerCase() === '#mode2' ? 1 : 0);
})();
