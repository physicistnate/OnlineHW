import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

interface P {
  f: number;
  v1: number;
  df2: number;
}

const LIMIT = 100; // km/h
/** Speed of the second car, km/h, from the measured shift (kHz). */
const speed2 = (p: P) => ((IB.c * p.df2 * 1e3) / (2 * p.f * 1e9)) * 3.6;

export default defineQuestion({
  id: 'ibp-c5-speed-radar',
  version: 1,
  title: 'A police speed radar',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.2', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [24.15, 34.7], base: 24.15, dp: 2 },
    v1: { choices: [25, 30, 35], base: 30 },
    df2: { choices: [4, 5, 6, 7], base: 5, dp: 1 },
  },
  // Keep clear of the speed limit, so rounding cannot decide (c).
  constraint: (p) => Math.abs(speed2(p) - LIMIT) >= 3,

  compute: (p, c) => {
    const df1 = ((2 * p.v1) / IB.c) * p.f * 1e9 / 1e3; // kHz
    const vms = (IB.c * p.df2 * 1e3) / (2 * p.f * 1e9);
    const v2 = c.carry(vms, 'vms', 3) * 3.6; // km h⁻¹
    return { df1, vms, v2 };
  },

  stem: ({ d }) =>
    `A police radar gun sends microwaves of frequency ${Q(d.f, 'GHz')} towards cars driving straight towards it, and detects the microwaves reflected back. The reflected waves are shifted twice: once when the moving car receives them, and again when it re-emits them. So the total change in frequency is $$\\Delta f = \\frac{2v}{c}f$$ where $v$ is the speed of the car.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: ({ d }) => `Calculate the change in frequency for a car travelling at ${Q(d.v1, 'm s-1')}, in kHz.`,
      response: { kind: 'numeric', answer: 'df1', symbol: '\\Delta f', unit: 'kHz', positive: true },
      solution: ({ d, r }) => [{ math: tex`\Delta f = \frac{2v}{c}f = \frac{2 \times ${d.v1}}{3.00 \times 10^{8}} \times ${d.f} \times 10^{9} = ${fmtW(r.df1 * 1e3)}\ \mathrm{Hz} = ${fmtA(r.df1)}\ ${u('kHz')}` }],
      markscheme: ({ r }) => [{ mark: 'Frequency in Hz; factor of 2' }, { mark: tex`$\Delta f = ${fmtA(r.df1)}\ ${u('kHz')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ d }) => `For another car, the change in frequency is ${Q(d.df2, 'kHz')}. Calculate the speed of this car, in km h⁻¹.`,
      response: { kind: 'numeric', answer: 'v2', symbol: 'v', unit: 'km h-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`v = \frac{c\,\Delta f}{2f} = \frac{3.00 \times 10^{8} \times ${d.df2} \times 10^{3}}{2 \times ${d.f} \times 10^{9}} = ${fmtW(r.vms)}\ ${u('m s-1')}` },
        { text: 'There are 3600 s in an hour and 1000 m in a kilometre:', math: tex`v = \frac{${fmtW(r.vms)} \times 3600}{1000} = ${fmtA(r.v2)}\ ${u('km h-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$v = c\\,\\Delta f/2f$' }, { mark: tex`$v = ${fmtA(r.v2)}\ ${u('km h-1')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => `The speed limit is ${LIMIT} km h⁻¹. Is the second car speeding?`,
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ r }) => [
          { text: 'Yes: it is travelling faster than the limit.', correct: r.v2 > LIMIT },
          { text: 'No: it is travelling slower than the limit.', correct: r.v2 < LIMIT },
          { text: 'It cannot be told, because the radar measures only the frequency, not the speed.' },
        ],
      },
      solution: ({ r }) => [{ text: `The car's speed, ${fmtA(r.v2)} km h⁻¹, is ${r.v2 > LIMIT ? 'above' : 'below'} the limit of ${LIMIT} km h⁻¹.` }],
      markscheme: ({ r }) => [{ note: r.v2 > LIMIT ? 'Yes (above the limit).' : 'No (below the limit).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'The radar is pointed at a car that is driving away from it. How does the reflected frequency compare with the emitted frequency?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'It is lower.', correct: true }, { text: 'It is the same.' }, { text: 'It is higher.' }],
      },
      solution: () => [{ text: 'A receding reflector receives the wavefronts less often and re-emits them from further and further away, so the reflected waves have a lower frequency (and a longer wavelength).' }],
      markscheme: () => [{ note: 'Lower.' }],
    },
  ],
});
