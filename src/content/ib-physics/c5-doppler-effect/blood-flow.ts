import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

interface P {
  f0: number;
  u: number;
  u2: number;
}

const V = 1540; // speed of ultrasound in soft tissue and blood, m s⁻¹

/** The measured change in frequency in the narrowed artery, kHz, as given (3 s.f.). */
const shift2 = (p: P) => Number(fmt((2 * p.f0 * 1e6 * p.u2) / V / 1e3, 3));

export default defineQuestion({
  id: 'ibp-c5-blood-flow',
  version: 1,
  title: 'Doppler ultrasound: measuring the speed of blood',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.3', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    f0: { choices: [2.5, 4, 5, 7.5], base: 5, dp: 1 },
    u: { choices: [0.25, 0.3, 0.4, 0.5], base: 0.3, dp: 2 },
    u2: { choices: [1.5, 2, 2.5, 3], base: 2 },
  },

  compute: (p) => {
    const df1 = (p.f0 * 1e6 * p.u) / V;
    const df = (2 * p.f0 * 1e6 * p.u) / (V - p.u);
    const ub = (V * shift2(p) * 1e3) / (2 * p.f0 * 1e6);
    return { df1, df, ub };
  },

  stem: ({ d }) =>
    `A Doppler ultrasound probe sends ultrasound of frequency ${Q(d.f0, 'MHz')} into an artery. The beam points along the artery, so the blood moves straight towards the probe at ${Q(d.u, 'm s-1')}. Red blood cells reflect some of the ultrasound back to the probe, which detects the change in its frequency. The speed of ultrasound in blood and soft tissue is ${Q(V, 'm s-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'A red blood cell receives the ultrasound while moving towards the probe. Calculate the change in the frequency of the ultrasound that the cell receives.',
      response: { kind: 'numeric', answer: 'df1', symbol: '\\Delta f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'The cell is a moving observer:', math: tex`f_1 = \frac{f_0(v + u)}{v} \;\Rightarrow\; \Delta f = \frac{f_0 u}{v} = \frac{${d.f0} \times 10^{6} \times ${d.u}}{${V}} = ${fmtA(r.df1)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Moving-observer equation, $f_0(v + u)/v$' }, { mark: tex`$\Delta f = ${fmtA(r.df1)}\ ${u('Hz')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'The cell reflects the ultrasound at the frequency it receives, while still moving towards the probe. Calculate the difference between the frequency detected at the probe and the frequency emitted.',
      response: { kind: 'numeric', answer: 'df', symbol: '\\Delta f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'Now the cell is a moving source of frequency $f_1$:', math: tex`f_2 = \frac{f_1 v}{v - u} = f_0\,\frac{v + u}{v - u} \;\Rightarrow\; \Delta f = f_2 - f_0 = \frac{2 f_0 u}{v - u}` },
        { math: tex`\Delta f = \frac{2 \times ${d.f0} \times 10^{6} \times ${d.u}}{${V} - ${d.u}} = ${fmtA(r.df)}\ ${u('Hz')}` },
        { text: 'This is almost exactly twice the change in (a): the frequency is shifted once on the way to the cell and again on the way back. Since $u \\ll v$, $\\Delta f \\approx 2f_0 u/v$.' },
      ],
      markscheme: ({ r }) => [{ mark: '$f_0(v + u)/(v - u)$, or two shifts of about $f_0 u/v$ each' }, { mark: tex`$\Delta f = ${fmtA(r.df)}\ ${u('Hz')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ p }) => `Where an artery is narrowed, the blood flows faster. There, the change in frequency detected at the probe is ${Q(fmt(shift2(p), 3), 'kHz')}. Determine the speed of the blood in the narrowed part.`,
      response: { kind: 'numeric', answer: 'ub', symbol: 'u', unit: 'm s-1', positive: true },
      solution: ({ p, d, r }) => [
        { math: tex`\Delta f \approx \frac{2 f_0 u}{v} \;\Rightarrow\; u = \frac{v\,\Delta f}{2 f_0} = \frac{${V} \times ${fmt(shift2(p), 3)} \times 10^{3}}{2 \times ${d.f0} \times 10^{6}} = ${fmtA(r.ub)}\ ${u('m s-1')}` },
        { text: 'Doctors use the high speed to find where an artery is narrowed.' },
      ],
      markscheme: ({ r }) => [{ mark: '$u = v\\,\\Delta f/2f_0$' }, { mark: tex`$u = ${fmtA(r.ub)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'In practice, the probe is held so that the beam makes an angle with the artery. What change in frequency is detected if the beam is at 90° to the blood flow?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'None, because the blood has no velocity along the beam', correct: true },
          { text: 'The largest possible change, because the beam crosses the flow directly' },
          { text: 'The same change as when the beam points along the flow' },
          { text: 'Half the change detected when the beam points along the flow' },
        ],
      },
      solution: () => [{ text: 'Only the component of the blood’s velocity along the beam, $u\\cos\\theta$, causes a Doppler shift. At 90° this is zero. The machine therefore needs to know the angle to work out the speed of the blood.' }],
      markscheme: () => [{ note: 'No change: no velocity component along the beam.' }],
    },
  ],
});
