import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW, sinD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d4-aircraft-wings',
  version: 1,
  title: 'The emf between the wingtips of an aircraft in the Earth’s magnetic field',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.2'],
  uses: ['ibp.D.3.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    hemi: { choices: ['northern', 'southern'], base: 'northern' },
    heading: { choices: ['north', 'east', 'south', 'west'], base: 'east' },
    B: { choices: [45, 50, 55, 60], base: 50 },
    dip: { choices: [55, 60, 65, 70], base: 65 },
    v: { choices: [200, 220, 250, 270], base: 250 },
    L: { choices: [30, 35, 40, 60], base: 35 },
  },

  compute: (p, c) => {
    const Bv = p.B * sinD(p.dip); // μT
    const emf = c.carry(Bv, 'Bv') * 1e-6 * p.v * p.L;
    return { Bv, emf };
  },

  stem: ({ d, p }) =>
    `An aircraft with a wingspan of ${Q(d.L, 'm')} flies horizontally due ${p.heading} at ${Q(d.v, 'm s-1')}, at a place in the ${p.hemi} hemisphere. There the Earth’s magnetic field has a magnitude of ${Q(d.B, 'μT')} and points ${p.hemi === 'northern' ? 'downwards' : 'upwards'} at ${Q(d.dip, 'deg')} to the horizontal (the angle of dip).`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the vertical component of the Earth’s magnetic field, in μT.',
      response: { kind: 'numeric', answer: 'Bv', symbol: 'B_v', unit: 'μT', positive: true },
      solution: ({ d, r }) => [{ math: tex`B_v = B\sin\theta = ${d.B} \times \sin ${d.dip}^{\circ} = ${fmtA(r.Bv)}\ ${u('μT')}` }],
      markscheme: ({ r }) => [{ mark: '$B\\sin\\theta$ with $\\theta$ the angle of dip' }, { mark: tex`$B_v = ${fmtA(r.Bv)}\ ${u('μT')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the emf induced between the wingtips.',
      response: { kind: 'numeric', answer: 'emf', symbol: '\\varepsilon', unit: 'V', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The wings are horizontal and move horizontally, so they cut only the vertical component of the field. The horizontal component lies in the plane in which the wings move, and gives no emf along them.',
          math: tex`\varepsilon = vLB_v = ${d.v} \times ${d.L} \times ${fmtW(r.Bv)} \times 10^{-6} = ${fmtA(r.emf)}\ ${u('V')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$\\varepsilon = BvL$ with the vertical component' }, { mark: tex`$\varepsilon = ${fmtA(r.emf)}\ ${u('V')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Which wingtip is at the higher potential, as seen by the pilot?',
      response: {
        kind: 'mcq',
        options: ({ p }) => [
          { text: 'The left wingtip', correct: p.hemi === 'northern' },
          { text: 'The right wingtip', correct: p.hemi === 'southern' },
          { text: 'Neither: the two wingtips are at the same potential, because the wings are a single conductor.' },
          { text: 'Neither: there is no emf unless the aircraft speeds up or slows down, so that the flux it sweeps through changes.' },
        ],
      },
      solution: ({ p }) => [
        {
          text: `The free charges in the wing move with the aircraft, so the magnetic force $q\\vec{v} \\times \\vec{B}$ acts on them along the wing. With the velocity forwards and the vertical field ${p.hemi === 'northern' ? 'downwards' : 'upwards'}, the force on positive charges points to the ${p.hemi === 'northern' ? 'left' : 'right'} of the pilot, whichever way the aircraft flies horizontally. Positive charge builds up at that tip (electrons are pushed the other way) until the electric field in the wing balances the magnetic force, so the ${p.hemi === 'northern' ? 'left' : 'right'} wingtip is at the higher potential.`,
        },
        {
          text: 'The wing is one conductor, but it is a moving one: the emf keeps its ends at different potentials. A steady speed is enough, because the wing sweeps through new field lines all the time, at a steady rate $B_v vL$.',
        },
      ],
      markscheme: ({ p }) => [{ note: `${p.hemi === 'northern' ? 'Left' : 'Right'} wingtip: the force on positive charges, qv × B, points that way for horizontal flight.` }],
    },
  ],
});
