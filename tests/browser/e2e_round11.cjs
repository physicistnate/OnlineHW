// Browser checks for review 11: exact counts and decimal fractions in answer boxes, units typed
// with answers, graph instructions on time and position plots, smooth curves on screen and on
// paper, LaTeX in sentences, answer letters on base papers (mixed for new assignments, written
// order for older ones) and saved choices that still resolve, the filament lamp's six
// measurements and the skydiver's time axis.
// Run against the built site: npm run build && npm run preview, then node tests/browser/e2e_round11.cjs
const { chromium } = require('playwright');
const BASE = 'http://localhost:4173/';
const problems = [];
const expect = (cond, msg) => { console.log(cond ? '  ✓' : '  ✗ FAIL:', msg); if (!cond) problems.push(msg); };

// Student names (class DEMO, worksheet seeds) whose versions are the reviewers' cases, found with the engine.
const STUDENT = { skydiver46: 's25', hrS3: 's12', background: 's464' };
const SMOOTH = ['ibp-c1-draw-oscillation', 'ibp-c1-energy-harvester', 'ibp-c2-rope-wave', 'ibp-c2-cork-wave', 'ibp-c4-pipe-pattern', 'ibp-c4-electron-in-a-box', 'ibp-c5-binary-star'];
const AP_UNI = 'apcm-u3-bungee-jump,apcm-u3-dot-product,apcm-u3-elevator-power,apcm-u3-force-position-graph,apcm-u3-incline-friction,apcm-u3-loop-the-loop,apcm-u3-potential-function,apcm-u3-power-time-force,apcm-u3-spring-friction,apcm-u3-variable-force,up1-t3-constant-power-car,up1-t3-data-center-ramp,up1-t3-dot-product-3d,up1-t3-exponential-force,up1-t3-home-load-profile,up1-t3-nonlinear-spring,up1-t3-potential-well,up1-t3-pumping-tank,up1-t3-ramp-variable-friction,up1-t3-spring-incline,ump-t2-compton-recoil,ump-t2-photoelectric-planck,ump-t3-bohr-atom,ump-t3-rutherford-scattering,ump-t4-particle-in-box,ump-t5-isotope-generator,ump-t5-pet-tracer,ump-t6-data-center-reactor,ump-t6-fission-fragments,ump-t6-fusion-barrier,ump-t7-kelvin-helmholtz,ump-t7-planet-temperature';
// LaTeX printed as text: a command, or a superscript or subscript group, outside rendered maths.
const RAW_TEX = /\\[A-Za-z]+|\^\{|_\{/;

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
    return (await part(i).locator('.feedback').innerText()).replace(/\s+/g, ' ');
  };
  // Text as a reader sees it: rendered maths without KaTeX's hidden MathML copy.
  const textOf = (selector) =>
    p.evaluate((sel) => {
      const el = document.querySelector(sel).cloneNode(true);
      el.querySelectorAll('.katex-mathml').forEach((e) => e.remove());
      return el.textContent;
    }, selector);
  const pointCounts = (loc) => loc.evaluateAll((els) => els.map((e) => (e.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).length));
  const letters = (text) => [...text.matchAll(/Answer: ([A-E])\b/g)].map((m) => m[1]);

  await go('');
  await p.evaluate(() => localStorage.clear());

  console.log('Exact counts: gold-197 has 118 neutrons, and nothing else is accepted');
  await go('#/q/ibp-e1-rutherford-scattering');
  const half = await answer(2, '119.5');
  expect(half.includes('This is a count: enter a whole number'), `119.5 is turned away as not a whole number ("${half}")`);
  for (const wrong of ['117', '119', '120']) expect(!(await answer(2, wrong)).includes('Correct'), `${wrong} neutrons is marked wrong`);
  for (const right of ['118', '118.0']) expect((await answer(2, right)).includes('Correct'), `${right} neutrons is correct`);
  await go('#/q/ibp-e1-rutherford-scattering?ms=1');
  expect((await part(2).innerText()).includes('accepts only the whole number'), 'the markscheme panel says only the whole number is accepted');

  console.log('A decimal fraction: the Carnot efficiency 0.9375');
  await go('#/q/ibp-b4-pv-cycle');
  const pct = await answer(3, '93.75%');
  expect(pct.includes('decimal fraction'), `"93.75%" gets the decimal-fraction message ("${pct}")`);
  expect((await answer(3, '0.9375')).includes('Correct'), '0.9375 is correct');

  console.log('Units typed with the answer');
  await go('#/q/ibpp-a5-cut-string-tangent');
  expect((await answer(3, '-1.03 m')).includes('Correct'), 'the puck hits the wall at x = −1.03 m, typed with its unit');
  await go('#/q/ibpp-a5-cut-string-tangent');
  expect((await answer(3, '-1.03')).includes('Correct'), 'and without it');
  await go('#/q/ibp-e5-star-fusion');
  expect((await answer(2, '6.0e11 kg/s')).includes('Correct'), 'the Sun fuses 6.0 × 10¹¹ kg/s of hydrogen, typed with kg/s');
  const kg = await answer(2, '6.0e11 kg');
  expect(!kg.includes('Correct'), `"6.0e11 kg" is not accepted for a rate ("${kg}")`);

  console.log('Graph instructions: straight sections are joined from left to right; points on a curve are not joined');
  for (const [id, kind] of [['ibp-a1-lift-vt-draw', 'a time plot of straight sections'], ['ibp-c1-earthquake-sway', 'a position plot (a against x)']]) {
    await go(`#/q/${id}`);
    const drawing = p.locator('.part', { has: p.locator('.g-handle') }).first();
    const text = await drawing.innerText();
    expect(text.includes('joined from left to right') && !text.includes('order of time'), `${id}, ${kind}: "joined from left to right"`);
    expect((await drawing.locator('polyline.g-student').count()) === 1, `${id}: the points are joined`);
  }
  for (const [id, kind] of [['ibp-c1-draw-oscillation', 'a time plot of a sine curve'], ['ibp-c2-rope-wave', 'a position plot of a wave']]) {
    await go(`#/q/${id}`);
    const drawing = p.locator('.part', { has: p.locator('.g-handle') }).first();
    const text = await drawing.innerText();
    expect(text.includes('not joined') && !text.includes('order of time'), `${id}, ${kind}: the points "are not joined"`);
  }

  console.log('Smooth curves: points not joined on screen; the key draws the true curve with the points as markers');
  const straightOnScreen = [];
  const noCurve = [];
  for (const id of SMOOTH) {
    await go(`#/q/${id}?sol=1`);
    const drawing = p.locator('.part', { has: p.locator('.g-handle') }).first();
    if ((await drawing.locator('polyline.g-student').count()) > 0) straightOnScreen.push(id);
    const solution = drawing.locator('.solution');
    const curves = (await pointCounts(solution.locator('svg polyline'))).filter((n) => n >= 20).length;
    const markers = await solution.locator('svg circle.g-point').count();
    if (curves < 1 || markers < 2) noCurve.push(`${id} (curves ${curves}, markers ${markers})`);
  }
  expect(straightOnScreen.length === 0, `no straight joins between points on a curve${straightOnScreen.length ? ': ' + straightOnScreen.join(', ') : ''}`);
  expect(noCurve.length === 0, `each of the ${SMOOTH.length} keys shows a smooth curve and markers${noCurve.length ? ': ' + noCurve.join(', ') : ''}`);
  await go(`#/print?ids=${SMOOTH.join(',')}&sol=1&ms=1`);
  await p.waitForSelector('.paper');
  const keys = p.locator('.key-question');
  const printedCurves = [];
  for (let i = 0; i < (await keys.count()); i++) {
    if ((await pointCounts(keys.nth(i).locator('svg polyline'))).some((n) => n >= 20)) printedCurves.push(i);
  }
  expect(printedCurves.length === SMOOTH.length, `the printed key draws a smooth curve for all ${SMOOTH.length} (${printedCurves.length})`);
  expect((await p.locator('.paper .katex-error').count()) === 0, 'no maths errors on that paper');

  console.log('LaTeX in sentences is typeset, online and on paper (the three reported cases)');
  const texCases = [
    ['ump-t3-bohr-atom', '', ''],
    ['ibp-e5-hr-diagram', `student=${STUDENT.hrS3}&a=worksheet&`, `&student=DEMO:${STUDENT.hrS3}`],
    ['ibpp-e4-background-counts', `student=${STUDENT.background}&a=worksheet&`, `&student=DEMO:${STUDENT.background}`],
  ];
  for (const [id, previewQuery, printQuery] of texCases) {
    await go(`#/q/${id}?${previewQuery}sol=1&ms=1`);
    await p.waitForSelector('.question');
    const online = (await textOf('.question')).match(RAW_TEX);
    expect(!online, `${id}: no raw LaTeX in the online question, solution or markscheme${online ? ` (found "${online[0]}")` : ''}`);
    await go(`#/print?ids=${id}${printQuery}&sol=1&ms=1`);
    await p.waitForSelector('.paper');
    const paper = (await textOf('.paper')).match(RAW_TEX);
    expect(!paper, `${id}: none on the printed paper and key${paper ? ` (found "${paper[0]}")` : ''}`);
  }
  await go('#/q/ump-t3-bohr-atom?sol=1');
  expect((await textOf('.question')).includes('4.87'), 'the He⁺ speed ratio 4.87 × 10⁻³ is shown');

  console.log('Answer letters on the base paper of the AP and university questions are spread over A–D');
  await go(`#/print?ids=${AP_UNI}&ms=1`);
  await p.waitForSelector('.paper');
  const base = letters(await p.locator('.paper').innerText());
  const share = (l) => base.filter((x) => x === l).length;
  expect(base.length >= 20, `the key gives a letter for each multiple-choice part (${base.length})`);
  expect(new Set(base).size >= 3 && share('A') <= base.length / 2, `A is not the usual answer (A ${share('A')}, B ${share('B')}, C ${share('C')}, D ${share('D')})`);

  console.log('The base key agrees with the base question: checking the keyed letter is correct');
  for (const [id, i] of [['up1-t3-data-center-ramp', 3], ['ibp-e1-rutherford-scattering', 3]]) {
    await go(`#/print?ids=${id}&ms=1`);
    await p.waitForSelector('.paper');
    const printed = letters(await p.locator('.paper').innerText());
    await go(`#/q/${id}?ms=1`);
    const shown = letters(await p.locator('.question').innerText());
    expect(printed.join() === shown.join(), `${id}: the printed key and the preview give the same letters (${printed.join()})`);
    const keyed = letters(await part(i).innerText())[0];
    await part(i).locator('label.mcq-row').nth('ABCDE'.indexOf(keyed)).click();
    await part(i).getByRole('button', { name: 'Check' }).click();
    expect((await part(i).locator('.feedback').innerText()).includes('Correct'), `${id}: option ${keyed} is marked correct`);
  }

  console.log('Explanations name the option, not its position, for students whose options move');
  // [question, index of the part on the page, student, index of its letter among the key's letters]
  for (const [id, i, student, k] of [['ibp-e1-rutherford-scattering', 3, 's2', 2], ['up1-t3-data-center-ramp', 3, 's0', 0]]) {
    await go(`#/q/${id}?student=${student}&a=worksheet&sol=1&ms=1`);
    const keyed = letters(await part(i).innerText())[0];
    expect(keyed !== 'A', `${id} for ${student}: the keyed option has moved from where it is written (${keyed})`);
    const sol = await part(i).locator('.solution').innerText();
    expect(!/\b(first|second|third|last) (option|expression)\b/i.test(sol), `${id} for ${student}: the explanation does not point to a position`);
    await go(`#/print?ids=${id}&student=DEMO:${student}&ms=1`);
    await p.waitForSelector('.paper');
    expect(letters(await p.locator('.paper').innerText())[k] === keyed, `${id} for ${student}: the printed key gives the same letter, ${keyed}`);
    await go(`#/q/${id}?student=${student}&a=worksheet`);
    await part(i).locator('label.mcq-row').nth('ABCDE'.indexOf(keyed)).click();
    await part(i).getByRole('button', { name: 'Check' }).click();
    expect((await part(i).locator('.feedback').innerText()).includes('Correct'), `${id} for ${student}: option ${keyed} is marked correct`);
  }

  console.log('Saved assignments: an older one keeps the written order on paper; a saved choice still resolves');
  await go('');
  await p.evaluate(() => {
    localStorage.clear();
    const S = 'PHYS1:alex';
    const items = [{ id: 'ibp-e1-rutherford-scattering', version: 1 }, { id: 'up1-t3-data-center-ramp', version: 1 }];
    localStorage.setItem('rice-hw:migrated', '1');
    localStorage.setItem('rice-hw:session', JSON.stringify({ classCode: 'PHYS1', username: 'alex' }));
    localStorage.setItem(
      'rice-hw:assignments',
      JSON.stringify([
        { id: 'hw-old', title: 'Saved before review 11', courseId: 'ib-physics-sl', items, createdAt: '2026-12-01T10:00:00.000Z', settings: {} },
        { id: 'hw-new', title: 'Saved after review 11', courseId: 'ib-physics-sl', items, createdAt: '2026-12-05T10:00:00.000Z', settings: {}, baseMcqOrder: 'mixed' },
      ]),
    );
    localStorage.setItem(`rice-hw:params:${S}::hw-old::ibp-e1-rutherford-scattering@v1`, JSON.stringify({ n: 'Au-197' }));
    const mcq = (choice) => ({ response: { kind: 'mcq', choice }, checked: { kind: 'mcq', choice }, last: { status: 'correct', score: 1, max: 1, attempts: 1 }, attempts: 1 });
    localStorage.setItem(`rice-hw:work:m3:${S}::hw-old::ibp-e1-rutherford-scattering@v1`, JSON.stringify({ d: mcq('o0') }));
  });
  await p.reload();
  await p.waitForLoadState('networkidle');
  await go('#/print?a=hw-old&ms=1');
  await p.waitForSelector('.paper');
  const old = letters(await p.locator('.paper').innerText());
  expect(old.length === 4 && old.every((l) => l === 'A'), `the older assignment's key keeps the written order (${old.join()})`);
  await go('#/print?a=hw-new&ms=1');
  await p.waitForSelector('.paper');
  const fresh = letters(await p.locator('.paper').innerText());
  expect(fresh.length === 4 && fresh.some((l) => l !== 'A'), `a newer assignment's key uses the mixed order (${fresh.join()})`);
  await go('#/q/ibp-e1-rutherford-scattering?a=hw-old&ms=1');
  expect(letters(await p.locator('.question').innerText()).slice(0, 3).join() === old.slice(0, 3).join(), 'the preview of the older assignment shows the same letters as its paper');
  await go('#/student/a/hw-old');
  const iso = part(3);
  const checked = iso.locator('label.mcq-row', { has: p.locator('input:checked') });
  expect((await checked.count()) === 1 && (await checked.innerText()).includes('199'), `the saved choice o0 still shows the isotope ¹⁹⁹Au as chosen ("${(await checked.innerText().catch(() => '')).replace(/\s+/g, ' ')}")`);

  console.log('The filament lamp: six measurement markers, the origin on the curve only');
  await go('#/q/ibp-b5-filament-lamp');
  const lamp = p.locator('.question svg').first();
  expect((await lamp.locator('circle.g-point').count()) === 6, `six markers for the six measured pairs (${await lamp.locator('circle.g-point').count()})`);

  console.log('The skydiver at v_t = 46 m/s: the time axis ends at 15 s and its last labelled line is 14 s');
  await go(`#/q/ibp-a1-skydiver-terminal?student=${STUDENT.skydiver46}&a=worksheet&sol=1`);
  expect((await textOf('.question')).includes('46'), 'this version has a terminal speed of 46 m/s');
  const xTicks = await p.locator('.question svg').first().locator('text.g-tick[text-anchor="middle"]').allTextContents();
  expect(xTicks.at(-1) === '14' && !xTicks.includes('16'), `the time labels stop at 14 s (${xTicks.join(' ')})`);
  await go('#/q/ibp-a1-skydiver-terminal');
  const baseTicks = await p.locator('.question svg').first().locator('text.g-tick[text-anchor="middle"]').allTextContents();
  expect(baseTicks.at(-1) === '20', `the base version's axis (to 20 s) keeps its last label (${baseTicks.join(' ')})`);

  await b.close();
  console.log(problems.length ? `\n${problems.length} PROBLEM(S):\n - ${problems.join('\n - ')}` : '\nAll review-11 browser checks passed.');
  process.exit(problems.length ? 1 : 0);
})();
