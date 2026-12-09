import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW, sinD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-rough-incline',
  version: 1,
  title: 'A box slides down a rough slope',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.2', 'ibp.A.2.3'],
  uses: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    m: { min: 2, max: 20, step: 1, base: 8 },
    theta: { min: 20, max: 45, step: 1, base: 30 },
    mu: { min: 0.1, max: 0.5, step: 0.02, base: 0.3, dp: 2 },
    L: { min: 2, max: 6, step: 0.5, base: 4, dp: 1 },
  },
  // The box must slide, with an acceleration of at least 1 m s⁻².
  constraint: (p) => 9.8 * (sinD(p.theta) - p.mu * cosD(p.theta)) >= 1,

  compute: (p, c) => {
    const g = c.g;
    const N = p.m * g * cosD(p.theta);
    const Wpar = p.m * g * sinD(p.theta);
    const Ff = p.mu * c.carry(N, 'N', 3);
    const a = (c.carry(Wpar, 'Wpar', 3) - c.carry(Ff, 'Ff', 3)) / p.m;
    // The mass cancels: a = g(sin θ − μ cos θ).
    const a__formula = g * (sinD(p.theta) - p.mu * cosD(p.theta));
    const t = Math.sqrt((2 * p.L) / c.carry(a, 'a'));
    return { N, Wpar, Ff, a, a__formula, t };
  },

  stem: ({ d }) =>
    `A box of mass ${Q(d.m, 'kg')} is released from rest on a straight ramp inclined at ${Q(d.theta, 'deg')} to the horizontal. The box slides down the ramp. The coefficient of dynamic friction between the box and the ramp is ${d.mu}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the normal force exerted by the ramp on the box.',
      response: { kind: 'numeric', answer: 'N', symbol: 'F_N', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Resolve the weight into components parallel and perpendicular to the ramp. There is no acceleration perpendicular to the ramp, so the normal force balances the perpendicular component of the weight.',
          math: tex`F_N = mg\cos\theta = ${d.m} \times ${g} \times \cos ${d.theta}^{\circ} = ${fmtA(r.N)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$F_N = ${fmtA(r.N)}\ ${u('N')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the component of the weight of the box that acts down the ramp.',
      response: { kind: 'numeric', answer: 'Wpar', symbol: 'W_{\\parallel}', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The component of the weight parallel to the ramp is opposite the angle of the ramp in the triangle of forces.',
          math: tex`W_{\parallel} = mg\sin\theta = ${d.m} \times ${g} \times \sin ${d.theta}^{\circ} = ${fmtA(r.Wpar)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$W_{\parallel} = ${fmtA(r.Wpar)}\ ${u('N')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the acceleration of the box down the ramp.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The box slides, so the friction is dynamic and acts up the ramp, against the motion.',
          math: tex`F_f = \mu_d F_N = ${d.mu} \times ${fmtW(r.N)} = ${fmtW(r.Ff)}\ ${u('N')}`,
        },
        {
          text: 'Apply Newton’s second law along the ramp, taking down the ramp as positive.',
          math: tex`a = \frac{W_{\parallel} - F_f}{m} = \frac{${fmtW(r.Wpar)} - ${fmtW(r.Ff)}}{${d.m}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
        {
          text: 'The mass cancels in every term, so the acceleration does not depend on the mass of the box.',
          math: tex`a = g(\sin\theta - \mu_d\cos\theta) = ${fmtA(r.a__formula)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Resultant force down the ramp $= mg\\sin\\theta - \\mu_d mg\\cos\\theta$' },
        { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` },
        { note: 'Allow ECF from (a) and (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `The box slides ${Q(d.L, 'm')} from rest to the bottom of the ramp. Calculate the time it takes.`,
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The acceleration is uniform and the box starts from rest, so $s = \\tfrac{1}{2}at^2$.',
          math: tex`t = \sqrt{\frac{2s}{a}} = \sqrt{\frac{2 \times ${d.L}}{${fmtW(r.a)}}} = ${fmtA(r.t)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $s = \\tfrac{1}{2}at^2$' }, { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
