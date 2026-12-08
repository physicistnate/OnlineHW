/**
 * Review 12 (an independent review of the Theme A additions at 285d58b and the Theme D
 * additions at c8b517a). One check for each reported counterexample, with the review's own
 * inputs: speeds of c or more, Lorentz factors below 1 and positive gravitational potentials
 * carried into later working, options that coincide at 2 s.f., explanations that hold for
 * every generated version, one sign convention for potential gradients and work, and labels
 * and laws written for magnitudes. None of the reviewed questions had reached main, so none
 * was archived; the older D.4 questions that shared the Faraday's-law wording changed only
 * in wording.
 */
import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, getQuestion } from '../src/content/registry';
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

describe('D1: the search coil asks for magnitudes', () => {
  it('(a) asks for the size of the change of flux linkage, which goes from +NBA to −NBA: 1.00e-4 Wb, not −1.00e-4 Wb', () => {
    const { t, inst } = at('ibp-d4-search-coil');
    const a = part(inst, '(a)');
    expect(a.prompt).toMatch(/magnitude of the change in the magnetic flux linkage/);
    expect(symbolOf(a)).toBe('|\\Delta(N\\Phi)|');
    expect(grade(t, inst, '(a)', '1.00e-4').score).toBe(2);
    expect(grade(t, inst, '(a)', '-1.00e-4').score).toBe(0);
    // The signed law, and the signed change with its size.
    expect(solutionText(a)).toMatch(/\\bar\{\\varepsilon\} = -\\dfrac\{\\Delta\(N\\Phi\)\}\{\\Delta t\}/);
    expect(solutionText(part(inst, '(b)'))).toMatch(/a change of \$-2NBA\$, of magnitude \$2NBA\$/);
  });

  it('(c) and (d) compare magnitudes: a second flip reverses the polarity', () => {
    const { inst } = at('ibp-d4-search-coil');
    expect(part(inst, '(c)').prompt).toMatch(/magnitude of the average emf/);
    expect(symbolOf(part(inst, '(c)'))).toBe('|\\bar{\\varepsilon}|');
    const d = part(inst, '(d)');
    expect(d.prompt).toMatch(/compares the magnitudes of the charge that flows and of the average emf/);
    expect(d.response.kind === 'mcq' ? d.response.columns : undefined).toEqual(['Magnitude of the charge', 'Magnitude of the average emf']);
    expect(solutionText(d)).toMatch(/opposite polarity/);
  });
});

describe('D2: an escape speed only from a negative potential', () => {
  it('+1.00e6 J/kg in (a) earns nothing in (b) (1414 m/s); a negative potential of the wrong size still follows through', () => {
    const { t, inst } = at('ibp-d1-escape-launch');
    expect(grade(t, inst, '(b)', '1414', { '(a)': '1.00e6' }).score).toBe(0);
    const ft = grade(t, inst, '(b)', '1414', { '(a)': '-1.00e6' });
    expect(ft.score).toBe(2);
    expect(ft.ecf).toBe(true);
  });
});

describe('D3: the Earth–Moon potential', () => {
  it('the field is minus the potential gradient, and the energy and speed to reach N are threshold values at an unstable equilibrium', () => {
    const { inst } = at('ibp-d1-earth-moon-potential');
    // Review 13 changed this from g = −ΔV/Δr: at the single point N the field is the
    // derivative, g_x = −dV/dx (a finite difference is an average over an interval).
    expect(solutionText(part(inst, '(b)'))).toMatch(/g_x = -\\dfrac\{dV\}\{dx\}/);
    const d = solutionText(part(inst, '(d)'));
    expect(d).toMatch(/unstable equilibrium, so this energy is a threshold/);
    expect(d).toMatch(/approach N ever more slowly without passing it/);
    expect(d).not.toMatch(/pulled the rest of the way/);
    expect(solutionText(part(inst, '(e)'))).toMatch(/this speed is a threshold/);
  });
});

describe('D4: equipotentials with one final-minus-initial convention', () => {
  it('E = −ΔV/Δr outwards, in the working and the key; the field does work −qΔV = +1.92e-16 J (900 V to 300 V)', () => {
    const { t, inst } = at('ibp-d2-equipotentials');
    const c = part(inst, '(c)');
    expect(solutionText(c)).toMatch(/E = -\\frac\{\\Delta V\}\{\\Delta r\} = -\\frac\{300 - 900\}/);
    expect(keyText(c)).toMatch(/\$E = -\\Delta V\/\\Delta r\$/);
    const d = part(inst, '(d)');
    expect(solutionText(d)).toMatch(/W = -q\\Delta V = -2 \\times 1\.60 \\times 10\^\{-19\} \\times \(300 - 900\)/);
    expect(grade(t, inst, '(d)', '1.92e-16').status).toBe('correct');
  });
});

describe('D5: magnetic field lines', () => {
  it('the key is that field lines have no monopole to begin or end on, not that every line closes', () => {
    const { inst } = at('ibp-d2-magnetic-field-lines-mcq');
    const p = part(inst, '');
    const correct = p.response.kind === 'mcq' ? p.response.options.find((o) => o.correct)?.text : undefined;
    expect(correct).toMatch(/do not begin or end on poles, because no isolated north or south pole exists/);
    expect(solutionText(p)).toMatch(/magnetic monopole/);
    expect(solutionText(p) + keyText(p)).not.toMatch(/every magnetic field line|are closed loops/i);
  });
});

describe('D6: the proton moves against the field', () => {
  it('it moves opposite to the field, towards B, and the field does work −eEs', () => {
    const { inst } = at('ibp-d3-proton-stopping');
    expect(inst.stem).toMatch(/towards B, in the opposite direction to the electric field/);
    expect(inst.stem).not.toMatch(/along a field line/);
    expect(solutionText(part(inst, '(c)'))).toMatch(/does work \$-eEs\$ on the proton, so the kinetic energy it loses is \$eEs\$/);
  });

  it('6.0e5 m/s against 2000 V stops 94% of the way to B: "before" B, not "well before"', () => {
    const { inst } = at('ibp-d3-proton-stopping', { v: 6.0, V: 2000 });
    const text = solutionText(part(inst, '(c)'));
    expect(text).not.toMatch(/well before/);
    expect(text).toMatch(/stops before it reaches B, about 94% of the way across the gap/);
  });

  it('in every version the proton stops before B', () => {
    const t = q('ibp-d3-proton-stopping');
    for (const p of allowed(t)) expect(buildInstance(t, p).results.s, JSON.stringify(p)).toBeLessThan(10 * Number(p.D));
  });
});

describe('D7–D8: claims the data do not support', () => {
  it('eddy brake: no claim that a lighter plate loses energy just as fast', () => {
    const { inst } = at('ibp-d4-eddy-brake-mcq');
    const text = solutionText(part(inst, ''));
    expect(text).not.toMatch(/just as fast|smaller force/);
    expect(text).toMatch(/much smaller eddy currents, not from the mass/);
  });

  it('black-hole star (b): an enclosed mass, consistent with the black hole identified by other observations', () => {
    const { inst } = at('ibp-d1-black-hole-star');
    const text = solutionText(part(inst, '(b)'));
    expect(text).not.toMatch(/only a black hole/);
    expect(text).toMatch(/mass enclosed by the orbit of the star/);
    expect(text).toMatch(/identified by other observations/);
  });
});

describe('D9: the dust particle, for the ratio generated', () => {
  it('10 kV across 10 cm, 50 electrons and 8.0e-14 kg give F/W = 1.02: not "much larger"', () => {
    const { inst } = at('ibp-d2-plates-dust', { V: 10, d: 10, n: 50, m: 8.0 });
    const p = part(inst, '(d)');
    expect(keyText(p)).toMatch(/Ratio \$= 1\.02\$/);
    expect(solutionText(p)).not.toMatch(/much larger/);
    expect(solutionText(p)).toMatch(/only by a small factor/);
  });

  it('every version: "much larger" only at ten times the weight or more, and nothing about reaching a plate in time', () => {
    const t = q('ibp-d2-plates-dust');
    for (const p of allowed(t)) {
      const inst = buildInstance(t, p);
      const text = solutionText(part(inst, '(d)'));
      expect(/much larger/.test(text), JSON.stringify(p)).toBe(inst.results.ratio >= 10);
      expect(text).not.toMatch(/long before|out of the smoke/);
    }
  });
});

describe('D10: three wires with equal outer currents', () => {
  it('20 A in X and Z, 2 cm and 4 cm: Y balances midway, 3 cm from X', () => {
    const t = q('ibp-d3-three-wires');
    const params = { ...baseOf(t), IX: 20, IZ: 20, a: 2, b: 4 };
    expect(t.constraint!(params as never)).toBe(true);
    const inst = buildInstance(t, params);
    expect(grade(t, inst, '(d)', '3').status).toBe('correct');
    expect(solutionText(part(inst, '(d)'))).toMatch(/equal currents, so Y is midway/);
    expect(solutionText(part(inst, '(d)'))).not.toMatch(/smaller current/);
    expect(solutionText(part(at('ibp-d3-three-wires').inst, '(d)'))).toMatch(/closer to the wire with the smaller current/);
  });
});

describe('D11: force per unit length in the scaling question', () => {
  it('f = F/L throughout: the stem, the options and the working', () => {
    const t = q('ibp-d3-parallel-wires-scaling-mcq');
    for (const params of allowed(t)) {
      const inst = buildInstance(t, params);
      const p = part(inst, '');
      expect(inst.stem).toMatch(/force per unit length on each wire has size \$f\$/);
      if (p.response.kind !== 'mcq') throw new Error('not multiple choice');
      for (const o of p.response.options) expect(o.cells![0], JSON.stringify(params)).toMatch(/f\$$/);
      expect(solutionText(p)).toMatch(/\$f = \\dfrac\{F\}\{L\} = /);
      expect(solutionText(p)).toMatch(/new force per unit length is/);
    }
  });
});

describe("D12: Faraday's law for magnitudes", () => {
  it('door: |ε| = |ΔΦ|/Δt as the flux falls to zero, and no claim about the current without a resistance', () => {
    const { t, inst } = at('ibp-d4-door-earth-field');
    const c = part(inst, '(c)');
    expect(c.prompt).toMatch(/magnitude of the average emf/);
    expect(symbolOf(c)).toBe('|\\varepsilon|');
    expect(solutionText(c)).toMatch(/\|\\varepsilon\| = \\frac\{\|\\Delta\\Phi\|\}\{\\Delta t\}/);
    expect(solutionText(c)).not.toMatch(/tiny current/);
    expect(solutionText(c)).toMatch(/resistance of the frame, which is not given/);
    expect(grade(t, inst, '(c)', String(inst.results.emf)).status).toBe('correct');
  });

  it('coil emfs: the ratio from |ε| = NA|ΔB|/Δt', () => {
    const { inst } = at('ibp-d4-coils-emf-mcq');
    expect(solutionText(part(inst, ''))).toMatch(/\|\\varepsilon\| = N\\dfrac\{\|\\Delta\\Phi\|\}\{\\Delta t\} = NA\\dfrac\{\|\\Delta B\|\}\{\\Delta t\}/);
  });

  it('no D.4 question writes an emf or a charge as NΔΦ/Δt or NΔΦ/R without the minus sign or magnitude bars', () => {
    const unsigned = [
      /(?<![|{])\\varepsilon = (?:N|NA)?\\d?frac\{\\Delta/, // ε = NΔΦ/Δt, ε = Δ(NΦ)/Δt, ε = NA ΔB/Δt
      /(?<![|{])\\varepsilon = N?\\Delta/, // ε = NΔΦ/Δt written inline
      /N\\,?\\Delta\\Phi/, // Q = NΔΦ/R, and NΔΦ as a size
    ];
    const d4 = ALL_QUESTIONS.filter((t) => t.topic === 'ibp.D.4');
    expect(d4.length).toBeGreaterThanOrEqual(15);
    for (const t of d4) {
      const inst = buildInstance(t, baseOf(t));
      for (const p of inst.parts) {
        const options = p.response.kind === 'mcq' ? p.response.options.map((o) => o.text ?? (o.cells ?? []).join(' ')).join(' ') : '';
        const all = `${p.prompt} ${options} ${solutionText(p)} ${keyText(p)}`;
        for (const re of unsigned) expect(all, `${t.id} ${p.label}`).not.toMatch(re);
      }
    }
  });
});
