import { defineQuestion } from '../../../engine/define';

/** Mass and charge as powers of 2, in units of the proton’s mass m and charge e. */
const PARTICLES: Record<string, { name: string; article: string; lm: number; lq: number }> = {
  proton: { name: 'proton', article: 'a', lm: 0, lq: 0 },
  deuteron: { name: 'deuteron', article: 'a', lm: 1, lq: 0 },
  alpha: { name: 'alpha particle', article: 'an', lm: 2, lq: 1 },
};
const PAIRS: Record<string, [string, string]> = {
  'alpha-proton': ['alpha', 'proton'],
  'proton-alpha': ['proton', 'alpha'],
  'deuteron-proton': ['deuteron', 'proton'],
  'proton-deuteron': ['proton', 'deuteron'],
  'alpha-deuteron': ['alpha', 'deuteron'],
  'deuteron-alpha': ['deuteron', 'alpha'],
};
const SAME = ['speed', 'kinetic energy', 'momentum'];
/** 2^(j/2) in LaTeX. */
const ROOT2: Record<string, string> = {
  '-4': '\\tfrac{1}{4}',
  '-3': '\\tfrac{1}{2\\sqrt{2}}',
  '-2': '\\tfrac{1}{2}',
  '-1': '\\tfrac{1}{\\sqrt{2}}',
  '0': '1',
  '1': '\\sqrt{2}',
  '2': '2',
  '3': '2\\sqrt{2}',
  '4': '4',
};

/** The ratio r₁/r₂ as 2^(j/2), for each quantity the two particles share. r = mv/qB = p/qB = √(2mEk)/qB. */
function exponents(pair: string) {
  const [A, B] = PAIRS[pair].map((k) => PARTICLES[k]);
  const dm = A.lm - B.lm;
  const dq = A.lq - B.lq;
  return { speed: 2 * (dm - dq), 'kinetic energy': dm - 2 * dq, momentum: -2 * dq } as Record<string, number>;
}

/** The right ratio and three others: the other shared quantities first, then neighbouring values. */
function choices(pair: string, same: string) {
  const js = exponents(pair);
  const right = js[same];
  const picks: number[] = [];
  for (const j of [js.speed, js['kinetic energy'], js.momentum, right + 2, right - 2, right + 1, right - 1, right + 4, right - 4]) {
    if (j !== right && !picks.includes(j) && Math.abs(j) <= 4 && picks.length < 3) picks.push(j);
  }
  return { right, all: [right, ...picks].sort((x, y) => x - y), js };
}

export default defineQuestion({
  id: 'ibp-d3-particle-paths-mcq',
  version: 1,
  title: 'Radii of the paths of different particles in the same magnetic field',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {
    pair: { choices: Object.keys(PAIRS), base: 'alpha-proton' },
    same: { choices: SAME, base: 'kinetic energy' },
  },

  compute: () => ({}),

  stem: ({ p }) => {
    const [A, B] = PAIRS[p.pair].map((k) => PARTICLES[k]);
    return `${A.article === 'an' ? 'An' : 'A'} ${A.name} and ${B.article} ${B.name} enter the same uniform magnetic field, moving at right angles to the field with the same ${p.same}. The masses of the proton, deuteron and alpha particle are $m$, $2m$ and $4m$, and their charges are $+e$, $+e$ and $+2e$. What is $\\dfrac{\\text{radius of the path of the ${A.name}}}{\\text{radius of the path of the ${B.name}}}$?`;
  },

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => {
          const { right, all } = choices(p.pair, p.same);
          return all.map((j) => (j === right ? { text: `$${ROOT2[j]}$`, correct: true } : { text: `$${ROOT2[j]}$` }));
        },
      },
      solution: ({ p }) => {
        const [A, B] = PAIRS[p.pair].map((k) => PARTICLES[k]);
        const { right, js } = choices(p.pair, p.same);
        const rule: Record<string, string> = {
          speed: 'With the same speed, $r \\propto \\dfrac{m}{q}$.',
          'kinetic energy': 'With the same kinetic energy, $p = \\sqrt{2mE_k}$, so $r \\propto \\dfrac{\\sqrt{m}}{q}$.',
          momentum: 'With the same momentum, $r \\propto \\dfrac{1}{q}$: the mass does not matter.',
        };
        return [
          { text: `The magnetic force provides the centripetal force, $qvB = \\dfrac{mv^2}{r}$, so $r = \\dfrac{mv}{qB} = \\dfrac{p}{qB}$. ${rule[p.same]}` },
          { text: `For the ${A.name} and the ${B.name} this gives a ratio of $${ROOT2[right]}$.` },
          {
            text: `Holding a different quantity equal gives a different ratio: ${SAME.filter((q) => q !== p.same)
              .map((q) => `the same ${q} would give $${ROOT2[js[q]]}$`)
              .join(', and ')}.`,
          },
        ];
      },
      markscheme: () => [{ note: 'r = mv/qB = p/qB = √(2mEk)/qB.' }],
    },
  ],
});
