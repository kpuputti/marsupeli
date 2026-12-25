# Puipulat

A Christmas present: a mobile web game for three kids (ages 12–14) starring
their guinea pigs Toto, Chico and Taco. It must be done by Christmas Eve
2026. The kids play it in Mobile Safari on iPhone SE phones (2nd/3rd gen,
375×667 CSS px, no notch), from GitHub Pages.

## Sources of truth

- `storyboard/index.html` is the spec for looks, screens, missions, rewards,
  pet behaviours, hats, sounds and saving. Open it in Chrome Canary through
  the chrome-devtools MCP when in doubt. Its JS (`art.js`, `pixel.js`,
  `angled.js`, `sounds.js`) holds the character art, hats and sound sketches
  to port.
- `PLAN.md` is the build plan: milestones, done criteria, the fun checklist,
  the test strategy and the cut list.
- `PROGRESS.md` says where the work is. Read it first when starting or
  resuming, and keep it current.
- `DECISIONS.md` logs every judgement call made without the user.

## Working rules (unattended overnight runs)

- Never stop to ask the user a question. The user is asleep. Make the most
  reasonable call, write it down in `DECISIONS.md` (one line: what, why), and
  carry on. Only stop for something truly destructive or outside this repo.
- Work through `PLAN.md` milestones in order (chapter 2: M12–M22). A milestone is done only when
  its "done when" list passes, including the tests.
- After each milestone:
  1. Run `npm test` (unit) and `npm run test:e2e` (Playwright WebKit as
     iPhone SE). Both must pass.
  2. Take phone-size screenshots of the new screens with the chrome-devtools
     MCP, compare them with the storyboard, and check the console for errors.
  3. Update `PROGRESS.md`, commit, and `git push`.
- Commit often, at least once per milestone. End commit messages with the
  `Co-Authored-By` line from the harness.
- If something is stuck for more than ~30 minutes, write the problem in
  `PROGRESS.md` under "Blocked", pick the simplest workaround or move on to
  the next milestone, and come back later.
- If time or a milestone is clearly too big, cut using the cut list in
  `PLAN.md` (lowest priority first) and log it in `DECISIONS.md`.
- When every milestone is done, write a short morning summary at the top of
  `PROGRESS.md` (what's done, what was cut, what to playtest), then stop the
  `/loop` (ScheduleWakeup with `stop: true`).

## Git and GitHub

- Chapter 1 (M0–M11) is merged to `main`. Chapter 2 (M12–M22 in `PLAN.md`)
  is on branch `kpuputti/chapter-2`, branched from `main` (not stacked).
- After each milestone, `git push` the branch (`git push -u origin
  kpuputti/chapter-2` the first time).
- The user has approved one draft PR for `kpuputti/chapter-2`: create it
  with `gh pr create --draft`, then set the title and description following
  the template in the user's global CLAUDE.md. Never mark it ready and never
  merge. When updating the description, only change the `## 🤖` section.
- Don't make the repo public and don't change GitHub Pages settings; the
  user does that.

## Tech

- Plain JavaScript (ES modules) and a `<canvas>`, built with Vite. No game
  framework. Vitest for unit tests, Playwright with WebKit and the
  `iPhone SE` device profile for end-to-end tests.
- Game text is Finnish. Code, comments, docs and commits are English.
- Pixel font: Pixelify Sans at regular weight only (its bold C looks like O).
  Bundle it locally so the game works offline.
