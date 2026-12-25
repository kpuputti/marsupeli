# Puipulat build plan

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

---

# Chapter 2 (Luku 2) build plan

Added 2026-12-25. The spec is the "Luku 2" section at the top of
`storyboard/index.html` (`storyboard/chapter2.js` holds the mission data,
the character facts, the scenes and the screens; `storyboard/art.js` holds
`simoSide`, `tooperttiSide` and the new hats). Milestones M12–M22 continue
the numbering above. Work on branch `kpuputti/chapter-2`.

## Decided with the user (2026-12-25)

- Chapter 1 is summer and autumn, chapter 2 is winter and ends on Christmas
  morning. Chapter 2 opens when mission 8 has at least 1♥.
- Simo's sniff **freezes** a guinea pig for 2 s.
- Mission 13 has a **KYLMÄ** (cold) meter.
- All 8 missions and places as storyboarded.
- Simo and Toopertti also visit chapter 1 rooms in free roaming once met.
- The kids already have **all 24♥** in chapter 1. So chapter 2's 3♥ must
  take real skill (but 1♥ stays easy), and their existing saves must load
  with everything intact.
- The kids love roaming with Taco and filling a room with papanat. Lean into
  it: see "Papana fun" in M19.

## Chapter 2 rules (from the storyboard)

- **Simo** (`world/pets/simo.js`): walks to the nearest animal he hasn't
  sniffed in the last ~8 s (guinea pigs and pets; papanat don't interest
  him). Sniffing a guinea pig freezes it 2 s ("nuuh nuuh"), then he trails it
  ~3 s. Sniffing a dog makes both stop ~3 s; Pilli plays with him ~3 s;
  Pulla hisses ("SSSH!") and he goes shy. Shy (VINGU!, POMOTA, Pulla's hiss,
  a Toopertti knock nearby): runs to the nearest hide spot, peeks out, ~5 s.
  Loses interest in a hidden guinea pig. Never freezes a pig twice in a row
  without a 4 s gap (no freeze-lock).
- **Toopertti** (`world/pets/toopertti.js`): outside a room's windows. A ♪
  chirp shows the next window ~2 s ahead, then "KOP KOP KOP". Each knock
  draws indoor pets to that window ~4 s (dogs bark at it, Pilli jumps onto
  the sill, Simo hides). Toto's VINGU! makes him answer "ti-ti-tyy!" and fly
  to the window nearest Toto. Outdoors he flies, lands, pecks food and can
  take an item left on the ground. Indoors (finale) he flies a loop through
  the room and every pet chases him.
- **Sliding** (kylpyhuone): on wet tiles velocity carries on with low
  friction; bath mats are normal ground. Must never let a pig get stuck in a
  wall or corner.
- **Darkness** (ullakko): reuse the under-the-sofa light circle, plus
  moonlight beams. The objective sparkle stays visible through the dark.
- **Snow** (etupiha): deep snow 55% speed, trodden paths 100%, the pig's own
  tracks become path after 2 passes. **KYLMÄ** fills outside (faster in deep
  snow) and drains on the doormat/porch. Full = shivering: slow like MÄRKÄ
  and a hint "Lämmittele ovimatolla!". Never a loss on its own.
- **Pulling carrots** (kellari): stand still next to a carrot for 2 s with a
  progress ring; moving or being herded cancels it.
- **Hearts:** same rule (1♥ finish, +1 per bonus), but chapter 2 bonuses are
  stricter. Set each time bonus at about 1.4× the bot's time, and check that
  a careful human can still make it.

## Chapter 2 milestones

Each one ends as before: `npm test` and `npm run test:e2e` green, phone-size
screenshots compared with the storyboard, no console errors, `PROGRESS.md`
updated, commit, `git push`.

### M12 · Groundwork: save v2, 16 missions, new screens
- Save v2: add `met` (pets met) and `papanat` stats. Migrate v1 saves: keep
  everything, fill `met` from the missions already played. Keep the
  `marsupeli-save` key. Unit-test the migration with a real chapter-1-complete
  save (all 24♥, all hats, all rooms) and with odd and broken saves.
- `meta.js`: missions 9–16, chapters, new room ids, the new hats, the golden
  star at 48♥ (golden hat stays at 24♥), the character facts (CHARS).
- Art: port `simoSide` (walk and sniff poses), `tooperttiSide` (perched and
  flying), the new hats. 2-frame walk/flap animation.
- Screens:
  - mission list with Luku 1 / Luku 2 tabs (opens on the chapter with the
    next mission)
  - house map v2 (attic, cellar, garage, yards; scrolls if short)
  - HAHMOT grid + detail (browse ◀ ▶), button on the main menu
  - "UUSI TUTTAVUUS!" card before the first mission with a new pet
  - wardrobe with 19 hats
- First push: `git push -u origin kpuputti/chapter-2`, then one draft PR
  (`gh pr create --draft`) with title and description per the user's
  template.
- **Done when:** unit tests for save v2 pass, E2E opens every new screen
  from a fresh save and from a chapter-1-complete save, chapter 2 is locked
  until mission 8 is done, and the draft PR exists.

### M13 · Simo and Toopertti behaviours
- `simo.js` and `toopertti.js` with state machines as in "Chapter 2 rules".
  Window positions per room (`windows: [...]` in room data).
- Hook into the other pets: dogs stop for Simo, Pilli plays, Pulla hisses;
  knocks pull Tikva, Taika, Pilli and Pulla (Pulla only lifts her head).
- **Done when:** unit tests for every state and transition pass (including
  freeze cooldown, shy, knock attraction, VINGU calling Toopertti), and a
  test room shows both behaving in free roam.

### M14 · Missions 9–10
- **9 Kuka koputtaa?** (Toto, lasikuisti): 4 seeds, Pilli, Toopertti.
- **10 Nuuskija** (Taco, työhuone): heinäkuutiot under the desk, Simo, Pulla.
- New rooms: lasikuisti, työhuone. One commit per mission.
- **Done when:** a bot wins each with 3♥, a sloppy bot still gets 1♥, and the
  fun checklist passes.

### M15 · Missions 11–12
- **11 Liukas lattia** (Chico, kylpyhuone): sliding, bath mats, 3 cucumber
  slices to the laundry basket, MAHA, Taika, Simo.
- **12 Ullakon aarre** (any, ullakko): darkness, 3 ornaments, Pilli ambushes
  from boxes, Simo trailing.
- **Done when:** as M14, plus a unit test that sliding never ends inside a
  solid and a fuzz run that never gets stuck in a corner.

### M16 · Missions 13–14
- **13 Lumiukon nenä** (Toto, etupiha): snow speeds, tracks, KYLMÄ, the
  race with Toopertti for the carrot nose, Taika bumps.
- **14 Autotallin sokkelo** (Taco, autotalli): maze, all three dogs, there
  and back.
- **Done when:** as M14.

### M17 · Mission 15, Kellarin porkkanat
- Chico, kellari: pull 5 carrots (2 s still each), Tikva patrol, Toopertti
  knocks at the cellar window, Pulla on the pipes, MAHA.
- **Done when:** as M14.

### M18 · Mission 16, Jouluaamu (finale 2)
- All three pigs, VAIHDA, 3:00 timer and lose screen, 3 presents under the
  tree, Toopertti loose indoors, every pet chasing him.
- Reward: Christmas lap for all three (tree in the background, snow outside),
  confetti and snow.
- **Done when:** the bot wins, losing at 0:00 shows the retry screen, and it
  feels like a finale.

### M19 · Free roaming, sound and papana fun
- Free roam in all new places. Simo and Toopertti visit old rooms once met
  (Toopertti at windows). Back garden in winter once chapter 2 is open
  (mission 7 replay stays summer). After the finale the house stays decorated.
- **Papana fun:** a papana counter in free roam ("PAPANAT 137"), a per-room
  record shown on the house map, a total on Taco's HAHMOT card, and a secret
  hat **Papanakruunu** at 1000 papanat total (counted everywhere; not in the
  48♥). Make sure a room full of papanat stays fast (see M21).
- Sounds: kop kop, ti-ti-tyy, Simo's sniff and shy whine, Pulla's hiss,
  sliding, snow crunch, shivering, carrot pull pop, Christmas jingle. A
  winter music loop and a Christmas loop.
- **Done when:** unit tests map the new events to sounds; E2E checks the
  papana counter, the record on the map and the secret hat unlock.

### M20 · Difficulty and fun pass
- For each of missions 9–16: bot time, then set the time bonus (~1.4×) and
  the other bonus so 3♥ takes skill. Check with a "careful kid" bot (slower,
  some mistakes) that 2♥ is common and 3♥ reachable.
- Fun checklist again for all 16 missions. Hints for each new mechanic the
  first time it appears.
- **Done when:** a table of bot times, bonus limits and results for every
  mission is in `DECISIONS.md`.

### M21 · Verification and bug hunt (extensive)
Do all of these. Log each finding and fix in `DECISIONS.md` ("Bug hunt 2:").
- **Fresh-eyes reviews:** spawn separate review agents (not anchored on your
  own reading) for: (1) simulation and pets, (2) missions 9–16 win/lose and
  hearts, (3) screens, saving and migration, (4) audio, offline and Safari
  details. Verify each finding before fixing. Also run `/code-review high`
  on the branch diff.
- **Fuzz:** extend `fuzz.test.js` to every new mission and room: long random
  play must never throw, never put a character inside a solid, never freeze
  forever, and every timer and meter stays in range.
- **Recovery runs:** for each new mission, 20+ seeds of random play followed
  by the bot; the bot must still win (find soft-locks).
- **Edge cases to test on purpose:** Simo freezes you while Tikva herds;
  a knock while Tikva sniffs a papana; VINGU while Simo is shy; sliding into
  a corner at full speed; KYLMÄ full while MÄRKÄ; pulling a carrot when the
  timer or a herd interrupts; switching pig mid-carry in the finale;
  Toopertti taking the last item; pausing, reloading and backgrounding
  mid-mission; finishing at exactly 0:00.
- **Saves:** a real chapter-1-complete v1 save loads with all hearts, hats,
  rooms and the worn hats; chapter 2 is open; no "new friend" pop-ups for
  old pets; hand-edited and broken saves don't crash.
- **Kid play:** a "kid" bot per room that drops papanat non-stop with Taco
  for 10 minutes. 2000+ papanat in one room: frame time stays fine on 4×
  CPU throttling (Chrome performance trace), saving stays small.
- **Full playthroughs:** all 16 missions in order through the menus from a
  fresh save, and missions 9–16 from a chapter-1-complete save, on WebKit
  iPhone SE.
- **Device details:** layouts at 375×550 and 375×667 for every new screen,
  landscape message, mute, the service worker caching all new assets
  (offline E2E), no console errors anywhere, a 30-minute soak in free roam
  without memory growth.
- **Done when:** every item above is done, all tests green, and the bug list
  in `DECISIONS.md` has no open items (or each open one has a reason).

### M22 · Final check and hand-off
- README: chapter 2, the papana secret (as a spoiler note for the parent).
- Update the draft PR description (only the `## 🤖` section).
- Morning summary at the top of `PROGRESS.md`: what's done, what was cut,
  what to playtest. Then stop the `/loop` (ScheduleWakeup with `stop: true`).

## Chapter 2 cut list (cut from the top)

1. The Christmas music loop (reuse the winter loop).
2. Per-room papana records on the map (keep the counter and the secret hat).
3. Toopertti visiting chapter 1 rooms (Simo still visits).
4. Winter look for the back garden in free roam.
5. The "careful kid" bot (keep the fast bot plus manual timing).

Never cut: any of missions 9–16, Simo, Toopertti, the HAHMOT screen, the
"new friend" card, the cold meter, existing saves loading intact, and the
M21 bug hunt.
