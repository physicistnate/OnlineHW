/**
 * Review 13 (the second review of the Theme A additions, at d270891, and the Theme D
 * additions, at b13255d). One check for each reported counterexample, with the review's own
 * inputs: rounding intervals at powers of ten, a speed of c or more for a body with mass,
 * methods that follow on from an earlier answer, and explanations that hold for every
 * version. The Theme A questions had not reached main, so none was archived.
 */
import { describe, expect, it } from 'vitest';
import { getQuestion } from '../src/content/registry';
import { acceptsNumber, checkNumeric, gradePart } from '../src/engine/grading';
import { buildInstance } from '../src/engine/instance';
import { parseNumber, type ParsedNumber } from '../src/engine/numbers';
import type { ParamSpecs } from '../src/engine/params';
import type { AnswerRange, AnyTemplate, PartInstance, PartResponse, QuestionInstance } from '../src/engine/types';
import { combosToCheck } from './helpers';

type Params = Record<string, number | string>;

const q = (id: string): AnyTemplate => {
  const t = getQuestion(id);
  if (!t) throw new Error(`no question ${id}`);
  return t;
};
const baseOf = (t: AnyTemplate): Params => Object.fromEntries(Object.entries(t.params as ParamSpecs).map(([k, s]) => [k, s.base]));
/** A question at its base values, with some of them changed (constraints are not applied). */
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
const solutionText = (p: PartInstance) => p.solution.map((s) => `${s.text ?? ''} ${s.math ?? ''}`).join(' ');
const keyText = (p: PartInstance) => p.markscheme.map((l) => ('mark' in l ? l.mark : l.note)).join(' ');
function allowed(t: AnyTemplate): Params[] {
  return [...combosToCheck(t.params as ParamSpecs)].filter((p) => !t.constraint || t.constraint(p as never));
}
const typed = (s: string) => {
  const n = parseNumber(s);
  if (!n.ok) throw new Error(`unreadable ${s}`);
  return n as ParsedNumber;
};
const range = (exact: number, lo: number, hi: number): AnswerRange => ({ exact, lo, hi });

describe('E1: rounding intervals at powers of ten', () => {
  it('1.00 is read as 1.0, which only values from 0.995 round to: not accepted for 0.9333 (range up to 0.952)', () => {
    expect(acceptsNumber(typed('1.00'), range(0.93333, 0.91467, 0.952))).toBe(false);
    expect(acceptsNumber(typed('1.00'), range(0.996, 0.976, 1.016))).toBe(true);
  });

  it('on each side of a power of ten, only the values that round to the typed number', () => {
    // Below 1.0 the second significant figure is the hundredths.
    expect(checkNumeric('1.0', range(0.96, 0.9408, 0.9792)).status).toBe('incorrect');
    expect(checkNumeric('1.0', range(0.99, 0.9702, 1.0098)).status).toBe('correct');
    expect(checkNumeric('10', range(9.6, 9.408, 9.792)).status).toBe('incorrect');
    expect(checkNumeric('10', range(9.8, 9.604, 9.996)).status).toBe('correct');
    expect(checkNumeric('0.10', range(0.0965, 0.0946, 0.0984)).status).toBe('incorrect');
    expect(checkNumeric('1.0e3', range(990, 970, 1010)).status).toBe('correct');
    // Above a power of ten the interval is unchanged: 1.0 still covers up to 1.05.
    expect(checkNumeric('1.0', range(1.07, 1.0486, 1.0914)).status).toBe('correct');
    expect(checkNumeric('1.0', range(1.1, 1.078, 1.122)).status).toBe('incorrect');
    // Negative numbers mirror it: −1.0 covers −1.05 to −0.995.
    expect(checkNumeric('-1.0', range(-0.96, -0.9792, -0.9408)).status).toBe('incorrect');
    expect(checkNumeric('-1.0', range(-1.07, -1.0914, -1.0486)).status).toBe('correct');
  });
});

describe('A1: velocity addition never accepts c or more', () => {
  it('0.40c, 0.65c and 0.45c (the answer is 14/15 c): 1.00 in (d) earns nothing, in this or any allowed version', () => {
    const { t, inst } = at('ibp-a5-velocity-addition', { u: 0.4, vp: 0.65, w: 0.45 });
    expect(inst.results.rel).toBeCloseTo(14 / 15, 12);
    expect(grade(t, inst, '(d)', '1.00').score).toBe(0);
    const versions = allowed(t);
    expect(versions.length).toBe(230);
    for (const p of versions) expect(grade(t, buildInstance(t, p), '(d)', '1.00').score, JSON.stringify(p)).toBe(0);
  });

  it('0.99 in (b), then 1.01 in (d): no follow-through to a speed above c; 0.9946 still follows through', () => {
    const { t, inst } = at('ibp-a5-velocity-addition');
    expect(grade(t, inst, '(d)', '1.01', { '(b)': '0.99' }).score).toBe(0);
    const ft = grade(t, inst, '(d)', '0.9946', { '(b)': '0.99' });
    expect(ft.score).toBe(2);
    expect(ft.ecf).toBe(true);
    // A speed of c or more is refused directly in (b) and (d), with a reason.
    for (const label of ['(b)', '(d)']) {
      const g = grade(t, inst, label, '1.00');
      expect(g.score, label).toBe(0);
      expect(g.message, label).toMatch(/must be less than 1/);
    }
    // The Galilean sum in (a) is not bounded.
    expect(grade(t, inst, '(a)', '1.10').score).toBe(1);
  });

  it('a version saved before the Galilean sum had to exceed c (0.60c + 0.40c) says the sum equals c', () => {
    const { inst } = at('ibp-a5-velocity-addition', { u: 0.6, vp: 0.4 });
    const text = solutionText(part(inst, '(a)'));
    expect(text).toMatch(/This is the speed of light itself/);
    expect(text).not.toMatch(/faster than light/);
    expect(solutionText(part(at('ibp-a5-velocity-addition').inst, '(a)'))).toMatch(/This is faster than light/);
  });
});

describe('A2–A3: methods that follow on from an earlier answer', () => {
  it('journey to a star: 5.00 years in (b) gives L = vΔt₀ = 4.00 ly in (c), by follow-through', () => {
    const { t, inst } = at('ibp-a5-interval-proper-time');
    const ft = grade(t, inst, '(c)', '4.00', { '(b)': '5.00' });
    expect(ft.score).toBe(1);
    expect(ft.ecf).toBe(true);
    // A proper time longer than the Earth's 10 years is impossible: no follow-through.
    expect(grade(t, inst, '(c)', '9.60', { '(b)': '12.0' }).score).toBe(0);
    expect(keyText(part(inst, '(c)'))).toMatch(/L = v\\Delta t_0\$: allow ECF from \(b\)/);
  });

  it('Lorentz events: −1.50 years in (b) and 4.75 ly in (c) give (−1.50)² − (4.75)² = −20.3125 ly² in (d)', () => {
    const { t, inst } = at('ibp-a5-lorentz-events');
    expect(inst.results.s2).toBe(-21);
    for (const answer of ['-20.3125', '-20.3']) {
      const ft = grade(t, inst, '(d)', answer, { '(b)': '-1.50', '(c)': '4.75' });
      expect(ft.score, answer).toBe(2);
      expect(ft.ecf, answer).toBe(true);
    }
    // The direct method is kept.
    expect(grade(t, inst, '(d)', '-21').score).toBe(2);
    expect(keyText(part(inst, '(d)'))).toMatch(/allow ECF from \(b\) and \(c\)/);
  });
});

describe('A4–A6: explanations that hold for every version', () => {
  it("Lorentz events (b): the four versions with t' = t do not say the times differ", () => {
    const t = q('ibp-a5-lorentz-events');
    const versions = allowed(t);
    expect(versions.length).toBe(410);
    const equal = versions.filter((p) => Math.abs(buildInstance(t, p).results.tExact - Number(p.dt)) < 1e-9);
    expect(equal).toEqual([
      { dx: 2, dt: 4, v: 0.8 },
      { dx: 2, dt: 6, v: 0.6 },
      { dx: 2.5, dt: 5, v: 0.8 },
      { dx: 3, dt: 6, v: 0.8 },
    ]);
    for (const p of versions) {
      const text = solutionText(part(buildInstance(t, p), '(b)'));
      const same = equal.includes(p);
      expect(/happens to be the same in both frames/.test(text), JSON.stringify(p)).toBe(same);
      expect(/is different from the time in the frame of the Earth/.test(text), JSON.stringify(p)).toBe(!same && buildInstance(t, p).results.tExact > 0);
    }
  });

  it('terminal speed: no terminal speed is claimed for spheres falling freely', () => {
    const text = solutionText(part(at('ibp-a2-terminal-speed-ratio-mcq').inst, ''));
    expect(text).not.toMatch(/fell freely|falling freely/);
    expect(text).toMatch(/an unchanged terminal speed would follow if it grew only in proportion to \$r\$, like the drag\./);
  });

  it('air resistance: the accelerations compare while the ball is moving; at the top |a| = g', () => {
    const text = solutionText(part(at('ibp-a1-air-resistance-up-down-mcq').inst, ''));
    expect(text).toMatch(/so while the ball is moving the magnitude of the acceleration is greater than \$g\$/);
    expect(text).toMatch(/so while the ball is moving the magnitude of the acceleration is less than \$g\$/);
    expect(text).toMatch(/momentarily at rest, there is no air resistance and the acceleration is exactly \$g\$/);
    expect(text).not.toMatch(/all the way/);
  });
});
