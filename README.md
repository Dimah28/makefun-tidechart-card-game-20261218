# Tidechart — Duel of the Ninth Harbor

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Dimah28/makefun-tidechart-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Dimah28/makefun-tidechart-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An open-hand card duel against Captain Brine. Both hands lie face-up and Brine
telegraphs his next play as INTENT. Three harbour lanes favour a rotating
tide-suit — Wave ≋, Shell ◐, Kelp ♧ — worth +2 power. Cards cost 0–3 shells;
bank a card for +1 shell, or chart the same value in two lanes to draw and
heal. Win lanes by margin (capped at 6) to sink Brine from 20 ♥ to zero.

Play: serve `game/` statically and open `index.html`. Mouse, or keys
1–6 pick a card, Q/W/E play to a lane, B banks, SPACE ends the turn.
No network, no build step, sounds synthesised with WebAudio.

Entry program: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts`.
