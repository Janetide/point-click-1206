# The Last Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Janetide/point-click-1206/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Janetide/point-click-1206/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point and click adventure for the [make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

**The story.** Mara, apprentice keeper of Gull Rock lighthouse, wakes to a storm night: the great lamp is dark, and a ship is making for the gap in the rocks. Relight the lamp before she finds them.

**How it plays.** Click to walk; click a glowing circle to use it. Talk to Old Tomas — he remembers whether you petted his cat, and he will not hand over the lamp-room key until you bring back his spectacles. Fill the oil can at the drum on the cliff, wipe the sooty lens with the rag, pour the oil, strike a match, and turn the crank to swing the beam over the sea. Three scenes (the cottage, the cliff path, the lamp room), a dialogue bar, an inventory strip, a cursor that names what answers back, and a win screen when the ship turns away.

**Run it.** Open `game/index.html` in a desktop browser — static files only, no network, no build step. Or serve it:

```
python3 -m http.server 8123 --directory game
```

then open http://localhost:8123.

**Hand it in.** `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```
node main.ts
```

Referral code: `trfjt22d`

License: MIT.
