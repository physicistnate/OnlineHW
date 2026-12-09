# Rice Education Online HW System

Static Vite/React/TypeScript homework site: per-student numbers, examiner-style marking
(rounding-aware tolerance, method-by-method error carried forward), printable papers and keys.
Courses: IB Physics SL/HL, AP Physics C: Mechanics, University Physics I, University Modern
Physics, IB++ Physics/Math.

**Read `PROJECT_GUIDE.txt` before changing anything.** It is the full manual. Section 4 covers
marking, section 7 lists every file, section 8 covers adding and revising questions, and section
10 lists decisions to review. Update it in the same commit whenever behaviour or conventions change.

## Workflow
- One batch of work (a review round, a new topic) = one branch, one PR. Use the branch the
  session's environment names; otherwise `claude/<topic>`. Never push to `main`.
- Do not open a PR unless asked. If a PR for the branch is open, update its description
  instead (REST only: `gh api repos/physicistnate/OnlineHW/pulls/<n> -X PATCH -F body=@file`;
  GraphQL and `gh pr` fail here).
- Push with retries: `git push -u origin <branch>` (retry up to 4 times with backoff).
- Commit messages and PR text never name the model. End commit messages with the attribution
  trailers the session gives you.
- Never put the user's email or personal details in commits, PRs or external requests.
- Comment on GitHub only when asked.
- Write tool scripts that contain `$${` with the Write tool and run them. The shell safety
  check blocks heredocs containing that sequence.
- Give short progress lines during long work. Cite web sources with markdown links.

## Commands
- `npm test`: the full suite (about 3 minutes, includes `tests/sweep.test.ts` over every
  allowed set of numbers). For a quick loop run single files: `npx vitest run tests/<file>`.
- `npx tsc --noEmit -p .`: type check (also covers the tests).
- `npm run build`, then `npx vite preview --port 4173 --strictPort` (in the background) for browser checks:
  run `node /home/user/OnlineHW/tests/browser/<suite>.cjs` from a scratch folder (they write
  screenshots). Run them only when screens, printing or saved data changed.

## Content rules (details in PROJECT_GUIDE.txt section 8)
- Spelling: British in IB and IB++ questions; US in AP and university ("General" style).
- Templates: `defineQuestion({ id, version, params, constraint?, compute(p, c), stem, parts })`.
  Ids are permanent. `c.carry(x, 'answerKey')` enables follow-through; `c.assume(cond)` guards
  domains (arcsine, division, logarithm, Doppler) and physical limits (a speed below c, a
  negative potential before √(−2V)) wherever a carried value enters; use
  `Math.abs(c.carry(...))` only when either sign is possible and only the size is used next.
- Alternative methods are `<answer>__name` and must agree exactly; an accepted approximation is
  `<answer>__approx…` and may differ by at most 5%.
- Exact counts: `integer: true`. Probabilities and fractions: `max: 1`. A speed in units of c:
  `below: 1`. Times, distances and sizes: `positive: true`. Every dimensional answer has a
  `unit` (a function of the version when versions use different units). Efficiencies are
  decimal fractions.
- Smooth curves: graph `join: 'none'` with `markBy: 'points'`, and the true curve in the key.
- Multiple-choice explanations name options by content, never position (options are shuffled;
  base papers use a fixed mixed order; older assignments keep the written order).
- Numbers written with LaTeX inside a sentence go inside `$…$` (the tests flag raw LaTeX).

## Revising a question that may have been assigned
If a change alters how any existing answer is marked (numbers, choices, constraints, formulas,
correct answers, option meaning or key, parts or marks, units, accepted inputs, guards,
follow-through):
1. Copy the file as it was into `src/content/archive/<id>-v<N>.ts` (imports become
   `../../engine/...`), register it in `src/content/archive/index.ts`.
2. Raise `version` in the active file.
Wording, figures, and markscheme lines that change no marks are fixed in place. Archived
revisions are not edited, except display-only fixes noted in their header comment.

## Skills
- `review-fix`: work through a pasted review.
- `add-question`: write new questions.
- `verify`: choose and run the right checks.
