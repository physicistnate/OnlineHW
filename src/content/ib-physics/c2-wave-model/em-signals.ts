import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

const SATELLITES: Record<string, { name: string; h: number; hTex: string }> = {
  leo: { name: 'an internet satellite in low Earth orbit', h: 550, hTex: '550' },
  gps: { name: 'a GPS satellite', h: 20200, hTex: '20\\,200' },
  geo: { name: 'a geostationary television satellite', h: 35800, hTex: '35\\,800' },
};

/** Radiation from everyday sources and the region of the spectrum it belongs to. */
const SOURCES: Record<string, { what: string; lam: string; region: string }> = {
  fm: { what: 'An FM radio station broadcasts', lam: '3.0\\ \\mathrm{m}', region: 'radio waves' },
  thermal: { what: 'A thermal imaging camera detects', lam: '10\\ \\mu\\mathrm{m}', region: 'infrared' },
  uvc: { what: 'A water-purifying lamp emits', lam: '254\\ \\mathrm{nm}', region: 'ultraviolet' },
  xray: { what: 'A dental imaging machine uses', lam: '0.10\\ \\mathrm{nm}', region: 'X-rays' },
};

export default defineQuestion({
  id: 'ibp-c2-em-signals',
  version: 1,
  title: 'Wi-Fi, satellites and the electromagnetic spectrum',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.5', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 1,

  params: {
    f: { choices: [2.4, 5, 6], base: 2.4, dp: 1 },
    sat: { choices: Object.keys(SATELLITES), base: 'geo' },
    src: { choices: Object.keys(SOURCES), base: 'thermal' },
  },

  compute: (p) => {
    const lam = (IB.c / (p.f * 1e9)) * 100; // cm
    const t = ((2 * SATELLITES[p.sat].h * 1e3) / IB.c) * 1000; // ms
    return { lam, t };
  },

  stem: () => 'Phones, routers and satellites send information using electromagnetic waves.',

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: ({ d }) => `A Wi-Fi router transmits at a frequency of ${Q(d.f, 'GHz')}. Calculate the wavelength of the waves, in cm.`,
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'cm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{c}{f} = \frac{3.00 \times 10^{8}}{${d.f} \times 10^{9}} = ${fmtA(r.lam / 100)}\ \mathrm{m} = ${fmtA(r.lam)}\ ${u('cm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('cm')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ p }) => `A signal is sent up to ${SATELLITES[p.sat].name}${SATELLITES[p.sat].h.toLocaleString('en-GB').replace(',', ' ')} km above the ground, and straight back down. Calculate the time the round trip takes, in ms.`,
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 'ms', positive: true },
      solution: ({ p, r }) => [
        { text: 'Radio waves travel at the speed of light. The signal covers the height twice:', math: tex`t = \frac{2h}{c} = \frac{2 \times ${SATELLITES[p.sat].h} \times 10^{3}}{3.00 \times 10^{8}} = ${fmtA(r.t / 1000)}\ \mathrm{s} = ${fmtA(r.t)}\ ${u('ms')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Distance $2h$ in metres' }, { mark: tex`$t = ${fmtA(r.t)}\ ${u('ms')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ p }) => `${SOURCES[p.src].what} radiation of wavelength $${SOURCES[p.src].lam}$. In which region of the electromagnetic spectrum is this radiation?`,
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => ['radio waves', 'infrared', 'ultraviolet', 'X-rays'].map((region) => ({ text: region[0].toUpperCase() + region.slice(1), correct: region === SOURCES[p.src].region })),
      },
      solution: () => [{ text: 'In order of decreasing wavelength: radio waves (longer than about 1 mm, including microwaves), infrared (about 1 mm to 700 nm), visible light (700 nm to 400 nm), ultraviolet (400 nm to about 10 nm), X-rays and gamma rays (shorter still).' }],
      markscheme: ({ p }) => [{ note: SOURCES[p.src].region[0].toUpperCase() + SOURCES[p.src].region.slice(1) + '.' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which statement is true for all electromagnetic waves?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'They are transverse and all travel at the same speed in a vacuum, $3.00 \\times 10^{8}\\ \\mathrm{m\\,s^{-1}}$.', correct: true },
          { text: 'They are longitudinal and need a medium to travel through.' },
          { text: 'They are transverse, and their speed in a vacuum increases with frequency.' },
          { text: 'They all have the same wavelength in a vacuum.' },
        ],
      },
      solution: () => [{ text: 'Electromagnetic waves are oscillating electric and magnetic fields at right angles to the direction of travel, so they are transverse and need no medium. In a vacuum every frequency travels at $c$; the wavelength is then fixed by $c = f\\lambda$.' }],
      markscheme: () => [{ note: 'Transverse; same speed c in a vacuum.' }],
    },
  ],
});
