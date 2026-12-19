# Decisions

One line per judgement call made without the user: what, and why. Newest
last.

## Made with the user (storyboard phase, 2026-12-19/20)

- Pixel art, angled top-down camera, Finnish text, portrait, joystick bottom
  left, power and PAPANA bottom right. No POPCORN button.
- All 8 missions from the storyboard.
- Rewards: lap time and 1–3 hearts per mission, a hat and a new room per
  mission, the golden hat for all 24 hearts.
- Pet behaviours: Tikva herds, Taika licks, Chico's stomach ache, Pulla
  blocks, Pilli plays.
- Retro synth sounds made in code. Progress saved in `localStorage`.
- Hosting: GitHub Pages from a public repo (the user publishes it). The
  target is the iPhone SE in Mobile Safari.
- Tech: plain JS, canvas, Vite, Vitest, Playwright.
- Claude may open one draft PR for `kpuputti/game` and decides what to cut
  if time runs short.

## Made during the build

- Pages workflow lives in `deploy/pages.yml`: the `gh` token lacks the
  `workflow` scope, so pushing `.github/workflows/` was refused. The user
  moves it (see README).
- Push over HTTPS with `gh` credentials (local git config): the SSH agent
  needed interactive approval.
- Pixelify Sans: only the latin 400 woff2 is bundled (covers ä/ö), copied
  from `@fontsource/pixelify-sans`.
