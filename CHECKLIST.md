# Checklist — The Last Light, 6 December 2026

- [x] Competition read first (competition.yaml, RULES.txt): best-point-and-click-game-20261206-2000, $100, deadline 2026-12-08 04:00 CST, 4 blind rounds, judge pairwise on screenshots + source outline.
- [x] Judge criteria met: (1) painted scene with a character, three usable-looking hotspots, a dialogue line, an inventory strip with two objects — in every screenshot; (2) story-driven puzzles (spectacles for the key, oil for the lamp, rag for the lens) and an NPC who remembers (Tomas's lines change if you petted the cat); (3) walk-to-use, cursor labels, immediate answers; (4) original art, story and names, drawn in code; (5) source split into single-job files named for what they do.
- [x] Game written from scratch (no library, no copied game): index.html + src/config.js, state.js, scenes.js, dialogue.js, puzzles.js, walk.js, input.js, audio.js, render.js, shots.js, main.js.
- [x] Play-tested end-to-end through real mouse events (CDP): full win path 24/24, wrong-use refusal works, NPC memory works, no crashes.
- [x] 4 screenshots, real renders of the game's own code, 1280x800 JPEG, 68–92 KiB each (cap 256 KiB), first by name is the cover.
- [x] main.ts from scratch (Node 22, stdlib only): copies game/ + screenshots/ to /output, writes dossier.json via vendored makefun-game.ts (byte-identical to the kit's copy); never deletes /output itself; clears only entries inside it, chmods read-only copies writable bottom-up with EPERM tolerance; paths are plain string literals.
- [x] main.ts run twice locally into a fresh /output: byte-identical outputs (determinism).
- [x] No network requests: every script, image and sound is a file under game/ or drawn/synthesised in code; no external fonts.
- [x] README has the 3 live make.fun badges (slug + Janetide/point-click-1206 in every URL), rank/reward badges wrapped in links to the bounty page, no shields.io badges.
- [x] MIT LICENSE included.
- [x] No previous competition's build files were read at any point.
- [ ] NOT done here (parent's job): git init + commit, push, repo About, bundle + check + submit before 2026-12-08 04:00 CST.
