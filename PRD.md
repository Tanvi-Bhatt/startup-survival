# PRD – Startup Survival

**Product Requirements Document**
Course: AI in Expert Work (LE00FZ06-3001) – Vibe Coding assignment
Version: 1.0

---

## 1. Overview

**Startup Survival** is a short, swipe-based card game played in the web browser. The player is the founder of a small Helsinki startup. Each turn is one month and shows one decision card (for example *"An angel investor offers €50k for 30% of your company"*). The player chooses left or right. Each choice changes four meters: **Cash, Team, Customers and Investors**.

If any meter drops to **0** or rises to **100**, the company collapses and the game explains why. If the player keeps the company alive for **24 months**, they win.

**Why:** startup trade-offs are hard to understand from lectures and long case studies. A game where every decision helps one area and hurts another lets students *feel* those trade-offs in a few minutes.

### Idea summary (2–4 sentences)
Startup Survival is a short browser card game for business students and would-be founders. Each month the player swipes left or right on one decision and must keep Cash, Team, Customers and Investors balanced – if any meter falls to zero or grows too high, the company collapses. It turns abstract startup trade-offs into a fast, replayable experience that fits into a 5-minute lesson warm-up.

---

## 2. Target users

| User | Their need / problem | Value for them |
|---|---|---|
| **Business students (primary)** | Startup theory feels abstract; case studies are long | Learn trade-offs by playing for 2–5 minutes |
| **Aspiring founders** | Tend to focus on one goal (growth, money) and forget others | See that balance matters, "too much" is also dangerous |
| **Teachers** | Need a quick, engaging activity to start an entrepreneurship lesson | Free, no install, works on a projector or phones |

---

## 3. Features

### Must-have (MVP – built for the workshop)
1. **Start screen** – game title, short "how to play" text, field for the startup's name, Start button, best score.
2. **Decision cards** – each card shows a character (emoji + name + role), a short situation and two choices.
3. **Three ways to choose** – drag/swipe the card left or right (mouse or touch), click a button, or press ← / → keys.
4. **Four meters** – Cash 💰, Team 👥, Customers ❤️, Investors 📈. Each runs from 0 to 100 and starts at 50.
5. **Month counter** – "Month X / 24". One decision = one month.
6. **Game over rules** – if any meter is ≤ 0 or ≥ 100, the game ends with a specific ending for that meter and direction (8 different endings).
7. **Win rule** – surviving 24 months gives a "Series A secured" win ending.
8. **End screen** – ending title and story, months survived, final meters, Play again button.
9. **Best score** – the most months survived is saved in the browser (localStorage) and shown on the start screen.
10. **Card deck of 35+ situations** with Finnish/Helsinki context; cards are not repeated until the deck has been used up.

### Nice-to-have (build if time allows)
- **Effect preview** – while dragging or hovering a choice, a dot appears above the meters that will change (big dot = big change). The direction is hidden, so the player still has to think.
- **Story chains** – some choices set a flag that unlocks a later follow-up card (e.g. hiding a data leak → a journalist finds out later).
- **Special ending** – a big company offers to acquire the startup (only after month 12).
- **Founder style** – the end screen names the player's style based on which meter they favoured (e.g. "The People Person").
- Small animations (card flies away, meters move smoothly).

### Out of scope (future ideas)
- Online leaderboard, user accounts
- Finnish language version
- Sound and music
- Different industries / extra decks
- Teacher mode with custom cards

---

## 4. Main user flow

1. Player opens `index.html` → **Start screen**.
2. Player types a startup name (optional – default "Untitled Oy") and presses **Start**.
3. **Game screen**: meters at 50, Month 1 / 24, first card is drawn.
4. Player reads the card and chooses **left or right** (swipe / button / key).
5. The choice's effects are added to the meters, then the monthly burn (−2 Cash) is taken (values clamped to 0–100).
6. The game checks the rules:
   - a meter ≤ 0 or ≥ 100 → **Game over** ending;
   - the choice was "sell the company" → **Acquired** ending;
   - month 24 completed → **Win** ending;
   - otherwise → month + 1, draw the next card, go back to step 4.
7. **End screen** shows the result. Best score is updated if beaten.
8. Player presses **Play again** → back to step 3 (with the same startup name).

---

## 5. Inputs, outputs and rules

**Inputs**
- Startup name (text, max 24 characters)
- Left / right decision for each card (swipe, click or arrow key)

**Outputs**
- Updated meters after every decision
- Month counter
- Ending title, text, months survived, founder style, best score

**Rules**
- All meters start at 50. Values are always kept between 0 and 100.
- A choice changes 1–3 meters, usually by 5–25 points. Almost every choice has a cost somewhere.
- **Monthly burn rate:** salaries and rent take −2 Cash every month, so the player must find money regularly (just like a real startup).
- Game over when any meter reaches 0 **or** 100 (both extremes are dangerous).
- Each meter has a low ending and a high ending:

| Meter | Hits 0 | Hits 100 |
|---|---|---|
| Cash | Bankrupt – salaries can't be paid | Cash pile attracts a hostile takeover |
| Team | Everyone quits | Team turns the company into a co-op without you |
| Customers | Ghost town – no users left | Growth explodes, servers crash, company collapses |
| Investors | Investors pull out | Investors take over the board and replace you |

- Win: complete 24 months.
- Cards are drawn randomly from cards whose conditions are met (flags, minimum month). A card is not shown twice until all available cards have been used.
- Best score = most months survived (saved only on the player's device).

---

## 6. Design and technical needs

- **Platform:** a static web app – HTML, CSS and plain JavaScript. No frameworks, no server, no installation. Opens directly from `index.html` in Chrome, Edge, Firefox or Safari.
- **Code structure:**
  - `cards.js` – all card data (easy to add or edit cards)
  - `engine.js` – game logic only (no screen code), so it can be tested with Node.js
  - `ui.js` – screens, swipe handling, animations
- **Design:** dark "Nordic night" theme, one large card in the centre, meters at the top, big touch-friendly buttons. Works on a laptop, projector and phone (responsive).
- **Accessibility:** buttons and keyboard controls as well as swiping; good colour contrast; meter values also readable as text (tooltips / screen-reader labels).
- **Storage:** localStorage for the best score only. If storage is blocked, the game still works.
- **AI tools:** an AI coding assistant is used to generate and refine the code from this PRD and the diagram.

---

## 7. Success tests (acceptance criteria)

| # | Test | Expected result |
|---|---|---|
| 1 | Open `index.html` in a browser | Start screen appears with no errors |
| 2 | Enter a name and press Start | Game screen shows the name, Month 1 / 24 and all meters at 50 |
| 3 | Choose with a button, a swipe and an arrow key | Each method makes a choice and shows the next card |
| 4 | Make a choice | Meters change according to the card, month goes up by 1 |
| 5 | Push one meter to 0 or 100 | Game ends with the correct ending for that meter |
| 6 | Survive 24 months | Win ending is shown |
| 7 | Finish a game with a new record, reload the page | Best score is still shown on the start screen |
| 8 | Play a full game | No card is repeated within the same deck cycle |
| 9 | Open on a phone-sized screen | Everything fits; swipe works with touch |
| 10 | Automated tests (`node tests/engine.test.js`) | All logic tests pass |
| 11 | Balance check (`node tests/balance.js`) | Random play usually loses within the first year; careful play can win |

**Overall success:** a new player understands the game without help, can finish a round in 2–5 minutes and wants to play again.
