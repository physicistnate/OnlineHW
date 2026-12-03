import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c2-tsunami',
  version: 1,
  title: 'A tsunami crossing the ocean and reaching the coast',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.2', 'ibp.C.2.1'],
  uses: ['ibp.C.3.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    h: { choices: [3000, 4000, 5000], base: 4000 },
    T: { choices: [10, 15, 20], base: 15 },
    D: { choices: [1500, 3000, 6000], base: 3000 },
    h2: { choices: [10, 20, 40], base: 10 },
  },

  compute: (p, c) => {
    const v = Math.sqrt(c.g * p.h);
    const vc = c.carry(v, 'v', 3);
    const lam = (vc * p.T * 60) / 1000; // km
    const t = (p.D * 1000) / vc / 3600; // hours
    const v2 = Math.sqrt(c.g * p.h2);
    const lam2 = (c.carry(v2, undefined, 3) * p.T * 60) / 1000; // km
    return { v, lam, t, v2, lam2 };
  },

  stem: ({ d }) =>
    `An undersea earthquake starts a tsunami. Out in the ocean, where the water is ${Q(d.h, 'm')} deep, the waves have a period of ${d.T} minutes. When the depth $h$ of water is much less than the wavelength, the speed of water waves is $v = \\sqrt{gh}$.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of the tsunami in the open ocean.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`v = \sqrt{gh} = \sqrt{${g} \times ${d.h}} = ${fmtA(r.v)}\ ${u('m s-1')}` }, { text: 'That is about as fast as an airliner.' }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the wavelength of the tsunami in the open ocean, in km.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'km', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{v}{f} = vT = ${fmtW(r.v)} \times (${d.T} \times 60) = ${fmtW(r.lam * 1000)}\ \mathrm{m} = ${fmtA(r.lam)}\ ${u('km')}` }],
      markscheme: ({ r }) => [{ mark: 'Period in seconds; $\\lambda = vT$' }, { mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('km')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ d }) => `Calculate the time the tsunami takes to cross ${Q(d.D, 'km')} of ocean, in hours.`,
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 'h', positive: true },
      solution: ({ d, r }) => [{ math: tex`t = \frac{d}{v} = \frac{${d.D} \times 10^{3}}{${fmtW(r.v)}} = ${fmtW(r.t * 3600)}\ \mathrm{s} = ${fmtA(r.t)}\ ${u('h')}` }],
      markscheme: ({ r }) => [{ mark: tex`$t = ${fmtA(r.t)}\ ${u('h')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `Near the coast the water is ${Q(d.h2, 'm')} deep. Calculate the wavelength of the tsunami there, in km.`,
      response: { kind: 'numeric', answer: 'lam2', symbol: '\\lambda', unit: 'km', positive: true },
      solution: ({ d, r, g }) => [
        { text: 'The period (and frequency) of the waves is fixed by the source, so it does not change; only the speed changes.', math: tex`v = \sqrt{${g} \times ${d.h2}} = ${fmtW(r.v2)}\ ${u('m s-1')}` },
        { math: tex`\lambda = vT = ${fmtW(r.v2)} \times (${d.T} \times 60) = ${fmtW(r.lam2 * 1000)}\ \mathrm{m} = ${fmtA(r.lam2)}\ ${u('km')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Same period; new speed' }, { mark: tex`$\lambda = ${fmtA(r.lam2)}\ ${u('km')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Far out at sea, a ship hardly notices the tsunami passing. Which row describes the changes as the tsunami moves into shallow water?',
      response: {
        kind: 'mcq',
        columns: ['Frequency', 'Wavelength', 'Amplitude'],
        options: () => [
          { cells: ['unchanged', 'decreases', 'increases'], correct: true },
          { cells: ['decreases', 'decreases', 'unchanged'] },
          { cells: ['unchanged', 'increases', 'increases'] },
          { cells: ['increases', 'decreases', 'decreases'] },
        ],
      },
      solution: () => [{ text: 'The frequency is fixed by the source. The wave slows down, so its wavelength shrinks. The energy it carries is squeezed into a shorter, slower wave, so its amplitude grows from well under a metre in the ocean to several metres or more at the coast: the wave transfers a huge amount of energy, even though the water itself does not travel across the ocean.' }],
      markscheme: () => [{ note: 'Frequency unchanged; wavelength decreases; amplitude increases.' }],
    },
  ],
});
