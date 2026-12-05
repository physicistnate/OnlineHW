/**
 * Archived revision 1 of ibp-c5-galaxy-redshift, as published before review 11. Assignments made
 * with this revision keep showing it. Do not edit.
 */
import { defineQuestion } from '../../engine/define';
import { fmtA, fmtW } from '../../engine/numbers';
import { Q, tex, unitTex as u } from '../../engine/units';
import { IB } from '../ib-physics/constants';

const LINES: Record<string, { name: string; nm: number }> = {
  halpha: { name: 'the hydrogen-alpha line', nm: 656.3 },
  hbeta: { name: 'the hydrogen-beta line', nm: 486.1 },
  cak: { name: 'the calcium K line', nm: 393.4 },
};

interface P {
  line: string;
  z: number;
}

/** Observed wavelength, rounded to 0.1 nm as measured. */
const observed = (p: P) => Math.round(LINES[p.line].nm * (1 + p.z) * 10) / 10;

export default defineQuestion({
  id: 'ibp-c5-galaxy-redshift',
  version: 1,
  title: 'The redshift of a galaxy',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.2', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    line: { choices: Object.keys(LINES), base: 'halpha' },
    z: { choices: [0.01, 0.015, 0.02, 0.025, 0.03], base: 0.02, dp: 3 },
  },

  compute: (p, c) => {
    const lam0 = LINES[p.line].nm;
    const obs = observed(p);
    const dl = Math.round((obs - lam0) * 10) / 10;
    const v = (IB.c * c.carry(dl, 'dl', 3)) / lam0;
    const df = (1420 * c.carry(v, 'v', 3)) / IB.c; // MHz
    return { obs, dl, v, df };
  },

  stem: ({ p }) =>
    `In the laboratory, ${LINES[p.line].name} has a wavelength of ${Q(LINES[p.line].nm, 'nm')}. In the spectrum of a distant galaxy, the same line is measured at ${Q(observed(p).toFixed(1), 'nm')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the change in wavelength of the line.',
      response: { kind: 'numeric', answer: 'dl', symbol: '\\Delta\\lambda', unit: 'nm', positive: true },
      solution: ({ p, r }) => [{ math: tex`\Delta\lambda = ${observed(p).toFixed(1)} - ${LINES[p.line].nm} = ${fmtA(r.dl)}\ ${u('nm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\Delta\lambda = ${fmtA(r.dl)}\ ${u('nm')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the speed of the galaxy relative to the Earth.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [{ math: tex`\frac{\Delta\lambda}{\lambda} \approx \frac{v}{c} \;\Rightarrow\; v = \frac{c\,\Delta\lambda}{\lambda} = \frac{3.00 \times 10^{8} \times ${fmtW(r.dl)}}{${LINES[p.line].nm}} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$\\Delta\\lambda/\\lambda = v/c$ with the laboratory wavelength' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'What does the change in wavelength show about the motion of the galaxy?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'It is moving away from the Earth: the light is redshifted.', correct: true },
          { text: 'It is moving towards the Earth: the light is redshifted.' },
          { text: 'It is moving away from the Earth: the light is blueshifted.' },
          { text: 'It is moving across the line of sight, at right angles to it.' },
        ],
      },
      solution: () => [{ text: 'The observed wavelength is longer than in the laboratory: a redshift, so the galaxy is receding. Motion across the line of sight gives (to this approximation) no shift at all; only the component of velocity along the line of sight matters.' }],
      markscheme: () => [{ note: 'Moving away (redshift).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Cold hydrogen gas in the galaxy also emits radio waves, which have a frequency of 1420 MHz in the laboratory. Calculate the change in frequency of these radio waves as received on Earth, in MHz.',
      response: { kind: 'numeric', answer: 'df', symbol: '\\Delta f', unit: 'MHz', positive: true },
      solution: ({ r }) => [
        { text: 'The same relative shift applies to every part of the spectrum; the frequency decreases.', math: tex`\Delta f = \frac{v}{c}f = \frac{${fmtW(r.v)}}{3.00 \times 10^{8}} \times 1420 = ${fmtA(r.df)}\ ${u('MHz')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\Delta f/f = v/c$' }, { mark: tex`$\Delta f = ${fmtA(r.df)}\ ${u('MHz')}$ (a decrease)` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
