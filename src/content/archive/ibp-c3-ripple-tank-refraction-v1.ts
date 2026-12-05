/**
 * Archived revision 1 of ibp-c3-ripple-tank-refraction, as published before review 11. Assignments made
 * with this revision keep showing it. Do not edit.
 */
import { defineQuestion } from '../../engine/define';
import { fmtA, fmtW } from '../../engine/numbers';
import { Q, tex, unitTex as u } from '../../engine/units';

const DEG = Math.PI / 180;

export default defineQuestion({
  id: 'ibp-c3-ripple-tank-refraction',
  version: 1,
  title: 'Refraction of water waves at a change of depth',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.2', 'ibp.C.3.1'],
  uses: ['ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [4, 5, 8], base: 5 },
    l1: { choices: [2, 2.5, 3], base: 2.5, dp: 1 },
    l2: { choices: [1.2, 1.5], base: 1.5, dp: 1 },
    th1: { choices: [30, 40, 50], base: 40 },
  },

  compute: (p, c) => {
    const v1 = p.f * p.l1; // cm s⁻¹
    const v2 = p.f * p.l2;
    const th2 = Math.asin((Math.sin(p.th1 * DEG) * c.carry(v2, 'v2', 3)) / c.carry(v1, 'v1', 3)) / DEG;
    return { v1, v2, th2 };
  },

  stem: ({ d }) =>
    `In a ripple tank, a vibrating bar makes straight water waves of frequency ${Q(d.f, 'Hz')}. The waves travel from deep water, where their wavelength is ${Q(d.l1, 'cm')}, into shallow water, where their wavelength is ${Q(d.l2, 'cm')}. The boundary between the regions is straight, and the waves meet it at an angle of incidence of ${Q(d.th1, 'deg')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of the waves in the deep water, in cm s⁻¹.',
      response: { kind: 'numeric', answer: 'v1', symbol: 'v', unit: 'cm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = f\lambda = ${d.f} \times ${d.l1} = ${fmtA(r.v1)}\ ${u('cm s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v1)}\ ${u('cm s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the speed of the waves in the shallow water, in cm s⁻¹.',
      response: { kind: 'numeric', answer: 'v2', symbol: 'v', unit: 'cm s-1', positive: true },
      solution: ({ d, r }) => [{ text: 'The frequency is set by the vibrating bar, so it is the same in both regions.', math: tex`v = f\lambda = ${d.f} \times ${d.l2} = ${fmtA(r.v2)}\ ${u('cm s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v2)}\ ${u('cm s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the angle of refraction of the waves in the shallow water.',
      response: { kind: 'numeric', answer: 'th2', symbol: '\\theta_2', unit: 'deg', positive: true },
      solution: ({ d, r }) => [
        { text: 'Snell’s law for waves: the ratio of the sines equals the ratio of the speeds.', math: tex`\frac{\sin\theta_1}{\sin\theta_2} = \frac{v_1}{v_2} \;\Rightarrow\; \sin\theta_2 = \frac{${fmtW(r.v2)}}{${fmtW(r.v1)}}\sin ${d.th1}^{\circ}` },
        { math: tex`\theta_2 = ${fmtA(r.th2)}^{\circ}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\sin\\theta_1/\\sin\\theta_2 = v_1/v_2$ (or $\\lambda_1/\\lambda_2$)' }, { mark: tex`$\theta_2 = ${fmtA(r.th2)}^{\circ}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which row describes what happens to the waves as they pass into the shallow water?',
      response: {
        kind: 'mcq',
        columns: ['Speed', 'Frequency', 'Direction of travel'],
        options: () => [
          { cells: ['decreases', 'unchanged', 'bends towards the normal'], correct: true },
          { cells: ['decreases', 'decreases', 'bends towards the normal'] },
          { cells: ['increases', 'unchanged', 'bends away from the normal'] },
          { cells: ['decreases', 'unchanged', 'bends away from the normal'] },
        ],
      },
      solution: () => [{ text: 'The waves slow down while the frequency stays the same, so the wavelength gets shorter. The part of each wavefront that reaches the shallow water first slows down first, so the wavefronts swing round and the direction of travel bends towards the normal.' }],
      markscheme: () => [{ note: 'Speed decreases; frequency unchanged; towards the normal.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'How are the rays of the waves related to the wavefronts?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Rays are perpendicular to the wavefronts and show the direction in which the energy travels.', correct: true },
          { text: 'Rays are parallel to the wavefronts and lie along the crests.' },
          { text: 'Rays join points on neighbouring wavefronts that are in antiphase.' },
          { text: 'Rays are perpendicular to the wavefronts only in deep water.' },
        ],
      },
      solution: () => [{ text: 'A wavefront joins points that oscillate in phase (for example, one crest). A ray shows the direction of travel of the wave, which is always at right angles to the wavefronts, in both regions.' }],
      markscheme: () => [{ note: 'Perpendicular; direction of energy transfer.' }],
    },
  ],
});
