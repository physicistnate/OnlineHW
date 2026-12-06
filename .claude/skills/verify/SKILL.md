---
name: verify
description: Choose and run the right checks for a change to the homework site, cheapest first, ending with the full suite before any commit. Use before committing or when asked whether something works.
---

# Verifying a change

Run the cheapest checks while working and the expensive ones once at the end.

1. **While editing:**
   - `npx tsc --noEmit -p .` (about 30 s);
   - the test files for the area you changed, e.g. `npx vitest run tests/review11.test.ts`,
     or `tests/templates.test.ts` with a name filter `-t <question-id>`.
2. **Content changes:** add `tests/latex-text.test.ts` and `tests/followthrough.test.ts`.
3. **Before committing:** `npm test`, the whole suite including `tests/sweep.test.ts`. It takes
   about 3 minutes; run it in the background and wait for its notification instead of polling.
   Report the file and test counts exactly. Never skip or weaken a test to get green.
4. **Only if screens, printing or saved data changed:**
   - run `npm run build`;
   - start `npx vite preview --port 4173 --strictPort` in the background;
   - from a scratch folder, run the relevant `node /home/user/OnlineHW/tests/browser/<suite>.cjs`
     (all 15 before a release);
   - stop the preview afterwards.
5. **Report:** say what ran and what was skipped, and why. If something fails, show the output
   and fix the cause.
