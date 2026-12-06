import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  f0: number;
}

/** Amplitude (mm) of a driven oscillator with quality factor q: 5 mm × f₀²/√((f₀² − f²)² + (f f₀/q)²). */
const amplitude = (p: P, f: number, q: number) => (5 * p.f0 ** 2) / Math.sqrt((p.f0 ** 2 - f ** 2) ** 2 + ((f * p.f0) / q) ** 2);

const figure = (p: P): GraphSpec => {
  const n = 160;
  const curve = (q: number) => Array.from({ length: n + 1 }, (_, i) => {
    const f = (2 * p.f0 * i) / n;
    return [Number(f.toFixed(4)), Number(amplitude(p, f, q).toFixed(3))] as [number, number];
  });
  return {
    x: { label: 'driving frequency / Hz', min: 0, max: 2 * p.f0, major: p.f0 / 2, minor: p.f0 / 10 },
    y: { label: 'amplitude / mm', min: 0, max: 60, major: 10, minor: 5 },
    series: [{ points: curve(10) }, { points: curve(2), dashed: true }],
  };
};

export default defineQuestion({
  id: 'ibp-c4-footbridge-resonance',
  version: 1,
  title: 'Resonance and damping: a wobbling footbridge',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.4', 'ibp.C.4.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f0: { choices: [0.8, 0.9, 1, 1.1, 1.2], base: 1, dp: 1 },
    m: { choices: [2, 4, 6], base: 4 },
  },

  compute: (p, c) => {
    const T = 1 / p.f0;
    const steps = 2 * p.f0;
    const fp = steps / 2;
    // A mass m (×10⁵ kg) oscillating at f₀ on its supports behaves like a spring of stiffness k = m(2πf₀)².
    const k = (p.m * 1e5 * (2 * Math.PI * c.carry(p.f0, 'f0', 3)) ** 2) / 1e6; // MN m⁻¹
    return { f0: p.f0, T, steps, fp, k };
  },

  stem: ({ d }) =>
    `When a new footbridge opened, it swayed sideways alarmingly as crowds walked across. The graph shows how the amplitude of the bridge’s sideways oscillation varies with the frequency of a sideways driving force of constant size, for two amounts of damping: before and after engineers fitted dampers. The moving part of the bridge has a mass of ${Q(`${d.m}.0 \\times 10^{5}`, 'kg')}.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the natural frequency of the bridge’s sideways oscillation.',
      response: { kind: 'numeric', answer: 'f0', symbol: 'f_0', unit: 'Hz', positive: true },
      solution: ({ d }) => [{ text: `With light damping, the amplitude has a sharp peak when the driving frequency equals the natural frequency: $f_0 = ${d.f0}$ Hz.` }],
      markscheme: ({ d }) => [{ mark: `$f_0 = ${d.f0}$ Hz` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'The bridge oscillates sideways like a mass on a spring. Calculate the effective spring constant of the bridge, in MN m⁻¹.',
      response: { kind: 'numeric', answer: 'k', symbol: 'k', unit: 'MN m-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`f_0 = \frac{1}{2\pi}\sqrt{\frac{k}{m}} \;\Rightarrow\; k = m(2\pi f_0)^2 = ${d.m}.0 \times 10^{5} \times (2\pi \times ${d.f0})^2 = ${fmtA(r.k)} \times 10^{6}\ ${u('N m-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi\\sqrt{m/k}$ with $T = 1/f_0$' }, { mark: tex`$k = ${fmtA(r.k)}\ ${u('MN m-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ r }) => `A walking person pushes sideways on the ground once with each foot: one complete sideways cycle every two steps. On the opening day people walked at about ${fmtA(r.steps)} steps per second. Calculate the frequency of the sideways force from each walker.`,
      response: { kind: 'numeric', answer: 'fp', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [{ math: tex`f = \frac{${fmtA(r.steps)}}{2} = ${fmtA(r.fp)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.fp)}\ ${u('Hz')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why did the bridge sway so much on the opening day?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The walkers drove it at its natural frequency: resonance, so the bridge absorbed energy from them every cycle and its amplitude grew large.', correct: true },
          { text: 'The weight of the crowd lowered the natural frequency to zero.' },
          { text: 'The walkers’ force was much larger than the bridge was designed for, whatever its frequency.' },
          { text: 'The bridge had no damping at all, so any force made it oscillate with infinite amplitude.' },
        ],
      },
      solution: () => [{ text: 'At resonance the driving force is in step with the motion, so it does positive work every cycle and the amplitude builds up until the energy lost to damping each cycle equals the energy supplied. As the bridge swayed, walkers also fell into step with it, making the force even more regular. This happened to London’s Millennium Bridge in 2000; it was closed and fitted with dampers.' }],
      markscheme: () => [{ note: 'Resonance: driving frequency = natural frequency.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Which curve shows the bridge after the dampers were fitted?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The dashed curve: its peak is much lower and broader.', correct: true },
          { text: 'The solid curve: its peak is higher and sharper.' },
          { text: 'The dashed curve: its peak is at a much higher frequency.' },
          { text: 'Either: damping does not change the shape of the curve.' },
        ],
      },
      solution: () => [{ text: 'More damping removes energy faster, so the amplitude at resonance is much smaller and the peak is broader. (It also moves the peak to a slightly lower frequency.) Damping does not change the frequencies at which the bridge can be driven, but it stops the amplitude growing dangerously.' }],
      markscheme: () => [{ note: 'Dashed: lower, broader peak.' }],
    },
  ],
});
