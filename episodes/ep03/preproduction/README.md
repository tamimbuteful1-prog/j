# Episode 03 — pre-production (storyboard stills only)

Status: awaiting approval. No animation or video has been produced.

- `rig/` — Three.js still rig (real Poly Haven / ambientCG assets, PBR, shadows, DOF, grain).
- `frames/` — rendered 1080×1920 storyboard stills.
- `board/` — the review page published as an artifact.
- `scripts/fetch_assets.sh` — re-download the CC0 source assets; `npm install` for three.js, fonts and qrcode.
- `node scripts/shoot.cjs H1 S1A …` — re-render stills (uses the pre-installed Chromium).
