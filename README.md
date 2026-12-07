# 🚀 Startup Survival

A swipe card game played in the browser: **keep your Helsinki startup alive for 24 months.**

Each month you get one decision card and choose left or right. Every choice moves four meters: **💰 Cash, 👥 Team, ❤️ Customers and 📈 Investors**. If any meter drops to **0** or climbs to **100**, the company collapses. Balance matters more than maximising.

Course: AI in Expert Work (LE00FZ06-3001) – Vibe Coding assignment
Author: *Tanvi Bhatt*

---

## ▶️ How to run it

**No installation needed.**

1. Unzip the folder (or clone the repository).
2. Double-click **`index.html`**. It opens in your web browser (Chrome, Edge, Firefox or Safari).
3. Type a startup name and press **Start the company**.

Works offline and on phones (open the same file, or host the folder on GitHub Pages).

### How to play
- **Choose:** swipe/drag the card left or right, **or** click a button, **or** press the **← / →** arrow keys.
- **Preview:** while you drag or hover over a choice, dots appear above the meters that will change (a big dot means a big change).
- **Burn rate:** salaries cost **−2 Cash** every month.
- **Win:** survive 24 months → *Series A secured!*
- **Lose:** any meter hits 0 or 100. There are 8 different game-over endings, plus a special "Acquired" ending.
- Your **best score** (most months survived) is saved in the browser.

---

## 🧪 Running the tests (optional)

The game rules are tested automatically with [Node.js](https://nodejs.org). No extra packages are needed.

```bash
node tests/engine.test.js   # 17 rule tests (meters, endings, win, card drawing…)
node tests/balance.js       # plays 4,000 automatic games and prints the difficulty statistics
```

Latest balance results: a random player survives about **10 months** on average and wins about **6 %** of games. A careful player who keeps the meters near the middle wins about **93 %** of games.

---

## 📁 Project files

```
startup-survival/
├── index.html          ← open this to play
├── PRD.md              ← product requirements document
├── diagram.png         ← planning diagram (flowchart)
├── diagram.dot         ← source of the diagram (Graphviz)
├── BRAINSTORM.md       ← four-quadrant brainstorm + idea summary
├── TASKS.md            ← development checklist
├── AGENTS.md           ← instructions for the AI coding assistant
├── README.md           ← this file
├── src/
│   ├── cards.js        ← the 42 decision cards (easy to edit)
│   ├── engine.js       ← game rules (no screen code)
│   ├── ui.js           ← screens, swipe, animations, best score
│   └── style.css       ← design
└── tests/
    ├── engine.test.js  ← automated rule tests
    └── balance.js      ← difficulty simulation
```

## ✏️ Adding your own cards

Open `src/cards.js`, copy one card block and change the text and numbers:

```js
{
  id: "my_card",
  who: "Name", role: "Their role", emoji: "🙂",
  text: "The situation the founder must decide on.",
  left:  { label: "Option A", fx: { cash: -10, team: 15 } },
  right: { label: "Option B", fx: { customers: 15, investors: -10 } }
}
```

Then run `node tests/engine.test.js` to check that the card is valid.

---
## 🐞 Problems found and fixed

- **Start button didn't work in a preview window.** When I tested the game in a preview, pressing *Start the company* did nothing. The browser console showed that the start screen used an HTML `<form>`, and sandboxed previews block form submissions. I changed it to a normal button with a click handler (pressing Enter in the name field also works) and tested it again in the preview and in a normal browser.
- **The game was too easy.** The balance simulation showed that a player choosing randomly still won 32 % of games. I made the card effects 1.5× stronger and added a monthly salary cost (−2 Cash). Now random play wins about 6 % and careful play about 93 %.
- **Start screen layout.** The bold words in the how-to-play list were spaced out wrongly, so I fixed the layout.

## 🛠️ Built with

- Plain HTML, CSS and JavaScript. No frameworks, no server, no build step.
- Planned with a PRD and a flowchart, then built and refined with an AI coding assistant (vibe coding).
