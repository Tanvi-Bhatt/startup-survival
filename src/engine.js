/*
 * Startup Survival – game engine
 * ------------------------------------------------------------
 * Pure game logic: no HTML or screen code here.
 * That keeps the rules easy to read and lets us test them with Node.js
 * (see tests/engine.test.js).
 */
(function (root) {
  "use strict";

  const METERS = ["cash", "team", "customers", "investors"];
  const START_VALUE = 50;
  const MIN = 0;
  const MAX = 100;
  const MONTHS_TO_WIN = 24;
  const MONTHLY_BURN = 2; // salaries and rent: cash goes down a little every month

  const METER_INFO = {
    cash:      { label: "Cash",      icon: "💰" },
    team:      { label: "Team",      icon: "👥" },
    customers: { label: "Customers", icon: "❤️" },
    investors: { label: "Investors", icon: "📈" }
  };

  // One ending for each meter at each extreme, plus special endings.
  const ENDINGS = {
    cash_low: {
      title: "Bankrupt",
      text: "The bank account hit zero. You couldn't pay salaries, and the company was shut down. Cash is oxygen – you ran out of air.",
      win: false
    },
    cash_high: {
      title: "Hostile takeover",
      text: "You sat on a huge pile of cash instead of building. A large corporation noticed, bought out your investors and pushed you out.",
      win: false
    },
    team_low: {
      title: "Everyone quit",
      text: "One by one the team handed in their notice. A startup without people is just an idea again.",
      win: false
    },
    team_high: {
      title: "The team took over",
      text: "The team loves the company so much they voted to run it as a co-operative – without a CEO. Congratulations, you're free.",
      win: false
    },
    customers_low: {
      title: "Ghost town",
      text: "Your last customer cancelled. Nobody is using the product, and nobody wants to pay for it.",
      win: false
    },
    customers_high: {
      title: "Growth explosion",
      text: "Demand grew faster than you could handle. Servers crashed, refunds flooded in, and the company collapsed under its own success.",
      win: false
    },
    investors_low: {
      title: "Investors walked away",
      text: "Your investors lost faith and refused to put in another euro. Without funding, the runway ended.",
      win: false
    },
    investors_high: {
      title: "Replaced as CEO",
      text: "Investors took control of the board and hired a ‘professional CEO’. You are now Head of Vibes. Then not even that.",
      win: false
    },
    acquired: {
      title: "Acquired!",
      text: "You sold the company to MegaCorp. Your bank account is happy – but the startup is now a department with a 40-page travel policy.",
      win: true
    },
    win: {
      title: "Series A secured!",
      text: "You kept the company alive and balanced for two whole years. Investors are lining up for your Series A round. Well played, founder.",
      win: true
    }
  };

  const FOUNDER_STYLES = {
    cash:      { title: "The Accountant",        text: "You protected the bank account above everything else." },
    team:      { title: "The People Person",     text: "You looked after your team first." },
    customers: { title: "The Customer Champion", text: "Customers were always your top priority." },
    investors: { title: "The Pitch Machine",     text: "You knew how to keep investors excited." },
    balanced:  { title: "The Balancer",          text: "You spread your attention evenly across the company." }
  };

  function clamp(value) {
    return Math.max(MIN, Math.min(MAX, value));
  }

  /** Is this card allowed to appear right now? */
  function isAvailable(card, state) {
    if (card.requires && !state.flags[card.requires]) return false;
    if (card.minMonth && state.month < card.minMonth) return false;
    return true;
  }

  /** Pick the next card: no repeats until every available card has been seen. */
  function drawCard(state) {
    const lastId = state.current ? state.current.id : null;
    let pool = state.deck.filter(c => isAvailable(c, state) && !state.used.includes(c.id));

    if (pool.length === 0) {
      // Deck used up: start a new cycle (but never show the same card twice in a row).
      state.used = [];
      pool = state.deck.filter(c => isAvailable(c, state) && c.id !== lastId);
    }

    // Follow-up story cards are three times more likely, so stories pay off soon.
    const weights = pool.map(c => (c.requires ? 3 : 1));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = state.rng() * total;
    let chosen = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r < 0) { chosen = pool[i]; break; }
    }

    state.used.push(chosen.id);
    state.current = chosen;
    return chosen;
  }

  /** Create a fresh game. `rng` can be replaced in tests to make games repeatable. */
  function newGame(options) {
    const opts = options || {};
    const state = {
      name: (opts.name || "").trim().slice(0, 24) || "Untitled Oy",
      month: 1,
      meters: {},
      flags: {},
      used: [],
      deck: opts.deck || root.STARTUP_CARDS || [],
      rng: opts.rng || Math.random,
      current: null,
      history: [],
      tally: {},
      over: false,
      ending: null
    };
    METERS.forEach(m => { state.meters[m] = START_VALUE; state.tally[m] = 0; });
    drawCard(state);
    return state;
  }

  /** Which meter (if any) has hit a limit? Returns an ending key or null. */
  function checkMeters(meters) {
    for (const m of METERS) {
      if (meters[m] <= MIN) return m + "_low";
      if (meters[m] >= MAX) return m + "_high";
    }
    return null;
  }

  /** Apply the player's choice ("left" or "right") and move the game forward. */
  function choose(state, side) {
    if (state.over) return state;
    if (side !== "left" && side !== "right") throw new Error("side must be 'left' or 'right'");

    const card = state.current;
    const choice = card[side];
    const fx = choice.fx || {};

    METERS.forEach(m => {
      if (fx[m]) {
        state.meters[m] = clamp(state.meters[m] + fx[m]);
        if (fx[m] > 0) state.tally[m] += fx[m];
      }
    });
    if (choice.set) state.flags[choice.set] = true;

    // Monthly burn rate (not applied when the company is sold).
    if (!choice.end) state.meters.cash = clamp(state.meters.cash - MONTHLY_BURN);

    state.history.push({ month: state.month, card: card.id, side: side });

    let endingKey = null;
    if (choice.end) endingKey = choice.end;
    if (!endingKey) endingKey = checkMeters(state.meters);
    if (!endingKey && state.month >= MONTHS_TO_WIN) endingKey = "win";

    if (endingKey) {
      state.over = true;
      state.ending = Object.assign({ key: endingKey }, ENDINGS[endingKey]);
      state.monthsSurvived = state.month;
      return state;
    }

    state.month += 1;
    drawCard(state);
    return state;
  }

  /** Which meter did the player boost the most during the game? */
  function founderStyle(state) {
    const values = METERS.map(m => state.tally[m]);
    const max = Math.max.apply(null, values);
    const min = Math.min.apply(null, values);
    if (max === 0 || max - min <= 10) return FOUNDER_STYLES.balanced;
    return FOUNDER_STYLES[METERS[values.indexOf(max)]];
  }

  root.StartupEngine = {
    METERS, METER_INFO, ENDINGS, FOUNDER_STYLES,
    START_VALUE, MIN, MAX, MONTHS_TO_WIN, MONTHLY_BURN,
    newGame, choose, drawCard, isAvailable, checkMeters, founderStyle, clamp
  };
})(typeof window !== "undefined" ? window : globalThis);
