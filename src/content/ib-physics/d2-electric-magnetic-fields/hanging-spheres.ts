import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW, sinD, tanD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d2-hanging-spheres',
  version: 1,
  title: 'Two charged spheres hanging from threads: Coulomb’s law and equilibrium',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.3'],
  uses: ['ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    m: { choices: [0.1, 0.15, 0.2, 0.25, 0.3], base: 0.2, dp: 2 },
    theta: { choices: [6, 8, 10, 12, 15], base: 10 },
    L: { choices: [0.2, 0.25, 0.3, 0.4], base: 0.3, dp: 2 },
  },

  compute: (p, c) => {
    const F = p.m * 1e-3 * c.g * tanD(p.theta);
    const r = 2 * p.L * sinD(p.theta);
    const Fc = c.carry(F, 'F');
    const rc = c.carry(r, 'r');
    c.assume(Fc > 0 && rc > 0);
    const q = rc * Math.sqrt(Fc / IB.k) * 1e9; // nC
    return { F, r, q };
  },

  stem: ({ d }) =>
    `Two identical small spheres, each of mass ${Q(d.m, 'g')}, hang from the same point on light insulating threads of length ${Q(d.L, 'm')}. The spheres are given equal positive charges. They repel each other and come to rest with each thread at ${Q(d.theta, 'deg')} to the vertical. Treat the spheres as point charges.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the electric force between the spheres.',
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Each sphere is in equilibrium under three forces: its weight $mg$ downwards, the tension $T$ along the thread and the horizontal electric force $F$. Resolving vertically and horizontally:',
          math: tex`T\cos\theta = mg, \qquad T\sin\theta = F \;\Rightarrow\; F = mg\tan\theta`,
        },
        { math: tex`F = ${d.m} \times 10^{-3} \times 9.8 \times \tan ${d.theta}^{\circ} = ${fmtA(r.F)}\ ${u('N')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$T\\cos\\theta = mg$ and $T\\sin\\theta = F$ (or a correct triangle of forces)' }, { mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the distance between the centres of the spheres.',
      response: { kind: 'numeric', answer: 'r', symbol: 'r', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        { text: 'Each sphere is $L\\sin\\theta$ to the side of the point of suspension:', math: tex`r = 2L\sin\theta = 2 \times ${d.L} \times \sin ${d.theta}^{\circ} = ${fmtA(r.r)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$r = ${fmtA(r.r)}\ ${u('m')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the charge on each sphere.',
      response: { kind: 'numeric', answer: 'q', symbol: 'q', unit: 'nC', positive: true },
      solution: ({ r }) => [
        {
          text: 'Coulomb’s law with two equal charges, $F = \\dfrac{kq^2}{r^2}$:',
          math: tex`q = r\sqrt{\frac{F}{k}} = ${fmtW(r.r)} \times \sqrt{\frac{${fmtW(r.F)}}{8.99 \times 10^{9}}} = ${fmtW(r.q * 1e-9)}\ ${u('C')} = ${fmtA(r.q)}\ ${u('nC')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$F = kq^2/r^2$' }, { mark: tex`$q = ${fmtA(r.q)}\ ${u('nC')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'More charge is now given to one of the spheres only, so that its charge becomes twice the charge on the other sphere. What happens to the threads?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Both threads move further from the vertical, through the same angle.', correct: true },
          { text: 'Only the thread holding the sphere with the larger charge moves further from the vertical.' },
          { text: 'The thread holding the sphere with the larger charge moves further from the vertical than the other thread.' },
          { text: 'The thread holding the sphere with the smaller charge moves further from the vertical than the other thread.' },
        ],
      },
      solution: () => [
        {
          text: 'The electric forces on the two spheres are a Newton’s third law pair: equal in size and opposite in direction, whatever the two charges are. Coulomb’s law, $F = kq_1q_2/r^2$, gives one force for the pair. The spheres have equal masses, so the threads make equal angles with the vertical. The force is larger than before, so both angles increase.',
        },
      ],
      markscheme: () => [{ note: 'Equal and opposite forces (Newton’s third law) on equal masses: equal angles, both larger.' }],
    },
  ],
});
