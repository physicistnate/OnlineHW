// Browser checks for Theme C (C.1–C.5): the home page, the bank in SL and HL (at least six
// questions per topic in each), every question rendering cleanly with its figures, the
// interactive graphs answered with the keyboard, marking with follow-through, phone widths
// and a printed paper.
// Run against the built site: npm run build && npm run preview, then node tests/browser/e2e_theme_c.cjs
const { chromium } = require('playwright');
const BASE = 'http://localhost:4173/';
const problems = [];
const expect = (cond, msg) => { console.log(cond ? '  ✓' : '  ✗ FAIL:', msg); if (!cond) problems.push(msg); };

const THEME_C = {
  'ibp-c1': ['buoy-graph', 'car-suspension', 'draw-oscillation', 'pendulum-clock', 'tuning-fork', 'earthquake-sway', 'loudspeaker-phase', 'energy-harvester', 'tuned-mass-damper'],
  'ibp-c2': ['earthquake', 'em-signals', 'rope-wave', 'cork-wave', 'sound-wave-graph', 'ultrasound-scan', 'tsunami'],
  'ibp-c3': ['ripple-tank-refraction', 'optical-fibre', 'diffraction-radio-sound', 'pulse-superposition', 'two-speakers', 'double-slit', 'slit-envelope', 'grating-disc'],
  'ibp-c4': ['microwave-oven', 'guitar-string', 'organ-pipes', 'pipe-pattern', 'resonance-tube', 'footbridge-resonance', 'diving-board', 'electron-in-a-box'],
  'ibp-c5': ['wavefront-diagram', 'speed-radar', 'storm-radar', 'galaxy-redshift', 'exoplanet-wobble', 'binary-star', 'ambulance', 'train-bell', 'blood-flow'],
};
const IDS = Object.entries(THEME_C).flatMap(([prefix, names]) => names.map((n) => `${prefix}-${n}`));
const LOST = /(?<![A-Za-z])imes|(?<![A-Za-z])rac\{|\bfrac\{|\bsqrt\{|(?<![A-Za-z])ightarrow|\$/;
const WITH_FIGURE = ['ibp-c1-buoy-graph', 'ibp-c1-energy-harvester', 'ibp-c2-rope-wave', 'ibp-c2-cork-wave', 'ibp-c2-sound-wave-graph', 'ibp-c3-slit-envelope', 'ibp-c4-footbridge-resonance', 'ibp-c4-diving-board', 'ibp-c5-wavefront-diagram', 'ibp-c5-exoplanet-wobble', 'ibp-c5-binary-star'];
const DRAWING = ['ibp-c1-draw-oscillation', 'ibp-c1-earthquake-sway', 'ibp-c1-energy-harvester', 'ibp-c2-rope-wave', 'ibp-c2-cork-wave', 'ibp-c3-pulse-superposition', 'ibp-c4-pipe-pattern', 'ibp-c4-electron-in-a-box', 'ibp-c5-binary-star', 'ibp-c5-ambulance'];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.on('pageerror', (e) => problems.push('page error: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') problems.push('console error: ' + m.text()); });
  p.on('dialog', (d) => d.accept());
  const go = async (h) => { await p.goto(BASE + h); await p.waitForLoadState('networkidle'); };
  const part = (i) => p.locator('.part').nth(i);
  const answer = async (i, v) => {
    await part(i).locator('.num-input').fill(v);
    await part(i).locator('.num-input').press('Enter');
    return part(i).locator('.feedback').innerText();
  };
  const cards = async (course, topic) => {
    await go(`#/bank?course=${course}&topic=${topic}`);
    await p.waitForSelector('.topic-head');
    const all = p.getByRole('button', { name: 'Select all', exact: true });
    if (await all.count()) await all.click();
    const later = p.getByLabel(/Also include questions that use ideas from later topics/);
    if (await later.count()) await later.check();
    return p.locator('.q-card').count();
  };
  const visibleText = () =>
    p.evaluate(() => {
      const q = document.querySelector('.question').cloneNode(true);
      q.querySelectorAll('.katex-mathml').forEach((e) => e.remove());
      return q.textContent;
    });
  // Moves the draggable points of part i to the targets with the keyboard (Shift moves 5 steps).
  const pos = async (h) => (await h.getAttribute('aria-valuetext')).match(/-?[\d.]+/g).map(Number);
  const press = async (n, up, down) => {
    const key = n > 0 ? up : down;
    let k = Math.abs(n);
    for (; k >= 5; k -= 5) await p.keyboard.press(`Shift+${key}`);
    for (; k > 0; k--) await p.keyboard.press(key);
  };
  const place = async (i, targets) => {
    const hs = part(i).locator('.g-handle');
    const h0 = hs.nth(0);
    await h0.focus();
    const [x0, y0] = await pos(h0);
    await p.keyboard.press('ArrowRight');
    const [x1] = await pos(h0);
    await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('ArrowDown');
    const [, y1] = await pos(h0);
    await p.keyboard.press('ArrowUp');
    const sx = x1 - x0;
    const sy = y0 - y1;
    for (let k = 0; k < targets.length; k++) {
      const h = hs.nth(k);
      await h.focus();
      const [x, y] = await pos(h);
      await press(Math.round((targets[k][0] - x) / sx), 'ArrowRight', 'ArrowLeft');
      await press(Math.round((targets[k][1] - y) / sy), 'ArrowUp', 'ArrowDown');
    }
    await part(i).locator('button', { hasText: 'Check graph' }).click();
    return part(i).locator('.feedback').innerText();
  };

  await go('');
  await p.evaluate(() => localStorage.clear());

  console.log('Home page');
  await go('#/');
  const status = await p.locator('.status-card').innerText();
  expect(status.includes('IB Physics · Theme C Wave behaviour: C.1 Simple harmonic motion: 9 questions (3 HL only)'), 'status lists Theme C, starting with C.1');
  expect(status.includes('C.5 Doppler effect: 9 questions (3 HL only)'), 'status lists C.5');
  expect(!status.includes('Theme C Wave behaviour (the remaining SL topics)'), 'Theme C is no longer under Coming next');

  console.log('Theme C in the bank: at least six questions per topic in SL and in HL');
  const SL = { 'ibp.C.1': 6, 'ibp.C.2': 7, 'ibp.C.3': 6, 'ibp.C.4': 7, 'ibp.C.5': 6 };
  const HL = { 'ibp.C.1': 9, 'ibp.C.2': 7, 'ibp.C.3': 8, 'ibp.C.4': 8, 'ibp.C.5': 9 };
  for (const [course, want] of [['ib-physics-sl', SL], ['ib-physics-hl', HL]]) {
    for (const [topic, n] of Object.entries(want)) {
      const got = await cards(course, topic);
      expect(got === n, `${course} ${topic}: ${n} questions (${got})`);
    }
  }

  console.log('Every Theme C question renders with its solution and markscheme');
  const bad = [];
  for (const id of IDS) {
    await go(`#/q/${id}?sol=1&ms=1`);
    await p.waitForSelector('.question');
    const errs = await p.locator('.katex-error').count();
    const parts = await p.locator('.part').count();
    const lost = LOST.test(await visibleText());
    if (errs > 0 || parts < 3 || lost) bad.push(`${id} (maths errors ${errs}, parts ${parts}${lost ? ', a lost backslash or stray $' : ''})`);
  }
  expect(bad.length === 0, `${IDS.length} questions render with no maths errors or lost commands${bad.length ? ': ' + bad.join(', ') : ''}`);
  const noFigure = [];
  for (const id of WITH_FIGURE) {
    await go(`#/q/${id}`);
    if ((await p.locator('.question svg').count()) < 1) noFigure.push(id);
  }
  expect(noFigure.length === 0, `the ${WITH_FIGURE.length} questions with a figure draw it${noFigure.length ? ': missing ' + noFigure.join(', ') : ''}`);
  const noHandles = [];
  for (const id of DRAWING) {
    await go(`#/q/${id}`);
    if ((await p.locator('.g-handle').count()) < 2) noHandles.push(id);
  }
  expect(noHandles.length === 0, `the ${DRAWING.length} drawing questions have points to drag${noHandles.length ? ': missing ' + noHandles.join(', ') : ''}`);
  await go('#/q/ibp-c5-ambulance');
  expect((await p.locator('.question').innerText()).includes('IB Physics HL'), 'an HL Doppler question is labelled IB Physics HL');

  console.log('The ambulance siren (base version: 720 Hz, passing at t = 5 s)');
  await go('#/q/ibp-c5-ambulance');
  expect((await answer(0, '45')).includes('Correct'), '(a) the pitch rises by 45 Hz while approaching (765 Hz)');
  expect(!(await answer(0, '42.4')).includes('Correct'), '(a) the moving-observer rise, 42.4 Hz, is marked wrong');
  expect((await answer(1, '40')).includes('Correct'), '(b) the pitch falls by 40 Hz after passing (680 Hz)');
  const target = [[0, 765], [4, 765], [5, 720], [6, 680], [10, 680]];
  const fourOfFive = await place(2, [[0, 765], [4, 765], [5, 765], [6, 680], [10, 680]]);
  expect(fourOfFive.includes('4 of 5 points are in the right place'), `a graph with no dip to 720 Hz at the closest point gets 4 of 5 points ("${fourOfFive.split('\n')[0]}")`);
  await part(2).locator('button', { hasText: 'Reset points' }).click();
  const full = await place(2, target);
  expect(full.includes('Correct'), `the five points (0, 765) (4, 765) (5, 720) (6, 680) (10, 680) are correct ("${full.split('\n')[0]}")`);
  await p.screenshot({ path: 'tests/browser/shots/theme-c-ambulance.png', fullPage: false });
  await part(2).screenshot({ path: 'tests/browser/shots/theme-c-ambulance-graph.png' });

  console.log('The swaying building: the a–x line (base: T = 2.5 s, amplitude 0.30 m)');
  await go('#/q/ibp-c1-earthquake-sway');
  expect((await answer(0, '2.51')).includes('Correct'), '(a) ω = 2.51 rad/s');
  expect((await answer(1, '1.89')).includes('Correct'), '(b) a_max = 1.89 m/s²');
  const line = await place(2, [[-0.3, 1.9], [0.3, -1.9]]);
  expect(line.includes('Correct'), `a = −ω²x from (−0.3, 1.9) to (0.3, −1.9) is correct ("${line.split('\n')[0]}")`);
  await go('#/q/ibp-c1-earthquake-sway');
  await answer(1, '2.2');
  expect((await answer(4, '154')).includes('error carried forward'), '(e) the force follows on from a wrong a_max (70 kg × 2.2 = 154 N)');
  await part(2).screenshot({ path: 'tests/browser/shots/theme-c-earthquake-ax.png' });

  console.log('The binary star: draw star B’s shift on star A’s axes (base: P = 6 days, A peaks at 4.0, B twice as fast)');
  await go('#/q/ibp-c5-binary-star');
  expect((await part(2).locator('svg polyline').count()) >= 1, 'the drawing area shows star A’s curve');
  expect((await answer(0, '18.3')).includes('Correct'), '(a) v_A = 18.3 km/s');
  expect((await answer(1, '36.6')).includes('Correct'), '(b) v_B = 36.6 km/s');
  const binary = await place(2, [[0, 0], [1.5, -8], [3, 0], [4.5, 8], [6, 0]]);
  expect(binary.includes('Correct'), `B’s shift (0, 0) (1.5, −8) (3, 0) (4.5, 8) (6, 0) is correct ("${binary.split('\n')[0]}")`);
  await part(2).screenshot({ path: 'tests/browser/shots/theme-c-binary-star.png' });

  console.log('Follow-through and alternative answers elsewhere in Theme C');
  await go('#/q/ibp-c5-train-bell');
  await answer(1, '25');
  expect((await answer(3, '27.8')).includes('error carried forward'), 'train horn (d) follows on from a wrong train speed of 25 m/s (a rise of 27.8 Hz)');
  await answer(1, '20.4');
  expect((await answer(3, '22.3')).includes('Correct'), 'train horn (d) rises by 22.3 Hz');
  expect(!(await answer(3, '21')).includes('Correct'), 'train horn (d): the moving-observer rise, 21 Hz, is marked wrong');
  await go('#/q/ibp-c5-storm-radar');
  await answer(0, '30');
  expect((await answer(2, '22.5')).includes('error carried forward'), 'storm rotation (c) follows on from a wrong speed on side X');
  await go('#/q/ibp-c1-tuning-fork');
  for (const typed of ['2.27', '2.27 ms']) {
    await go('#/q/ibp-c1-tuning-fork');
    expect((await answer(0, typed)).includes('Correct'), `tuning fork period "${typed}" is accepted`);
  }

  console.log('Phone width: no sideways scrolling');
  const phone = await b.newPage({ viewport: { width: 375, height: 800 }, deviceScaleFactor: 1 });
  phone.on('pageerror', (e) => problems.push('phone page error: ' + e.message));
  const wide = [];
  for (const id of IDS) {
    await phone.goto(`${BASE}#/q/${id}?sol=1&ms=1`);
    await phone.waitForLoadState('networkidle');
    const w = await phone.evaluate(() => document.documentElement.scrollWidth);
    if (w > 375) wide.push(`${id} (${w}px)`);
  }
  expect(wide.length === 0, `no sideways scrolling at 375 px${wide.length ? ': ' + wide.join(', ') : ''}`);
  await phone.goto(`${BASE}#/q/ibp-c5-wavefront-diagram?sol=1`);
  await phone.waitForLoadState('networkidle');
  await phone.screenshot({ path: 'tests/browser/shots/theme-c-wavefront-phone.png', fullPage: false });

  console.log('Printing');
  await go('#/print?ids=ibp-c5-wavefront-diagram,ibp-c5-binary-star,ibp-c5-ambulance,ibp-c1-earthquake-sway&title=Theme%20C&sol=1&ms=1');
  await p.waitForSelector('.paper');
  expect((await p.locator('.paper .katex-error').count()) === 0, 'no maths errors on the paper');
  expect((await p.locator('.paper svg').count()) >= 4, 'the figures and drawing axes are printed');
  const paper = await p.locator('.paper').innerText();
  expect(!/drag/i.test(paper), 'the printed questions do not tell students to drag points');
  await go('#/q/ibp-c5-wavefront-diagram');
  await p.locator('.question figure').first().screenshot({ path: 'tests/browser/shots/theme-c-wavefront.png' });
  await go('#/q/ibp-c5-exoplanet-wobble');
  await p.locator('.question figure').first().screenshot({ path: 'tests/browser/shots/theme-c-exoplanet.png' });

  await b.close();
  console.log(problems.length ? `\n${problems.length} problem(s):\n- ${problems.join('\n- ')}` : '\nAll Theme C checks passed.');
  process.exit(problems.length ? 1 : 0);
})();
