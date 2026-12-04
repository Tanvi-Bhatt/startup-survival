/*
 * Automated tests for the game rules (matches the success tests in PRD.md).
 * Run with:  node tests/engine.test.js
 * No libraries needed – uses Node's built-in assert module.
 */
"use strict";
const assert = require("assert");
require("../src/cards.js");
require("../src/engine.js");
const E = globalThis.StartupEngine;
const CARDS = globalThis.STARTUP_CARDS;

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ✔ " + name); }
  catch (err) { console.log("  ✘ " + name + "\n    " + err.message); process.exitCode = 1; }
}

// A tiny two-card deck makes rule tests predictable.
function testDeck(fxLeft, fxRight, extra) {
  return [
    Object.assign({ id: "a", who: "A", role: "", emoji: "", text: "",
      left: { label: "L", fx: fxLeft }, right: { label: "R", fx: fxRight } }, extra || {}),
    { id: "b", who: "B", role: "", emoji: "", text: "",
      left: { label: "L", fx: fxLeft }, right: { label: "R", fx: fxRight } }
  ];
}

console.log("Card data");

test("deck has at least 35 cards", () => {
  assert.ok(CARDS.length >= 35, "only " + CARDS.length + " cards");
});

test("every card has an id, text and two valid choices", () => {
  const ids = new Set();
  CARDS.forEach(c => {
    assert.ok(c.id && !ids.has(c.id), "missing or duplicate id: " + c.id);
    ids.add(c.id);
    assert.ok(c.who && c.text && c.emoji, "card " + c.id + " is missing text");
    ["left", "right"].forEach(side => {
      const ch = c[side];
      assert.ok(ch && ch.label, c.id + " " + side + " has no label");
      Object.keys(ch.fx || {}).forEach(k => assert.ok(E.METERS.includes(k), c.id + ": unknown meter " + k));
    });
  });
});

test("every 'requires' flag can be set by some choice", () => {
  const settable = new Set();
  CARDS.forEach(c => ["left", "right"].forEach(s => c[s].set && settable.add(c[s].set)));
  CARDS.filter(c => c.requires).forEach(c => assert.ok(settable.has(c.requires), c.id + " can never appear"));
});

console.log("Game rules");

test("new game: month 1, all meters at 50, a card is drawn", () => {
  const s = E.newGame({ name: "Test Oy" });
  assert.strictEqual(s.month, 1);
  assert.strictEqual(s.name, "Test Oy");
  E.METERS.forEach(m => assert.strictEqual(s.meters[m], 50));
  assert.ok(s.current && s.current.id);
});

test("empty name gets a default name", () => {
  assert.strictEqual(E.newGame({ name: "   " }).name, "Untitled Oy");
});

test("a choice changes meters (plus monthly burn) and advances the month", () => {
  const s = E.newGame({ deck: testDeck({ team: 10 }, { customers: -5 }) });
  E.choose(s, "left");
  assert.strictEqual(s.meters.team, 60);
  assert.strictEqual(s.meters.cash, 50 - E.MONTHLY_BURN);
  assert.strictEqual(s.month, 2);
  E.choose(s, "right");
  assert.strictEqual(s.meters.customers, 45);
  assert.strictEqual(s.month, 3);
});

test("meter hitting 0 ends the game with the low ending", () => {
  const s = E.newGame({ deck: testDeck({ team: -50 }, {}) });
  E.choose(s, "left");
  assert.ok(s.over);
  assert.strictEqual(s.ending.key, "team_low");
  assert.strictEqual(s.meters.team, 0);
});

test("meter hitting 100 ends the game with the high ending", () => {
  const s = E.newGame({ deck: testDeck({ investors: 60 }, {}) });
  E.choose(s, "left");
  assert.ok(s.over);
  assert.strictEqual(s.ending.key, "investors_high");
  assert.strictEqual(s.meters.investors, 100, "values are clamped to 100");
});

test("all 8 meter endings exist", () => {
  E.METERS.forEach(m => {
    assert.ok(E.ENDINGS[m + "_low"], m + "_low missing");
    assert.ok(E.ENDINGS[m + "_high"], m + "_high missing");
  });
});

test("surviving 24 months wins the game", () => {
  // cash +2 each month cancels the burn, so nothing ever changes
  const s = E.newGame({ deck: testDeck({ cash: E.MONTHLY_BURN }, { cash: E.MONTHLY_BURN }) });
  for (let i = 0; i < 30 && !s.over; i++) E.choose(s, i % 2 ? "left" : "right");
  assert.ok(s.over);
  assert.strictEqual(s.ending.key, "win");
  assert.strictEqual(s.monthsSurvived, 24);
});

test("a choice with 'end' finishes the game (acquisition)", () => {
  const deck = testDeck({}, {});
  deck[0].right = { label: "Sell", fx: {}, end: "acquired" };
  deck.pop();
  const s = E.newGame({ deck });
  E.choose(s, "right");
  assert.strictEqual(s.ending.key, "acquired");
  assert.ok(s.ending.win);
});

test("no choices are accepted after the game is over", () => {
  const s = E.newGame({ deck: testDeck({ cash: -60 }, {}) });
  E.choose(s, "left");
  const month = s.month;
  E.choose(s, "left");
  assert.strictEqual(s.month, month);
});

test("invalid side throws an error", () => {
  const s = E.newGame({});
  assert.throws(() => E.choose(s, "up"));
});

test("cards are not repeated until the deck is used up", () => {
  const s = E.newGame({ rng: () => 0.42 });
  const seen = [s.current.id];
  // keep meters safe by resetting them, we only test the drawing order here
  for (let i = 0; i < 20; i++) {
    E.METERS.forEach(m => (s.meters[m] = 50));
    s.month = 2; // avoid month-based cards and the win rule
    E.choose(s, "left");
    if (s.over) break;
    seen.push(s.current.id);
  }
  assert.strictEqual(new Set(seen).size, seen.length, "a card was repeated");
});

test("follow-up cards need their flag", () => {
  const follow = CARDS.find(c => c.requires);
  const s = E.newGame({});
  assert.strictEqual(E.isAvailable(follow, s), false);
  s.flags[follow.requires] = true;
  assert.strictEqual(E.isAvailable(follow, s), true);
});

test("minMonth cards wait until their month", () => {
  const late = CARDS.find(c => c.minMonth);
  const s = E.newGame({});
  s.month = late.minMonth - 1;
  assert.strictEqual(E.isAvailable(late, s), false);
  s.month = late.minMonth;
  assert.strictEqual(E.isAvailable(late, s), true);
});

test("founder style names the most-boosted meter", () => {
  const s = E.newGame({});
  s.tally = { cash: 0, team: 80, customers: 10, investors: 5 };
  assert.strictEqual(E.founderStyle(s).title, "The People Person");
  s.tally = { cash: 20, team: 25, customers: 20, investors: 22 };
  assert.strictEqual(E.founderStyle(s).title, "The Balancer");
});

console.log("\n" + passed + " tests passed" + (process.exitCode ? " – SOME TESTS FAILED" : " ✅"));
