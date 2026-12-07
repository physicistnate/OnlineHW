import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-a5-muon-frames-mcq',
  version: 1,
  title: 'Why muons reach the ground: two frames, two explanations',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.10', 'ibp.A.5.6', 'ibp.A.5.7'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'Muons produced high in the atmosphere travel towards the ground at nearly the speed of light. Far more of them reach the ground than would be expected from their half-life measured at rest and the time the journey takes in the frame of the ground without relativity. Which row explains this in each frame?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Frame of the ground', 'Frame of the muons'],
        options: () => [
          { cells: ['the half-life of the muons is dilated', 'the thickness of the atmosphere is contracted'], correct: true },
          { cells: ['the thickness of the atmosphere is contracted', 'the half-life of the muons is dilated'] },
          { cells: ['the half-life of the muons is dilated', 'the half-life of the muons is dilated'] },
          { cells: ['the thickness of the atmosphere is contracted', 'the thickness of the atmosphere is contracted'] },
        ],
      },
      solution: () => [
        {
          text: 'In the frame of the ground the muons are moving, so their internal clocks run slow: their half-life is dilated to $\\gamma T_{1/2}$, and fewer half-lives pass during the journey. The atmosphere is at rest in this frame, so its thickness is its proper length.',
        },
        {
          text: 'In the frame of the muons they are at rest, so their half-life is the proper half-life $T_{1/2}$. Instead, the atmosphere rushes past them, and its thickness is contracted to $H/\\gamma$. The journey is shorter, so again only a few half-lives pass.',
        },
        {
          text: 'Both frames predict the same number of muons reaching the ground. The rows that use the same effect in both frames, or swap them, apply time dilation to clocks that are at rest or length contraction to lengths that are not moving.',
        },
      ],
      markscheme: () => [{ note: 'Ground frame: time dilation of the half-life. Muon frame: length contraction of the atmosphere.' }],
    },
  ],
});
