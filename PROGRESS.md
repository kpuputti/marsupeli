# Progress

Read this first when starting or resuming. Keep it short and current.

## Morning summary: chapter 2 (Dec 25)

All chapter 2 milestones (M12–M22) are done on `kpuputti/chapter-2`, in draft
PR #8 (description updated). Chapter 2 is complete: missions 9–16 ending in
the Christmas finale "Jouluaamu", Simo and Toopertti, 8 new places, HAHMOT,
19 hats plus the secret Papanakruunu (1000 papanat), a papana counter with
room records, a snowy back garden and Christmas lights after the finale, new
sounds and winter/Christmas music. Unit tests (255) and WebKit iPhone SE E2E
tests (34, including all 16 missions in order from a fresh save) pass.

**Bug hunt:** four fresh-eyes reviews plus `/code-review high`, fuzz,
recovery runs, edge cases and a 10-minute papana kid in every room. The
biggest fixes: a service worker that could leave a blank screen after a
deploy, Tikva camping by a pig in the basket, presents that couldn't be
picked up when two overlapped, and an overflowing reward screen. All are in
`DECISIONS.md` under "Bug hunt 2".

**Cut:** nothing from the chapter 2 cut list.

**Before the kids play:** merge PR #8 to `main` (the Pages workflow deploys
it). Old saves keep everything and open chapter 2 directly.

**Please playtest on a real iPhone SE:**
- Mission 9 (Kuka koputtaa?): is the window timing fair? It was eased once.
- Mission 11 (Liukas lattia): does sliding feel fun or annoying?
- Mission 12 (Ullakon aarre): is the dark attic too dark? Is 0:30 for the
  bonus fair when you have to search?
- Mission 13 (Lumiukon nenä): is the cold meter clear? The time bonus (0:22)
  depends a bit on luck (which mound hides the carrot).
- Mission 14 (Sokkelo): is the maze readable when it scrolls?
- The finale: is switching pigs (VAIHDA) clear while pets chase the bird? Is
  "under 1:00 played" reachable for the kids?
- Hearts overall: the difficulty table is in `DECISIONS.md` (M20).
- After a deploy: open the home-screen app online once, then offline.

## Chapter 1 morning summary (history)

All milestones (M0–M11) are done. The game is complete and playable from
start to finish: 8 missions, hearts, 10 hats with a wardrobe, a house map
with free roaming in 9 areas, sound effects, music, saving and offline play.
Unit tests (96) and WebKit iPhone SE end-to-end tests (22, including all 8
missions in order from a fresh save) pass. Draft PR #2 is up to date.

**Evening bug hunt (Dec 20):** three review passes (simulation, missions, UI),
random "kid" play in every mission and room, and recovery runs (random play,
then a bot must still win: 156 of 157 did, and the one left is the bot's skill,
not a trap). Fixed: Pilli could freeze for good, Tikva could sniff forever,
being herded with the hay was a free win in mission 1, a blank first offline
launch, a lost screen replaced by a frozen pause, a squashed house map, a
regrown dandelion on top of another, an unreachable hiding spot, and smaller
things. See the "Bug hunt" lines in `DECISIONS.md`. A new `fuzz.test.js` keeps
running random play in every mission and room.

**To put it online:** follow "Put it online" in `README.md` (make the repo
public, set Pages to GitHub Actions, merge to `main`).

**Cut or reduced:** per-room music became 4 loops shared between rooms. Nothing
else from the cut list was cut.

**Please playtest on a real iPhone SE:**
- Sound: does it start on the first tap, and play with the silent switch on?
- Mission 5 (Ovikello): is "sneak with a half-pushed joystick" clear enough?
- Mission 6 (Pillin leikkitunti): is luring Pilli to the yarn balls fun or
  fiddly? The bot wins in ~30 s; kids will take longer.
- Mission 8 (finale): is 2:00 a good time limit? The bonus is under 1:15.
- Difficulty overall: can a 12-year-old get 3♥ without being perfect?
- Add to home screen, then play offline (airplane mode).

## Status

| Milestone | Status | Notes |
|---|---|---|
| M0 Setup | done | Draft PR #2. Workflow in `.github/workflows/pages.yml`. |
| M1 Engine and movement | done | Living room, joystick + keys, y-sorted props, corner sliding, path finding for bots. |
| M2 Game flow, saving and the reward | done | Select, mission list, intro, reward lap scene, pause, settings, save v1. Wardrobe/map stubs until M8. |
| M3 Mission 1 Heinävarkaus | done | Tikva patrol/notice/herd/sniff, hiding, papana, tutorial hints. Bonuses: not herded, under 1:15. |
| M4 Mission 2 Kurkkuryöstö | done | Kitchen, 3 veggies to the nest, Pulla blocks the crate (POMOTA), snacks fill MAHA. |
| M5 Mission 3 Kultainen porkkana | done | Kids room, Pilli chase/pounce/yarn swats, VINGU startles, MELU meter. |
| M6 Missions 4–7 | done | 4 under the sofa (dark, dust bunnies, Taika's nose), 5 hall doorbell (hide in 10 s, papana trails, sneaking), 6 bedroom (lead Pilli to 3 yarn balls, she naps), 7 garden (carry 5 dandelions, don't eat, Taika licks). Long bots in `game/src/world/bots`. |
| M7 Mission 8 finale | done | Talo room, VAIHDA, 2:00 timer and lose screen, helper Tikva, all pets, confetti reward. |
| M8 Hats and rooms | done | Wardrobe, house map with 9 areas, free roaming with all three pigs, new sauna room, golden hat at 24♥. |
| M9 Sound and music | done | 15 storyboard sounds + 8 extras, 4 music loops shared by rooms, mute saved, iOS unlock + audioSession. Unit tests map events to sounds. |
| M10 Polish and fun pass | done | Flying hearts, app icon, manifest, offline service worker (E2E tested), perf at 4× throttle OK. |
| M11 Final check and hand-off | done | Full 8-mission E2E from a fresh save through the menus, README, PR description. |

## Chapter 2 status

| Milestone | Status | Notes |
|---|---|---|
| Storyboard v4 (Luku 2) | done | Approved by the user on Dec 25 with answers in `DECISIONS.md`. |
| M12 Groundwork: save v2, 16 missions, new screens | done | Save v2 (met, papanat), meta for 16 missions, Simo/Toopertti art + 9 new hats, chapter tabs, map v2, HAHMOT, new friend card, 19-hat wardrobe. Missions 9–16 show "tekeillä" until built. |
| M13 Simo and Toopertti behaviours | done | `pets/simo.js` (seek, sniff/freeze, trail, play, shy) and `pets/toopertti.js` (perch, fly, chirp, knock, VINGU call); knocks lure pets via `World.lureStep`, Simo's pet sniffs use `pet.busy`. Both visit free roam once met. |
| M14 Missions 9–10 | done | Rooms `lasikuisti` (3 windows, seeds) and `tyohuone` (desk, box, Pulla's cushion). Bots win both with 3♥ (~34 s and ~28 s); sloppy bots still win with fewer hearts. Fun checklist: Pilli barks "Lintu!" at the knocks, Pulla hisses SSSH! at Simo, Simo peeks from his hiding spot. E2E plays both through the menus with the new friend cards. |
| M15 Missions 11–12 | done | Sliding floors (`room.slippery` + `grip` mats) for the bathroom; Pilli's ambush mode and darkness for the attic. Bots win with 3♥ (m11 ~23 s, m12 5–11 s with every pig, the bot knows where the ornaments are); sloppy runs get licked/sniffed or pounced and win with 2♥. Unit tests: sliding never ends inside a solid, and a corner-escape fuzz. |
| M16 Missions 13–14 | done | Snow floors with tracks, KYLMÄ, Toopertti's outdoor mode (feeder, digging, snatching), Taika's bounding mode; the garage serpentine maze. Careful bots 3♥ (m13 8–15 s, m14 28 s, 30 seeds each); sloppy runs 1–2♥. |
| M17 Mission 15 | done | Cellar with two sand crates, a knock window, Pulla on the warm pipe. Pull (2 s still, ring) and nibble mechanics. Bot 3♥ in 31 s; sloppy 2♥ (herded 3×). |
| M18 Mission 16 finale | done | `joulutalo` room (tree, shelf wall with a gap, 6 perches), Toopertti's indoor mode, every pet chasing him (`World.chaseStep`, bumps drop presents), 3:00 timer, Christmas reward lap (snowy window, tree, sweater). Bot 3♥ in ~33 s on 29/30 seeds; sloppy runs win with fewer hearts. E2E: lose at 0:00 → retry, then the bot wins and gets Poronsarvet. |
| M19 Free roam, sound, papana fun | done | Papana counter in free roam (PAPANAT n · ennätys m), per-room record on the map, total on Taco's card, Papanakruunu toast at 1000; the world keeps at most 600 papanat. Winter back garden (`pihaWinter`) once chapter 2 is open, a garland of lights in every free-roam room after the finale. Sounds: nuuski, liuku, narske, vapina, pops, kulkunen; music loops talvi and joulu. |
| M20 Difficulty and fun pass | done | Careful-kid model (`test/unit/kid.js`) and `difficulty.test.js`; every chapter 2 mission has a time bonus + one skill bonus; table in DECISIONS.md. Mission 9 eased (5 s lure, knocks every 8 s); VINGU! mashing no longer keeps Pilli at the glass. |
| M21 Verification and bug hunt | done | Four fresh-eyes reviews + `/code-review high`, all findings verified and fixed or explained (DECISIONS.md "Bug hunt 2"). New tests: fuzz meter/timer ranges and the winter garden, recovery runs (`recovery.test.js`), edge cases (`edge.test.js`), 10-minute papana kid in every room (`papanakid.test.js`), all 16 missions in order from a fresh save, mid-mission pause/background/reload, the landscape message. 4× CPU: p95 9.3 ms with 600 papanat; 60 min free roam: no heap growth. |
| M22 Final check and hand-off | done | README (chapter 2 and the papana secret for the parent), PR #8 description, this summary. |

## Now working on

Nothing: chapter 2 is done. Next is the kids' playtest.

## Blocked

Nothing.

## Cut

Nothing.
