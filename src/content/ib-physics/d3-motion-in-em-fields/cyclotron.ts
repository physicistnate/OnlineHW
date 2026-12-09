import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d3-cyclotron',
  version: 1,
  title: 'Protons in a cyclotron: frequency, final speed and energy',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.2'],
  uses: ['ibp.A.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    B: { choices: [0.8, 1.0, 1.2, 1.5], base: 1.0, dp: 1 },
    R: { choices: [0.2, 0.25, 0.3, 0.4, 0.5], base: 0.4, dp: 2 },
  },
  // Keep the protons below about 0.15c, where the non-relativistic equations still hold.
  constraint: (p) => (IB.e * p.B * p.R) / IB.mp <= 0.15 * IB.c,

  compute: (p, c) => {
    const f = (IB.e * p.B) / (2 * Math.PI * IB.mp) / 1e6; // MHz
    const v = (IB.e * p.B * p.R) / IB.mp;
    const Ek = (0.5 * IB.mp * c.carry(v, 'v') ** 2) / (IB.e * 1e6); // MeV
    return { f, v, Ek };
  },

  stem: ({ d }) =>
    `A cyclotron accelerates protons. The protons move in semicircles inside two hollow D-shaped electrodes (dees) in a uniform magnetic field of ${Q(d.B, 'T')}, and are accelerated each time they cross the gap between the dees by an alternating potential difference. The radius of the dees is ${Q(d.R, 'm')}. The mass of a proton is $1.673 \\times 10^{-27}$ kg.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'The potential difference must reverse each time a proton completes half a revolution. Calculate the frequency of the alternating potential difference, in MHz.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'MHz', positive: true },
      solution: ({ d, r }) => [
        { text: 'The magnetic force provides the centripetal force: $qvB = \\dfrac{mv^2}{r}$, so $r = \\dfrac{mv}{qB}$. The time for one revolution is', math: tex`T = \frac{2\pi r}{v} = \frac{2\pi m}{qB}` },
        { text: 'which does not depend on the speed. The potential difference must go through one cycle in each revolution:', math: tex`f = \frac{qB}{2\pi m} = \frac{1.60 \times 10^{-19} \times ${d.B}}{2\pi \times 1.673 \times 10^{-27}} = ${fmtW(r.f * 1e6)}\ ${u('Hz')} = ${fmtA(r.f)}\ ${u('MHz')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi m/qB$ (or $f = qB/2\\pi m$)' }, { mark: tex`$f = ${fmtA(r.f)}\ ${u('MHz')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the greatest speed that the protons reach.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The fastest protons move on the largest circle, with the radius of the dees:', math: tex`v = \frac{qBR}{m} = \frac{1.60 \times 10^{-19} \times ${d.B} \times ${d.R}}{1.673 \times 10^{-27}} = ${fmtA(r.v)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$r = mv/qB$ with $r$ the radius of the dees' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the greatest kinetic energy of the protons, in MeV.',
      response: { kind: 'numeric', answer: 'Ek', symbol: 'E_k', unit: 'MeV', positive: true },
      solution: ({ r }) => [
        { math: tex`E_k = \tfrac{1}{2}mv^2 = \tfrac{1}{2} \times 1.673 \times 10^{-27} \times (${fmtW(r.v)})^2 = ${fmtW(r.Ek * IB.e * 1e6)}\ ${u('J')}` },
        { math: tex`E_k = \frac{${fmtW(r.Ek * IB.e * 1e6)}}{1.60 \times 10^{-13}} = ${fmtA(r.Ek)}\ ${u('MeV')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\tfrac{1}{2}mv^2$, converted with $1\\ \\text{MeV} = 1.60 \\times 10^{-13}$ J' }, { mark: tex`$E_k = ${fmtA(r.Ek)}\ ${u('MeV')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why can the potential difference alternate at a fixed frequency, even though the protons speed up?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The time for half a revolution does not depend on the speed: as a proton speeds up, the radius of its path increases in proportion.', correct: true },
          { text: 'The magnetic force slows the protons down again in each half revolution, so their speed stays the same.' },
          { text: 'The protons speed up by so little in each crossing that the change in their period can be ignored.' },
          { text: 'The magnetic force increases with speed, so faster protons move on smaller circles in the same time.' },
        ],
      },
      solution: () => [
        {
          text: 'The period $T = \\dfrac{2\\pi m}{qB}$ contains no speed: a faster proton moves on a circle whose radius, $r = \\dfrac{mv}{qB}$, is larger in the same proportion, so each half revolution takes the same time. The magnetic force is perpendicular to the velocity and does no work, so it cannot slow the protons down. Faster protons move on larger circles, not smaller ones. (At speeds close to the speed of light the period does change, which limits a simple cyclotron.)',
        },
      ],
      markscheme: () => [{ note: 'T = 2πm/qB is independent of speed: r ∝ v.' }],
    },
  ],
});
