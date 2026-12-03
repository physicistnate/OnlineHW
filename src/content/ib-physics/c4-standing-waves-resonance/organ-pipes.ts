import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c4-organ-pipes',
  version: 1,
  title: 'Organ pipes: open and stopped pipes',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.3', 'ibp.C.4.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    L: { choices: [0.4, 0.6, 1.2, 2.4], base: 1.2, dp: 1 },
    v: { choices: [338, 340, 343, 346], base: 340 },
  },

  compute: (p) => {
    const fOpen = p.v / (2 * p.L);
    const fStop = p.v / (4 * p.L);
    const f3 = (3 * p.v) / (4 * p.L);
    return { fOpen, fStop, f3 };
  },

  stem: ({ d }) =>
    `A pipe organ makes its notes with standing waves of sound in pipes. One pipe is ${Q(d.L, 'm')} long and open at both ends. The speed of sound in the air in the pipe is ${Q(d.v, 'm s-1')}. Ignore end corrections.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the frequency of the fundamental of the pipe.',
      response: { kind: 'numeric', answer: 'fOpen', symbol: 'f_1', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'Both open ends are displacement antinodes. The fundamental has one node, in the middle, so the pipe is half a wavelength long: $\\lambda = 2L$.', math: tex`f_1 = \frac{v}{2L} = \frac{${d.v}}{2 \times ${d.L}} = ${fmtA(r.fOpen)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\lambda = 2L$' }, { mark: tex`$f_1 = ${fmtA(r.fOpen)}\ ${u('Hz')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'The organ builder closes one end of the pipe (a “stopped” pipe). Calculate the frequency of the new fundamental.',
      response: { kind: 'numeric', answer: 'fStop', symbol: 'f_1', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'The closed end is a displacement node and the open end an antinode, so the pipe is now a quarter of a wavelength long: $\\lambda = 4L$.', math: tex`f_1 = \frac{v}{4L} = \frac{${d.v}}{4 \times ${d.L}} = ${fmtA(r.fStop)}\ ${u('Hz')}` },
        { text: 'The stopped pipe sounds an octave lower than the open pipe of the same length, which is why organs use stopped pipes to save space for low notes.' },
      ],
      markscheme: ({ r }) => [{ mark: '$\\lambda = 4L$' }, { mark: tex`$f_1 = ${fmtA(r.fStop)}\ ${u('Hz')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the next higher harmonic that the stopped pipe can produce.',
      response: { kind: 'numeric', answer: 'f3', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [{ text: 'With a node at one end and an antinode at the other, the pipe must hold an odd number of quarter-wavelengths: $L = \\lambda/4, 3\\lambda/4, 5\\lambda/4, \\ldots$ The next mode is the third harmonic:', math: tex`f_3 = 3f_1 = \frac{3v}{4L} = \frac{3 \times ${d.v}}{4 \times ${d.L}} = ${fmtA(r.f3)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = 3f_1 = ${fmtA(r.f3)}\ ${u('Hz')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why can a pipe closed at one end produce only odd harmonics?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'There must be a displacement node at the closed end and an antinode at the open end, so the length must be an odd number of quarter-wavelengths.', correct: true },
          { text: 'There must be antinodes at both ends, so the length must be a whole number of half-wavelengths.' },
          { text: 'The closed end absorbs the even harmonics.' },
          { text: 'Sound travels more slowly in a closed pipe, so only odd harmonics fit.' },
        ],
      },
      solution: () => [{ text: 'Air cannot move at the closed end (node), and moves most freely at the open end (antinode). The distance from a node to the next antinode is $\\lambda/4$, so $L = (2n - 1)\\lambda/4$ and $f = (2n - 1)v/4L$: only odd multiples of the fundamental.' }],
      markscheme: () => [{ note: 'Node at closed end, antinode at open end: L = odd × λ/4.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'In a warm church the speed of sound is higher. What happens to the frequencies of the organ’s pipes?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'They all increase.', correct: true }, { text: 'They all decrease.' }, { text: 'They stay the same, because the lengths do not change.' }, { text: 'The open pipes go up and the stopped pipes go down.' }],
      },
      solution: () => [{ text: 'The wavelengths are fixed by the lengths of the pipes, so $f = v/\\lambda$ rises with the speed of sound. A wind instrument goes sharp as it warms up; organs are tuned at the temperature they will be played at.' }],
      markscheme: () => [{ note: 'Increase (λ fixed, v larger).' }],
    },
  ],
});
