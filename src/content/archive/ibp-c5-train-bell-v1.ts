/**
 * Archived revision 1 of ibp-c5-train-bell, as published before review 11. Assignments made
 * with this revision keep showing it. Do not edit.
 */
import { defineQuestion } from '../../engine/define';
import { fmtA, fmtW } from '../../engine/numbers';
import { Q, tex, unitTex as u } from '../../engine/units';

interface P {
  f: number;
  k: number;
  horn: number;
}

const V = 340; // speed of sound, m s⁻¹

/** Frequencies the passenger hears, f(1 ± u/v) with u/v = k %: whole numbers. */
const heard = (p: P) => ({ f1: (p.f * (100 + p.k)) / 100, f2: (p.f * (100 - p.k)) / 100 });

export default defineQuestion({
  id: 'ibp-c5-train-bell',
  version: 1,
  title: 'A train passing a level-crossing bell',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.3', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    f: { choices: [400, 500, 600, 700, 800], base: 600 },
    k: { choices: [5, 6, 7, 8], base: 6 },
    horn: { choices: [300, 350, 400], base: 350 },
  },

  compute: (p, c) => {
    const { f1, f2 } = heard(p);
    const uo = (V * (f1 - f2)) / (f1 + f2);
    const fb = (f1 + f2) / 2;
    const fh = (p.horn * V) / (V - c.carry(uo, 'uo', 3));
    return { uo, fb, fh, rise: fh - p.horn };
  },

  stem: ({ p }) =>
    `A warning bell at a level crossing rings with a steady frequency. A passenger on a train moving at constant speed along a straight track hears the bell at a frequency of ${Q(heard(p).f1, 'Hz')} as the train approaches the crossing, and ${Q(heard(p).f2, 'Hz')} after the train has passed it. The speed of sound in air is ${Q(V, 'm s-1')} and the air is still.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Why does the passenger hear a higher frequency as the train approaches the bell?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The passenger meets the wavefronts more often; the wavelength in the air is unchanged.', correct: true },
          { text: 'The wavefronts are squashed together in front of the train, so the wavelength in the air is shorter.' },
          { text: 'The bell vibrates faster when the train approaches.' },
          { text: 'Sound travels faster through the air towards a moving train.' },
        ],
      },
      solution: () => [{ text: 'The bell is at rest in the air, so its wavefronts are evenly spaced, one wavelength apart, in every direction. The moving passenger runs into them: they arrive at the passenger at $v + u_o$ relative to the train, so more wavefronts arrive each second. The sound still travels at $v$ through the air.' }],
      markscheme: () => [{ note: 'Meets wavefronts more often; wavelength unchanged.' }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Determine the speed of the train.',
      response: { kind: 'numeric', answer: 'uo', symbol: 'u_o', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [
        { text: 'For a moving observer,', math: tex`f_1 = \frac{f(v + u_o)}{v}, \qquad f_2 = \frac{f(v - u_o)}{v} \;\Rightarrow\; \frac{f_1}{f_2} = \frac{v + u_o}{v - u_o}` },
        { text: 'Solving for $u_o$:', math: tex`u_o = \frac{v(f_1 - f_2)}{f_1 + f_2} = \frac{${V} \times (${heard(p).f1} - ${heard(p).f2})}{${heard(p).f1} + ${heard(p).f2}} = ${fmtA(r.uo)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Both moving-observer equations, $f(v + u_o)/v$ and $f(v - u_o)/v$, combined to eliminate $f$' }, { mark: tex`$u_o = ${fmtA(r.uo)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Determine the frequency of the bell.',
      response: { kind: 'numeric', answer: 'fb', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ p, r }) => [
        { text: 'Adding the two equations removes $u_o$: $f_1 + f_2 = 2f$, so', math: tex`f = \frac{f_1 + f_2}{2} = \frac{${heard(p).f1} + ${heard(p).f2}}{2} = ${fmtA(r.fb)}\ ${u('Hz')}` },
        { text: 'For a moving observer the bell’s frequency is exactly halfway between the two. (For a moving source it would not be: the rise on approach is bigger than the fall afterwards.)' },
      ],
      markscheme: ({ r }) => [{ mark: '$f_1 + f_2 = 2f$, or $f = f_1 v/(v + u_o)$' }, { mark: tex`$f = ${fmtA(r.fb)}\ ${u('Hz')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `As it approaches the crossing, the train sounds its horn, of frequency ${Q(d.horn, 'Hz')}. Calculate the increase in frequency heard by a person standing at the crossing.`,
      response: { kind: 'numeric', answer: 'rise', symbol: '\\Delta f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [
        { text: 'Now the source moves and the listener is at rest:', math: tex`f' = \frac{fv}{v - u_s} = \frac{${d.horn} \times ${V}}{${V} - ${fmtA(r.uo)}} = ${fmtW(r.fh)}\ ${u('Hz')}` },
        { math: tex`\Delta f = ${fmtW(r.fh)} - ${d.horn} = ${fmtA(r.rise)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: "Moving-source equation $f' = fv/(v - u_s)$" }, { mark: tex`$f' = ${fmtW(r.fh)}\ ${u('Hz')}$, an increase of ${fmtA(r.rise)} Hz` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'A source of sound and a listener approach each other at the same speed $u$, either with the listener moving towards the source or with the source moving towards the listener. Which statement is correct?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The frequency heard is higher when the source moves, because $fv/(v - u)$ is greater than $f(v + u)/v$.', correct: true },
          { text: 'The frequency heard is higher when the listener moves, because $f(v + u)/v$ is greater than $fv/(v - u)$.' },
          { text: 'The frequency heard is the same: only the speed of the source relative to the listener matters.' },
          { text: 'The frequency heard is the same, because the speed of sound in the air is the same in both cases.' },
        ],
      },
      solution: () => [{ text: 'Multiply both by $v(v - u)/f$: compare $v^2$ with $(v + u)(v - u) = v^2 - u^2$. So the moving source always gives the higher frequency. For sound the air sets a frame of reference, so it matters which one moves. For light there is no medium, and when $u \\ll c$ only the relative speed matters: $\\Delta f/f \\approx u/c$.' }],
      markscheme: () => [{ note: 'Higher when the source moves.' }],
    },
  ],
});
