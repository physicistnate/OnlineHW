import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  m: number;
  ET: number;
  x0: number;
}

/** Potential energy (mJ) against displacement (cm) over the oscillation, −x₀ to x₀. */
const figure = (p: P): GraphSpec => ({
  x: { label: 'x / cm', min: -10, max: 10, major: 2, minor: 1 },
  y: { label: 'Eₚ / mJ', min: 0, max: 100, major: 20, minor: 5 },
  series: [
    {
      points: Array.from({ length: 81 }, (_, i) => {
        const x = -p.x0 + (2 * p.x0 * i) / 80;
        return [Number(x.toFixed(4)), Number(((p.ET * x * x) / (p.x0 * p.x0)).toFixed(4))] as [number, number];
      }),
    },
  ],
});

const axes = (): GraphSpec => ({
  x: { label: 'x / cm', min: -10, max: 10, major: 2, minor: 1 },
  y: { label: 'Eₖ / mJ', min: 0, max: 100, major: 20, minor: 5 },
});

/** Kinetic energy at −x₀, −x₀/2, 0, x₀/2 and x₀: 0, ¾E_T, E_T, ¾E_T, 0. */
const points = (p: P): [number, number][] => [
  [-p.x0, 0],
  [-p.x0 / 2, 0.75 * p.ET],
  [0, p.ET],
  [p.x0 / 2, 0.75 * p.ET],
  [p.x0, 0],
];

export default defineQuestion({
  id: 'ibp-c1-energy-harvester',
  version: 1,
  title: 'Energy in simple harmonic motion: a vibration energy harvester',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.7', 'ibp.C.1.6', 'ibp.C.1.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    m: { choices: [0.2, 0.4, 0.5, 0.8], base: 0.5, dp: 1 },
    ET: { choices: [40, 60, 80], base: 60 },
    x0: { choices: [4, 6, 8], base: 6 },
  },

  compute: (p, c) => {
    const ET = c.carry(p.ET, 'ET', 3) / 1000; // J
    const x0 = p.x0 / 100; // m
    const w = Math.sqrt((2 * ET) / (p.m * x0 * x0));
    const wc = c.carry(w, 'w', 3);
    // Speed at half the amplitude: from v = ω√(x₀² − x²) …
    const v = wc * Math.sqrt(x0 * x0 - (x0 / 2) ** 2);
    // … or from the kinetic energy, ¾ of the total there.
    const v__energy = Math.sqrt((2 * 0.75 * ET) / p.m);
    return { ET: p.ET, w, v, v__energy };
  },

  stem: ({ d }) =>
    `A vibration energy harvester turns the vibrations of a machine into electrical energy. Inside it, a mass of ${Q(d.m, 'kg')} oscillates horizontally on a spring with simple harmonic motion. The graph shows how the elastic potential energy $E_\\mathrm{p}$ of the oscillator varies with the displacement $x$ of the mass during one oscillation. Ignore energy losses.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the total energy of the oscillator, in mJ.',
      response: { kind: 'numeric', answer: 'ET', symbol: 'E_\\mathrm{T}', unit: 'mJ', positive: true },
      solution: ({ d }) => [{ text: `At the ends of the oscillation, $x = \\pm${d.x0}$ cm, the mass stops: all the energy is potential. So $E_\\mathrm{T} = ${d.ET}$ mJ, the greatest value of $E_\\mathrm{p}$ on the graph.` }],
      markscheme: ({ d }) => [{ mark: `$E_\\mathrm{T} = ${d.ET}$ mJ` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the angular frequency of the oscillation.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The amplitude is read from the graph where the curve ends.', math: tex`E_\mathrm{T} = \tfrac{1}{2}m\omega^2x_0^2 \;\Rightarrow\; \omega = \sqrt{\frac{2E_\mathrm{T}}{mx_0^2}} = \sqrt{\frac{2 \times ${Number(d.ET) / 1000}}{${d.m} \times ${Number(d.x0) / 100}^2}} = ${fmtA(r.w)}\ ${u('rad s-1')}` },
      ],
      markscheme: ({ d, r }) => [{ mark: `$x_0 = ${Number(d.x0) / 100}$ m read and $E_\\mathrm{T}$ in J` }, { mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the speed of the mass when its displacement is half the amplitude.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`v = \omega\sqrt{x_0^2 - x^2} = ${fmtW(r.w)} \times \sqrt{${Number(d.x0) / 100}^2 - ${Number(d.x0) / 200}^2} = ${fmtA(r.v)}\ ${u('m s-1')}` },
        { text: 'Or: at $x = x_0/2$ the potential energy is a quarter of the total, so the kinetic energy is three quarters of it:', math: tex`v = \sqrt{\frac{2 \times 0.75 \times ${Number(d.ET) / 1000}}{${d.m}}} = ${fmtA(r.v__energy)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$v = \\omega\\sqrt{x_0^2 - x^2}$ or $E_\\mathrm{k} = \\tfrac{3}{4}E_\\mathrm{T}$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 3,
      prompt: ({ d }) => `On the axes, draw the graph of the kinetic energy $E_\\mathrm{k}$ of the mass against its displacement $x$. Plot $E_\\mathrm{k}$ at $x = -${d.x0}$, $-${Number(d.x0) / 2}$, $0$, $${Number(d.x0) / 2}$ and $${d.x0}$ cm.`,
      response: { kind: 'graph', axes: () => axes(), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p, d }) => [
        { text: `The kinetic energy is $E_\\mathrm{k} = E_\\mathrm{T} - E_\\mathrm{p} = \\tfrac{1}{2}m\\omega^2(x_0^2 - x^2)$: zero at $x = \\pm${d.x0}$ cm, the full ${d.ET} mJ at $x = 0$, and $\\tfrac{3}{4}$ of it, ${0.75 * p.ET} mJ, at half the amplitude. The curve is the potential-energy curve turned upside down.`, graph: { ...axes(), series: [{ points: figure(p).series![0].points.map(([x, y]) => [x, Number((p.ET - y).toFixed(4))] as [number, number]) }, { points: points(p), markersOnly: true }] } },
      ],
      markscheme: ({ p, d }) => [
        { mark: `$E_\\mathrm{k} = 0$ at $x = \\pm${d.x0}$ cm` },
        { mark: `$E_\\mathrm{k} = ${d.ET}$ mJ at $x = 0$` },
        { mark: `$E_\\mathrm{k} = ${0.75 * p.ET}$ mJ at $x = \\pm${Number(d.x0) / 2}$ cm` },
        { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'At which displacement are the kinetic energy and the potential energy equal?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [
          { text: '$x = \\pm\\dfrac{x_0}{4}$' },
          { text: '$x = \\pm\\dfrac{x_0}{2}$' },
          { text: '$x = \\pm\\dfrac{x_0}{\\sqrt{2}}$', correct: true },
          { text: '$x = \\pm\\dfrac{3x_0}{4}$' },
        ],
      },
      solution: () => [{ text: 'Each is half the total: $\\tfrac{1}{2}m\\omega^2x^2 = \\tfrac{1}{2}\\left(\\tfrac{1}{2}m\\omega^2x_0^2\\right)$, so $x^2 = x_0^2/2$ and $x = \\pm x_0/\\sqrt{2} \\approx \\pm 0.71x_0$. At half the amplitude the kinetic energy is still three times the potential energy.' }],
      markscheme: () => [{ note: 'x = ±x₀/√2' }],
    },
  ],
});
