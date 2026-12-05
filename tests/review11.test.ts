/**
 * Review 11 (two independent reviews of commit c054e26). One check for each reported
 * counterexample: exact counts and bounded probabilities, signs and follow-through,
 * answer fields with units, graphs of smooth curves, explanations that name options by
 * their content, LaTeX left outside maths, and the revisions archived so that saved
 * assignments keep the numbers, answers and choices their students saw.
 */
import { describe, expect, it } from 'vitest';
import { steps } from '../src/components/Graph';
import { ARCHIVED_REVISIONS } from '../src/content/archive';
import { normalBetween, normalCdf } from '../src/content/ibpp/helpers';
import { ALL_QUESTIONS, getQuestion, resolveQuestion } from '../src/content/registry';
import { computeExact } from '../src/engine/calc';
import { checkNumeric, gradePart, rangesOf } from '../src/engine/grading';
import { buildInstance, instantiate } from '../src/engine/instance';
import { splitMath } from '../src/engine/markup';
import type { ParamSpecs } from '../src/engine/params';
import type { AnyTemplate, GraphSpec, PartInstance, PartResponse, QuestionInstance } from '../src/engine/types';
import { combosToCheck, instanceTexts, texOutsideMaths } from './helpers';

type Params = Record<string, number | string>;

const q = (id: string): AnyTemplate => {
  const t = getQuestion(id);
  if (!t) throw new Error(`no question ${id}`);
  return t;
};
const baseOf = (t: AnyTemplate): Params => Object.fromEntries(Object.entries(t.params as ParamSpecs).map(([k, s]) => [k, s.base]));
/** A question at its base values, with some of them changed. */
const at = (id: string, params: Params = {}) => {
  const t = q(id);
  return { t, inst: buildInstance(t, { ...baseOf(t), ...params }) };
};
const part = (inst: QuestionInstance, label: string): PartInstance => {
  const p = inst.parts.find((x) => x.label === label);
  if (!p) throw new Error(`no part ${label}`);
  return p;
};
/** Grades a typed answer to one part, with typed answers to earlier parts for follow-through. */
function grade(t: AnyTemplate, inst: QuestionInstance, label: string, value: string, earlier: Record<string, string> = {}) {
  const responses: Record<string, PartResponse> = {};
  for (const [l, v] of Object.entries(earlier)) responses[part(inst, l).id] = { kind: 'numeric', value: v };
  const p = part(inst, label);
  responses[p.id] = { kind: 'numeric', value };
  return gradePart(t, inst, p, responses);
}
/** The status of a typed answer on its own. */
const status = (t: AnyTemplate, inst: QuestionInstance, label: string, value: string) => grade(t, inst, label, value).status;
const solutionText = (p: PartInstance) => p.solution.map((s) => `${s.text ?? ''} ${s.math ?? ''}`).join(' ');
const keyText = (p: PartInstance) => p.markscheme.map((l) => ('mark' in l ? l.mark : l.note)).join(' ');
const exact = (p: PartInstance) => (p.response.kind === 'numeric' ? p.response.range.exact : NaN);
const correctText = (p: PartInstance) => (p.response.kind === 'mcq' ? (p.response.options.find((o) => o.correct)?.text ?? '') : '');
const optionTexts = (p: PartInstance) => (p.response.kind === 'mcq' ? p.response.options.map((o) => o.text ?? (o.cells ?? []).join(' | ')) : []);
function allowed(t: AnyTemplate): Params[] {
  return [...combosToCheck(t.params as ParamSpecs)].filter((p) => !t.constraint || t.constraint(p as never));
}

describe('B1: exact counts and bounded probabilities', () => {
  it('gold-197 has exactly 118 neutrons: 118 and 118.0 are right, nearby numbers are not', () => {
    const { t, inst } = at('ibp-e1-rutherford-scattering', { n: 'Au-197' });
    expect(status(t, inst, '(c)', '118')).toBe('correct');
    expect(status(t, inst, '(c)', '118.0')).toBe('correct');
    for (const wrong of ['117', '119', '120']) expect(status(t, inst, '(c)', wrong), wrong).toBe('incorrect');
    expect(status(t, inst, '(c)', '119.5')).toBe('invalid');
  });

  it('atomic and neutron numbers in a decay equation are exact', () => {
    const { t, inst } = at('ibp-e3-decay-equations', { n: 'U238' });
    expect(status(t, inst, '(a)', '90')).toBe('correct');
    expect(status(t, inst, '(a)', '91')).toBe('incorrect');
    expect(status(t, inst, '(a)', '90.4')).toBe('invalid');
    expect(status(t, inst, '(b)', '144')).toBe('correct');
  });

  it('the oil-drop data: six electrons is 6, not 5.9', () => {
    const { t, inst } = at('ibpp-d4-millikan-statistics', { set: 's1' });
    expect(exact(part(inst, '(a)'))).toBe(6);
    expect(status(t, inst, '(a)', '6')).toBe('correct');
    expect(status(t, inst, '(a)', '5.9')).toBe('invalid');
  });

  it('launch angles 30°–60° with an 80% threshold: the probability is 1, and 1.01 is wrong', () => {
    const { t, inst } = at('ibpp-a4-random-launch-angle', { lo: 30, hi: 60, k: 0.8 });
    expect(exact(part(inst, '(c)'))).toBe(1);
    expect(status(t, inst, '(c)', '1')).toBe('correct');
    expect(status(t, inst, '(c)', '1.01')).toBe('incorrect');
  });

  it('interference orders and fringe counts are whole numbers', () => {
    const g = at('ibp-c3-grating-disc');
    expect(status(g.t, g.inst, '(c)', '2')).toBe('correct');
    expect(status(g.t, g.inst, '(c)', '2.4')).toBe('invalid');
    for (const k of [3, 4, 5]) {
      const { t, inst } = at('ibp-c3-slit-envelope', { k });
      expect(status(t, inst, '(e)', String(2 * k - 1)), `k = ${k}`).toBe('correct');
      expect(status(t, inst, '(e)', String(2 * k + 1)), `k = ${k}`).toBe('incorrect');
    }
  });

  it('a percentage typed into a decimal-fraction field gets a specific message', () => {
    const { t, inst } = at('ibp-b4-pv-cycle'); // Carnot efficiency 0.9375
    expect(exact(part(inst, '(d)'))).toBeCloseTo(0.9375, 10);
    expect(part(inst, '(d)').prompt).toMatch(/decimal fraction/);
    expect(status(t, inst, '(d)', '0.9375')).toBe('correct');
    const pct = grade(t, inst, '(d)', '93.75%');
    expect(pct.status).toBe('invalid');
    expect(pct.message).toMatch(/decimal fraction/);
    expect(checkNumeric('25 %', { exact: 0.25, lo: 0.24, hi: 0.26 }).status).toBe('invalid');
    expect(part(at('ibp-b4-power-station-entropy').inst, '(a)').prompt).toMatch(/decimal fraction/);
  });
});

describe('B2–B9: answers that were keyed or graded wrongly', () => {
  it('variable force: the distractor ½F(L)L never equals the work for an allowed choice of A, B and L', () => {
    const t = q('apcm-u3-variable-force');
    expect(t.constraint!({ A: 2, B: 1.5, L: 2, m: 1.5 } as never)).toBe(false); // 4 + 4 = 8 J both ways
    let checked = 0;
    for (const p of allowed(t)) {
      const A = Number(p.A);
      const B = Number(p.B);
      const L = Number(p.L);
      const W = A * L + (B * L ** 3) / 3;
      const half = 0.5 * (A + B * L ** 2) * L;
      expect(Math.abs(half - W) > 0.02 * W, JSON.stringify(p)).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(400);
    const { inst } = at('apcm-u3-variable-force');
    expect(part(inst, '(d)').prompt).toMatch(/for every choice/);
    expect(solutionText(part(inst, '(d)'))).not.toMatch(/\bonly\b.*\bgives\b/);
  });

  it('galaxy redshift: Hα observed at 676.0 nm gives a decrease of 41.38 MHz, and the v/c estimate is also accepted', () => {
    const { t, inst } = at('ibp-c5-galaxy-redshift', { line: 'halpha', z: 0.03 });
    expect(inst.stem ?? '').toMatch(/676\.0/);
    const d = part(inst, '(d)');
    expect(exact(d)).toBeCloseTo((1420 * 19.7) / 676.0, 6); // 41.38 MHz
    expect(status(t, inst, '(d)', '41.4')).toBe('correct');
    expect(status(t, inst, '(d)', '-41.4')).toBe('incorrect');
    expect(status(t, inst, '(d)', '42.6')).toBe('correct'); // Δf/f ≈ v/c
    expect(part(inst, '(b)').prompt).toMatch(/much less than the speed of light/);
    expect(d.prompt).toMatch(/decrease/);
  });

  it('Millikan: the drop gained electrons, so the part asks for the magnitude of its charge', () => {
    const { t, inst } = at('ibp-d2-millikan-drop');
    const b = part(inst, '(b)');
    expect(b.prompt).toMatch(/magnitude/);
    expect(b.response.kind === 'numeric' && b.response.symbol).toBe('|q|');
    expect(status(t, inst, '(b)', '6.4e-19')).toBe('correct');
    expect(status(t, inst, '(c)', '4')).toBe('correct');
  });

  it('warmer Earth: zero change and a change the wrong way are wrong in all 12 versions', () => {
    const t = q('ibp-b2-warmer-earth');
    let n = 0;
    for (const p of allowed(t)) {
      const inst = buildInstance(t, p);
      for (const label of ['(b)', '(c)']) {
        const x = exact(part(inst, label));
        expect(x, `${JSON.stringify(p)} ${label}`).toBeGreaterThan(0);
        expect(status(t, inst, label, x.toPrecision(3)), `${JSON.stringify(p)} ${label}`).toBe('correct');
        expect(status(t, inst, label, '0'), `${JSON.stringify(p)} ${label}`).toBe('incorrect');
        expect(status(t, inst, label, (-x).toPrecision(3)), `${JSON.stringify(p)} ${label}`).toBe('incorrect');
      }
      n++;
    }
    expect(n).toBe(12);
    // The reported case: initial albedo 0.30, warming 0.5 K. 0.301 and 0.611 were accepted before.
    const { inst } = at('ibp-b2-warmer-earth', { a: 0.3, dT: 0.5 });
    expect(status(t, inst, '(b)', '0.301')).toBe('incorrect');
    expect(status(t, inst, '(c)', '0.611')).toBe('incorrect');
  });

  it('draw the oscillation: the MCQ asks about the size of the acceleration, and times print cleanly', () => {
    const { inst } = at('ibp-c1-draw-oscillation', { T: 0.8 });
    const c = part(inst, '(c)');
    expect(c.prompt).toMatch(/magnitude of the acceleration/);
    expect(correctText(c)).toMatch(/t = 0\$, \$t = 0\.4\$ s and \$t = 0\.8\$ s/);
    expect(optionTexts(c).join(' ')).toMatch(/0\.6\$ s/);
    expect(optionTexts(c).join(' ')).not.toMatch(/0000/);
  });

  it('moderator: the least whole number of collisions that reaches 0.025 eV (deuterium at 2.0 MeV needs 9)', () => {
    const { t, inst } = at('ibp-e4-moderator', { mod: 'D', E0: 2 });
    expect(status(t, inst, '(b)', '9')).toBe('correct');
    expect(status(t, inst, '(b)', '8')).toBe('incorrect');
    for (const p of allowed(t)) {
      const r = computeExact(t.compute, p as never, t.style) as Record<string, number>;
      expect(r.after, JSON.stringify(p)).toBeLessThanOrEqual(0.025);
      expect(r.before, JSON.stringify(p)).toBeGreaterThan(0.025);
    }
  });

  it('double slit in an envelope: (a) uses the minima, the envelope is drawn, and orders |m| < k are counted', () => {
    for (const k of [3, 4, 5]) {
      const { inst } = at('ibp-c3-slit-envelope', { k, s: 3 });
      expect(part(inst, '(a)').prompt).toMatch(/minima/);
      expect((inst.figure as GraphSpec | undefined)?.series?.some((s) => s.dashed)).toBe(true);
      expect(keyText(part(inst, '(e)'))).toContain(`|m| < ${k}`);
    }
    expect(solutionText(part(at('ibp-c3-slit-envelope', { k: 3 }).inst, '(e)'))).toMatch(/every 3rd order/);
  });

  it('gas molecules: translational kinetic energy throughout, 6.07 × 10⁻²¹ J at 293 K for both gases', () => {
    for (const gas of ['helium', 'nitrogen']) {
      const { t, inst } = at('ibp-b3-molecular-speeds', { gas, T: 20 });
      expect(part(inst, '(a)').prompt).toMatch(/translational kinetic energy/);
      expect(status(t, inst, '(a)', '6.07e-21')).toBe('correct');
    }
    const d = part(at('ibp-b3-molecular-speeds').inst, '(d)');
    expect(d.response.kind === 'mcq' && d.response.columns?.[0]).toBe('Average translational kinetic energy');
    expect(solutionText(d)).toMatch(/6\.07 \\times 10\^\{-21\}/);
  });
});

describe('B10: the base paper’s multiple-choice keys', () => {
  const mcqParts = (t: AnyTemplate, inst: QuestionInstance) =>
    inst.parts.flatMap((p, i) => {
      const spec = t.parts[i].response;
      return p.response.kind === 'mcq' && !(spec.kind === 'mcq' && spec.ordered) ? [p] : [];
    });

  it('are spread over A to D across the bank, not almost all A', () => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    const general: string[] = [];
    for (const t of ALL_QUESTIONS) {
      for (const p of mcqParts(t, instantiate(t, null))) {
        const letter = p.response.kind === 'mcq' ? p.response.options.find((o) => o.correct)!.letter : '';
        counts[letter] = (counts[letter] ?? 0) + 1;
        if (t.style !== 'IB') general.push(letter);
      }
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(200);
    for (const letter of ['A', 'B', 'C', 'D']) expect(counts[letter] / total, `${letter}: ${JSON.stringify(counts)}`).toBeGreaterThan(0.15);
    expect(new Set(general).size).toBeGreaterThan(2); // the AP and university questions were all A
  });

  it('are the same every time the paper is printed, and saved assignments keep the written order', () => {
    for (const t of ALL_QUESTIONS) {
      const a = instantiate(t, null);
      const b = instantiate(t, null);
      const legacy = instantiate(t, null, 'authored');
      a.parts.forEach((p, i) => {
        if (p.response.kind !== 'mcq') return;
        const again = b.parts[i].response;
        const old = legacy.parts[i].response;
        if (again.kind !== 'mcq' || old.kind !== 'mcq') throw new Error('kind changed');
        expect(again.options.map((o) => o.key)).toEqual(p.response.options.map((o) => o.key));
        // A choice is saved by its key, so it finds the same option in either order.
        expect(p.response.options.find((o) => o.correct)!.key, t.id).toBe(old.options.find((o) => o.correct)!.key);
        // Keys are given in the written order (o0, o1, …), so the legacy paper is the written order.
        expect(old.options.map((o) => o.key), `${t.id} ${p.label}`).toEqual(old.options.map((_, j) => `o${j}`));
      });
    }
  });
});

describe('B11–B18: graphs and worked solutions', () => {
  const graphPart = (inst: QuestionInstance) => inst.parts.find((p) => p.response.kind === 'graph')!;

  it('sampled smooth curves are marked by their points, not joined with straight lines', () => {
    for (const id of ['ibp-c1-draw-oscillation', 'ibp-c1-energy-harvester', 'ibp-c2-rope-wave', 'ibp-c2-cork-wave', 'ibp-c4-pipe-pattern', 'ibp-c4-electron-in-a-box', 'ibp-c5-binary-star']) {
      const t = getQuestion(id);
      expect(t, id).toBeDefined();
      const inst = instantiate(t!, null);
      const g = graphPart(inst);
      expect(g.response.kind === 'graph' && g.response.join, id).toBe('none');
      // The key shows the smooth curve, with the points to plot as markers.
      const keyGraphs = g.solution.flatMap((s) => (s.graph ? [s.graph] : []));
      expect(keyGraphs.length, id).toBeGreaterThan(0);
      const series = keyGraphs.flatMap((k) => k.series ?? []);
      expect(series.some((s) => s.points.length > 20 && !s.markersOnly), id).toBe(true);
      expect(series.some((s) => s.markersOnly), id).toBe(true);
    }
  });

  it('binary star: star B’s shift in the key is a sinusoid (−8/√2 at one eighth of a period), not a triangle', () => {
    const t = q('ibp-c5-binary-star');
    const P = Number(baseOf(t).P);
    const g = graphPart(instantiate(t, null)); // base: A's peak shift 4, B's 8 (× 10⁻² nm)
    const curveB = g.solution.flatMap((s) => s.graph?.series ?? []).find((s) => s.dashed);
    expect(curveB).toBeDefined();
    const eighth = curveB!.points.find(([x]) => Math.abs(x - P / 8) < 1e-9);
    expect(eighth![1]).toBeCloseTo(-8 / Math.SQRT2, 3); // straight joins through the answer points give −4
    // Not piecewise linear: the second differences vanish only near the zero crossings.
    const ys = curveB!.points.map(([, y]) => y);
    // (About 6 % of a sampled sine falls below this threshold; nearly all of a triangle wave does.)
    const flat = ys.slice(1, -1).filter((y, i) => Math.abs(ys[i] - 2 * y + ys[i + 2]) < 0.002).length;
    expect(flat / (ys.length - 2)).toBeLessThan(0.15);
  });

  it('pulses: the key marks the resultant, which is zero at 7 m and largest at 6 m and 8 m for +2 cm and −2 cm', () => {
    const { inst } = at('ibp-c3-pulse-superposition', { hA: 2, hB: -2, t: 4 });
    const g = graphPart(inst);
    if (g.response.kind !== 'graph') throw new Error('graph');
    const y = (x: number) => g.response.kind === 'graph' ? g.response.expected.find(([px]) => px === x)?.[1] : undefined;
    expect(y(7)).toBe(0);
    const biggest = Math.max(...g.response.expected.map(([, v]) => Math.abs(v)));
    expect(Math.abs(y(6)!)).toBe(biggest);
    expect(Math.abs(y(8)!)).toBe(biggest);
    expect(g.response.join).toBe('lines'); // genuinely straight segments
    expect(keyText(g)).toMatch(/resultant/);
    expect(g.prompt).toMatch(/Outside this range the rope is undisturbed/);
  });

  it('ambulance: the middle time is when the sound emitted at closest approach arrives; a straight join would pass 722.5 Hz', () => {
    const { inst } = at('ibp-c5-ambulance');
    const g = graphPart(inst);
    expect(g.prompt).toMatch(/emitted .*closest approach/);
    expect(solutionText(g)).toMatch(/722\.5/);
  });

  it('diving board: the plotted motion is at rest at its turning points t = 0, T/2 and T', () => {
    const { inst } = at('ibp-c4-diving-board', { T: 0.5, A1: 6 });
    const pts = (inst.figure as GraphSpec).series![0].points;
    const near = (t: number) => pts.findIndex(([x]) => Math.abs(x - t) < 1e-9);
    for (const [t, kind] of [[0.25, 'min'], [0.5, 'max']] as const) {
      const i = near(t);
      expect(i, `t = ${t}`).toBeGreaterThan(0);
      const [prev, here, next] = [pts[i - 1][1], pts[i][1], pts[i + 1][1]];
      if (kind === 'max') expect(here >= prev && here >= next, `t = ${t}: ${prev} ${here} ${next}`).toBe(true);
      else expect(here <= prev && here <= next, `t = ${t}: ${prev} ${here} ${next}`).toBe(true);
    }
    expect(pts[0][1]).toBeGreaterThan(pts[1][1]); // released from rest at the top
  });

  it('reflection grating: lit along the normal, first order at 24° gives 1.60 μm and at 61° gives 0.743 μm', () => {
    const cd = at('ibp-c3-grating-disc', { disc: 'cd' });
    expect(part(cd.inst, '(d)').prompt).toMatch(/along the normal/);
    expect(status(cd.t, cd.inst, '(d)', '1.60')).toBe('correct');
    const dvd = at('ibp-c3-grating-disc', { disc: 'dvd' });
    expect(status(dvd.t, dvd.inst, '(d)', '0.743')).toBe('correct');
  });

  it('potential profile: ΔEk = q(V_initial − V_final) in the working and the key', () => {
    const { inst } = at('ibp-d2-potential-profile');
    const c = part(inst, '(c)');
    expect(solutionText(c)).toMatch(/V_\{\\text\{initial\}\} - V_\{\\text\{final\}\}/);
    expect(exact(c)).toBeCloseTo(3.84e-17, 20);
  });

  it('rough ramp: Ep lost 235.2 J, work against friction 100 J, kinetic energy 135.2 J', () => {
    const { inst } = at('ibp-a3-rough-ramp');
    expect(exact(part(inst, '(a)'))).toBeCloseTo(235.2, 6);
    expect(exact(part(inst, '(b)'))).toBeCloseTo(100, 6);
    expect(solutionText(part(inst, '(c)'))).toMatch(/135\.2/);
    const ra = part(inst, '(a)').response;
    expect(ra.kind === 'numeric' && ra.symbol).toMatch(/E_\{p,\\mathrm\{i\}\} - E_\{p,\\mathrm\{f\}\}/);
  });

  it('gravitational potential: (b) asks for the magnitude of the field; (c) names the engine and constant speed', () => {
    const { t, inst } = at('ibp-d1-potential-graph');
    expect(part(inst, '(b)').prompt).toMatch(/magnitude/);
    expect(status(t, inst, '(b)', '0.625')).toBe('correct');
    expect(part(inst, '(c)').prompt).toMatch(/engine.*constant speed/);
    expect(status(t, inst, '(c)', '5.0e8')).toBe('correct');
    expect(solutionText(part(inst, '(c)'))).toMatch(/negative work, \$-5\.0+\\times 10\^\{8\}/);
  });
});

describe('B19–B29: thermal physics, atoms and stars', () => {
  it('the Moon: the mean of T⁴ and the day–night range are explained', () => {
    const { inst } = at('ibp-b2-planet-temperatures', { body: 'moon', pos: 'mean' });
    const text = inst.parts.map(solutionText).join(' ');
    expect(text).toMatch(/390 K/);
    expect(text).toMatch(/T\^4/);
  });

  it('planet temperature (university): melting ice for a darker planet, spreading ice for a brighter one', () => {
    expect(part(at('ump-t7-planet-temperature', { da: -0.01 }).inst, '(d)').prompt).toMatch(/^Melting ice/);
    expect(part(at('ump-t7-planet-temperature', { da: 0.02 }).inst, '(d)').prompt).toMatch(/^Spreading ice/);
  });

  it('data centre: 300 MW at PUE 1.10 against 600 000-home cities is about 46 % of a city, not several cities', () => {
    const { inst } = at('ibp-a3-data-centre', { PIT: 300, PUE: 1.1, H: 600000 });
    const d = part(inst, '(d)');
    expect(exact(d)).toBeCloseTo(0.463, 3);
    expect(solutionText(d)).toMatch(/about 46 %/);
    expect(solutionText(d)).not.toMatch(/several/);
    expect(part(inst, '(e)').prompt).toMatch(/keep using the same power/);
  });

  it('fusion: the question asks why heating increases the rate, and the answer brings in tunnelling', () => {
    const { inst } = at('ibp-e5-fusion-reactions');
    const d = part(inst, '(d)');
    expect(d.prompt).toMatch(/increase the rate/);
    expect(solutionText(d)).toMatch(/tunnel/);
  });

  it('hydrogen used by a star: a rate in kg s⁻¹, so 6e11 kg/s is right and 6e11 kg is not', () => {
    const { t, inst } = at('ibp-e5-star-fusion');
    expect(status(t, inst, '(c)', '6e11 kg/s')).toBe('correct');
    expect(status(t, inst, '(c)', '6.00e11 kg s-1')).toBe('correct');
    expect(status(t, inst, '(c)', '6e11 kg')).toBe('invalid');
  });

  it('photoelectric effect: 300 nm is ultraviolet, 450 nm is blue', () => {
    expect(at('ibp-e2-photoelectric-effect', { nm: 300 }).inst.stem).toMatch(/^Ultraviolet light/);
    expect(at('ibp-e2-photoelectric-effect', { nm: 450, phi: 2 }).inst.stem).toMatch(/^Blue light/);
  });

  it('closest approach: aluminium at 9.0 MeV is at nuclear contact; gold at 5.0 MeV stays well apart', () => {
    const al = solutionText(part(at('ibp-e1-closest-approach', { t: 'Al', Ek: 9 }).inst, '(b)'));
    expect(al).toMatch(/not reliable/);
    const au = solutionText(part(at('ibp-e1-closest-approach', { t: 'Au', Ek: 5 }).inst, '(b)'));
    expect(au).toMatch(/stay apart/);
  });

  it('Rutherford scattering (university): recoil gives 46.4 fm for gold and 8.60 fm for aluminium; tin and manganese in (d)', () => {
    expect(exact(part(at('ump-t3-rutherford-scattering', { tgt: 'Au', K: 5 }).inst, '(b)'))).toBeCloseTo(46.43, 1);
    expect(exact(part(at('ump-t3-rutherford-scattering', { tgt: 'Al', K: 5 }).inst, '(b)'))).toBeCloseTo(8.597, 2);
    const d = part(at('ump-t3-rutherford-scattering').inst, '(d)');
    expect(d.prompt).toMatch(/tin/);
    expect(d.prompt).toMatch(/manganese/);
    expect(correctText(d)).toMatch(/quarter/);
  });

  it('particle in a box: for (n, q) = (2, 4) and (3, 3) the quantum and classical probabilities are equal', () => {
    for (const n of [1, 2, 3]) {
      for (const qq of [3, 4]) {
        const { inst } = at('ump-t4-particle-in-box', { n, q: qq });
        const c = part(inst, '(c)');
        const equal = (n === 2 && qq === 4) || (n === 3 && qq === 3);
        expect(Math.abs(exact(c) - 1 / qq) < 1e-12, `${n} ${qq}`).toBe(equal);
        expect(solutionText(c), `${n} ${qq}`).toMatch(equal ? /the same/ : /differs/);
      }
    }
  });

  it('Balmer intercept: the series limit that the lines approach, not a line', () => {
    expect(correctText(part(at('ibpp-e4-balmer-regression').inst, '(e)'))).toMatch(/series limit, the wavelength that the lines approach/);
  });
});

describe('B30–B32: calculus and statistics', () => {
  it('valley: (d) asks for the critical speed and explains the equality case; (e) names e^{-x/b} with its value', () => {
    const { inst } = at('ibpp-a5-valley-linearization', { b: 3 });
    const d = part(inst, '(d)');
    expect(d.prompt).toMatch(/critical speed/);
    expect(d.prompt).not.toMatch(/least speed/);
    expect(solutionText(d)).toMatch(/never quite reach/);
    expect(part(inst, '(e)').prompt).toContain('$e^{-x/3}$');
  });

  it('normal tail: −7.25σ to −6.75σ is 7.18 × 10⁻¹² (7.18387196 × 10⁻¹²), not 7.22 × 10⁻¹²', () => {
    const { t, inst } = at('ibpp-d4-selector-normal', { mu: 3, sigma: 2, E: 4, B: 0.25, w: 5 });
    const b = part(inst, '(b)');
    expect(Math.abs(exact(b) / 7.18387196e-12 - 1)).toBeLessThan(1e-5);
    expect(status(t, inst, '(b)', '7.18e-12')).toBe('correct');
    expect(keyText(b)).toMatch(/7\.18\\times 10\^\{-12\}/);
    // Central intervals agree with the error-function values to 7 decimal places.
    expect(normalBetween(-1, 1, 0, 1)).toBeCloseTo(0.6826894921, 7);
    expect(normalBetween(0.5, 2, 0, 1)).toBeCloseTo(0.2857874067, 7);
    expect(normalBetween(-2, -0.5, 0, 1)).toBeCloseTo(0.2857874067, 7);
    expect(normalBetween(2.5e5 - 5e3, 2.5e5 + 5e3, 2.5e5, 3e4)).toBeCloseTo(normalCdf(2.55e5, 2.5e5, 3e4) - normalCdf(2.45e5, 2.5e5, 3e4), 6);
    // The archived revision keeps the value its students saw.
    const old = resolveQuestion('ibpp-d4-selector-normal', 1)!.template;
    const oldInst = buildInstance(old, { mu: 3, sigma: 2, E: 4, B: 0.25, w: 5 });
    expect(exact(oldInst.parts[1])).toBeCloseTo(7.22e-12, 14);
  });

  it('random launch angle: the keyed reason is that R(θ) is concave over the interval', () => {
    for (const [lo, hi] of [[20, 60], [30, 60]]) {
      const e = part(at('ibpp-a4-random-launch-angle', { lo, hi }).inst, '(e)');
      expect(correctText(e)).toMatch(/concave/);
    }
  });
});

describe('B33: follow-through that the keys promise', () => {
  it('dot products: 20 J in (a) gives 68.2° (AP) and 65.5° (university) in (b) by follow-through', () => {
    const ap = at('apcm-u3-dot-product');
    const r1 = grade(ap.t, ap.inst, '(b)', '68.2', { '(a)': '20' });
    expect(r1.status).toBe('correct');
    expect(r1.ecf).toBe(true);
    const up = at('up1-t3-dot-product-3d');
    const r2 = grade(up.t, up.inst, '(b)', '65.5', { '(a)': '20' });
    expect(r2.status).toBe('correct');
    expect(r2.ecf).toBe(true);
  });

  it('dot products: a work larger than Fd earns no follow-through (no real angle)', () => {
    const ap = at('apcm-u3-dot-product'); // F d = 10 × √29 = 53.9 J
    const r = grade(ap.t, ap.inst, '(b)', '0', { '(a)': '60' });
    expect(r.status).toBe('incorrect');
    expect(r.ecf).toBeFalsy();
  });

  it('walk: a wrong displacement never changes the round trip’s zero average velocity; distance adds the size', () => {
    const { t, inst } = at('ibp-a1-walk-displacement');
    expect(grade(t, inst, '(e)', '0', { '(b)': '300' }).status).toBe('correct');
    expect(grade(t, inst, '(e)', '0.0588', { '(b)': '300' }).status).toBe('incorrect');
    expect(grade(t, inst, '(d)', '1.41', { '(b)': '-350' }).status).toBe('correct');
  });

  it('Kelvin–Helmholtz and tidal gradient: follow-through uses the size of a negative earlier answer', () => {
    const kh = at('ump-t7-kelvin-helmholtz');
    const k = grade(kh.t, kh.inst, '(b)', (exact(part(kh.inst, '(b)')) * (3e41 / 2.2771e41)).toPrecision(3), { '(a)': '3.00e41' });
    expect(k.status).toBe('correct');
    expect(k.ecf).toBe(true);
    const tg = at('ibpp-d5-tidal-gradient');
    const g = grade(tg.t, tg.inst, '(c)', '54.0', { '(b)': '30' });
    expect(g.status).toBe('correct');
    expect(g.ecf).toBe(true);
  });

  it('buoy: the frequency follows on from the period read in (b)', () => {
    const { t, inst } = at('ibp-c1-buoy-graph');
    const r = grade(t, inst, '(c)', '0.2', { '(b)': '5' });
    expect(r.status).toBe('correct');
    expect(r.ecf).toBe(true);
    expect(keyText(part(inst, '(c)'))).toMatch(/Allow ECF from \(b\)/);
  });

  it('cut string: a level path (gradient 0) earns no follow-through for the hit point', () => {
    const { t, inst } = at('ibpp-a5-cut-string-tangent');
    const r = grade(t, inst, '(d)', '1e9', { '(c)': '0' });
    expect(r.status).toBe('incorrect');
    expect(r.ecf).toBeFalsy();
  });
});

describe('B34: answer fields with units', () => {
  it('the puck’s x-coordinate is in metres: −1.03, −1.03 m right; −1.03 s not a valid answer', () => {
    const { t, inst } = at('ibpp-a5-cut-string-tangent');
    expect(exact(part(inst, '(d)'))).toBeCloseTo(-1.0333, 3);
    expect(status(t, inst, '(d)', '-1.03')).toBe('correct');
    expect(status(t, inst, '(d)', '-1.03 m')).toBe('correct');
    expect(status(t, inst, '(d)', '-1.03 s')).toBe('invalid');
  });

  it('gradients carry their units: keV per radian and W m⁻² per AU', () => {
    const c = at('ibpp-e5-compton-angle');
    const dE = exact(part(c.inst, '(c)')).toPrecision(3);
    expect(status(c.t, c.inst, '(c)', dE)).toBe('correct');
    expect(status(c.t, c.inst, '(c)', `${dE} keV/rad`)).toBe('correct');
    expect(status(c.t, c.inst, '(c)', `${dE} keV`)).toBe('invalid');
    const b = at('ibpp-e5-brightness-linear');
    const slope = exact(part(b.inst, '(b)')).toPrecision(3);
    expect(status(b.t, b.inst, '(b)', `${slope} W m-2 AU-1`)).toBe('correct');
    expect(status(b.t, b.inst, '(b)', `${slope} W m-2`)).toBe('invalid');
  });

  it('times and decay constants use each version’s own unit (days or hours, minutes)', () => {
    const unitOf = (p: PartInstance) => (p.response.kind === 'numeric' ? p.response.unit : undefined);
    const days = at('ibpp-e5-decay-chain-ode', { pair: 'baLa' }).inst;
    expect(unitOf(part(days, '(a)'))).toBe('d-1');
    expect(unitOf(part(days, '(c)'))).toBe('d');
    expect(part(days, '(c)').prompt).toMatch(/in days/);
    const hours = at('ibpp-e5-decay-chain-ode', { pair: 'teI' });
    expect(unitOf(part(hours.inst, '(a)'))).toBe('h-1');
    expect(unitOf(part(hours.inst, '(c)'))).toBe('h');
    const t = exact(part(hours.inst, '(c)')).toPrecision(3);
    expect(status(hours.t, hours.inst, '(c)', `${t} h`)).toBe('correct');
    expect(status(hours.t, hours.inst, '(c)', `${t} d`)).toBe('invalid');
    const life = at('ibpp-e4-lifetime-distribution', { nuc: 'F18' }).inst;
    expect(unitOf(part(life, '(a)'))).toBe('min-1');
    expect(unitOf(part(life, '(d)'))).toBe('min');
  });
});

describe('B35–B40: presentation', () => {
  it('no explanation points to an option by its position (options are shuffled per student), archived revisions included', () => {
    const position = /\b(?:first|second|third|fourth|last) (?:option|expression|statement|answer|choice)\b/i;
    for (const t of [...ALL_QUESTIONS, ...ARCHIVED_REVISIONS]) {
      for (const p of instantiate(t, null).parts) {
        if (p.response.kind === 'mcq') expect(solutionText(p), `${t.id} ${p.label}`).not.toMatch(position);
      }
    }
    expect(solutionText(part(at('up1-t3-data-center-ramp').inst, '(d)'))).toMatch(/is the energy \$E\(t\)\$ itself/);
  });

  it('numbers interpolated into sentences are typeset as maths (the three reported cases)', () => {
    const cases: [string, Params][] = [
      ['ump-t3-bohr-atom', {}],
      ['ibp-e5-hr-diagram', { set: 's3', order: 'o2', pair: 'p2', peak: 'rg' }],
      ['ibpp-e4-background-counts', { set: 's1', L: 18, R: 80, T: 2.5, k: 3 }],
    ];
    for (const [id, params] of cases) {
      const { inst } = at(id, params);
      const problems = instanceTexts(inst).flatMap(([where, text]) => texOutsideMaths(text).map((x) => `${where}: ${x}`));
      expect(problems, id).toEqual([]);
    }
    expect(texOutsideMaths('about 8.18\\times 10^{-3} that')).toHaveLength(1);
  });

  it('labels in subscripts are upright: V_out, η_Carnot, T_room, not italic words', () => {
    // Point and component labels such as p_{Bx} or W_{AB} stay italic.
    const italicWord = /_\{(?:[a-z]{3,}|in|on|Carnot|Earth|LDR)\}/;
    for (const t of ALL_QUESTIONS) {
      for (const [where, text] of instanceTexts(instantiate(t, null))) {
        for (const seg of splitMath(text ?? '').filter((s) => s.type === 'math')) {
          expect(seg.value, `${t.id} ${where}`).not.toMatch(italicWord);
        }
      }
      for (const p of instantiate(t, null).parts) for (const s of p.solution) expect(s.math ?? '', `${t.id} ${p.label}`).not.toMatch(italicWord);
    }
  });

  it('skydiver axis: grid lines stop at 14 s on a 15 s axis, and an evenly divisible axis keeps its last line', () => {
    expect(steps({ label: 't / s', min: 0, max: 15, major: 2, minor: 1 }, 2).at(-1)).toBe(14);
    expect(steps({ label: 't / s', min: 0, max: 16, major: 2, minor: 1 }, 2).at(-1)).toBe(16);
    const fig = at('ibp-a1-skydiver-terminal', { vt: 46 }).inst.figure as GraphSpec | undefined;
    const graph = fig ?? at('ibp-a1-skydiver-terminal', { vt: 46 }).inst.parts.flatMap((p) => p.solution.flatMap((s) => (s.graph ? [s.graph] : [])))[0];
    expect(graph).toBeDefined();
    const ticks = steps(graph!.x, graph!.x.major);
    expect(ticks.at(-1)!).toBeLessThanOrEqual(graph!.x.max);
  });

  it('filament lamp: markers only for the six measurements; the origin lies on the curve but is not marked', () => {
    const { inst } = at('ibp-b5-filament-lamp');
    const series = (inst.figure as GraphSpec).series!;
    const markers = series.filter((s) => s.markersOnly).flatMap((s) => s.points);
    expect(markers).toHaveLength(6);
    expect(markers.some(([x, y]) => x === 0 && y === 0)).toBe(false);
    expect(series.filter((s) => s.showPoints)).toHaveLength(0);
    const curve = series.find((s) => !s.markersOnly)!;
    expect(curve.points[0]).toEqual([0, 0]);
    // The markers are the rows of the table in the stem.
    for (const [V, I] of markers) expect(inst.stem).toContain(`${V} & ${I < 0.1 ? I.toFixed(3) : I.toFixed(2)}`);
  });

  it('phone battery: electrons counted at a point in the external metal wire; 9.0 × 10²² in the base case', () => {
    const { t, inst } = at('ibp-b5-phone-battery');
    const b = part(inst, '(b)');
    expect(b.prompt).toMatch(/a point in a metal wire of the external circuit/);
    expect(exact(b)).toBeCloseTo(9.0e22, -19);
    expect(status(t, inst, '(b)', '9.0e22')).toBe('correct');
  });
});

describe('the medium- and low-priority list (first review)', () => {
  it('worked solutions show SI metres before converting to pm and nm', () => {
    expect(solutionText(part(at('ibpp-e5-compton-angle').inst, '(a)'))).toMatch(/\\mathrm\{m\} = .*\\mathrm\{pm\}/);
    expect(solutionText(part(at('ibp-e2-compton-scattering').inst, '(a)'))).toMatch(/\\mathrm\{m\}\s*=.*pm/);
    expect(solutionText(part(at('ibp-c3-double-slit').inst, '(d)'))).toMatch(/\\mathrm\{m\} = .*nm/);
  });

  it('two-mark parts have a method mark; marks match the markscheme', () => {
    expect(part(at('ibp-c1-pendulum-clock').inst, '(b)').markscheme.filter((l) => 'mark' in l)).toHaveLength(2);
    expect(part(at('ump-t3-rutherford-scattering').inst, '(c)').markscheme.filter((l) => 'mark' in l)).toHaveLength(2);
  });

  it('symbols used in parts are defined: L in the deflection stem and the variable-force prompt', () => {
    expect(at('ibpp-d5-deflection-tangent').inst.stem).toMatch(/length \$L = /);
    expect(part(at('apcm-u3-variable-force').inst, '(d)').prompt).toMatch(/\$L = 2\.0\\ \\mathrm\{m\}\$/);
  });

  it('keys use the same quantity and unit as the question', () => {
    expect(keyText(part(at('ibp-b1-radiant-heater').inst, '(c)'))).toMatch(/b = P\/4\\pi d\^2/);
    expect(keyText(part(at('ibp-b3-absolute-zero').inst, '(a)'))).toMatch(/kPa\\,K\^\{-1\}/);
    expect(keyText(part(at('ump-t7-kelvin-helmholtz').inst, '(a)'))).toMatch(/meters/);
    expect(part(at('ibpp-e4-photoelectric-regression').inst, '(a)').prompt).toMatch(/\\times 10\^\{14\}/);
  });

  it('closest approach: the energy is converted from MeV to J; slit envelope says 3rd, not 3th', () => {
    expect(keyText(part(at('ibp-e1-closest-approach').inst, '(a)'))).toMatch(/converted from MeV to J/);
    expect(solutionText(part(at('ibp-c3-slit-envelope', { k: 3 }).inst, '(e)'))).not.toMatch(/3th/);
  });

  it('follow-through notes are present where compute() carries an earlier answer', () => {
    const notes: [string, string, RegExp][] = [
      ['up1-t3-spring-incline', '(b)', /Follow through from \(a\)/],
      ['ump-t5-pet-tracer', '(d)', /follow-through from \(a\)/],
      ['ibp-a3-car-power', '(d)', /ECF from \(a\)/],
      ['ibp-a3-force-extension-area', '(b)', /ECF from \(a\)/],
      ['ibp-e1-nuclear-radius', '(b)', /ECF from \(a\)/],
      ['ibp-e3-carbon-dating', '(c)', /ECF from \(a\)/],
    ];
    for (const [id, label, re] of notes) expect(keyText(part(at(id).inst, label)), id).toMatch(re);
  });
});

describe('revisions for saved assignments', () => {
  const BUMPED: [string, number][] = [
    ['ibp-a1-walk-displacement', 2], ['apcm-u3-dot-product', 2], ['up1-t3-dot-product-3d', 2], ['ump-t7-kelvin-helmholtz', 3],
    ['ibpp-d5-tidal-gradient', 2], ['ibp-e1-rutherford-scattering', 2], ['ibp-e3-decay-equations', 2], ['ibpp-d4-millikan-statistics', 2],
    ['ibpp-a4-random-launch-angle', 2], ['ibp-d2-millikan-drop', 2], ['ibp-e4-moderator', 2], ['apcm-u3-variable-force', 2],
    ['ibp-c5-galaxy-redshift', 2], ['ibp-b2-warmer-earth', 2], ['ibp-c3-slit-envelope', 2], ['ibp-c3-grating-disc', 2],
    ['ibp-a3-data-centre', 2], ['ibp-e5-star-fusion', 2], ['ibpp-e4-balmer-regression', 2], ['ibpp-d4-selector-normal', 2],
    ['ibpp-a5-cut-string-tangent', 3], ['ibpp-e5-compton-angle', 2], ['ibpp-e5-brightness-linear', 2], ['ibpp-e5-decay-chain-ode', 2],
    ['ibpp-e4-lifetime-distribution', 2], ['ibp-c1-buoy-graph', 2], ['ibp-c3-ripple-tank-refraction', 2], ['ibp-c5-train-bell', 2],
    ['ibpp-e4-photoelectric-regression', 2],
  ];

  it('every question whose numbers, answers or accepted inputs changed has a new version, and the old one is archived', () => {
    for (const [id, version] of BUMPED) {
      expect(q(id).version, id).toBe(version);
      const old = resolveQuestion(id, version - 1);
      expect(old?.exact, id).toBe(true);
      expect(old?.template.version, id).toBe(version - 1);
      expect(ARCHIVED_REVISIONS).toContain(old?.template);
    }
  });

  it('archived revisions reproduce what their students saw (old keys, old accepted answers)', () => {
    const moderator = resolveQuestion('ibp-e4-moderator', 1)!.template;
    const m = buildInstance(moderator, { mod: 'D', E0: 2 });
    // Version 1 keyed n = 8.28 (accepting 8, rejecting 9); work saved on it is regraded the same way.
    const old = m.parts[1].response;
    if (old.kind !== 'numeric') throw new Error('numeric');
    expect(old.range.exact).toBeCloseTo(8.28, 2);
    expect(checkNumeric('8', rangesOf(old)).status).toBe('correct');
    expect(checkNumeric('9', rangesOf(old)).status).toBe('incorrect');
    const galaxy = resolveQuestion('ibp-c5-galaxy-redshift', 1)!.template;
    const g = buildInstance(galaxy, { line: 'halpha', z: 0.03 });
    expect(g.parts[3].response.kind === 'numeric' && g.parts[3].response.range.exact).toBeCloseTo(42.62, 1);
    const gold = resolveQuestion('ibp-e1-rutherford-scattering', 1)!.template;
    const au = instantiate(gold, null);
    expect(au.parts[2].response.kind === 'numeric' && checkNumeric('119', rangesOf(au.parts[2].response)).status).toBe('correct');
  });
});
