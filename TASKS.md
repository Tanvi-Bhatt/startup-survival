# TASKS – development checklist

Created from PRD.md and diagram.png at the start of the build. Ticked when done and tested.

## Planning (before the workshop)
- [x] Four-quadrant brainstorm and idea summary (`BRAINSTORM.md`)
- [x] Write `PRD.md` (overview, users, features, flow, rules, success tests)
- [x] Draw the flowchart and export `diagram.png`

## Setup
- [x] Project folder: `index.html`, `src/`, `tests/`
- [x] Split the code into `cards.js` (data), `engine.js` (rules) and `ui.js` (screen)

## Must-have features
- [x] Start screen with how-to-play, name field and best score
- [x] Decision card (emoji, name, role, situation, two choices)
- [x] Choose by button
- [x] Choose by keyboard (← / →)
- [x] Choose by swipe / drag (mouse and touch)
- [x] Four meters (0–100, start at 50) with fill bars and numbers
- [x] Month counter and progress bar (Month X / 24)
- [x] Game over at 0 or 100, with 8 different endings
- [x] Win after 24 months
- [x] End screen: ending, months survived, final meters, Play again
- [x] Best score saved in localStorage (game still works if storage is blocked)
- [x] 35+ cards, no repeats until the deck is used up → **42 cards**

## Nice-to-have features
- [x] Effect preview dots (size only, direction hidden)
- [x] Story chains with flags (custom client → follow-up, hidden data leak → journalist, senior dev → AI feature)
- [x] Special "Acquired" ending (only after month 12)
- [x] Founder style on the end screen
- [x] Animations: card enter/fly-out, meters move, +/− numbers float up
- [x] Red warning pulse when a meter is in the danger zone (≤ 20 or ≥ 80)

## Testing and balancing
- [x] Automated rule tests: `node tests/engine.test.js` (17 tests pass)
- [x] Balance simulation: `node tests/balance.js`
- [x] First version was too easy (random play won 32 % of games) → effects made 1.5× stronger + monthly burn of −2 Cash → random play now wins ~6 %, careful play ~93 %
- [x] Browser test: start, button, key, swipe, short drag snaps back, play to the end, best score after reload, no console errors
- [x] Phone-size test (390 px wide): no sideways scrolling, touch swipe works
- [x] Fixed: how-to-play text on the start screen was spaced out wrongly
- [x] Fixed: the Start button did nothing when the game was opened in a preview window. It was built as an HTML form, and sandboxed previews block form submissions. Changed it to a normal button (Enter in the name field also starts the game) and tested again in both the preview and a normal browser.

## Future ideas (out of scope)
- [ ] Finnish language version
- [ ] Sound effects
- [ ] Online leaderboard
- [ ] Teacher mode for writing custom cards
