# Revision log — The Last Light, 6 December 2026

## v1 — first playable build
Three scenes (cottage, cliff, lamp room), nine puzzles in a story chain,
walk-to-use, typewriter dialogue, inventory strip, WebAudio ambience.
Full win path played end-to-end through real mouse events over CDP:
24/24 checks passed, including the wrong-use refusal (matches on a dry,
sooty lens) and Tomas remembering the cat.

## v2 — what the screenshots showed was wrong
Reading the first renders back found four real defects, all fixed and
re-shot:

1. **Dialogue cut mid-typewriter.** The `?shot=` scenes caught the first
   line at "The lamp" because the typewriter was still running when the
   frame was taken. `shots.js` now finishes the line at once, so every
   screenshot shows a whole dialogue line. Real play still types.
2. **The ship hotspot floated in the sky.** Its rect (y 170) sat far above
   the ship, which sails at y ~420. Moved to (660, 390, 320, 70), wrapping
   the ship in the sea.
3. **The gull read as a white egg.** The body was one tall ellipse with
   the head merged into it. Reshaped: a horizontal body, a separate head
   with a beak, a folded wing line and a tail.
4. **Mara stood on the reservoir.** In the lamp-room shot she covered the
   "RESERVOIR — FULL" label. Moved her to the left of the lens, facing it.

Also from the same pass: flame tongues in the fireplace (the fire was a
bare glow orb), a framed lighthouse picture and a shelf of jars on the
cottage's empty wall, a lighter stairwell panel so the lamp-room door
reads, the cat lightened with pale eyes so it reads against the dark
floor, and inventory item names moved inside their slots (they were
clipped at the strip's bottom edge).

## v3 — final verification
- Re-shot all four screenshots after v2 and read them back: every one
  shows a painted scene, the character, usable-looking hotspots, a whole
  dialogue line and an inventory strip with two or more objects.
- Re-ran the full CDP win path after v2: 24/24 pass, no regressions.
- Ran `main.ts` twice into a fresh `/output`: byte-identical dossier and
  files; screenshots 68–92 KiB each (cap 256 KiB), game/ 11 files.
