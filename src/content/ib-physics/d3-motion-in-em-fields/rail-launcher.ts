import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d3-rail-launcher',
  version: 1,
  title: 'A model rail launcher: the force on a current in a magnetic field',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.4'],
  uses: ['ibp.A.1.4', 'ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    B: { choices: [0.2, 0.3, 0.4, 0.5], base: 0.4, dp: 1 },
    I: { choices: [50, 80, 100, 150, 200], base: 100 },
    L: { choices: [4, 5, 6, 8], base: 5 },
    m: { choices: [10, 20, 25, 50], base: 20 },
    s: { choices: [1.0, 1.5, 2.0], base: 1.5, dp: 1 },
    vT: { choices: [15, 20, 25, 30], base: 25 },
  },

  compute: (p, c) => {
    const L = p.L / 100;
    const m = p.m / 1000;
    const F = p.B * p.I * L;
    const Fc = c.carry(F, 'F');
    const a = Fc / m;
    const ac = c.carry(a, 'a');
    c.assume(ac > 0 && Fc > 0);
    const v = Math.sqrt(2 * ac * p.s);
    // The same speed from the work done by the force, Fs = ½mv².
    const v__energy = Math.sqrt((2 * Fc * p.s) / m);
    const IT = (m * p.vT ** 2) / (2 * p.s * p.B * L);
    return { L, m, F, a, v, v__energy, IT };
  },

  stem: ({ d }) =>
    `In a model rail launcher, a metal bar of mass ${Q(d.m, 'g')} rests across two horizontal parallel rails ${Q(d.L, 'cm')} apart. A current of ${Q(d.I, 'A')} flows along one rail, through the bar and back along the other rail. A uniform vertical magnetic field of ${Q(d.B, 'T')} acts on the bar, which starts from rest and is pushed along the rails, at right angles to itself, for a distance of ${Q(d.s, 'm')}. Ignore friction, and the magnetic field of the current in the rails.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the magnetic force on the bar.',
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [
        { text: 'The current in the bar is perpendicular to the field, so $\\sin\\theta = 1$:', math: tex`F = BIL = ${d.B} \times ${d.I} \times ${fmtW(r.L)} = ${fmtA(r.F)}\ ${u('N')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the acceleration of the bar.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ r }) => [{ math: tex`a = \frac{F}{m} = \frac{${fmtW(r.F)}}{${fmtW(r.m)}} = ${fmtA(r.a)}\ ${u('m s-2')}` }],
      markscheme: ({ r }) => [{ mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the speed of the bar as it leaves the rails.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The force, and so the acceleration, is constant. With $u = 0$:', math: tex`v^2 = u^2 + 2as \;\Rightarrow\; v = \sqrt{2 \times ${fmtW(r.a)} \times ${d.s}} = ${fmtA(r.v)}\ ${u('m s-1')}` },
        { text: 'The work done by the magnetic force, $Fs = \\tfrac{1}{2}mv^2$, gives the same speed.' },
      ],
      markscheme: ({ r }) => [
        { mark: '$v^2 = 2as$ (or $Fs = \\tfrac{1}{2}mv^2$)' },
        { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (b), or from (a) when $Fs = \\tfrac{1}{2}mv^2$ is used.' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `Calculate the current needed for the bar to leave the rails at ${Q(d.vT, 'm s-1')}, with the same field and rails.`,
      response: { kind: 'numeric', answer: 'IT', symbol: 'I', unit: 'A', positive: true },
      solution: ({ d, r }) => [
        { text: 'The work done by the force must equal the kinetic energy at the end of the rails:', math: tex`BIL\,s = \tfrac{1}{2}mv^2 \;\Rightarrow\; I = \frac{mv^2}{2sBL}` },
        { math: tex`I = \frac{${fmtW(r.m)} \times ${d.vT}^2}{2 \times ${d.s} \times ${d.B} \times ${fmtW(r.L)}} = ${fmtA(r.IT)}\ ${u('A')}` },
        { text: 'The kinetic energy is proportional to the current, so the speed is proportional to the square root of the current.' },
      ],
      markscheme: ({ r }) => [{ mark: '$BILs = \\tfrac{1}{2}mv^2$ (or $v^2 = 2as$ with $a = BIL/m$)' }, { mark: tex`$I = ${fmtA(r.IT)}\ ${u('A')}$` }],
    },
  ],
});
