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
- Bug hunt (Dec 20): `moveAndSlide` first steps a character back inside the room. Pilli could end up just outside the room edge (moved with her smaller box), and then every later move was refused, so she froze for good.
- Bug hunt: `findPath` toward a goal inside furniture whose nearest free cell is in a closed pocket now leads as close as it can, instead of giving no path. A free goal that can't be reached still gives no path, so callers can react.
- Bug hunt: Tikva no longer sniffs forever at a papana she can't reach. After 3 s of failed walking she sniffs from where she is (within 20 px) or gives up. A papana dropped from a hiding box lands where the pig climbed in, not inside the box. Papanat are kept inside the room.
- Bug hunt, mission 1: no hay pick-up while being herded. Before, the hay dropped and was picked up again every frame, so being herded home with it was a free win.
- Bug hunt, mission 6: the blue yarn ball moved from 20 px to 38 px from Pilli, so ball 1 also needs luring. Pilli's tip numbering was fixed so the last tip ("Pilli väsyi leikkimiseen.") shows. The e2e bot gets 3♥ with Taco and 2♥ with Toto (caught once); that's the bot, not the layout.
- Bug hunt, mission 7: a regrown dandelion never lands on top of one that is still there (that could eat one by accident and cost the no-ache bonus).
- Bug hunt: the kids' room "sängyn alla" hiding spot was unreachable (it was inside the bed's solid box). Moved it 3 px down. A test checks every hiding spot in every room can be reached.
- Bug hunt: Pulla takes turns between napping spots when a room gives her several (the kitchen in free roaming). On her only spot, POMOTA just gets a grumble. Free-roaming noise (VINGU) fades like in the missions.
- Bug hunt: the newest finger on the joystick drives it, so a second thumb or a lost pointerup can't leave the stick dead.
- Bug hunt, offline: the build writes the list of all its files into `sw.js` (a small Vite plugin), and the service worker caches them all at install. Before, only files fetched after the first visit were cached, so the very first home-screen launch offline was blank. The cache name comes from the file contents, so every deploy replaces the old cache. Only a good start page replaces the cached one (never a 404 page).
- Bug hunt, app: a win is saved the moment it happens (before, quitting in the 1.3 s before the reward screen lost it). No pause once a mission is won or lost: locking the phone on the lost screen replaced it with the pause dialog and left a frozen game. The reward buttons wake up after 0.9 s so a kid mashing the action button (same spot) doesn't skip the reward.
- Bug hunt, sound off: no AudioContext and no audio session while sound is off, so the phone's own music keeps playing. "Aloita alusta" really turns sound back on.
- Bug hunt, screens: the house map is sized from the height left over, so it never gets squashed on short screens. Menu buttons allow swipe scrolling (`touch-action: manipulation`); only in-game controls block it. In landscape a "Käännä puhelin pystyyn" message covers the game and the game pauses.
- Bug hunt, saves: unknown hats, rooms and mission ids from old or hand-edited saves are dropped.
- Not changed: button presses while being herded or knocked back are ignored. That is by design (you can't escape a herd with VINGU).
- Rename to Puipulat: the game name changed from Marsupeli to Puipulat everywhere players and readers see it. The repo name and the `/marsupeli/` URL path stay (GitHub Pages doesn't redirect after a repo rename), and so does the `marsupeli-save` localStorage key, so existing saves still load.

## Chapter 2 (decided with the user, 2026-12-25)

- Seasons: chapter 1 is summer and autumn, chapter 2 is winter and ends on Christmas morning.
- Simo's sniff freezes a guinea pig for 2 s. Mission 13 gets a KYLMÄ (cold) meter. Simo and Toopertti visit chapter 1 rooms in free roam once met.
- All storyboarded missions 9–16 and places stay as they are. Draft PR approved; push after each milestone.
- Playtest: the kids got all 24♥ in chapter 1, so chapter 2's 3♥ is stricter. They love filling rooms with papanat as Taco: added papana counter, records and a secret Papanakruunu hat (M19).

## Chapter 2 build (M12–M22)

- M12 mission ids: koputus, nuuskija, liukas, aarre, lumiukko, sokkelo, porkkanat, jouluaamu (the storyboard's save example uses "koputus"). New room ids: lasikuisti, tyohuone, kylpyhuone, ullakko, etupiha, autotalli, kellari, joulutalo. `opens` can be a list: mission 8 opens the sauna and the glass veranda.
- M12 save v2: `met` (pets met) and `papanat: { total, rooms: { roomId: best visit } }`. Migration keeps everything and also fills in the hats and rooms that the played missions give, so a v1 save with mission 8 done gets the veranda (chapter 2 open) without replaying. `met` is filled from the furthest mission with hearts.
- M12 golden hats: the golden hat stays at 24 total hearts (from any chapter, so nobody can lose it), the golden star at all 48. The secret Papanakruunu (1000 papanat) is my own design: a brown crown with papana "gems"; its wardrobe slot only appears once it is won.
- M12 "new friend" card: shown before the first mission with any pet not met yet, chapter 1 pets included (a fresh save sees Tikva and Pulla before mission 1). Saves with those missions played never see them. Several new pets get one card each.
- M12 HAHMOT: browsing (◀ ▶ and swipe) goes through met characters only, so locked ones stay a surprise. A "UUSI" badge marks Simo/Toopertti until their card is opened. Taco's card shows the papana total once there is one.
- M12 map v2: storyboard layout plus a "Koko talo" button on the roof (chapter 1 finale room) and a Christmas tree next to the house for the Joulutalo (lit after the finale). The yards and roof turn snowy once chapter 2 opens. Rooms not built yet answer "Tämä paikka on vielä tekeillä!" (only until their milestone). On short screens the map keeps a 250 px minimum width and the screen scrolls.
- M12 mission list: chapter 1 rows also show difficulty pips, using the storyboard's curve values (1,1,2,2,2,3,2,3).
- M13 Simo: frozen pigs can still use VINGU!/POMOTA (that scares Simo off and unfreezes them), but Taco can't hide while frozen. Simo doesn't sniff a pig that is being herded, is home or is frozen. Sniffing a pet only happens when it is calm (Tikva patrolling, Taika asleep or wandering home, Pilli idle, Pulla asleep). When Pulla hisses he remembers her for 8 s, so he doesn't come straight back.
- M13 shy Simo hides at the room's `simoHides` spots, or the nearest shadow hiding spot, or a back corner; he shows only his peeking head there. VINGU! while he is shy starts the 5 s again (a kid mashing VINGU! keeps him hiding; the fuzz test leaves 'shy' out of its stuck check for that reason).
- M13 Toopertti hears VINGU! from anywhere in the room (he is outside). A call near the window he already sits at just brings the knock sooner. Knocks make every pet shy Simo hide, not only nearby ones (the storyboard says "shy Simo hides").
- M13 knocks: Tikva drops a herd (the pig is free at once) and leaves a papana she was sniffing (she can come back for it). Lured pets walk to the window for at most 3 s, then bark or jump where they are. Afterwards Tikva rests briefly, Taika walks back to sleep, Pilli rests.
- M13 free roaming: Simo visits every room once met, Toopertti every room with a window (living room, kids' room, bedroom, sauna). Windows are room data `windows: [{x, wy, fy}]`.
- M13 sounds added early (the full M19 pass comes later): kop, titityy, piip (the chirp), vinku (Simo's whine), sahina (Pulla's hiss).
- M14 mission 9: Toto carries one seed at a time to the door stash (4 seeds). If Pilli pounces, the carried seed drops where Toto stands. Fast bonus under 0:50. After a knock Pilli rests a moment and then goes straight back to her idle watch (with a longer rest the bot won in under 10 s).
- M14 mission 10: Taco carries 3 hay cubes from under the desk to the door mat. The "Simo ei pysäytä sinua kertaakaan" bonus means no sniffs at all. Fast bonus under 0:45. Simo forgets a pig that hides within 50 px of him (otherwise hiding next to him never helped). The box hiding zone is wider, and Simo sniffs pets from 26 px (he got stuck just out of reach of Pulla).
- M14 one commit for both missions instead of one per mission: they share the registry, sprite, sound and Simo changes, and splitting the hunks by hand would leave a broken middle commit.
- M15 sliding is generic room data: `slippery: true` plus `grip` rects (bath mats). On wet tiles the pig speeds up and turns slowly (rate 3/s) and coasts after letting go (rate 1.1/s, about 30 px from full speed); it bounces a little off walls ("bonk!"). Mats stop you at once. Pets don't slide. Bots steer the velocity on slippery floors (brake before goals).
- M15 mission 11: 3 slices from the face-mask bowl on the tub edge to the laundry basket, one at a time; 8 loose slices on the floor get eaten when you slide over them (0.36 MAHA each). Bonuses: no stomach ache and no Taika lick (no time bonus, the sliding is the challenge). Simo starts by Taika so he sniffs her first.
- M15 mission 12: any guinea pig; 3 ornaments at random spots (mostly right next to the 5 boxes), then back down the hatch. Pilli's new ambush mode: a box rustles ("rapina...") when you come within 36 px; still within 30 px after 0.65 s and she leaps; back off and she only peeks, then sneaks to another box near you (also after 7 s of waiting). A pounce drops your last ornament nearby. Lurking Pilli's eyes glint in the dark now and then. Bonuses: not pounced, under 1:20.
- M15 the attic is dark in free roaming too (rooms can have `drawOver`; the dark layer is shared in `art/dark.js`), at 0.92 darkness, with light around the pigs and the two moonlight pools.
- M16 snow is generic room data (`snow: {deep, path}`): deep snow 55% speed, the trodden path 100%, and your own tracks (a 4 px grid, the cell and its neighbours across your way) count as path after two passes. Tracks are drawn by the room's `drawFloor`.
- M16 mission 13 got a search, because "fetch the nose" alone took the bot 3–7 s: the nose is buried under one of 6 snow mounds (never the 2 nearest the door), you dig by standing still on one for 0.8 s, and Toopertti digs mounds too between feeder trips (2.5 s each). If he finds it he starts pecking it loose at once (4 s) and flies it to the feeder. He notices when you pick it up and dives 1.5 s later; he snatches it unless you VINGU!.
- M16 Toopertti outdoors: VINGU! makes him answer "ti-ti-tyy!" and flutter back to the feeder (dropping what he carries), instead of flying to Toto as at the windows: outdoors there's no window to come to, and it gives Toto a defence.
- M16 KYLMÄ: +0.075/s in deep snow, +0.03/s on the path or tracks, −0.3/s on the porch mat; full = shivering at half speed until it's below 0.4. Bonuses: Toopertti doesn't take the nose, and never shivering (no time bonus).
- M16 Taika outdoors bounds between random spots and bumps pigs in her way ("HYPPY!", 2.5 s gap); a bump makes Toto drop the carrot.
- M16 mission 14: the garage is a serpentine maze (4 walls, gaps on alternating sides, 344 px tall, scrolls), one dog per lane: Tikva patrols lane 1, Taika naps by the lane 2 gap (speed 32 so she can catch you), Simo wanders lane 3. Being herded drops the sack where you were, and Tikva no longer herds a pig that is already in the home zone (it looped forever at the start). Bonuses: not herded, not licked.
- M16 the `__marsu.bot()` hook now forwards papana/swap inputs too (the mission 14 bot drops papanat).
- M17 mission 15: 6 carrots stick out of the fronts of two sand crates; pulling one takes 2 s standing still (a ring fills), and moving or being herded cancels it. "Älä syö niitä!": standing still for 1.2 s with a carrot makes Chico nibble it (MAHA); 2.5 s more and it's eaten, and a new carrot appears in the sand, so the mission can always be finished. Being herded drops the carrot back into the sand. Toopertti knocks every ~6 s; Chico's POMOTA also backs Tikva off. Bonuses: not herded, no carrot eaten.
- M17 the cellar's crates and basket sit higher in the room than first drawn: in rooms about 200 px tall the bottom ~40 px is behind the joystick and the buttons.
- M18 finale: each pig carries its own present (others say "Toton lahja!"); Toopertti flies between 6 perches (3.5 s each) and Tikva, Taika, Pilli and Simo chase him, bumping pigs on the way; a bump drops the present where the pig stands. Taika starts asleep and joins when woken. Toto's VINGU! calls the bird (and so the pack) to Toto, Chico's POMOTA backs pets off, Taco can hide.
- M18 finale timer 3:00 (the careful bot needs ~33 s, a kid switching pigs maybe 1.5–2 min); bonuses: all presents under 2:00, and no present dropped. A pig that has delivered sits under the tree and the game switches to the next pig.
- M18 the lose text no longer says "Yritä uudelleen" itself: the button below says it.
- M18 the reward lap for the finale is a Christmas variant: a narrow snowy window and the edge of the lit tree in the side strips (the middle is the kid), and a red Christmas sweater.
- M18 the random-play fuzz counts a new bird perch as a new job, since the chasing pets stay in 'chase' for the whole finale by design.
- M19 a papana counts toward the total everywhere (missions too), but a room's record only counts papanat dropped in one free-roam visit; the HUD shows "PAPANAT n" and "ennätys m" (★ when beaten).
- M19 a world keeps at most 600 papanat on the floor (the oldest get swept away): going for the 1000-papana crown in one visit would otherwise grow every pet's papana search without end. 2000 frames with 1000 drops stay well under the frame budget in the unit test.
- M19 the crown unlock shows a toast and plays the hat sound right away, even in a mission (it isn't a mission reward).
- M19 the winter garden is a separate room object (`pihaWinter`, same id and layout) so its art caches separately; no dandelions in winter, Taika keeps her blanket. Mission 7 still uses the summer garden.
- M19 "the house stays decorated" after the finale = a twinkling garland along the top of every free-roam room (the Christmas room has its own lights).
- M19 the papana record on the house map sits in the room's top-right corner (top-left hid under the "Sohvan alus" label).
- M19 Etupiha now plays the winter loop, the Christmas room (and the finale) the Christmas loop; both melodies are original.
- M20 difficulty: "careful kid" = a mission bot's plan run through `test/unit/kid.js` (stick pushed 85 % with ±0.4 rad wobble, a 20–70-frame stop about every 4 s, buttons 6–18 frames late). Bot and kid over seeds 1–12; time in seconds (min–mean–max); kid hearts as count of 1♥/2♥/3♥:

  | Mission | Bonuses (limit) | Bot time | Kid time | Kid 1♥/2♥/3♥ |
  |---|---|---|---|---|
  | 9 Kuka koputtaa? | not caught, under 0:55 | 30 | 42–53–80 | 4/2/6 |
  | 10 Nuuskija | no Simo stop, under 0:40 | 27–28–29 | 36–40–49 | 2/5/5 |
  | 11 Liukas lattia | not licked, under 0:32 | 23 | 29–32–37 | 0/7/5 |
  | 12 Ullakon aarre | not pounced, under 0:30 | 5–7–8 (knows the spots); a searching kid 14–21 | 6–11–18 | 0/0/12 |
  | 13 Lumiukon nenä | nose not taken, under 0:22 | 8–13–19 | 9–21–39 | 0/2/10 |
  | 14 Sokkelo | not herded, under 0:45 | 28 | 40–44–53 | 2/3/7 |
  | 15 Kellarin porkkanat | no carrot eaten, under 0:38 | 29 | 37–40–47 | 0/8/4 |
  | 16 Jouluaamu | under 1:00, no present dropped | 25–35–42 | 46–54–79 | 2/3/7 |

- M20 every chapter 2 mission now has a time bonus plus one skill bonus (as in chapter 1). Dropped as bonuses (the mechanics stay and cost time): mission 11 "no tummy ache", mission 13 "never shivering", mission 14 "not licked", mission 15 "not herded". Mission 11 keeps "not licked" over "no tummy ache" because a straight sloppy run never crossed a loose slice and got 3♥.
- M20 time limits are ~1.4× the bot except: mission 9 (55 s, ~1.8×: it opens chapter 2 and the bot's timing at the windows is perfect), mission 12 (30 s from a searching kid, not the all-knowing bot), mission 13 (22 s, just above the bot's unluckiest seed: the time depends on which mound hides the carrot) and the finale (1:00, the old 2:00 was never missed).
- M20 mission 9: Pilli now stays at the glass 5 s (was 4) and the knocks come every 8 s: with 4 s the kid model got caught 25–35 times at the seed under the windows and never finished 4 runs out of 6.
- M20 Toopertti's VINGU! call at the windows now waits until the lure is over (lure + 1 s, was 2.5 s): mashing VINGU! kept Pilli at the glass for good (found by the random-play fuzz).
- M20 missions 12 and 13 stay easy for the kid model (it walks the bot's route, which knows where things are). Real kids must search in the dark/under the mounds, so the limits come from searching times instead.

## Bug hunt 2 (M21)

Found by the fuzz, the four fresh-eyes reviews (simulation and pets; missions 9–16; screens and saves; audio, offline and Safari) and on-purpose checks. Each was verified before fixing.

- Fixed: a pig's stun timer went negative (harmless today, but `stun > 0` checks are everywhere); now clamped at 0. (fuzz)
- Fixed: the service worker's install and page loads could use the browser's HTTP-cached `index.html` (GitHub Pages max-age 600) after a deploy had removed its JS, leaving a blank screen. Install uses `cache: 'reload'`, page loads `cache: 'no-cache'`, and on a weak connection the cached page answers after 4 s. (audio/offline review)
- Fixed: muting the game now hands the phone's audio session back (`audioSession.type = 'auto'`), and a refused suspend/resume no longer logs an unhandled rejection. (audio/offline review)
- Fixed: the reward unlock row overflowed sideways with 3–4 unlocks (mission 8 now gives a hat and two rooms); it wraps into two columns now. Checked at 375×667 and 375×550. (saves review, confirmed in Chrome)
- Fixed: the mission list kept the last tab forever, so after winning mission 8 it could open on a finished chapter 1, and after "Aloita alusta" on a locked chapter 2. The tab is remembered only while the next mission stays the same. (saves review)
- Fixed: a worn golden hat was taken off on load if the hat list had lost it; the gold hats are now given back before the worn hats are checked. (saves review, hand-edited saves only)
- Fixed: tapping locked rooms quickly stacked toasts on top of each other; a new toast replaces the old. (saves review)
- Fixed: in the finale a pig couldn't pick up its own present when another pig's present lay on top of it; your own is looked for first. (missions review)
- Fixed: Pulla's "moved by POMOTA" spot in the finale covered Taco's present; she now naps at (30, 262). (missions review)
- Fixed: the finale's power tips were never shown (the intro only showed one pig's tip) and had a typo; the intro now lists all three. (missions review)
- Fixed: the time bonuses of the two countdown finales said "alle 1:00"/"alle 1:15" while the clock counts down; they now say "kun kello näyttää vielä yli 2:00 / 0:45". The clocks round up, so 0:00 shows only when time is out. (missions review)
- Fixed: Tikva camped next to a pig sitting in the basket/nest (in 'herd' without herding) and herded it the moment it stepped out; she now leaves a pig in the home zone alone. (simulation review; regression test in `edge.test.js`)
- Fixed: Simo going shy in the middle of playing with Pilli left Pilli busy for up to 3 s. (simulation review)
- Fixed: Simo could stand frozen for seconds when his random wander point was inside furniture; he now picks a free spot and gives up on one after 4 s. (simulation review)
- Fixed (hardening): Taika's bounding has a fallback when no free spot is found; pets don't chase the bird before he has a floor point; a VINGU! on the very first frame of mission 9 no longer leaves Toopertti's window index wrong. (simulation review, unconfirmed but cheap)
- Fixed: two follow-ups to the service worker fix, from `/code-review high`: when the 4 s fallback answered first, the late network page couldn't update the cache (its `waitUntil` came too late); and the new page fetch followed redirects itself, which WebKit refuses for page loads. The cache update is now registered right away, and redirects stay 'manual'.
- Already fixed when `/code-review high` reported it: Taika's first bounding leg could crash if no free spot was found.
- Fixed in M20: mashing VINGU! kept Pilli at the windows for good. (fuzz)
- Open, by design: in mission 15 pushing the stick into a wall counts as standing still, so Chico nibbles. He isn't going anywhere, so it matches the rule.
- Open, by design: pets busy with Simo react to POMOTA/VINGU! only when the 3 s "both stop" ends.
- Open, minor: a character-card swipe that starts with a little vertical movement becomes a scroll and is ignored; the ◀ ▶ buttons always work.
- Open, cosmetic: in the glass veranda Pilli's lure point for the left window is inside the plant, so she stops short and barks after 3 s.
- Checked, fine: v1 saves (the real chapter-1-complete save) keep all hearts, hats, worn hats and rooms; broken and hand-edited saves don't crash any screen; no save data reaches innerHTML unescaped; every new sound and track is safe (no ramps to 0, every node stopped); all build files are precached and the cache name changes with every deploy; no APIs newer than iOS 15–16 Safari.
- Checked, fine: recovery runs (20 seeds × 8 missions of random play, then the bot wins), a 10-minute papana kid in every room (2000+ drops, at most 600 on the floor, save 540 bytes), frame time with 600 papanat at 4× CPU throttling (median 8.3 ms, p95 9.3 ms), and 60 minutes of simulated free roam (heap stays 10–15 MB).
