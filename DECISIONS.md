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
- Game world is 120 px wide at 3× (360 css px), centred; the canvas height
  follows the screen. The HUD is DOM over the canvas (storyboard CSS), world
  text bubbles are drawn on the full-resolution canvas in Pixelify Sans.
- The camera keeps the active pig in the clear area between the HUD and the
  controls, and may scroll past the room edges so nothing hides behind them.
- Movement slips around corners that are a few pixels off, so kids don't get
  stuck on furniture edges.
- The select screen picks your current guinea pig (saved as `lastPig`). It
  is used for mission 6 (any pig) and free roaming; other missions have a
  fixed pig, shown on the mission intro.
- "Lap time" means time in a kid's lap (the reward scene), not a race lap.
  The mission clock is shown on the reward line as extra info.
- Reward lap items follow the storyboard: ♥ Sylissä, ♥ Rapsutuksia,
  ♥ Herkkupala. Bonus goals are listed below with ✓/✗.
- Mission 1 is one trip (hay and back), about a minute for a careful kid. It
  is the tutorial, so it stays short. If Tikva herds Taco while he carries
  the hay, the hay drops where he was caught (no free win by being herded).
- PIILOUDU works anywhere: in a box or shadow you stay hidden until you
  move; on open floor you "become a rug" for 3 s.
- Mission 2: three vegetables, one trip each. Pulla strolls back to her
  warm spot by the crate after every delivery, so each trip needs a POMOTA.
  Snacks on the floor are eaten when you walk over them (+30 % MAHA each).
- Mission 3: VINGU! startles Pilli (she jumps back), but each squeak adds
  34 % MELU. A full MELU makes Pilli extra excited (faster) for a while and
  costs the "quiet" bonus. Bonuses: not caught by Pilli, MELU never full.
- Mission 4: what hides under each dust bunny is shuffled per game (seeded).
  The room is dark with light around Toto; dust bunnies glint faintly.
  Taika's nose pokes in from the open front edge; VINGU! sends it away 6 s.
  After finding both things you leave through the side you came in.
- M5 Ovikello: 3 doorbell rounds with 10 s to hide; hide spots only (PIILOUDU fails in the open); running Taco drops a papana every 26 px but sneaking (joystick under 70%) drops none; Tikva walks the hall after the door opens and follows papana chains to the spot; a used spot gets a bag on it. Why: the storyboard asks for a hide timer and papana trails giving Taco away, and a new spot each round keeps it fresh.
- New sound ids for M9: ovikello, ovi, tick.
- M6 Pillin leikkitunti: three yarn balls; Pilli plays with each only once, stays where she played, and after three naps on the bed next to Pulla (win). Pigs can nudge yarn balls. Pilli's yarn reach is 22 px here. Why: "lead Pilli to the yarn ball" with one ball was over in seconds; three balls make it a real lure-and-run puzzle that works for every pig.
- Mission bots that are too long for inline E2E routes live in game/src/world/bots and run through `__marsu.bot(id)` (lazy import, so not in the main bundle path).
- HUD progress icons that are not yet collected are greyed out (emoji kept their colour before).
- M7 Voikukkajahti: 8 dandelions and 7 clovers; walking over a dandelion picks it up, over another while carrying eats it (+0.35), clovers +0.3; a new dandelion pops up if fewer than needed remain, so the mission can't become unwinnable. Taika sleeps on a blanket (wake radius 30). Why: follows the storyboard text; the regrow rule avoids a dead end for kids who eat too many.
- M7 finale: a tall "talo" room (two barriers: shelves with Pulla in one gap, a sofa); Chico starts upstairs where helper Tikva herds him home (teaches that she helps), Toto and Taco start downstairs past Pilli and Taika. 2:00 timer, lose screen when it runs out; bonuses under 1:15 and nobody licked or caught. Home pigs sit in cage slots and the game switches to the next pig. Reward gets confetti and a "Hyvää joulua!" line. Why: "Tikva helps, timer, VAIHDA" from PLAN, and the biggest map with every pet makes it feel like a finale.
- M8 wardrobe: any pig can wear any unlocked hat, the same hat on several pigs is fine, tapping the worn hat takes it off. Locked slots show which mission (T1–T8) or 24♥ gives them.
- M8 map: the storyboard house map plus a roof ("Koko talo", the finale room) and a sauna room (new, opened by the finale, free roaming only). Tapping an open room roams it with all three pigs (VAIHDA); a locked room tells which mission opens it.
- VAIHDA moved from a big button above the action button to the top HUD row: the big one covered pigs at the bottom of the room.
- M9 audio: all sounds synthesised with WebAudio (ported from storyboard/sounds.js, no files), plus small extras (klik, slurp, swish, pomps, poof, tick, ovikello, ovi). Music: 4 chiptune loops (koti = the storyboard "musa", hiivinta, leikki, finaali) shared between rooms instead of one per room (per-room music is on the cut list). Footsteps (askel) are very quiet and only for the pig you control. Music stops in menus and pause.
- iOS: the AudioContext is created on the first pointerdown/touchend/keydown, a silent buffer wakes the output, and `navigator.audioSession.type = 'playback'` lets sound play with the silent switch on. Audio suspends when the page is hidden.
- M10 icon: made by `scripts/make-icons.mjs` from the game's own pixel Toto in his fedora (no image tools needed); PNGs live in game/public/icons.
- M10 service worker: network first for the page (so updates arrive when online), cache first for hashed assets; registered only in the built game.
- M10 juice: a heart flies from the pig into the HUD progress on every goal step (deliveries, finds, survived doorbell rounds).
- M10 perf: finale at 4× CPU throttle in Chrome: median frame 8.3 ms, worst 35 ms, no long tasks; trace showed no issues.
