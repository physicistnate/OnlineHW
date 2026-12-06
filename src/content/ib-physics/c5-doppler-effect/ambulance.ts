import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  f: number;
  tp: number;
}

const V = 340; // speed of sound, m s⁻¹
const U = 20; // speed of the ambulance, m s⁻¹

/** Heard while the ambulance approaches: fv/(v − u) = 17f/16, a whole number for these f. */
const approaching = (p: P) => (p.f * V) / (V - U);
/** Heard while it moves away: fv/(v + u) = 17f/18. */
const receding = (p: P) => (p.f * V) / (V + U);

const axes = (p: P): GraphSpec => ({
  x: { label: 't / s', min: 0, max: 10, major: 1, minor: 0.5 },
  y: { label: 'frequency heard / Hz', min: 20 * Math.floor((receding(p) - 30) / 20), max: 20 * Math.ceil((approaching(p) + 30) / 20), major: 20, minor: 10 },
});

/** Steady while the ambulance is far away; through f at the closest point, when it moves across the line of sight. */
const points = (p: P): [number, number][] => [
  [0, approaching(p)],
  [p.tp - 1, approaching(p)],
  [p.tp, p.f],
  [p.tp + 1, receding(p)],
  [10, receding(p)],
];

export default defineQuestion({
  id: 'ibp-c5-ambulance',
  version: 1,
  title: 'The pitch of a passing ambulance siren',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.3', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'graph-drawing', 'multiple-choice'],
  difficulty: 3,

  params: {
    f: { choices: [432, 576, 720, 864, 1008, 1152], base: 720 },
    tp: { choices: [4, 5, 6], base: 5 },
  },

  compute: (p) => {
    const f1 = approaching(p);
    const f2 = receding(p);
    const lam = (V - U) / p.f;
    return { f1, f2, up: f1 - p.f, down: p.f - f2, lam };
  },

  stem: ({ d }) =>
    `An ambulance siren emits a steady note of frequency ${Q(d.f, 'Hz')}. The ambulance drives at a constant ${Q(U, 'm s-1')} along a straight road, past a listener standing beside the road. It passes closest to the listener at time $t = ${d.tp}$ s. The speed of sound in air is ${Q(V, 'm s-1')} and the air is still.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'While the ambulance is approaching, far down the road, the listener hears a higher frequency than the siren emits. Calculate the increase in frequency.',
      response: { kind: 'numeric', answer: 'up', symbol: '\\Delta f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'The source moves towards the listener, so the wavefronts ahead of it are closer together:', math: tex`f' = \frac{fv}{v - u_s} = \frac{${d.f} \times ${V}}{${V} - ${U}} = ${fmtA(r.f1)}\ ${u('Hz')}` },
        { math: tex`\Delta f = ${fmtA(r.f1)} - ${d.f} = ${fmtA(r.up)}\ ${u('Hz')}` },
        { text: "The moving-observer equation, $f' = f(v + u)/v$, would give an increase about 6% too small. For sound it matters whether the source or the listener moves through the air." },
      ],
      markscheme: ({ r }) => [{ mark: "$f' = fv/(v - u_s)$ with the minus sign for an approaching source" }, { mark: tex`$f' = ${fmtA(r.f1)}\ ${u('Hz')}$, an increase of ${fmtA(r.up)} Hz` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Once the ambulance has passed and is far away, the listener hears a lower frequency. Calculate the decrease in frequency.',
      response: { kind: 'numeric', answer: 'down', symbol: '\\Delta f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { math: tex`f' = \frac{fv}{v + u_s} = \frac{${d.f} \times ${V}}{${V} + ${U}} = ${fmtA(r.f2)}\ ${u('Hz')}` },
        { math: tex`\Delta f = ${d.f} - ${fmtA(r.f2)} = ${fmtA(r.down)}\ ${u('Hz')}` },
        { text: 'The fall is smaller than the rise in (a).' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$f' = ${fmtA(r.f2)}\ ${u('Hz')}$, a decrease of ${fmtA(r.down)} Hz` }],
    },
    {
      label: '(c)',
      marks: 3,
      prompt: ({ p }) =>
        `Use your answers to (a) and (b). The pitch changes only while the ambulance is close to the listener, from $t = ${p.tp - 1}$ s to $t = ${p.tp + 1}$ s. The listener stands so close to the road that the sound emitted at the moment of closest approach reaches them at $t = ${p.tp}$ s. On the axes, sketch the graph of the frequency heard from $t = 0$ to $t = 10$ s by plotting five points: the start and end of the graph, the start and end of the change, and the frequency heard at $t = ${p.tp}$ s. Join the points with straight lines.`,
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), snap: { x: 0.5, y: 1 }, tolerance: { x: 0.25, y: 5 }, markBy: 'points' },
      solution: ({ p, d, r }) => [
        {
          text: `Far from the listener the ambulance moves almost straight towards (then away from) them, so the frequency is steady at ${fmtA(r.f1)} Hz before $t = ${p.tp - 1}$ s and ${fmtA(r.f2)} Hz after $t = ${p.tp + 1}$ s. At the closest point the ambulance moves at right angles to the line joining it to the listener: it is neither approaching nor moving away, so the listener hears the siren’s own frequency, ${d.f} Hz. Only the component of the velocity along the line of sight causes a Doppler shift.`,
          graph: { ...axes(p), series: [{ points: points(p), showPoints: true }] },
        },
        {
          text: `The sound heard at any moment was emitted a little earlier, so the frequency heard when the ambulance is exactly alongside is still slightly above ${d.f} Hz; it is the sound emitted at the closest point, arriving at $t = ${d.tp}$ s, that has the siren’s own frequency. The real change is a smooth curve, steepest at $t = ${d.tp}$ s: the two straight lines are a sketch of it. (A single straight line from ${fmtA(r.f1)} Hz to ${fmtA(r.f2)} Hz would pass through ${fmtA((r.f1 + r.f2) / 2)} Hz at $t = ${d.tp}$ s, not ${d.f} Hz.)`,
        },
      ],
      markscheme: ({ p, d, r }) => [
        { mark: tex`Steady at ${fmtA(r.f1)} Hz until $t = ${p.tp - 1}$ s and at ${fmtA(r.f2)} Hz from $t = ${p.tp + 1}$ s` },
        { mark: tex`Falling from ${fmtA(r.f1)} Hz to ${fmtA(r.f2)} Hz between $t = ${p.tp - 1}$ s and $t = ${p.tp + 1}$ s, through ${d.f} Hz at $t = ${d.tp}$ s` },
        { mark: 'At the closest point the velocity is at right angles to the line of sight, so there is no shift' },
        { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the sound travelling ahead of the ambulance.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        { text: 'In each period $1/f$ the ambulance moves towards the last wavefront it emitted, so the wavefronts ahead are only $(v - u_s)/f$ apart:', math: tex`\lambda = \frac{v - u_s}{f} = \frac{${V} - ${U}}{${d.f}} = ${fmtA(r.lam)}\ ${u('m')}` },
        { text: tex`Or: $\lambda = v/f' = ${V}/${fmtA(r.f1)}$, since the sound still travels at ${V} m s⁻¹ through the air.` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('m')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'What frequency does the ambulance driver hear?',
      response: {
        kind: 'mcq',
        options: ({ r, d }) => [
          { text: `${d.f} Hz all the time`, correct: true },
          { text: `${fmtA(r.f1)} Hz all the time` },
          { text: `${fmtA(r.f2)} Hz all the time` },
          { text: `${fmtA(r.f1)} Hz, then ${fmtA(r.f2)} Hz after passing the listener` },
        ],
      },
      solution: ({ d }) => [{ text: `The driver and the siren move together, so there is no relative motion between them: the driver hears ${d.f} Hz. (The air rushing past changes the speed of the sound relative to the driver, but every wavefront still reaches the driver once per period of the siren.)` }],
      markscheme: ({ d }) => [{ note: `${d.f} Hz: no relative motion.` }],
    },
  ],
});
