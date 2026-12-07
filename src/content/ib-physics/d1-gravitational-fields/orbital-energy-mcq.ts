import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** An energy in GJ, to two significant figures like the data. */
const gj = (x: number) => Q(x === 0 ? '0' : fmt(x, 2), 'GJ');

export default defineQuestion({
  id: 'ibp-d1-orbital-energy-mcq',
  version: 1,
  title: 'Kinetic, potential and total energy of a satellite in a circular orbit',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.9', 'ibp.D.1.6'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    X: { choices: [1.2, 1.4, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.5, 2.8, 3.0], base: 2.0, dp: 1 },
  },

  compute: (p) => ({ Ep: -2 * p.X, E: -p.X }),

  stem: ({ d }) =>
    `A satellite moves in a circular orbit around the Earth. Its kinetic energy is ${Q(d.X, 'GJ')}. Which row gives the gravitational potential energy and the total energy of the satellite?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Gravitational potential energy', 'Total energy'],
        options: ({ p }) => [
          { cells: [gj(-2 * p.X), gj(-p.X)], correct: true },
          { cells: [gj(-p.X), gj(0)] },
          { cells: [gj(-2 * p.X), gj(-3 * p.X)] },
          { cells: [gj(2 * p.X), gj(3 * p.X)] },
        ],
      },
      solution: ({ d, p }) => [
        {
          text: 'Gravity provides the centripetal force, $\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$, so the kinetic energy is $\\tfrac{1}{2}mv^2 = \\dfrac{GMm}{2r}$. The potential energy, $-\\dfrac{GMm}{r}$, is $-2$ times the kinetic energy:',
          math: tex`E_p = -2 \times ${d.X} = ${fmt(-2 * p.X, 2)}\ ${u('GJ')}`,
        },
        { math: tex`E = E_k + E_p = ${d.X} + (${fmt(-2 * p.X, 2)}) = ${fmt(-p.X, 2)}\ ${u('GJ')}` },
        {
          text: `The row with positive potential energy forgets that the zero of potential energy is at infinity. The row with a total energy of $0$ would describe a satellite with just enough energy to escape, not one in orbit. The row with a total energy of ${gj(-3 * p.X)} subtracts the kinetic energy instead of adding it.`,
        },
      ],
      markscheme: () => [{ note: 'Ep = −2Ek and E = −Ek in a circular orbit.' }],
    },
  ],
});
