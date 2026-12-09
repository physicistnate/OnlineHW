import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, knowns, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-balcony-throw',
  version: 1,
  title: 'A ball thrown upwards from a balcony',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.4', 'ibp.A.1.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    u: { min: 5, max: 20, step: 0.5, base: 12, dp: 1 },
    h: { min: 5, max: 30, step: 0.5, base: 15, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const rise = c.carry(p.u ** 2 / (2 * g));
    const H = p.h + rise;
    // Method 1: one equation of motion for the whole flight, s = ut + ½at² with s = −h (upwards positive).
    const t = (p.u + Math.sqrt(p.u ** 2 + 2 * g * p.h)) / g;
    // Method 2: up to the top, then down from the maximum height found in (a).
    const tUp = c.carry(p.u / g);
    const tDown = c.carry(Math.sqrt((2 * c.carry(H, 'H')) / g));
    const t__parts = tUp + tDown;
    // Speed at the ground: from the launch speed and the height of the balcony, or by falling from the top.
    const v = Math.sqrt(p.u ** 2 + 2 * g * p.h);
    const v__top = Math.sqrt(2 * g * c.carry(H, 'H'));
    return { rise, H, t, tUp, tDown, t__parts, v, v__top };
  },

  stem: ({ d }) =>
    `A ball is thrown vertically upwards with a speed of ${Q(d.u, 'm s-1')} from a balcony ${Q(d.h, 'm')} above the ground. On its way down the ball misses the balcony and falls to the ground below. Air resistance is negligible.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the maximum height of the ball above the ground.',
      response: { kind: 'numeric', answer: 'H', symbol: 'H', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Take upwards as positive. At the highest point the ball is momentarily at rest, so $v = 0$. Find how far it rises above the balcony with the equation of motion that does not contain $t$.',
          math: tex`v^2 = u^2 + 2as \quad\Rightarrow\quad 0 = ${d.u}^2 - 2 \times ${g} \times s`,
        },
        {
          text: 'Rearrange for the height risen above the balcony.',
          math: tex`s = \frac{u^2}{2g} = \frac{${d.u}^2}{2 \times ${g}} = ${fmtW(r.rise)}\ ${u('m')}`,
        },
        {
          text: 'Add the height of the balcony above the ground.',
          math: tex`H = ${d.h} + ${fmtW(r.rise)} = ${fmtA(r.H)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Height risen above the balcony found from $v^2 = u^2 + 2as$ with $v = 0$' },
        { mark: tex`$H = ${fmtA(r.H)}\ ${u('m')}$` },
        { note: 'Award [2] for a bald correct answer. Award [1] for the height above the balcony only.' },
      ],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'Calculate the time from the moment the ball is thrown until it reaches the ground.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Treat the whole flight as one motion with constant acceleration. Upwards is positive, and the ball ends below its starting point, so its displacement is negative.',
          math: knowns([['s', `-${d.h}`, 'm'], ['u', d.u, 'm s-1'], ['a', `-${g}`, 'm s-2'], ['t', '?']]),
        },
        {
          text: 'Use $s = ut + \\tfrac{1}{2}at^2$. This gives a quadratic equation in $t$.',
          math: tex`-${d.h} = ${d.u}\,t - \tfrac{1}{2} \times ${g}\,t^2 \quad\Rightarrow\quad \tfrac{1}{2}g\,t^2 - u\,t - h = 0`,
        },
        {
          text: 'Solve it with the quadratic formula. Only the positive root is a time after the throw.',
          math: tex`t = \frac{u + \sqrt{u^2 + 2gh}}{g} = \frac{${d.u} + \sqrt{${d.u}^2 + 2 \times ${g} \times ${d.h}}}{${g}} = ${fmtA(r.t)}\ ${u('s')}`,
        },
        {
          text: 'Check in two stages: the time to rise to the top, then the time to fall from the maximum height found in (a).',
          math: tex`t_{\text{up}} = \frac{u}{g} = \frac{${d.u}}{${g}} = ${fmtW(r.tUp)}\ ${u('s')}, \qquad t_{\text{down}} = \sqrt{\frac{2H}{g}} = \sqrt{\frac{2 \times ${fmtW(r.H)}}{${g}}} = ${fmtW(r.tDown)}\ ${u('s')}`,
        },
        {
          text: 'Add the two stages.',
          math: tex`t = ${fmtW(r.tUp)} + ${fmtW(r.tDown)} = ${fmtA(r.t__parts)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Use of $s = ut + \\tfrac{1}{2}at^2$ with $s = -h$, **or** time to the top $= u/g$' },
        { mark: 'Solving the quadratic, **or** time to fall from the maximum height $= \\sqrt{2H/g}$' },
        { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the speed of the ball just before it reaches the ground.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Use $v^2 = u^2 + 2as$ for the whole flight, with $s = -h$ and $a = -g$. The time is not needed.',
          math: tex`v^2 = ${d.u}^2 + 2 \times (-${g}) \times (-${d.h})`,
        },
        {
          text: 'Take the square root. The velocity is downwards; its size is the speed.',
          math: tex`v = \sqrt{${d.u}^2 + 2 \times ${g} \times ${d.h}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: 'Check: the ball falls from rest at the maximum height $H$ found in (a).',
          math: tex`v = \sqrt{2gH} = \sqrt{2 \times ${g} \times ${fmtW(r.H)}} = ${fmtA(r.v__top)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Use of $v^2 = u^2 + 2as$ with $s = -h$ **or** $v = \\sqrt{2gH}$' },
        { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
  ],
});
