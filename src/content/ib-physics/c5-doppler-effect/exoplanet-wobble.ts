import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';
import { IB } from '../constants';

interface P {
  P: number;
  A: number;
}

const LAM0 = 500; // nm

const figure = (p: P): GraphSpec => {
  const n = 200;
  return {
    x: { label: 't / days', min: 0, max: 10, major: 1, minor: 0.5 },
    y: { label: 'Δλ / 10⁻⁴ nm', min: -2.5, max: 2.5, major: 0.5, minor: 0.25 },
    series: [{ points: Array.from({ length: n + 1 }, (_, i) => {
      const t = (10 * i) / n;
      return [Number(t.toFixed(3)), Number((p.A * Math.sin((2 * Math.PI * t) / p.P)).toFixed(4))] as [number, number];
    }) }],
  };
};

export default defineQuestion({
  id: 'ibp-c5-exoplanet-wobble',
  version: 1,
  title: 'Finding an exoplanet from the wobble of its star',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.2', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    P: { choices: [2, 2.5, 4, 5], base: 4, dp: 1 },
    A: { choices: [1, 1.25, 1.5, 1.75, 2], base: 1.5, dp: 2 },
  },

  compute: (p, c) => {
    const v = (IB.c * c.carry(p.A, 'A', 3) * 1e-4) / LAM0;
    return { P: p.P, A: p.A, v };
  },

  stem: () =>
    `A planet orbiting a star pulls the star round in a small orbit of its own, so the star moves alternately towards and away from the Earth. An absorption line in the star's spectrum has a wavelength of ${Q(LAM0, 'nm')} in the laboratory. The graph shows how the shift $\\Delta\\lambda$ of the line, measured from Earth, varies with time $t$. A positive $\\Delta\\lambda$ is an increase in wavelength.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the orbital period of the planet, in days.',
      response: { kind: 'numeric', answer: 'P', symbol: 'T', unit: 'days', positive: true },
      solution: ({ d }) => [{ text: `The star's motion repeats every ${d.P} days, the time the planet takes to orbit the star (the star and planet orbit their common centre of mass together).` }],
      markscheme: ({ d }) => [{ mark: `$T = ${d.P}$ days` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'State the greatest shift in wavelength, in units of $10^{-4}$ nm.',
      response: { kind: 'numeric', answer: 'A', symbol: '\\Delta\\lambda', unit: '', positive: true },
      solution: ({ d }) => [{ text: `The peaks of the graph are at $\\Delta\\lambda = ${d.A} \\times 10^{-4}$ nm.` }],
      markscheme: ({ d }) => [{ mark: `$${d.A} \\times 10^{-4}$ nm` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the greatest speed of the star along the line of sight.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = \frac{c\,\Delta\lambda}{\lambda} = \frac{3.00 \times 10^{8} \times ${d.A} \times 10^{-4}}{${LAM0}} = ${fmtA(r.v)}\ ${u('m s-1')}` }, { text: 'This is only a few hundred kilometres per hour, so the shift is a tiny fraction of the wavelength: measuring it needs very stable spectrometers.' }],
      markscheme: ({ r }) => [{ mark: '$\\Delta\\lambda/\\lambda = v/c$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ p }) => `What is the star doing at time $t = ${p.P % 4 === 0 ? (p.P / 4).toFixed(1) : p.P / 4}$ days?`,
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Moving away from the Earth at its greatest speed', correct: true },
          { text: 'Moving towards the Earth at its greatest speed' },
          { text: 'Momentarily at rest relative to the Earth' },
          { text: 'At its greatest distance from the Earth, moving towards it' },
        ],
      },
      solution: () => [{ text: 'The shift is at its positive maximum: the greatest increase in wavelength (redshift), so the star is moving away from us at its greatest speed along the line of sight.' }],
      markscheme: () => [{ note: 'Moving away, greatest speed.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Why does this method fail to detect planets whose orbits we see face-on (at right angles to the line of sight)?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The Doppler shift depends only on the component of the star’s velocity along the line of sight, which is then zero.', correct: true },
          { text: 'The planet blocks the light from the star.' },
          { text: 'The star then moves too fast to measure.' },
          { text: 'Light from the star is not shifted when the planet is massive.' },
        ],
      },
      solution: () => [{ text: 'If the star moves only across the sky, it never moves towards or away from us, so there is no shift. In general the method measures only the line-of-sight part of the star’s velocity.' }],
      markscheme: () => [{ note: 'Only the radial (line-of-sight) component causes a shift.' }],
    },
  ],
});
