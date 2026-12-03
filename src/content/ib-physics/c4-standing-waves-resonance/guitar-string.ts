import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Open strings of a guitar in standard tuning (equal temperament, A4 = 440 Hz). */
const STRINGS: Record<string, { note: string; f: number }> = {
  E2: { note: 'E₂', f: 82.4 },
  A2: { note: 'A₂', f: 110 },
  D3: { note: 'D₃', f: 146.8 },
  G3: { note: 'G₃', f: 196 },
};

const INTERVALS: Record<number, string> = { 5: 'a perfect fourth', 7: 'a perfect fifth', 12: 'an octave' };

const L = 0.648; // vibrating length of an open string, m

export default defineQuestion({
  id: 'ibp-c4-guitar-string',
  version: 1,
  title: 'The physics of a guitar: harmonics, frets and musical intervals',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.3', 'ibp.C.4.1'],
  uses: ['ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    str: { choices: Object.keys(STRINGS), base: 'A2' },
    n: { choices: [2, 3, 4], base: 3 },
    k: { choices: [5, 7, 12], base: 7 },
  },

  compute: (p, c) => {
    const f1 = STRINGS[p.str].f;
    const lam = 2 * L;
    const v = f1 * c.carry(lam, 'lam', 3);
    const fn = p.n * f1;
    const Lk = L / 2 ** (p.k / 12); // m
    return { lam, v, fn, Lk: Lk * 100 };
  },

  stem: ({ p }) =>
    `A guitar string is fixed at both ends, ${Q(L, 'm')} apart. When plucked, the ${STRINGS[p.str].note} string vibrates mainly in its fundamental mode, with a frequency of ${Q(STRINGS[p.str].f, 'Hz')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the fundamental standing wave on the string.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ r }) => [{ text: 'Both ends are fixed, so both are nodes. In the fundamental there are no other nodes, so the string is half a wavelength long:', math: tex`\lambda = 2L = 2 \times ${L} = ${fmtA(r.lam)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = 2L = ${fmtA(r.lam)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the speed of the travelling waves on the string.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [{ text: 'The standing wave is made by waves travelling both ways along the string and reflecting at the ends.', math: tex`v = f\lambda = ${STRINGS[p.str].f} \times ${fmtW(r.lam)} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ p }) => `Calculate the frequency of the ${['', '', 'second', 'third', 'fourth'][p.n]} harmonic of the string.`,
      response: { kind: 'numeric', answer: 'fn', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ p, d, r }) => [
        { text: `The $n$th harmonic fits $n$ half-wavelengths on the string, so $\\lambda_n = 2L/n$ and $f_n = nf_1$.`, math: tex`f_${d.n} = ${p.n} \times ${STRINGS[p.str].f} = ${fmtA(r.fn)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.fn)}\ ${u('Hz')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ p }) =>
        `Pressing the string against a fret shortens the part that vibrates; the tension, and so the wave speed, stays the same. In equal temperament, each fret raises the frequency by a factor of $2^{1/12}$. Calculate the vibrating length, in cm, needed to play a note ${p.k} frets (${INTERVALS[p.k]}) above the open string.`,
      response: { kind: 'numeric', answer: 'Lk', symbol: 'L', unit: 'cm', positive: true },
      solution: ({ p, r }) => [
        { text: `With the speed fixed, $f = v/2L$, so the frequency is inversely proportional to the length. Raising the frequency by a factor $2^{${p.k}/12}$ needs a length that is shorter by the same factor:`, math: tex`L = \frac{64.8}{2^{${p.k}/12}} = ${fmtA(r.Lk)}\ ${u('cm')}` },
        ...(p.k === 12 ? [{ text: 'An octave doubles the frequency, so the 12th fret is exactly halfway along the string.' }] : []),
      ],
      markscheme: ({ r }) => [{ mark: '$f \\propto 1/L$ at constant speed' }, { mark: tex`$L = ${fmtA(r.Lk)}\ ${u('cm')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'A guitarist touches the open string lightly at its midpoint and plucks it. This forces a node at the midpoint. Which frequencies can the string now vibrate at?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Only the even harmonics: $2f_1, 4f_1, 6f_1, \\ldots$', correct: true },
          { text: 'Only the odd harmonics: $f_1, 3f_1, 5f_1, \\ldots$' },
          { text: 'All the harmonics: $f_1, 2f_1, 3f_1, \\ldots$' },
          { text: 'Only $f_1/2$, because the vibrating length is halved' },
        ],
      },
      solution: () => [{ text: 'A mode survives only if it already has a node at the midpoint. The $n$th harmonic has nodes at $x = L/n, 2L/n, \\ldots$, which include $L/2$ only when $n$ is even. So the fundamental disappears and the note jumps up an octave, to $2f_1$: the bell-like “harmonics” guitarists play.' }],
      markscheme: () => [{ note: 'Even harmonics only.' }],
    },
    {
      label: '(f)',
      marks: 1,
      prompt: () => 'The vibrating string produces a sound wave in the air. Which row compares the sound wave in the air with the wave on the string?',
      response: {
        kind: 'mcq',
        columns: ['Frequency', 'Wavelength'],
        options: () => [
          { cells: ['the same', 'different'], correct: true },
          { cells: ['different', 'the same'] },
          { cells: ['the same', 'the same'] },
          { cells: ['different', 'different'] },
        ],
      },
      solution: () => [{ text: 'The air is pushed back and forth at the frequency of the string, so the frequency is the same. Sound travels at about 340 m s⁻¹ in air, a different speed from the waves on the string, so by $v = f\\lambda$ the wavelength is different.' }],
      markscheme: () => [{ note: 'Same frequency; different wavelength (different speed).' }],
    },
  ],
});
