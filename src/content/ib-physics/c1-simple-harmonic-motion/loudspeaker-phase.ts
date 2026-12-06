import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Phase constants: value (rad) and how the question writes them. */
const PHASES: Record<string, { v: number; tex: string }> = {
  zero: { v: 0, tex: '0' },
  sixth: { v: Math.PI / 6, tex: '\\frac{\\pi}{6}' },
  third: { v: Math.PI / 3, tex: '\\frac{\\pi}{3}' },
  half: { v: Math.PI / 2, tex: '\\frac{\\pi}{2}' },
};

interface P {
  x0: number;
  f: number;
  phi: string;
  t1: number;
}

/** ωt + φ at t₁ (t₁ in ms). */
const phase = (p: P) => 2 * Math.PI * p.f * (p.t1 / 1000) + PHASES[p.phi].v;

export default defineQuestion({
  id: 'ibp-c1-loudspeaker-phase',
  version: 1,
  title: 'A loudspeaker cone: amplitude, angular frequency and phase',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.6', 'ibp.C.1.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    x0: { choices: [0.5, 1, 2], base: 1, dp: 1 },
    f: { choices: [50, 100, 200, 250], base: 100 },
    phi: { choices: Object.keys(PHASES), base: 'sixth' },
    t1: { choices: [1, 2, 3], base: 2 },
  },
  // Clear values for the displacement and the velocity at t₁ (not close to zero).
  constraint: (p) => Math.abs(Math.sin(phase(p))) >= 0.2 && Math.abs(Math.cos(phase(p))) >= 0.2,

  compute: (p, c) => {
    const w = 2 * Math.PI * p.f;
    const vmax = c.carry(w, 'w', 3) * (p.x0 / 1000);
    // The phase is worked out from 2πft + φ: rounding ω first would shift it noticeably.
    const arg = c.carry(phase(p), 'phase', 3);
    const x = p.x0 * Math.sin(arg); // mm
    const v = c.carry(vmax, 'vmax', 3) * Math.cos(arg); // m/s
    return { w, vmax, phase: phase(p), x, v };
  },

  stem: ({ p, d }) =>
    `The cone of a loudspeaker vibrates with simple harmonic motion. Its displacement $x$ from its equilibrium position is $$x = x_0\\sin(\\omega t + \\varphi)$$ with amplitude $x_0 = ${d.x0}$ mm, frequency ${Q(d.f, 'Hz')} and phase constant $\\varphi = ${PHASES[p.phi].tex}$.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the angular frequency of the cone.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = 2\pi f = 2\pi \times ${d.f} = ${fmtA(r.w)}\ ${u('rad s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the greatest speed of the cone.',
      response: { kind: 'numeric', answer: 'vmax', symbol: 'v_{\\max}', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`v_{\max} = \omega x_0 = ${fmtW(r.w)} \times ${Number(d.x0) / 1000} = ${fmtA(r.vmax)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v_{\max} = ${fmtA(r.vmax)}\ ${u('m s-1')}$ (amplitude in metres)` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `Calculate the displacement of the cone at $t = ${d.t1}$ ms, in mm.`,
      response: { kind: 'numeric', answer: 'x', symbol: 'x', unit: 'mm' },
      solution: ({ p, d, r }) => [
        { text: 'With the calculator in radians, the phase at this time is', math: tex`\omega t + \varphi = 2\pi f t + \varphi = 2\pi \times ${d.f} \times ${d.t1} \times 10^{-3}${p.phi === 'zero' ? '' : ` + ${PHASES[p.phi].tex}`} = ${fmtW(r.phase)}\ \mathrm{rad}` },
        { math: tex`x = x_0\sin(\omega t + \varphi) = ${d.x0} \times \sin(${fmtW(r.phase)}) = ${fmtA(r.x)}\ ${u('mm')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Phase worked out in radians' }, { mark: tex`$x = ${fmtA(r.x)}\ ${u('mm')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `Calculate the velocity of the cone at $t = ${d.t1}$ ms.`,
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1' },
      solution: ({ r }) => [
        { text: 'Differentiating $x = x_0\\sin(\\omega t + \\varphi)$ gives $v = \\omega x_0\\cos(\\omega t + \\varphi) = v_{\\max}\\cos(\\omega t + \\varphi)$:', math: tex`v = ${fmtW(r.vmax)} \times \cos(${fmtW(r.phase)}) = ${fmtA(r.v)}\ ${u('m s-1')}` },
        { text: r.v < 0 ? 'The negative sign means the cone is moving in the negative direction at this instant.' : 'The positive sign means the cone is moving in the positive direction at this instant.' },
      ],
      markscheme: ({ r }) => [{ mark: '$v = \\omega x_0\\cos(\\omega t + \\varphi)$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$ (the sign gives the direction)` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'What does the phase constant $\\varphi$ tell you?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Where in its cycle the cone is at $t = 0$: its displacement then is $x_0\\sin\\varphi$.', correct: true },
          { text: 'How large the oscillation is.' },
          { text: 'How many oscillations the cone makes each second.' },
          { text: 'The time the cone takes to reach its greatest displacement.' },
        ],
      },
      solution: () => [{ text: 'The amplitude sets the size of the oscillation and $\\omega$ how fast it repeats; the phase constant only shifts the start of the cycle. Two oscillators with the same $x_0$ and $\\omega$ but different $\\varphi$ are out of step.' }],
      markscheme: () => [{ note: 'The starting point in the cycle (x = x₀ sin φ at t = 0).' }],
    },
  ],
});
