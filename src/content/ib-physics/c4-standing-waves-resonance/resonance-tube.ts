import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

interface P {
  f: number;
  v: number;
  e: number;
}

/** Measured resonance lengths (m, to the nearest mm) for a true speed v and end correction e (mm). */
const L1 = (p: P) => Math.round((p.v / (4 * p.f) - p.e / 1000) * 1000) / 1000;
const L2 = (p: P) => Math.round(((3 * p.v) / (4 * p.f) - p.e / 1000) * 1000) / 1000;

export default defineQuestion({
  id: 'ibp-c4-resonance-tube',
  version: 1,
  title: 'Measuring the speed of sound with a resonance tube',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.3', 'ibp.C.4.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [384, 480, 512], base: 512 },
    v: { choices: [340, 343, 346], base: 343 },
    e: { choices: [4, 5, 6], base: 5 },
  },

  compute: (p, c) => {
    const l1 = L1(p);
    const l2 = L2(p);
    const lam = 2 * (l2 - l1);
    const lamc = c.carry(lam, 'lam', 3);
    const speed = p.f * lamc;
    const end = ((l2 - 3 * l1) / 2) * 1000; // mm
    const l3 = l2 + lamc / 2;
    return { l1, l2, lam, speed, end, l3 };
  },

  stem: ({ d, r }) =>
    `A vibrating tuning fork of frequency ${Q(d.f, 'Hz')} is held over the open top of a tube that stands in water. The tube is raised slowly, increasing the length of the air column above the water. The sound is loudest (resonance) when the air column is ${Q(fmtA(r.l1), 'm')} long, and again when it is ${Q(fmtA(r.l2), 'm')} long.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the wavelength of the sound.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ r }) => [
        { text: 'Between neighbouring resonances, the air column grows by half a wavelength (one more node–node spacing):', math: tex`\lambda = 2(L_2 - L_1) = 2 \times (${fmtA(r.l2)} - ${fmtA(r.l1)}) = ${fmtA(r.lam)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$L_2 - L_1 = \\lambda/2$' }, { mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the speed of sound in the air in the tube.',
      response: { kind: 'numeric', answer: 'speed', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = f\lambda = ${d.f} \times ${fmtW(r.lam)} = ${fmtA(r.speed)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.speed)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'The antinode at the open end is a small distance $e$ (the end correction) above the top of the tube, so $L_1 + e = \\lambda/4$ and $L_2 + e = 3\\lambda/4$. Calculate $e$, in mm.',
      response: { kind: 'numeric', answer: 'end', symbol: 'e', unit: 'mm', positive: true },
      solution: ({ r }) => [
        { text: 'Eliminate $\\lambda$: three times the first equation minus the second gives $3L_1 + 3e - L_2 - e = 0$, so', math: tex`e = \frac{L_2 - 3L_1}{2} = \frac{${fmtA(r.l2)} - 3 \times ${fmtA(r.l1)}}{2} = ${fmtW(r.end / 1000)}\ \mathrm{m} = ${fmtA(r.end)}\ ${u('mm')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$e = \\lambda/4 - L_1$ or $(L_2 - 3L_1)/2$' }, { mark: tex`$e = ${fmtA(r.end)}\ ${u('mm')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the length of the air column at the next resonance.',
      response: { kind: 'numeric', answer: 'l3', symbol: 'L_3', unit: 'm', positive: true },
      solution: ({ r }) => [{ math: tex`L_3 = L_2 + \frac{\lambda}{2} = ${fmtA(r.l2)} + \frac{${fmtW(r.lam)}}{2} = ${fmtA(r.l3)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$L_3 = ${fmtA(r.l3)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Why is the shortest resonating air column about a quarter of a wavelength long?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The water surface is a displacement node and the open top is an antinode, and a node and the next antinode are a quarter of a wavelength apart.', correct: true },
          { text: 'Both ends are displacement nodes, which are a quarter of a wavelength apart.' },
          { text: 'Both ends are displacement antinodes, which are a quarter of a wavelength apart.' },
          { text: 'The sound travels down and back up the tube, a total of half a wavelength.' },
        ],
      },
      solution: () => [{ text: 'The air cannot move at the water surface but moves freely at the open end. The simplest standing wave that fits has just a node at the bottom and an antinode at the top: a quarter of a wavelength. The tube resonates when the natural frequency of its air column equals the frequency of the fork.' }],
      markscheme: () => [{ note: 'Node at the water, antinode at the open end: λ/4 apart.' }],
    },
  ],
});
