import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { tex } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  T: number;
  A1: number;
}

const A0 = 8; // cm

/**
 * A damped oscillation released from rest: x = A₀ e^(−γt) (cos ωt + (γ/ω) sin ωt), with
 * e^(−γT) = r = A₁/A₀. Its velocity is zero exactly at t = 0, T/2, T, …, where x = ±A₀ r^(t/T),
 * so the turning points read from the graph are real turning points (A₀ r^(t/T) cos ωt alone
 * would still be moving at t = T).
 */
const displacement = (p: P, t: number) => {
  const r = p.A1 / A0;
  const g = -Math.log(r) / p.T; // γ
  const w = (2 * Math.PI) / p.T; // ω
  return A0 * Math.exp(-g * t) * (Math.cos(w * t) + (g / w) * Math.sin(w * t));
};

const figure = (p: P): GraphSpec => {
  const n = 192;
  return {
    x: { label: 't / s', min: 0, max: 4 * p.T, major: p.T / 2, minor: p.T / 4 },
    y: { label: 'x / cm', min: -8, max: 8, major: 2, minor: 1 },
    series: [{ points: Array.from({ length: n + 1 }, (_, i) => {
      const t = (4 * p.T * i) / n;
      return [Number(t.toFixed(4)), Number(displacement(p, t).toFixed(4))] as [number, number];
    }) }],
  };
};

export default defineQuestion({
  id: 'ibp-c4-diving-board',
  version: 1,
  title: 'A vibrating diving board: damping and energy',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.5'],
  uses: ['ibp.C.1.2', 'ibp.C.1.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    T: { choices: [0.4, 0.5, 0.6, 0.8], base: 0.5, dp: 1 },
    A1: { choices: [4, 5, 6], base: 6 },
  },

  compute: (p, c) => {
    const f = 1 / p.T;
    const kept = (c.carry(p.A1, 'A1', 3) / A0) ** 2;
    const lost = 100 * (1 - kept);
    return { T: p.T, f, A1: p.A1, kept, lost };
  },

  stem: () =>
    'After a diver jumps off, the end of the diving board vibrates up and down. The graph shows how the vertical displacement $x$ of the end of the board varies with time $t$.',
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the period of the oscillation.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 's', positive: true },
      solution: ({ d }) => [{ text: `Successive maxima are $T = ${d.T}$ s apart. Damping hardly changes the period.` }],
      markscheme: ({ d }) => [{ mark: `$T = ${d.T}$ s` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ d }) => `State the displacement of the end of the board at $t = ${d.T}$ s, one period after the start.`,
      response: { kind: 'numeric', answer: 'A1', symbol: 'x', unit: 'cm', positive: true },
      solution: ({ d }) => [{ text: `At $t = ${d.T}$ s the board is momentarily at rest at the top of its second oscillation, $x = ${d.A1}$ cm, down from ${A0} cm at the start.` }],
      markscheme: ({ d }) => [{ mark: `$x = ${d.A1}$ cm` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the percentage of the board’s oscillation energy that is lost during the first oscillation.',
      response: { kind: 'numeric', answer: 'lost', symbol: '\\text{energy lost}', unit: '%', positive: true },
      solution: ({ d, r }) => [
        { text: 'The energy of an oscillator is proportional to the square of its amplitude, so the fraction of the energy that remains is', math: tex`\left(\frac{${d.A1}}{${A0}}\right)^2 = ${fmtA(r.kept)}` },
        { text: `So ${fmtA(r.lost)} % of the energy is lost in the first oscillation (to the air and to the board itself, as internal energy).` },
      ],
      markscheme: ({ r }) => [{ mark: '$E \\propto x_0^2$' }, { mark: `${fmtA(r.lost)} %` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'What kind of damping does the graph show?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [
          { text: 'Light damping: it oscillates many times while the amplitude gradually decreases.', correct: true },
          { text: 'Critical damping: it returns to equilibrium in the shortest time without oscillating.' },
          { text: 'Heavy damping: it returns slowly to equilibrium without oscillating.' },
          { text: 'No damping: the amplitude stays the same.' },
        ],
      },
      solution: () => [{ text: 'The board keeps oscillating, with each maximum a fixed fraction of the one before: light (under-) damping.' }],
      markscheme: () => [{ note: 'Light damping.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Engineers want a car’s suspension to return to its equilibrium position quickly after a bump, without bouncing. Which damping should they choose?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'Light damping' }, { text: 'Critical damping', correct: true }, { text: 'Heavy damping' }, { text: 'No damping' }],
      },
      solution: () => [{ text: 'Critical damping brings the system back to equilibrium in the shortest possible time without overshooting. Light damping would let the car bounce; heavy damping would make it slow to recover (and transmit bumps to the passengers).' }],
      markscheme: () => [{ note: 'Critical damping.' }],
    },
  ],
});
