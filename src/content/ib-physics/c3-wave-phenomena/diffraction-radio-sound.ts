import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

const V_SOUND = 340;

export default defineQuestion({
  id: 'ibp-c3-diffraction-radio-sound',
  version: 1,
  title: 'Diffraction: radio behind hills and sound through doorways',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.4'],
  uses: ['ibp.C.2.5', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 1,

  params: {
    fLW: { choices: [153, 198, 252], base: 198 },
    fFM: { choices: [88, 96, 104], base: 96 },
    fs: { choices: [125, 250, 500], base: 250 },
  },

  compute: (p) => {
    const lamLW = IB.c / (p.fLW * 1e3);
    const lamFM = IB.c / (p.fFM * 1e6);
    const lamS = V_SOUND / p.fs;
    return { lamLW, lamFM, lamS };
  },

  stem: ({ d }) =>
    `A village lies in a valley behind a hill about 1 km wide. It can receive radio signals from two transmitters on the far side of the hill: a long-wave station broadcasting at ${Q(d.fLW, 'kHz')} and an FM station broadcasting at ${Q(d.fFM, 'MHz')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the long-wave signal.',
      response: { kind: 'numeric', answer: 'lamLW', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{c}{f} = \frac{3.00 \times 10^{8}}{${d.fLW} \times 10^{3}} = ${fmtA(r.lamLW)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lamLW)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the FM signal.',
      response: { kind: 'numeric', answer: 'lamFM', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{c}{f} = \frac{3.00 \times 10^{8}}{${d.fFM} \times 10^{6}} = ${fmtA(r.lamFM)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lamFM)}\ ${u('m')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Which signal is received better in the village, and why?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Long wave: its wavelength is comparable with the size of the hill, so it diffracts round the hill into the valley.', correct: true },
          { text: 'FM: its shorter wavelength diffracts more, so it spreads further round the hill.' },
          { text: 'FM: its higher frequency means it travels faster.' },
          { text: 'Both equally: all electromagnetic waves diffract by the same amount.' },
        ],
      },
      solution: () => [{ text: 'Diffraction is significant when the wavelength is similar to (or larger than) the size of the obstacle or gap. Long-wave radio (wavelength over a kilometre) bends round the hill; FM (a few metres) passes over it in nearly straight lines and leaves a radio “shadow” behind it.' }],
      markscheme: () => [{ note: 'Long wave; wavelength comparable to the hill, so significant diffraction.' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `In a house in the village, a sound of frequency ${Q(d.fs, 'Hz')} passes through an open doorway 0.90 m wide. Calculate the wavelength of the sound. The speed of sound is ${Q(V_SOUND, 'm s-1')}.`,
      response: { kind: 'numeric', answer: 'lamS', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{v}{f} = \frac{${V_SOUND}}{${d.fs}} = ${fmtA(r.lamS)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lamS)}\ ${u('m')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'You can hear someone talking in the next room through the open doorway, but you cannot see them. Why?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Sound wavelengths are similar to the width of the doorway, so sound spreads out through it; light’s wavelength is far smaller, so it hardly spreads.', correct: true },
          { text: 'Sound is longitudinal, and only longitudinal waves diffract.' },
          { text: 'Sound travels more slowly than light, so it has more time to bend.' },
          { text: 'Light is absorbed by the air in the doorway, but sound is not.' },
        ],
      },
      solution: () => [{ text: 'All waves diffract. Speech has wavelengths from tens of centimetres to a few metres, similar to the doorway, so it spreads widely. Visible light has wavelengths of about 500 nm, around a million times smaller than the doorway, so its diffraction there is negligible.' }],
      markscheme: () => [{ note: 'Wavelength of sound comparable with the gap; light’s much smaller.' }],
    },
  ],
});
