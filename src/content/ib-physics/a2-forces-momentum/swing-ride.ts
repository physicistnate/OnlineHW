import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW, sinD, tanD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-swing-ride',
  version: 1,
  title: 'A fairground swing ride',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.9', 'ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    m: { min: 60, max: 150, step: 5, base: 90 },
    L: { min: 4, max: 8, step: 0.5, base: 5, dp: 1 },
    theta: { min: 20, max: 50, step: 1, base: 35 },
    d: { min: 3, max: 6, step: 0.5, base: 4, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const T = (p.m * g) / cosD(p.theta);
    const r = c.carry(p.d + p.L * sinD(p.theta), undefined, 3);
    // Horizontal: T sin θ = mv²/r, with T cos θ = mg, so v² = g r tan θ.
    const v = Math.sqrt(g * r * tanD(p.theta));
    const v__tension = Math.sqrt((c.carry(T, 'T') * sinD(p.theta) * r) / p.m);
    const period = (2 * Math.PI * r) / c.carry(v, 'v');
    // The centripetal acceleration is g tan θ, or v²/r with the speed from (b).
    const ac = g * tanD(p.theta);
    const ac__speed = c.carry(v, 'v', 3) ** 2 / r;
    return { T, r, v, v__tension, period, ac, ac__speed };
  },

  stem: ({ d }) =>
    `In a fairground swing ride, each seat hangs from a chain of length ${Q(d.L, 'm')}. The top of each chain is fixed to a rotating frame, ${Q(d.d, 'm')} from the vertical axis of rotation. When the ride turns at a constant rate, each chain makes an angle of ${Q(d.theta, 'deg')} with the vertical and each seat moves in a horizontal circle. A seat and its rider have a total mass of ${Q(d.m, 'kg')}. Treat the seat and rider as a point mass at the end of the chain, and the chain as light.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the tension in the chain.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Only two forces act on the seat: its weight and the tension in the chain. The seat moves in a horizontal circle, so it has no vertical acceleration: the vertical component of the tension balances the weight.',
          math: tex`T\cos\theta = mg \quad\Rightarrow\quad T = \frac{mg}{\cos\theta} = \frac{${d.m} \times ${g}}{\cos ${d.theta}^{\circ}} = ${fmtA(r.T)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Vertical component of tension $= mg$' }, { mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` }, { note: 'Award [2] for a bald correct answer.' }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'Calculate the speed of the seat.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The radius of the circle is the distance of the top of the chain from the axis plus the horizontal distance the chain swings out.',
          math: tex`r = ${d.d} + ${d.L}\sin ${d.theta}^{\circ} = ${fmtW(r.r)}\ ${u('m')}`,
        },
        {
          text: 'The horizontal component of the tension provides the centripetal force. Dividing by the vertical equation, $T\\cos\\theta = mg$, removes $T$ and $m$.',
          math: tex`T\sin\theta = \frac{mv^2}{r} \quad\Rightarrow\quad \tan\theta = \frac{v^2}{gr} \quad\Rightarrow\quad v = \sqrt{g r \tan\theta}`,
        },
        {
          text: 'Substitute.',
          math: tex`v = \sqrt{${g} \times ${fmtW(r.r)} \times \tan ${d.theta}^{\circ}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: 'Check with the tension from (a).',
          math: tex`v = \sqrt{\frac{T r \sin\theta}{m}} = \sqrt{\frac{${fmtW(r.T)} \times ${fmtW(r.r)} \times \sin ${d.theta}^{\circ}}{${d.m}}} = ${fmtA(r.v__tension)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: tex`$r = d + L\sin\theta = ${fmtW(r.r)}\ ${u('m')}$` },
        { mark: 'Horizontal component of tension provides the centripetal force: $T\\sin\\theta = mv^2/r$' },
        { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the time taken for the seat to make one complete revolution.',
      response: { kind: 'numeric', answer: 'period', symbol: 't', unit: 's', positive: true },
      solution: ({ r }) => [
        {
          text: 'In one revolution the seat travels once round a circle of radius $r$ at constant speed.',
          math: tex`t = \frac{2\pi r}{v} = \frac{2\pi \times ${fmtW(r.r)}}{${fmtW(r.v)}} = ${fmtA(r.period)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $v = 2\\pi r/t$' }, { mark: tex`$t = ${fmtA(r.period)}\ ${u('s')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the centripetal acceleration of the seat.',
      response: { kind: 'numeric', answer: 'ac', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The resultant force on the seat is the horizontal component of the tension, $mg\\tan\\theta$, so the acceleration does not depend on the mass or the radius.',
          math: tex`a = g\tan\theta = ${g} \times \tan ${d.theta}^{\circ} = ${fmtA(r.ac)}\ ${u('m s-2')}`,
        },
        {
          text: 'Check with the speed from (b).',
          math: tex`a = \frac{v^2}{r} = \frac{${fmtW(r.v)}^2}{${fmtW(r.r)}} = ${fmtA(r.ac__speed)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$a = ${fmtA(r.ac)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
