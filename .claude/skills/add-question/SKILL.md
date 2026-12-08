---
name: add-question
description: Write new questions (or a topic's worth) for the bank in any course. Use when asked to add questions, cover a topic or standard, or extend a course.
---

# Adding questions

1. **Find the place.** Look up the course, topic and standards in `src/content/catalog.ts`.
   Copy a similar question in the topic's folder. Read `PROJECT_GUIDE.txt` section 8, and for
   IB++ the "Adding an IB++ question" notes.
2. **Write each template:**
   - `id` (permanent), `version: 1`, `topic`, `standards`, `level: 'HL'` where needed, `uses`
     for ideas from later topics.
   - `params` with steps that end exactly on `max` (`dp` or `sci` for display). Add a
     `constraint` for combinations that make no physical sense.
   - In `compute(p, c)`:
     - wrap reused values in `c.carry(value, 'answerKey')`, with a third argument of 3 before
       a subtraction of similar values;
     - add `c.assume(...)` guards;
     - name alternative methods `<answer>__name`;
     - use `snapZero` for answers that should be zero.
   - Response flags:
     - `positive: true` for sizes;
     - `integer: true` for exact counts;
     - `max: 1` for probabilities;
     - `below: 1` for a speed in units of c;
     - a `unit` for every dimensional answer.
   - Solutions: show substituted values with `fmtW()` and final answers with `fmtA()`. State
     the sign convention, and convert to SI before pm or nm.
   - Markschemes: one `{ mark }` per mark, and an "Allow ECF from (x)" note only where
     `compute()` really carries it.
   - Graphs: `join: 'none'` with `markBy: 'points'` for smooth curves, with the true curve in the key.
   - Multiple choice: exactly one correct option, and explanations that name options by content.
     Use `ordered: true` only for options in a natural order.
   - Spelling: British for IB and IB++, US for AP and university. Numbers written with LaTeX
     in sentences go inside `$…$`.
3. **Register** the question in the topic's `index.ts`. Update the topic coverage numbers in
   `tests/topics.test.ts` or `tests/ibpp.test.ts` if the counts there change.
4. **Verify.** Run `npx vitest run tests/templates.test.ts tests/sweep.test.ts tests/followthrough.test.ts tests/latex-text.test.ts`,
   then the full suite. For new interactive graphs or figures, add checks to a browser suite.
5. **Document.** Add the questions to `PROJECT_GUIDE.txt` (section 3 lists and section 7
   files), and to the home page status if it lists the topic.
