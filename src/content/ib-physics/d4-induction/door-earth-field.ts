import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d4-door-earth-field',
  version: 1,
  title: 'Flux through a door frame in the Earth’s magnetic field',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.1', 'ibp.D.4.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    B: { choices: [45, 50, 55, 60], base: 50 },
    dip: { choices: [55, 60, 65, 70], base: 65 },
    h: { choices: [2.0, 2.1, 2.2], base: 2.0, dp: 1 },
    w: { choices: [0.8, 0.9, 1.0], base: 0.9, dp: 1 },
    t: { choices: [0.4, 0.5, 0.8, 1.0], base: 0.5, dp: 1 },
  },

  compute: (p, c) => {
    const Bh = p.B * cosD(p.dip); // μT
    const A = p.h * p.w;
    const phi = c.carry(Bh, 'Bh') * 1e-6 * A;
    const emf = (c.carry(phi, 'phi') / p.t) * 1e6; // μV
    return { Bh, A, phi, emf };
  },

  stem: ({ d }) =>
    `A door has a metal frame that forms a closed rectangular loop ${Q(d.h, 'm')} tall and ${Q(d.w, 'm')} wide. The door is in a wall that runs from east to west, so when it is closed the plane of the frame faces north and south. At this place the Earth’s magnetic field has a magnitude of ${Q(d.B, 'μT')}, and points northwards and downwards at ${Q(d.dip, 'deg')} to the horizontal.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the horizontal component of the Earth’s magnetic field, in μT.',
      response: { kind: 'numeric', answer: 'Bh', symbol: 'B_h', unit: 'μT', positive: true },
      solution: ({ d, r }) => [{ math: tex`B_h = B\cos\theta = ${d.B} \times \cos ${d.dip}^{\circ} = ${fmtA(r.Bh)}\ ${u('μT')}` }],
      markscheme: ({ r }) => [{ mark: tex`$B_h = ${fmtA(r.Bh)}\ ${u('μT')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the magnetic flux through the frame when the door is closed.',
      response: { kind: 'numeric', answer: 'phi', symbol: '\\Phi', unit: 'Wb', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The horizontal component points north, along the normal to the closed door, so it passes straight through the frame:',
          math: tex`\Phi = B_hA = ${fmtW(r.Bh)} \times 10^{-6} \times ${d.h} \times ${d.w} = ${fmtA(r.phi)}\ ${u('Wb')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Only the horizontal component, with $A = $ height × width' }, { mark: tex`$\Phi = ${fmtA(r.phi)}\ ${u('Wb')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `The door swings open through 90° about its vertical hinge in ${Q(d.t, 's')}. Calculate the magnitude of the average emf induced in the frame, in μV.`,
      response: { kind: 'numeric', answer: 'emf', symbol: '|\\varepsilon|', unit: 'μV', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'When the door is open, its plane runs north–south: both components of the field lie in the plane, and the flux through the frame is zero. The flux falls from $\\Phi$ to zero, so by Faraday’s law, for the single loop of the frame:',
          math: tex`|\varepsilon| = \frac{|\Delta\Phi|}{\Delta t} = \frac{${fmtW(r.phi)}}{${d.t}} = ${fmtW(r.emf / 1e6)}\ ${u('V')} = ${fmtA(r.emf)}\ ${u('μV')}`,
        },
        { text: 'The emf is small because the Earth’s field is weak. The current it drives round the frame also depends on the resistance of the frame, which is not given.' },
      ],
      markscheme: ({ r }) => [{ mark: 'Flux falls to zero: $|\\varepsilon| = |\\Delta\\Phi|/\\Delta t = \\Phi/\\Delta t$' }, { mark: tex`$|\varepsilon| = ${fmtA(r.emf)}\ ${u('μV')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why does the vertical component of the Earth’s field add nothing to the flux through the frame, whether the door is open or closed?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The plane of the frame is always vertical, so the vertical component lies in the plane and none of its field lines pass through the frame.', correct: true },
          { text: 'The vertical component is much weaker than the horizontal component.' },
          { text: 'The vertical and horizontal components cancel each other inside the frame.' },
          { text: 'The metal frame shields the space inside it from the vertical component.' },
        ],
      },
      solution: ({ r, d }) => [
        {
          text: `Flux counts only the component of the field along the normal to the loop: $\\Phi = BA\\cos\\phi$, with $\\phi$ the angle between the field and the normal. The door turns about a vertical hinge, so its normal is always horizontal, at 90° to the vertical component. The vertical component is not weak: at a dip of ${d.dip}° it is larger than the horizontal component of $${fmtA(r.Bh)}$ μT. Components of a field are perpendicular, so they do not cancel, and a metal frame does not block a steady magnetic field.`,
        },
      ],
      markscheme: () => [{ note: 'The vertical component is parallel to the plane of the frame: cos 90° = 0.' }],
    },
  ],
});
