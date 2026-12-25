# Puipulat

A Christmas present: a small mobile web game starring three guinea pigs,
Toto, Chico and Taco, and the family pets Tikva, Taika, Pulla, Pilli, Simo
and the great tit Toopertti. There are 16 missions in two chapters, hearts
(48 in all), 19 hats, a house map with 17 places to roam, two finales and a
character gallery (HAHMOT). The game text is Finnish.

- **Chapter 1** (missions 1–8): summer around the house, ending with "Kotiin
  ennen lapsia".
- **Chapter 2** (missions 9–16): winter. It opens after mission 8. Simo and
  Toopertti join, and the new places are the glass veranda, the study, the
  bathroom (slippery floor), the dark attic, the snowy front yard (a cold
  meter), the garage maze, the cellar, and the Christmas finale "Jouluaamu",
  where all three carry their presents under the tree before the kids wake.
  An old chapter 1 save keeps everything and opens chapter 2 directly.

It is made for Mobile Safari on an iPhone SE (375×667), but it works in any
modern browser. Plain JavaScript and a `<canvas>`, built with Vite. All
sounds and music are synthesised in the browser, so there are no audio files.

## Run it

```sh
npm install
npm run dev          # http://localhost:5173/marsupeli/
npm test             # unit tests (Vitest)
npm run test:e2e     # end-to-end tests (Playwright, WebKit as iPhone SE)
npm run build        # production build into dist/
npm run preview      # serve dist/ at http://localhost:4173/marsupeli/
```

To try it on a phone on the same Wi-Fi, run `npm run dev -- --host` and open
the network address it prints.

`?debug` at the end of the URL adds `window.__marsu`, a test hook that can
start missions, step the game and run the mission bots (see `installDebug`
in `game/src/app.js`).

## Put it online (GitHub Pages)

1. Make the repository public: Settings → General → Danger zone → Change
   visibility. (Pages on a private repo needs a paid plan.)
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Merge the game to `main` (the workflow runs on pushes to `main`, or by
   hand from the Actions tab). It runs the unit tests, builds and deploys.
4. The game is then at `https://kpuputti.github.io/marsupeli/`.

The build uses the base path `/marsupeli/` (the repo kept the game's old name).
For another repo name, build with
`VITE_BASE=/other-name/ npm run build`.

## Add it to the home screen (for the kids)

On the iPhone, in Safari:

1. Open the game's address.
2. Tap the Share button (the square with an arrow).
3. Choose **Lisää Koti-valikkoon** (Add to Home Screen), then **Lisää**.

The game then opens full screen from its own icon (pixel Toto in his hat)
and works offline after the first visit. The game also shows this tip on
the first screen until it is closed.

## How it is built

- `game/src/world/`: the simulation: rooms, pets, collisions, powers. Runs at
  a fixed 60 steps per second and is deterministic for a seed.
- `game/src/missions/`: one file per mission, plus `meta.js` with titles,
  hats and unlocks.
- `game/src/render.js`: draws the 120-pixel-wide world and scales it up.
- `game/src/ui/`: the HUD and menus (HTML over the canvas).
- `game/src/audio/audio.js`: sound effects and chiptune loops (WebAudio).
- `game/src/save.js`: progress in `localStorage` (`marsupeli-save`).
- `storyboard/`: the original design: looks, missions and sound sketches.
- `scripts/make-icons.mjs`: makes the app icons from the game's pixel art.

## Known limits

- Progress is saved in the browser only (`localStorage`). Safari can clear
  it if the site is not used for weeks, unless the game is added to the
  home screen. There is no sync between phones.
- Music is six short loops shared between the rooms, not one per room.
- Made for portrait phones. On a big screen it shows a phone-sized column.
- iOS: sound starts after the first tap. The game asks iOS to play sound even
  with the silent switch on, but older iOS versions (before 16.4) follow the
  switch.
- The house map shows the rooms as places to roam freely; the rooms
  themselves are separate screens, not one connected house.

## For the parent: the secret (spoiler)

Every papana (guinea pig dropping) counts, in missions and in free roaming.
Free roaming shows a counter ("PAPANAT") and each room's record, and the
house map shows the records. Taco's HAHMOT card shows the total. At **1000
papanat** the secret hat **Papanakruunu** unlocks (it is not part of the 48
hearts). Taco has endless papanat, so that's the way to go. After the
finale, every room in free roaming has Christmas lights, and the back garden
is snowy once chapter 2 is open.

