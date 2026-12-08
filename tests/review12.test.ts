/**
 * Review 12 (an independent review of the Theme A additions at 285d58b and the Theme D
 * additions at c8b517a). One check for each reported counterexample, with the review's own
 * inputs: speeds of c or more and Lorentz factors below 1 carried into later working,
 * options that coincide at 2 s.f., explanations that hold for every generated version, and
 * labels for magnitudes. None of these questions had reached main, so none was archived.
 */
import { describe, expect, it } from 'vitest';
import { getQuestion } from '../src/content/registry';
import { gradePart } from '../src/engine/grading';
import { buildInstance } from '../src/engine/instance';
import { roundSig } from '../src/engine/numbers';
import type { ParamSpecs } from '../src/engine/params';
import type { AnyTemplate, PartInstance, PartResponse, QuestionInstance } from '../src/engine/types';
import { combosToCheck } from './helpers';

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
const solutionText = (p: PartInstance) => p.solution.map((s) => `${s.text ?? ''} ${s.math ?? ''}`).join(' ');
const keyText = (p: PartInstance) => p.markscheme.map((l) => ('mark' in l ? l.mark : l.note)).join(' ');
const symbolOf = (p: PartInstance) => (p.response.kind === 'numeric' ? p.response.symbol : undefined);
/** The first number shown in each option of a multiple-choice question, the correct one first. */
function optionNumbers(p: PartInstance): { correct: number; others: number[] } {
  if (p.response.kind !== 'mcq') throw new Error('not multiple choice');
  const num = (o: { text?: string; cells?: string[] }) => Number(/-?\d+(\.\d+)?/.exec(o.text ?? (o.cells ?? []).join(' '))![0]);
  const opts = p.response.options;
  return { correct: num(opts.find((o) => o.correct)!), others: opts.filter((o) => !o.correct).map(num) };
}
/**
 * The correct option, as shown, differs at 2 s.f. from every option that shows a different
 * number (a row with the same average speed differs in its other column).
 */
function separateAt2sf(p: PartInstance): boolean {
  const { correct, others } = optionNumbers(p);
  return others.filter((o) => o !== correct).every((o) => roundSig(o, 2) !== roundSig(correct, 2));
}
function allowed(t: AnyTemplate): Params[] {
  return [...combosToCheck(t.params as ParamSpecs)].filter((p) => !t.constraint || t.constraint(p as never));
}

describe('A1: velocity addition only with speeds below c', () => {
  it('1.10c in (b) earns nothing in (d) (1.05263c); a wrong speed below c still follows through', () => {
    const { t, inst } = at('ibp-a5-velocity-addition');
    expect(grade(t, inst, '(d)', '1.05263', { '(b)': '1.10' }).score).toBe(0);
    // 0.80c is wrong but possible: (0.80 + 0.3)/(1 + 0.24) = 0.887c.
    const ft = grade(t, inst, '(d)', '0.887', { '(b)': '0.80' });
    expect(ft.score).toBe(2);
    expect(ft.ecf).toBe(true);
  });

  it('the Galilean sum is never exactly c: 0.60c + 0.40c is not generated', () => {
    const t = q('ibp-a5-velocity-addition');
    expect(t.constraint!({ u: 0.6, vp: 0.4, w: 0.3 } as never)).toBe(false);
    for (const p of allowed(t)) expect(Number(p.u) + Number(p.vp), JSON.stringify(p)).toBeGreaterThan(1.001);
    const { inst } = at('ibp-a5-velocity-addition');
    expect(solutionText(part(inst, '(a)'))).toMatch(/with mass/);
  });
});

describe('A2: a Lorentz factor below 1 is not carried forward', () => {
  it('muons: γ = 0.50 then 67.34 μs earns nothing in (c); γ = 5.0 still follows through', () => {
    const { t, inst } = at('ibp-a5-muon-decay');
    expect(grade(t, inst, '(c)', '67.34', { '(a)': '0.50' }).score).toBe(0);
    // 33.67 μs / 5.0 = 6.73 μs.
    expect(grade(t, inst, '(c)', '6.73', { '(a)': '5.0' }).score).toBe(2);
  });

  it('Lorentz events: γ = 0.50 then −0.50 years earns nothing in (b); γ = 1.5 still follows through', () => {
    const { t, inst } = at('ibp-a5-lorentz-events');
    expect(grade(t, inst, '(b)', '-0.50', { '(a)': '0.50' }).score).toBe(0);
    // 1.5 × (2 − 0.6 × 5) = −1.5 years.
    expect(grade(t, inst, '(b)', '-1.5', { '(a)': '1.5' }).score).toBe(2);
  });

  it('muons (b) shows the time in seconds before converting it to μs', () => {
    const { inst } = at('ibp-a5-muon-decay');
    expect(solutionText(part(inst, '(b)'))).toMatch(/3\.367\\times 10\^\{-5\}\\ \\mathrm\{s\} = 33\.7/);
  });

  it('the interval check adds up as displayed: x = 7.0 ly, t = 1.0 y, v = 0.80c, and every version', () => {
    const check = (inst: QuestionInstance) => {
      const m = /\(ct'\)\^2 - \(x'\)\^2 = \((-?[\d.]+)\)\^2 - \((-?[\d.]+)\)\^2 = (-?[\d.]+)/.exec(solutionText(part(inst, '(d)')));
      if (!m) throw new Error('no interval check');
      const [a, b, result] = [Number(m[1]), Number(m[2]), Number(m[3])];
      // Compared at 3 s.f., or at every figure shown for an exact interval such as 16.25.
      const k = Math.max(3, m[3].replace(/^-?0*\.?0*/, '').replace('.', '').length);
      return { a, b, result: roundSig(result, k), shown: roundSig(a ** 2 - b ** 2, k) };
    };
    const base = check(at('ibp-a5-lorentz-events', { dx: 7, dt: 1, v: 0.8 }).inst);
    expect(base.result).toBe(-48);
    expect(base.shown).toBe(-48);
    const t = q('ibp-a5-lorentz-events');
    for (const p of allowed(t)) {
      const c = check(buildInstance(t, p));
      expect(c.shown, JSON.stringify(p)).toBe(c.result);
    }
  });
});

describe('A3: efficiency as a decimal fraction', () => {
  it('the water pump asks for a decimal fraction, and 0.591 is right', () => {
    const { t, inst } = at('ibp-a3-water-pump');
    expect(part(inst, '(d)').prompt).toMatch(/as a decimal fraction/);
    expect(grade(t, inst, '(d)', '0.591').status).toBe('correct');
  });
});

describe('A4–A5: explanations of the distractors', () => {
  it('terminal speed: v ∝ r would need the weight to grow with r², and an unchanged speed with r', () => {
    const { inst } = at('ibp-a2-terminal-speed-ratio-mcq');
    const text = solutionText(part(inst, ''));
    expect(text).not.toMatch(/if the weight grew only in proportion to the radius/);
    expect(text).toMatch(/cross-sectional area, \$r\^2\$/);
  });

  it('successive seconds: n times the first second just multiplies it by n', () => {
    const { inst } = at('ibp-a1-successive-seconds-mcq');
    const text = solutionText(part(inst, ''));
    expect(text).not.toMatch(/in proportion to the time/);
    expect(text).toMatch(/simply multiplies the distance in the first second by 3/);
  });
});

describe('A6: answers and explanations that hold for every version', () => {
  it('round trip at 12 km/h out and 20 km/h back: the slower ride, not the return ride, takes longer', () => {
    const { inst } = at('ibp-a1-round-trip-mcq', { v1: 12, v2: 20 });
    const text = solutionText(part(inst, ''));
    expect(text).not.toMatch(/return ride is slower/);
    expect(text).toMatch(/the slower one takes longer/);
  });

  it('round trip: 24 and 30 km/h (26.7 and 27.0, both 27) is not generated; the two averages differ at 2 s.f.', () => {
    const t = q('ibp-a1-round-trip-mcq');
    expect(t.constraint!({ v1: 24, v2: 30 } as never)).toBe(false);
    for (const p of allowed(t)) expect(separateAt2sf(part(buildInstance(t, p), '')), JSON.stringify(p)).toBe(true);
  });

  it('time to the top: 11 m/s at 70° (1.06 s and 1.12 s) is not generated; the answer differs from every option at 2 s.f.', () => {
    const t = q('ibp-a1-time-to-top-mcq');
    expect(t.constraint!({ v: 11, theta: 70 } as never)).toBe(false);
    for (const p of allowed(t)) expect(separateAt2sf(part(buildInstance(t, p), '')), JSON.stringify(p)).toBe(true);
  });
});

describe('A7–A9: labels for speeds and magnitudes', () => {
  it('Galilean train (c): the box is |u′|, and the working ends with |u′| = 45 m/s', () => {
    const { t, inst } = at('ibp-a5-galilean-train');
    const c = part(inst, '(c)');
    expect(symbolOf(c)).toBe("|u'|");
    expect(solutionText(c)).toMatch(/\|u'\| = 45/);
    expect(keyText(c)).toMatch(/\|u'\| = 45/);
    expect(grade(t, inst, '(c)', '45').status).toBe('correct');
  });

  it('springs: the question asks how far the load moves down, with the load at the midpoint of the bar', () => {
    const { inst } = at('ibp-a2-springs-mcq');
    expect(inst.stem).toMatch(/how far does the load move down/);
    expect(inst.stem).toMatch(/hangs from the midpoint of the bar/);
    expect(inst.stem).not.toMatch(/total extension/);
  });

  it('an energy lost or a decrease is written as a magnitude, |ΔE|', () => {
    for (const [id, label, sym] of [
      ['ibp-a3-regenerative-braking', '(a)', 'E_k'],
      ['ibp-a3-swing-energy', '(a)', 'E_p'],
      ['ibp-a4-rolling-ball', '(a)', 'E_p'],
    ] as const) {
      const { inst } = at(id);
      const p = part(inst, label);
      expect(symbolOf(p), id).toBe(`|\\Delta ${sym}|`);
      for (const x of inst.parts) expect(solutionText(x) + keyText(x), `${id} ${x.label}`).not.toMatch(new RegExp(`(?<!\\|)\\\\Delta ${sym}`));
    }
  });
});
