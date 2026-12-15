'use strict';

(() => {
  const FRUITS = [
    { id: 'A', mass: 149, firm: true },
    { id: 'B', mass: 153, firm: true },
    { id: 'C', mass: 156, firm: false }
  ];
  const CUTOFF = 150;
  const $ = id => document.getElementById(id);
  const panel = $('panelMode1');
  const scene = $('m1Scene');
  const pan = $('m1OnPan');
  const fruit = $('m1Fruit');
  const probe = $('m1Probe');
  const samples = $('m1Samples');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const precisionButtons = panel.querySelectorAll('[data-res]');
  const pickButtons = panel.querySelectorAll('[data-pick]');

  const initialState = () => ({
    idx: 0,
    stage: 1,
    step: 10,
    picks: FRUITS.map(() => false),
    before: null,
    after: null,
    readings: FRUITS.map(() => ({})),
    pressed: FRUITS.map(() => false)
  });
  let state = initialState();

  // Use grams for rounding and interval comparisons. Halfway values round up.
  const kg = (g, digits) => (g / 1000).toFixed(digits).replace('.', ',');
  function measure(mass, step) {
    const digits = step === 10 ? 2 : 3;
    const value = Math.round(mass / step) * step;
    const low = value - step / 2, high = value + step / 2;
    return {
      low, high,
      number: kg(value, digits),
      range: `${kg(low, digits + 1)} – ${kg(high, digits + 1)} kg`,
      result: low >= CUTOFF ? 'pass' : high <= CUTOFF ? 'fail' : 'unsure'
    };
  }

  function weigh() {
    const { readings, idx, step } = state;
    readings[idx][step] = measure(FRUITS[idx].mass, step);
  }

  // Seven segments per digit, with a separate decimal comma.
  const segments = [
    'M3 1h18l-3 4H6Z', 'M22 2v18l-2 2-2-2V6Z', 'M22 44V26l-2-2-2 2v14Z',
    'M3 45h18l-3-4H6Z', 'M2 44V26l2-2 2 2v14Z', 'M2 2v18l2 2 2-2V6Z',
    'M6 21h12l2 2-2 2H6l-2-2Z'
  ];
  const codes = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];
  function display(number) {
    let x = 0;
    $('m1Digits').setAttribute('viewBox', `0 0 ${(number.length - 1) * 30 + 4} 46`);
    $('m1Digits').innerHTML = [...number].map(digit => {
      if (digit === ',') {
        x += 9;
        return `<path d="M${x - 12} 38h5v5l-4 3h-2l2-4h-1Z"/>`;
      }
      x += 30;
      return `<g transform="translate(${x - 30} 0)">` + segments.map((path, i) =>
        `<path d="${path}" opacity="${codes[digit].includes(i) ? 1 : .055}"/>`
      ).join('') + '</g>';
    }).join('');
  }

  const name = i => 'Mangga ' + FRUITS[i].id;
  const list = picks => 'Mangga ' + FRUITS.filter((_, i) => picks[i]).map(f => f.id).join(', ');
  const texture = i => FRUITS[i].firm ? 'Padat' : 'Terlalu lunak';

  function observation(kind, title, copy) {
    $('m1LiveCard').dataset.kind = kind;
    $('m1Mark').textContent = { pass: '✓', fail: '×', unsure: '?', info: 'i' }[kind];
    $('m1LiveVerdict').textContent = title;
    $('m1LiveCopy').textContent = copy;
  }

  function showMass(reading) {
    $('m1Range').textContent = reading.range;
    // The fixed ruler spans 140–165 g, including all of C's coarse interval.
    $('m1Band').style.left = (reading.low - 140) * 4 + '%';
    $('m1Band').style.width = (reading.high - reading.low) * 4 + '%';
    $('m1Band').dataset.kind = reading.result;

    if (reading.result === 'unsure') {
      observation('unsure', 'Belum bisa dipastikan', 'Rentang massa melintasi batas 0,15 kg. Coba ketelitian 0,001 kg.');
    } else if (reading.result === 'fail') {
      observation('fail', 'Di bawah batas massa', 'Seluruh rentang berada di bawah 0,15 kg. Coba timbang mangga lain.');
    } else {
      observation('pass', 'Lolos uji massa', 'Seluruh rentang berada di atas 0,15 kg. Mangga ini memenuhi syarat massa.');
    }
  }

  function showFirmness(reading) {
    const { idx, pressed } = state;
    $('m1PressBtn').querySelector('span').textContent = 'Tekan mangga ' + FRUITS[idx].id;
    $('m1Mass').textContent = reading.number + ' kg';
    $('m1Texture').textContent = pressed[idx] ? texture(idx) : 'Belum diuji';
    if (!pressed[idx]) {
      observation('info', 'Siap diuji', 'Neraca hanya mengukur massa. Tekan buah untuk memeriksa kekerasannya.');
    } else if (!FRUITS[idx].firm) {
      observation('fail', 'Terlalu lunak', 'Bekas tekanan tetap terlihat. Massanya cukup, tetapi daging buah mudah melesak.');
    } else if (reading.result === 'fail') {
      observation('fail', 'Padat, tetapi terlalu ringan', 'Buah kembali ke bentuk semula. Massanya kurang dari 0,15 kg.');
    } else {
      observation('pass', 'Layak dikirim', 'Daging buah kembali ke bentuk semula dan massanya memenuhi batas.');
    }
  }

  function showSamples() {
    const { idx, stage, readings, step, pressed } = state;
    Array.from(samples.children).forEach((button, i) => {
      const reading = readings[i][step];
      const text = stage === 1
        ? (reading ? reading.number + ' kg' : 'Belum ditimbang')
        : (pressed[i] ? texture(i) : 'Belum ditekan');
      button.setAttribute('aria-pressed', String(i === idx));
      button.querySelector('small').textContent = text;
    });
    const rows = [10, 1].map(res => {
      const cells = readings.map(r => `<td>${r[res] ? r[res].number + ' kg' : '—'}</td>`).join('');
      return `<tr><th scope="row">${res === 10 ? '0,01' : '0,001'} kg</th>${cells}</tr>`;
    });
    if (state.before) {
      const cells = pressed.map((tested, i) => `<td>${tested ? texture(i) : '—'}</td>`).join('');
      rows.push(`<tr><th scope="row">Daging buah</th>${cells}</tr>`);
    }
    $('m1SummaryGrid').innerHTML = rows.join('');
  }

  function showComparison() {
    const { before, after, pressed } = state;
    $('m1CompareCard').hidden = !before;
    if (!before) return;
    $('m1BeforeMeta').textContent = 'Massa saja · ' + (before.step === 10 ? '0,01' : '0,001') + ' kg';
    $('m1BeforeVal').textContent = list(before.picks);
    $('m1AfterVal').textContent = after ? list(after) : 'Belum dicatat';
    let note = 'Periksa lagi pilihanmu setelah menguji kekerasan daging buah.';
    if (after) {
      if (after[0]) note = 'Periksa kembali A. Massanya 0,149 kg, kurang dari batas 0,15 kg.';
      else if (!pressed[1] || !pressed[2]) note = 'Coba uji tekan B dan C untuk memeriksa keputusanmu.';
      else if (after[2]) note = 'Periksa kembali C. Massanya cukup, tetapi dagingnya terlalu lunak untuk diiris.';
      else note = 'Hanya B yang memenuhi kedua syarat. Massanya 0,153 kg dan dagingnya padat. C lolos uji massa, tetapi terlalu lunak.';
    }
    $('m1CompareNote').textContent = note;
  }

  function showPicks() {
    const { stage, picks, after } = state;
    pickButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(picks[i])));
    $('m1PickLabel').textContent = stage === 1 ? 'Pilih mangga untuk dikirim' : 'Periksa lagi pilihan kirim';
    $('m1RecordBtn').disabled = !picks.some(Boolean);
    $('m1RecordBtn').querySelector('span').textContent = stage === 1 ? 'Catat & lanjutkan'
      : after ? 'Perbarui keputusan akhir' : 'Catat keputusan akhir';
  }

  function render() {
    const { idx, stage, step, readings } = state;
    const testing = stage === 2;
    const reading = readings[idx][step];
    $('m1Step1Btn').setAttribute('aria-current', testing ? 'false' : 'step');
    $('m1Step2Btn').setAttribute('aria-current', testing ? 'step' : 'false');
    $('m1Step2Btn').disabled = !state.before;
    $('m1GoalBanner').querySelector('span').hidden = !testing;
    $('m1Current').textContent = name(idx);
    $('m1Hint').textContent = testing
      ? 'Ketuk mangga untuk menguji kekerasannya.'
      : 'Ketuk atau seret mangga ke neraca.';
    $('m1MassCtrl').hidden = testing;
    $('m1FirmCtrl').hidden = !testing;
    $('m1PressFruit').hidden = !testing;
    precisionButtons.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.res) === step)));
    display(reading.number);
    $('m1Reading').textContent = `${name(idx)}, ${reading.number} kg. ` +
      (testing ? '' : `Rentang massa ${reading.range}. `);
    if (testing) showFirmness(reading);
    else showMass(reading);
    showSamples();
    showPicks();
    showComparison();
  }

  // The plunger and the edge of the fruit share one displacement in drawing units.
  let frame;
  function drawPress(depth, approach) {
    window.drawMango(fruit, state.idx, depth);
    probe.style.opacity = approach;
    probe.style.left = (145 + 237 - depth + (1 - approach) * 55) / 560 * 100 + '%';
  }

  function stopMotion() {
    cancelAnimationFrame(frame);
    pan.getAnimations().forEach(a => a.cancel());
    scene.classList.remove('moving');
    drawPress(state.stage === 2 && state.pressed[state.idx] && !FRUITS[state.idx].firm ? 15 : 0, 0);
  }

  function press() {
    if (state.stage !== 2) return;
    stopMotion();
    const { idx } = state;
    const firm = FRUITS[idx].firm;
    const startDepth = state.pressed[idx] && !firm ? 15 : 0;
    function finish() {
      state.pressed[idx] = true;
      drawPress(firm ? 0 : 15, 0);
      render();
    }
    if (reducedMotion.matches) return finish();
    $('m1Texture').textContent = 'Sedang diuji';
    samples.children[idx].querySelector('small').textContent = 'Sedang diuji';
    observation('info', 'Menguji kekerasan…', 'Amati bentuk mangga saat alat menekan dan melepaskannya.');
    const startTime = performance.now();
    const ease = n => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, n)))) / 2;
    function animate(now) {
      const t = now - startTime;
      if (t >= 850) return finish();
      const approach = ease(t / 190) - ease((t - 650) / 200);
      const max = firm ? 5 : 23;
      const depth = startDepth + (max - startDepth) * ease((t - 190) / 200)
        - (max - (firm ? 0 : 15)) * ease((t - 470) / 180);
      drawPress(depth, approach);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function selectFruit(i, origin) {
    state.idx = i;
    weigh();
    stopMotion();
    render();
    const test = state.stage === 2;
    if (reducedMotion.matches) {
      if (test) press();
      return;
    }
    const box = pan.getBoundingClientRect();
    const x = origin.x - box.left - box.width / 2;
    const y = origin.y - box.top - box.height / 2;
    scene.classList.add('moving');
    const move = pan.animate([
      { transform: `translate(${x}px, ${y}px) scale(${origin.width / box.width}) rotate(-8deg)` },
      { transform: `translate(${x * .45}px, -8%) scale(.82) rotate(-5deg)`, offset: .55 },
      { transform: 'translate(0, 0) scale(1) rotate(0)' }
    ], { duration: 360, easing: 'cubic-bezier(.23,.5,.38,1)' });
    move.onfinish = () => {
      if (state.idx !== i) return;
      scene.classList.remove('moving');
      if (test) press();
    };
  }

  function sampleOrigin(button) {
    const box = button.querySelector('canvas').getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width };
  }

  // Keep native click and keyboard activation. A drag starts only after 7 px.
  let drag = null;
  const ghost = document.createElement('canvas');
  ghost.className = 'drag-fruit';
  ghost.width = 360;
  ghost.height = 267;
  ghost.hidden = true;
  ghost.setAttribute('aria-hidden', 'true');
  panel.append(ghost);

  function targetAt(e) {
    const box = scene.getBoundingClientRect();
    return e.clientX >= box.left && e.clientX <= box.right &&
      e.clientY >= box.top && e.clientY <= box.bottom;
  }

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.pointerId)) return;
    const { active, i, button, width } = drag;
    drag = null;
    scene.classList.remove('dropping');
    ghost.hidden = true;
    if (active) {
      // Pointer capture also dispatches a click on release, even on a missed drop.
      button.dataset.dragged = 'true';
      if (e?.type === 'pointerup' && targetAt(e)) {
        selectFruit(i, { x: e.clientX, y: e.clientY, width });
      }
    }
  }

  FRUITS.forEach((_, i) => {
    const button = document.createElement('button');
    button.innerHTML = `<canvas aria-hidden="true" width="270" height="200"></canvas>
      <span>${name(i)}<small></small></span>`;
    window.drawMango(button.querySelector('canvas'), i);
    samples.append(button);
    button.addEventListener('click', e => {
      if (e.detail && button.dataset.dragged) return;
      selectFruit(i, sampleOrigin(button));
    });
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      delete button.dataset.dragged;
      drag = { button, i, pointerId: e.pointerId, x: e.clientX, y: e.clientY, active: false };
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (drag?.pointerId !== e.pointerId) return;
      if (!drag.active) {
        if (Math.hypot(drag.x - e.clientX, drag.y - e.clientY) < 7) return;
        drag.active = true;
        window.drawMango(ghost, i);
        ghost.hidden = false;
        drag.width = ghost.offsetWidth;
      }
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
      scene.classList.toggle('dropping', targetAt(e));
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, endDrag);
    button.addEventListener('keydown', e => {
      let next;
      if (e.key === 'ArrowLeft') next = (i + 2) % 3;
      else if (e.key === 'ArrowRight') next = (i + 1) % 3;
      else if (['1', '2', '3'].includes(e.key)) next = Number(e.key) - 1;
      else return;
      e.preventDefault();
      samples.children[next].focus();
      samples.children[next].click();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') endDrag();
  });
  window.addEventListener('blur', () => endDrag());
  $('m1PressFruit').addEventListener('click', press);
  $('m1PressBtn').addEventListener('click', press);
  precisionButtons.forEach(btn => btn.addEventListener('click', () => {
    state.step = Number(btn.dataset.res);
    weigh();
    render();
  }));
  pickButtons.forEach((button, i) => button.addEventListener('click', () => {
    state.picks[i] = !state.picks[i];
    showPicks();
  }));

  function setStage(stage) {
    if (stage === state.stage || !state.before) return;
    state.stage = stage;
    state.step = stage === 1 ? state.before.step : 1;
    state.picks = [...(stage === 2 && state.after ? state.after : state.before.picks)];
    if (stage === 2 && !state.picks[state.idx]) state.idx = state.picks.indexOf(true);
    weigh();
    stopMotion();
    render();
    $(stage === 2 ? 'm1Step2Btn' : 'm1Step1Btn').focus({ preventScroll: true });
    if (scene.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
  }

  $('m1Step1Btn').addEventListener('click', () => setStage(1));
  $('m1Step2Btn').addEventListener('click', () => setStage(2));
  $('m1RecordBtn').addEventListener('click', () => {
    if (state.stage === 1) {
      state.before = { picks: [...state.picks], step: state.step };
      state.after = null;
      setStage(2);
    } else {
      state.after = [...state.picks];
      showPicks();
      showComparison();
      $('m1CompareCard').focus({ preventScroll: true });
      $('m1CompareCard').scrollIntoView({ block: 'nearest' });
    }
  });

  function reset() {
    endDrag();
    state = initialState();
    weigh();
    stopMotion();
    render();
  }
  $('m1ResetBtn').addEventListener('click', reset);
  reset();
})();
