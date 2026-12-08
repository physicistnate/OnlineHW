import { defineQuestion } from '../../../engine/define';
import { exactSigFigs, fmt, fmtA, fmtW, roundSig } from '../../../engine/numbers';
import { tex, unitTex as u } from '../../../engine/units';

/**
 * The significant figures to show t' and x' with in the interval check, so that the
 * displayed squares visibly give the interval: (−7.668)² − (10.34)² is −48.1, not −48.0.
 */
function checkSf(tB: number, xB: number, s2: number): number {
  // Compared at 3 s.f., or at every figure of an exact interval such as 16.25.
  const k = Math.max(3, exactSigFigs(s2) ?? 3);
  for (let sf = 4; sf < 8; sf++) if (roundSig(roundSig(tB, sf) ** 2 - roundSig(xB, sf) ** 2, k) === roundSig(s2, k)) return sf;
  return 8;
}
/** A coordinate to `sf` significant figures, or fewer when that is exact (−1.25). */
const coord = (x: number, sf: number) => fmt(x, exactSigFigs(x, sf) ?? sf);

export default defineQuestion({
  id: 'ibp-a5-lorentz-events',
  version: 1,
  title: 'Two events seen from a passing spacecraft',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.4', 'ibp.A.5.8', 'ibp.A.5.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    dx: { min: 2, max: 8, step: 0.5, base: 5, dp: 1 },
    dt: { min: 1, max: 6, step: 0.5, base: 2, dp: 1 },
    v: { choices: [0.4, 0.5, 0.6, 0.8], base: 0.6, dp: 2 },
  },
  // Coordinates and interval clearly away from zero.
  constraint: (p) => Math.abs(p.dt - p.v * p.dx) >= 0.5 && Math.abs(p.dx - p.v * p.dt) >= 0.5 && Math.abs(p.dt ** 2 - p.dx ** 2) >= 1,

  compute: (p, c) => {
    const gamma = 1 / Math.sqrt(1 - p.v ** 2);
    // Units of years and light years, so c = 1 ly per year.
    const g = c.carry(gamma, 'gamma');
    // A Lorentz factor is never less than 1: γ = 0.50 from (a) earns nothing in (b) or (c).
    c.assume(g >= 1);
    const tB = g * (p.dt - p.v * p.dx);
    const xB = g * (p.dx - p.v * p.dt);
    const s2 = p.dt ** 2 - p.dx ** 2;
    // The spacecraft's coordinates with the exact γ, for the check that the interval is the same.
    const tExact = gamma * (p.dt - p.v * p.dx);
    const xExact = gamma * (p.dx - p.v * p.dt);
    // Or from the spacecraft's coordinates in (b) and (c), since the interval is the same in
    // every frame. Follow-through puts in the student's t' and x'; the range is built from the
    // exact coordinates, so that rounding γ to 2 s.f. (then squaring) does not widen it.
    const s2__ship = c.carry(tExact, 'tB', 3) ** 2 - c.carry(xExact, 'xB', 3) ** 2;
    return { gamma, tB, xB, s2, s2__ship, tExact, xExact, vx: p.v * p.dx, vt: p.v * p.dt };
  },

  stem: ({ d }) =>
    `In the frame of the Earth, event A happens at $x = 0$, $t = 0$, and event B happens at $x = ${d.dx}\\ \\mathrm{ly}$, $t = ${d.dt}\\ \\mathrm{years}$. A spacecraft moves at $${d.v}c$ in the positive $x$ direction relative to the Earth. Its frame has coordinates $x'$ and $t'$, and its origin passes $x = 0$ at $t = 0$, so event A is also at $x' = 0$, $t' = 0$. Use $c = 1\\ \\mathrm{ly\\,year^{-1}}$.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the Lorentz factor $\\gamma$ for the spacecraft.',
      response: { kind: 'numeric', answer: 'gamma', symbol: '\\gamma', positive: true },
      solution: ({ d, r }) => [{ math: tex`\gamma = \frac{1}{\sqrt{1 - ${d.v}^2}} = ${fmtA(r.gamma)}` }],
      markscheme: ({ r }) => [{ mark: tex`$\gamma = ${fmtA(r.gamma)}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the time coordinate $t\'$ of event B in the frame of the spacecraft.',
      response: { kind: 'numeric', answer: 'tB', symbol: "t'", unit: 'years' },
      solution: ({ d, p, r }) => [
        {
          text: 'Use the Lorentz transformation for time. With $x$ in light years, $t$ in years and $c = 1\\ \\mathrm{ly\\,year^{-1}}$, the term $vx/c^2$ is in years.',
          math: tex`t' = \gamma\left(t - \frac{vx}{c^2}\right) = ${fmtW(r.gamma)} \times (${d.dt} - ${d.v} \times ${d.dx}) = ${fmtA(r.tB)}\ ${u('years')}`,
        },
        {
          text:
            r.tB < 0
              ? 'The time coordinate is negative: in the frame of the spacecraft, event B happens before event A, although it happens after A in the frame of the Earth. The order of two events can differ between frames only when no signal could travel from one to the other (see part (d)).'
              : Math.abs(r.tExact - p.dt) < 1e-9
                ? 'The time coordinate is positive, so event B happens after event A in this frame too. For these numbers the time between the events happens to be the same in both frames.'
                : 'The time coordinate is positive, so event B happens after event A in this frame too, but the time between them is different from the time in the frame of the Earth.',
        },
      ],
      markscheme: ({ r }) => [{ mark: "Use of $t' = \\gamma(t - vx/c^2)$" }, { mark: tex`$t' = ${fmtA(r.tB)}\ ${u('years')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the position coordinate $x\'$ of event B in the frame of the spacecraft.',
      response: { kind: 'numeric', answer: 'xB', symbol: "x'", unit: 'ly' },
      solution: ({ d, r }) => [{ math: tex`x' = \gamma(x - vt) = ${fmtW(r.gamma)} \times (${d.dx} - ${d.v} \times ${d.dt}) = ${fmtA(r.xB)}\ ${u('ly')}` }],
      markscheme: ({ r }) => [{ mark: tex`$x' = ${fmtA(r.xB)}\ ${u('ly')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the space-time interval $(\\Delta s)^2$ between events A and B.',
      response: { kind: 'numeric', answer: 's2', symbol: '(\\Delta s)^2', unit: 'ly2' },
      solution: ({ d, r }) => [
        {
          text: 'The space-time interval is $(\\Delta s)^2 = (c\\Delta t)^2 - (\\Delta x)^2$. Using the coordinates in the frame of the Earth,',
          math: tex`(\Delta s)^2 = (${d.dt})^2 - (${d.dx})^2 = ${fmtA(r.s2)}\ ${u('ly2')}`,
        },
        {
          text: `The interval is the same in every inertial frame. Check with the spacecraft’s coordinates, kept to enough significant figures: $(ct')^2 - (x')^2 = (${coord(r.tExact, checkSf(r.tExact, r.xExact, r.s2))})^2 - (${coord(r.xExact, checkSf(r.tExact, r.xExact, r.s2))})^2 = ${fmtA(r.s2)}\\ ${u('ly2')}$.`,
        },
        {
          text:
            r.s2 < 0
              ? 'The interval is negative (space-like): even light could not travel from A to B, so neither event can cause the other, and observers in different frames can disagree about which happens first.'
              : 'The interval is positive (time-like): a signal slower than light could travel from A to B, and every inertial observer agrees that A happens before B.',
        },
      ],
      markscheme: ({ r }) => [
        { mark: '$(\\Delta s)^2 = (c\\Delta t)^2 - (\\Delta x)^2$' },
        { mark: tex`$(\Delta s)^2 = ${fmtA(r.s2)}\ ${u('ly2')}$` },
        { note: "Or $(ct')^2 - (x')^2$ with the coordinates from (b) and (c): allow ECF from (b) and (c)." },
      ],
    },
  ],
});
