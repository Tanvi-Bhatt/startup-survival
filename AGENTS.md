# AGENTS.md – instructions for AI coding assistants

Read `PRD.md` and `diagram.png` before changing anything. `TASKS.md` shows what is done.

## Project rules
- Plain HTML, CSS and JavaScript only: no frameworks, no build step, no external libraries or CDNs. The game must work by double-clicking `index.html`, offline.
- Do **not** use ES modules (`import` / `export`): they don't work from `file://`. Scripts attach to `window` (`STARTUP_CARDS`, `StartupEngine`).
- Keep the three layers separate:
  - `src/cards.js`: card data only
  - `src/engine.js`: game rules only, no DOM access (must run in Node.js)
  - `src/ui.js`: everything on the screen
- Wrap every `localStorage` call in `try/catch`.
- Keep the game usable with a mouse, touch and keyboard.

## After every change
1. `node tests/engine.test.js`: all tests must pass.
2. If card numbers or rules changed: `node tests/balance.js`. Target: random player wins < 10 %, careful player wins > 80 %.
3. Open `index.html` and play one full round; check the browser console for errors.
4. Update `TASKS.md`.
