---
name: review-fix
description: Work through a pasted review of the question bank (numbered findings from another system or a teacher). Use when the user pastes review findings and asks for them to be fixed.
---

# Fixing a review round

1. **Plan.** List every finding with an id (A1…, B1…). Track them with the task tool. Group the
   findings by area: engine, content, presentation, tests.
2. **Reproduce first.** For each finding, confirm the reported case with the engine before
   changing anything, using a temporary `tests/zz-*.test.ts` file. Delete it after use. If a
   finding is wrong, say so with the evidence; don't "fix" correct physics.
3. **Fix everywhere the finding applies:** the template, the worked solution, the markscheme,
   the online marking and the printed key. Look for the same pattern in related questions.
4. **Versions.** Apply the revision rule in `CLAUDE.md`. Archive before editing: copy the file
   from the commit the review names (`git show <sha>:<path>`) into `src/content/archive/`,
   register it, then raise the version.
5. **Tests.** Add `tests/review<N>.test.ts` with one test per counterexample. Use the exact inputs
   from the review, and the archived revision's old answer where one was archived. If older
   tests break, update them only where the old behaviour was the bug; say why in a comment.
6. **Docs.** Update `PROJECT_GUIDE.txt`:
   - new conventions in sections 4 and 8;
   - new files in section 7;
   - open decisions in section 10.
7. **Verify** with the `verify` skill: the full suite, and the browser suites if screens or
   printing changed. Add a browser suite for on-screen and print items.
8. **Ship.** Commit (message lists the areas; attribution trailers), push, and update the open
   PR's description through the REST API.
9. **Report:**
   - the verified cases with the test that covers each;
   - the items that need the author's decision, each with the default chosen;
   - the archived revisions;
   - any old assignments that need an erratum.
