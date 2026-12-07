import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-pulley-wheel',
  version: 1,
  title: 'A falling mass turns a heavy pulley wheel',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.5', 'ibp.A.4.4', 'ibp.A.4.3'],
  uses: ['ibp.A.2.1', 'ibp.A.2.3', 'ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    M: { min: 1, max: 4, step: 0.1, base: 2, dp: 1 },
    R: { min: 0.1, max: 0.25, step: 0.01, base: 0.15, dp: 2 },
    m: { min: 0.2, max: 2, step: 0.1, base: 0.5, dp: 1 },
    h: { min: 0.5, max: 2, step: 0.1, base: 1, dp: 1 },
  },
  // The wheel clearly slows the fall: the acceleration is 20% to 80% of g.
  constraint: (p) => {
    const f = p.m / (p.m + p.M / 2);
    return f >= 0.2 && f <= 0.8;
  },

  compute: (p, c) => {
    const g = c.g;
    const I = 0.5 * p.M * p.R ** 2;
    const k = c.carry(c.carry(I, 'I') / p.R ** 2, undefined, 3);
    const a = (p.m * g) / (p.m + k);
    const T = p.m * (g - c.carry(a, 'a', 3));
    const v = Math.sqrt(2 * c.carry(a, 'a') * p.h);
    // Or by energy: mgh = ½mv² + ½Iω² with ω = v/R.
    const v__energy = Math.sqrt((2 * p.m * g * p.h) / (p.m + c.carry(I, 'I') / p.R ** 2));
    const w = c.carry(v, 'v') / p.R;
    return { I, k, a, T, v, v__energy, w };
  },

  stem: ({ d }) =>
    `A pulley wheel is a uniform disc of mass ${Q(d.M, 'kg')} and radius ${Q(d.R, 'm')}, free to turn about a fixed horizontal axle through its centre. A light string is wound around the rim of the wheel and a mass of ${Q(d.m, 'kg')} hangs from its free end. The mass is released from rest and falls, turning the wheel. The string does not slip, and friction at the axle is negligible. The moment of inertia of a uniform disc about its axis is $\\tfrac{1}{2}MR^2$.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the moment of inertia of the wheel.',
      response: { kind: 'numeric', answer: 'I', symbol: 'I', unit: 'kg m2', positive: true },
      solution: ({ d, r }) => [{ math: tex`I = \tfrac{1}{2}MR^2 = \tfrac{1}{2} \times ${d.M} \times ${d.R}^2 = ${fmtA(r.I)}\ ${u('kg m2')}` }],
      markscheme: ({ r }) => [{ mark: tex`$I = ${fmtA(r.I)}\ ${u('kg m2')}$` }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'Calculate the acceleration of the falling mass.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Apply Newton’s second law to the falling mass, and Newton’s second law for rotation to the wheel. The string does not slip, so the rim moves with the string: $a = \\alpha R$.',
          math: tex`mg - T = ma, \qquad TR = I\alpha = \frac{Ia}{R} \quad\Rightarrow\quad T = \frac{I}{R^2}\,a`,
        },
        {
          text: 'Add the two equations to remove $T$. The wheel behaves like an extra mass $I/R^2$ that has to be accelerated.',
          math: tex`\frac{I}{R^2} = \frac{${fmtW(r.I)}}{${d.R}^2} = ${fmtW(r.k)}\ ${u('kg')}, \qquad a = \frac{mg}{m + I/R^2} = \frac{${d.m} \times ${g}}{${d.m} + ${fmtW(r.k)}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Use of $mg - T = ma$ for the mass' },
        { mark: 'Use of $TR = I\\alpha$ with $\\alpha = a/R$ for the wheel' },
        { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the tension in the string.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Use the equation for the falling mass. The tension is less than its weight, because it accelerates downwards.',
          math: tex`T = m(g - a) = ${d.m} \times (${g} - ${fmtW(r.a)}) = ${fmtA(r.T)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `Calculate the speed of the mass after it has fallen ${Q(d.h, 'm')}.`,
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The acceleration is uniform and the mass starts from rest.',
          math: tex`v = \sqrt{2ah} = \sqrt{2 \times ${fmtW(r.a)} \times ${d.h}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: 'Check with energy: the gravitational potential energy lost becomes the kinetic energy of the mass and the rotational kinetic energy of the wheel, $mgh = \\tfrac{1}{2}mv^2 + \\tfrac{1}{2}I\\omega^2$ with $\\omega = v/R$.',
          math: tex`v = \sqrt{\frac{2mgh}{m + I/R^2}} = \sqrt{\frac{2 \times ${d.m} \times ${g} \times ${d.h}}{${d.m} + ${fmtW(r.k)}}} = ${fmtA(r.v__energy)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Calculate the angular speed of the wheel at this moment.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = \frac{v}{R} = \frac{${fmtW(r.v)}}{${d.R}} = ${fmtA(r.w)}\ ${u('rad s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (d).' }],
    },
  ],
});
