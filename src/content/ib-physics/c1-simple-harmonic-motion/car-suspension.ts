import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c1-car-suspension',
  version: 1,
  title: 'A car bouncing on its suspension: a mass–spring oscillator',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.3', 'ibp.C.1.2', 'ibp.C.1.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    m: { choices: [250, 300, 350, 400], base: 300 },
    k: { choices: [20, 25, 30, 40], base: 25 },
    A: { choices: [2, 3, 4, 5], base: 3 },
  },

  compute: (p, c) => {
    const T = 2 * Math.PI * Math.sqrt(p.m / (p.k * 1e3));
    const Tc = c.carry(T, 'T', 3);
    const f = 1 / Tc;
    const amax = ((2 * Math.PI) / Tc) ** 2 * (p.A / 100);
    return { T, f, amax };
  },

  stem: ({ d }) =>
    `One corner of a car rests on a spring of spring constant ${Q(d.k, 'kN m-1')}. The mass supported by this spring is ${Q(d.m, 'kg')}. After the car goes over a bump, this corner of the car oscillates vertically with an amplitude of ${Q(d.A, 'cm')}. Ignore damping.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the period of the oscillations.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 's', positive: true },
      solution: ({ d, r }) => [{ math: tex`T = 2\pi\sqrt{\frac{m}{k}} = 2\pi\sqrt{\frac{${d.m}}{${d.k} \times 10^{3}}} = ${fmtA(r.T)}\ ${u('s')}` }],
      markscheme: ({ r }) => [{ mark: 'Spring constant in N m⁻¹' }, { mark: tex`$T = ${fmtA(r.T)}\ ${u('s')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the oscillations.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [{ math: tex`f = \frac{1}{T} = \frac{1}{${fmtW(r.T)}} = ${fmtA(r.f)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'The motion is simple harmonic, $a = -\\omega^2x$. Calculate the greatest magnitude of the acceleration of this corner of the car.',
      response: { kind: 'numeric', answer: 'amax', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        { text: 'The size of the acceleration is greatest at the largest displacement, the amplitude:', math: tex`a = \omega^2x_0 = \left(\frac{2\pi}{${fmtW(r.T)}}\right)^2 \times ${Number(d.A) / 100} = ${fmtA(r.amax)}\ ${u('m s-2')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\omega = 2\\pi/T$; greatest at $x = x_0$' }, { mark: tex`$a = ${fmtA(r.amax)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'After a bigger bump, the car oscillates with twice the amplitude. What happens to the period?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'It halves.' }, { text: 'It stays the same.', correct: true }, { text: 'It doubles.' }, { text: 'It becomes four times as long.' }],
      },
      solution: () => [{ text: 'Simple harmonic oscillations are isochronous: the period depends only on $m$ and $k$, not on the amplitude.' }],
      markscheme: () => [{ note: 'Unchanged (isochronous).' }],
    },
  ],
});
