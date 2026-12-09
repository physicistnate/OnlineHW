import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-model-rocket',
  version: 1,
  title: 'A model rocket: powered flight, then free flight',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    a: { min: 10, max: 40, step: 2, base: 20 },
    T: { min: 1.5, max: 4, step: 0.5, base: 2.5, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const v1 = p.a * p.T;
    const h1 = 0.5 * p.a * p.T ** 2;
    // After the motor stops the rocket decelerates at g; it rises a further v1²/2g.
    const extra = c.carry(c.carry(v1, 'v1', 3) ** 2 / (2 * g));
    const H = c.carry(h1, 'h1') + extra;
    const tFall = Math.sqrt((2 * c.carry(H, 'H')) / g);
    return { v1, h1, extra, H, tFall };
  },

  stem: ({ d }) =>
    `A model rocket is launched vertically upwards from rest at ground level. Its motor gives it a constant upward acceleration of ${Q(d.a, 'm s-2')} for ${Q(d.T, 's')}. The motor then stops, and the rocket continues to move freely until it falls back to the ground. Air resistance and the change in the rocket’s mass are negligible.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of the rocket when the motor stops.',
      response: { kind: 'numeric', answer: 'v1', symbol: 'v_1', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Take upwards as positive. The rocket starts from rest, so $v = u + at$ with $u = 0$.',
          math: tex`v_1 = a\,t = ${d.a} \times ${d.T} = ${fmtA(r.v1)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v_1 = ${fmtA(r.v1)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the height of the rocket when the motor stops.',
      response: { kind: 'numeric', answer: 'h1', symbol: 'h_1', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Use $s = ut + \\tfrac{1}{2}at^2$ with $u = 0$.',
          math: tex`h_1 = \tfrac{1}{2} \times ${d.a} \times ${d.T}^2 = ${fmtA(r.h1)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$h_1 = ${fmtA(r.h1)}\ ${u('m')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the maximum height reached by the rocket.',
      response: { kind: 'numeric', answer: 'H', symbol: 'H', unit: 'm', positive: true },
      solution: ({ r, g }) => [
        {
          text: `After the motor stops, the only force on the rocket is its weight, so it decelerates at ${Q(g, 'm s-2')}. It keeps rising until its velocity is zero. Use $v^2 = u^2 + 2as$ with $v = 0$ and $a = -g$.`,
          math: tex`0 = ${fmtW(r.v1)}^2 - 2 \times ${g} \times s \quad\Rightarrow\quad s = \frac{${fmtW(r.v1)}^2}{2 \times ${g}} = ${fmtW(r.extra)}\ ${u('m')}`,
        },
        {
          text: 'Add the height gained while the motor was working.',
          math: tex`H = ${fmtW(r.h1)} + ${fmtW(r.extra)} = ${fmtA(r.H)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Extra height after the motor stops $= v_1^{\\,2}/2g$' },
        { mark: tex`$H = ${fmtA(r.H)}\ ${u('m')}$` },
        { note: 'Allow ECF from (a) and (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the time taken for the rocket to fall from its maximum height back to the ground.',
      response: { kind: 'numeric', answer: 'tFall', symbol: 't', unit: 's', positive: true },
      solution: ({ r, g }) => [
        {
          text: 'At the maximum height the rocket is momentarily at rest. It then falls freely through $H$, so $s = \\tfrac{1}{2}gt^2$ with $u = 0$.',
          math: tex`t = \sqrt{\frac{2H}{g}} = \sqrt{\frac{2 \times ${fmtW(r.H)}}{${g}}} = ${fmtA(r.tFall)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $s = \\tfrac{1}{2}gt^2$ from rest at the maximum height' }, { mark: tex`$t = ${fmtA(r.tFall)}\ ${u('s')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
