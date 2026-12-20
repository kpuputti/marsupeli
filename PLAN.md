# Marsupeli build plan

The storyboard (`storyboard/index.html`) is the spec. This file says in what
order to build it, when each part is done, and how to test it.

## Target and constraints

- **Device:** iPhone SE 2nd/3rd gen in Mobile Safari, portrait. The viewport is
  375×667 CSS px, but with Safari's bars only about 375×550 is visible.
  Design for both. Pages added to the home screen get the full height.
- **Pixel grid:** the game is drawn at a low resolution, 120 game px wide,
  scaled up with whole-number scaling (3×) and `image-rendering: pixelated`.
  The visible height in game px varies (about 180–220 rows). Rooms can be
  taller than the screen; the camera follows the active guinea pig.
- **Camera:** angled top-down, as in the storyboard. Characters are side-view
  sprites drawn in y order. Furniture is drawn as a front face plus a top.
- **Controls:** a virtual joystick at the bottom left and the action buttons
  at the bottom right (power, PAPANA), as in the storyboard. Also support the
  keyboard for desktop testing: arrows/WASD, Space for the power, P for
  PAPANA.
- **Mobile Safari details to get right:**
  - Turn on audio on the first touch (`AudioContext.resume()` inside a
    `touchend` handler). If `navigator.audioSession` exists, set its type to
    `'playback'` so sound plays even with the ringer switch on silent.
  - Use `touch-action: none` and no text selection, and stop double-tap zoom
    and page scrolling in the game.
  - Respect safe areas, and use `100dvh` rather than `100vh`.
  - Safari deletes `localStorage` for websites not visited in 7 days. Home
    screen web apps are exempt, so the first screen should gently suggest
    "Lisää Koti-valikkoon" (Add to Home Screen) when not running standalone.
  - Include a web app manifest, `apple-touch-icon` and
    `apple-mobile-web-app-capable`, so the home screen version runs full
    screen.
- **Performance:** steady 60 fps on an iPhone SE. Draw to an offscreen canvas
  at game resolution, then scale it up once per frame. Cache each sprite as
  an `ImageBitmap` or canvas, never re-rasterising figures every frame.

## Architecture

- `game/` is the Vite root; `npm run build` outputs to `dist/`, with base
  path `/marsupeli/` for GitHub Pages.
- `game/src/`:
  - `engine/`: fixed timestep (60 Hz) loop, input, camera, collision
    (axis-aligned boxes), seeded random numbers, scene manager.
  - `art/`: ported from `storyboard/art.js`: figures, palettes,
    `pixelCells`, the hats. Plus a sprite cache.
  - `world/`: room definitions as data (size, walls, furniture boxes, spawn
    points, goals). Each pet's behaviour lives in its own module.
  - `missions/`: one file per mission: setup, goals, win and lose, how
    hearts are scored, hints.
  - `ui/`: heads-up display, select screen, mission list, reward cutscene,
    wardrobe, house map, settings.
  - `audio/`: ported from `storyboard/sounds.js`, plus music and mute.
  - `save.js`: `localStorage` under `marsupeli-save`, with a version number.
    The shape is the one shown in the storyboard.
- **Deterministic game logic:** all game logic runs in `update(dt)` with
  fixed steps and seeded random numbers. Drawing only reads the state. This
  is what makes the bot tests possible.
- **Debug hook:** with `?debug`, expose `window.__marsu` with:
  - `step(n)`: advance n fixed steps.
  - `input({x, y, power, papana})`: simulate controls.
  - `state()`: plain data snapshot.
  - `start(missionId, pig)`, `goto(screen)`, `save()`, `reset()`.
  - `setSeed(n)`.

  E2E tests and screenshot checks use it.

## Test strategy

- **Unit tests (Vitest):**
  - save/load and migrations
  - heart scoring
  - stomach meter
  - each pet behaviour's state machine: Tikva sniff and herd, Taika lick,
    Pulla block, Pilli chase
  - collision
  - mission win and lose rules
- **E2E (Playwright, WebKit, `iPhone SE` profile):**
  - **Smoke:** the page loads with no console errors, the select screen
    shows, and touch on the joystick moves the guinea pig.
  - **Bot playthrough of every mission:** a scripted route through the debug
    hook that wins the mission. Checks that the reward screen appears, the
    hearts are saved, the hat and room unlock, and everything survives a page
    reload.
  - **Lose and retry paths:** for example, getting herded back to the cage
    costs time but the mission can still be finished.
  - **Layout:** at 375×550 and 375×667, nothing important is cut off and
    the buttons don't cover the goal.
- **Visual check:** after each milestone, take chrome-devtools MCP
  screenshots at 375×667 of the new screens, compare them with the
  storyboard, and fix what looks off.

## Fun checklist (check for every mission)

- [ ] Easy for a 12-year-old on the first try. Losing is rare, and you can
      always retry right away.
- [ ] Lasts 2–4 minutes. The goal is clear from the first screen (a
      one-line objective plus a sparkle on the target).
- [ ] Every button press gets a sound and something visible: a squeak bubble,
      a puff, a papana bounce, a small screen shake on POMOTA.
- [ ] The pets act in character: Tikva sniffs and herds, Taika licks, Pulla
      won't move, Pilli plays.
- [ ] At least one funny moment, such as a "PLOP!", "SLURP!" or "nuuh nuuh".
- [ ] Ends in lap time with hearts. 3♥ is reachable without being perfect.

## Hearts (default rule, adjustable per mission)

- 1♥: mission finished.
- 2♥: plus one bonus. Mission-specific, e.g. not caught, didn't overeat,
  under the target time.
- 3♥: plus both bonuses.

Show the bonus goals on the mission intro so kids know how to get 3♥.

## Milestones

Each one ends with: tests green, screenshots checked, `PROGRESS.md` updated,
commit, `gh stack push`.

### M0 · Setup
- Vite + Vitest + Playwright (WebKit; install with
  `npx playwright install webkit`) in `package.json` scripts: `dev`,
  `build`, `preview`, `test`, `test:e2e`.
- A GitHub Actions workflow that builds and deploys to Pages. It only works
  once the user enables Pages.
- Pixelify Sans bundled locally.
- Debug hook skeleton.
- Submit the stack: `gh stack submit --auto`, then `gh pr edit` the new PR's
  title and description.
- **Done when:** `npm test`, `npm run test:e2e` (a trivial smoke test) and
  `npm run build` pass. The draft PR exists.

### M1 · Engine and movement
- The canvas scales to the iPhone SE screen.
- Fixed-step loop, joystick and keyboard input, camera following the
  guinea pig, collision with walls and furniture, drawing in y order.
- Guinea pig sprites ported from the storyboard, with a 2-frame walk wobble.
- Test room: the living room from storyboard mission 1.
- **Done when:** a guinea pig walks around the room smoothly on touch and
  keyboard. The E2E test moves it with simulated touch, and the unit tests
  for collision pass.

### M2 · Game flow, saving and the reward
- Screens: title/select (the three guinea pigs, the storyboard's select
  screen), mission list (hearts, locked missions), the mission intro, and the
  reward cutscene (lap and petting, hearts, the unlocked hat and room).
- Save and load, plus settings (sound on/off, "Aloita alusta" with a
  confirmation).
- **Done when:** you can move through all the screens, progress survives a
  reload, and the unit tests for saving pass.

### M3 · Mission 1, Heinävarkaus (Taco)
- PIILOUDU: hide in shadows and boxes.
- PAPANA: drop one, and it attracts Tikva.
- Tikva AI:
  - patrols the room
  - notices Taco when he's not hidden, and herds him back
  - stops to sniff a papana
- Goal: reach the hay and get back home.
- The heads-up display matches the storyboard.
- **Done when:** a bot playthrough wins with 3♥, and the fun checklist
  passes.

### M4 · Mission 2, Kurkkuryöstö (Chico)
- POMOTA: a stare in the facing direction that moves pets aside, with a small
  screen shake.
- Pulla naps in the way.
- Snacks fill the MAHA meter. A stomach ache means slow movement plus
  automatic papanat.
- **Done when:** the bot wins, the stomach-meter unit tests pass, and the fun
  checklist passes.

### M5 · Mission 3, Kultainen porkkana (Toto)
- VINGU!: dogs back off. Pilli gets excited, and the noise meter fills.
- Pilli chases and sends a yarn ball rolling.
- Kids' room.
- **Done when:** the bot wins, and the fun checklist passes.

### M6 · Missions 4–7
- **4 Sohvan alla:** under the sofa, dust bunnies, Taika's nose, VINGU!.
- **5 Ovikello soi!:** a 10 s countdown to hide; papana trails give you
  away.
- **6 Pillin leikkitunti:** any guinea pig, lead Pilli to the yarn ball.
- **7 Voikukkajahti:**
  - Garden, 5 dandelions, carried home rather than eaten.
  - Taika licks: MÄRKÄ, slow for 3 s.
- One commit per mission.
- **Done when:** a bot playthrough wins each mission, and the fun checklist
  passes for each.

### M7 · Mission 8, Kotiin ennen lapsia (finale)
- Switch between all three guinea pigs (a VAIHDA button). A timer runs, and
  Tikva helps by herding toward the cage.
- Reward: lap time for all three.
- **Done when:** the bot wins, and the finale feels like a finale.

### M8 · Hats and rooms
- Hats on every guinea pig in every view (select, play, reward), using the
  storyboard's `HATS`.
- Wardrobe screen. House map with room unlocks. The golden hat for all 24♥.
- Unlocked rooms can be roamed freely, with no goal.
- **Done when:** E2E checks that unlocks persist and that a worn hat shows in
  play.

### M9 · Sound and music
- Port all 16 sounds from the storyboard. Hook each one to its event.
- One short chiptune loop per room (at least one shared loop).
- Mute toggle, saved. iOS audio unlock and `audioSession`.
- **Done when:**
  - Sounds trigger on their events (unit-test the event-to-sound mapping).
  - There are no errors on WebKit.
  - Sound only starts after the first touch.

### M10 · Polish and fun pass
- Go through the fun checklist for all missions again. Add juice:
  - particles
  - squeak bubbles
  - hearts flying into the HUD
  - a gentle tutorial hint on mission 1
- The "Lisää Koti-valikkoon" hint when not standalone.
- App icon (pixel Toto with hat), manifest, and a service worker for offline
  play.
- Performance check: no long frames in a Chrome performance trace on CPU
  throttling 4×.
- **Done when:** everything is green, and screenshots of every screen are
  compared with the storyboard.

### M11 · Final check and hand-off
- A full E2E run on WebKit iPhone SE, covering all 8 missions in order from
  a fresh save.
- `README.md`:
  - how to run it
  - how to make the repo public and enable Pages (Settings → Pages →
    GitHub Actions)
  - how the kids add it to their home screen
  - known limits
- Update the PR description. Write the morning summary in `PROGRESS.md`.

## Cut list (if time runs short, cut from the top)

1. Free roaming in unlocked rooms (keep the unlocks as map decoration).
2. Separate music per room (keep one shared loop).
3. The service worker and offline mode (the home screen icon still works).
4. The house map screen (show the unlocked rooms in the mission list
   instead).
5. The golden hat for 24♥.
6. Tutorial hints beyond mission 1.

Never cut: any of the 8 missions, lap time with hearts, hats, saving, sound
effects, the pet behaviours, and working on an iPhone SE in Safari.
