import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d3-proton-stopping',
  version: 1,
  title: 'A proton slowed down and turned back by a uniform electric field',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.1'],
  uses: ['ibp.D.2.5', 'ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    v: { choices: [2.0, 3.0, 4.0, 5.0, 6.0], base: 4.0, dp: 1 },
    D: { choices: [2, 3, 4, 5], base: 3 },
    V: { choices: [2000, 2500, 3000, 4000], base: 3000 },
  },

  compute: (p, c) => {
    const v = p.v * 1e5;
    const E = p.V / (p.D / 100);
    const Ec = c.carry(E, 'E');
    const a = (IB.e * Ec) / IB.mp;
    const ac = c.carry(a, 'a');
    c.assume(ac > 0 && Ec > 0);
    const s = (v ** 2 / (2 * ac)) * 1e3; // mm
    // The same distance from energy: the kinetic energy lost, eEs, is ½mv².
    const s__energy = ((0.5 * IB.mp * v ** 2) / (IB.e * Ec)) * 1e3;
    const t = (2 * v) / ac;
    return { E, a, s, s__energy, t, Ek: 0.5 * IB.mp * v ** 2 };
  },

  stem: ({ d }) =>
    `A proton moving at $${d.v} \\times 10^{5}$ m s⁻¹ passes through a small hole in a metal plate A and enters the uniform electric field between plate A and a parallel plate B, ${Q(d.D, 'cm')} away. The proton moves towards B, in the opposite direction to the electric field. The potential of B is ${Q(d.V, 'V')} higher than the potential of A, so the field slows the proton down. The mass of a proton is $1.673 \\times 10^{-27}$ kg. Ignore gravity.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the electric field strength between the plates.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'V m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = \frac{V}{d} = \frac{${d.V}}{${fmtW(Number(d.D) / 100)}} = ${fmtA(r.E)}\ ${u('V m-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E = ${fmtA(r.E)}\ ${u('V m-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the deceleration of the proton.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ r }) => [{ math: tex`a = \frac{eE}{m_p} = \frac{1.60 \times 10^{-19} \times ${fmtW(r.E)}}{1.673 \times 10^{-27}} = ${fmtA(r.a)}\ ${u('m s-2')}` }],
      markscheme: ({ r }) => [{ mark: '$F = eE$ and $a = F/m$' }, { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate how far the proton travels from plate A before it stops, in mm.',
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'mm', positive: true },
      solution: ({ d, p, r }) => [
        { text: 'The deceleration is uniform. With final speed zero, $0 = v^2 - 2as$:', math: tex`s = \frac{v^2}{2a} = \frac{(${d.v} \times 10^{5})^2}{2 \times ${fmtW(r.a)}} = ${fmtW(r.s / 1e3)}\ ${u('m')} = ${fmtA(r.s)}\ ${u('mm')}` },
        { text: `The same distance comes from energy. The field does work $-eEs$ on the proton, so the kinetic energy it loses is $eEs$, which equals its initial kinetic energy, ${Q(fmtW(r.Ek), 'J')}.` },
        {
          text: `The proton stops before it reaches B, about ${Math.round((100 * r.s) / (10 * p.D))}% of the way across the gap: its kinetic energy, $${fmtA(r.Ek / IB.e)}$ eV, is less than the $${d.V}$ eV it would need to get there.`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: '$v^2 = 2as$ (or $eEs = \\tfrac{1}{2}mv^2$)' },
        { mark: tex`$s = ${fmtA(r.s)}\ ${u('mm')}$` },
        { note: 'Allow ECF from (b), or from (a) when $eEs = \\tfrac{1}{2}mv^2$ is used.' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the time from when the proton enters the field until it arrives back at plate A.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The field keeps acting after the proton stops, so it accelerates back to A, arriving with its original speed. Taking the direction towards B as positive, $v = u - at$ with $v = -u$:',
          math: tex`t = \frac{2u}{a} = \frac{2 \times ${d.v} \times 10^{5}}{${fmtW(r.a)}} = ${fmtA(r.t)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Time to stop doubled (or $v = u - at$ with $v = -u$)' }, { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
