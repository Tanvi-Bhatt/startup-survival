/*
 * Balance check: plays many games automatically and prints statistics.
 * Run with:  node tests/balance.js
 *
 * - "Random" player: picks left/right at random.
 * - "Smart" player: picks the choice that keeps all meters closest to 50.
 * Goal: random players usually lose in the first year, smart players often win.
 */
"use strict";
require("../src/cards.js");
require("../src/engine.js");
const E = globalThis.StartupEngine;

function seeded(seed) {
  // Small repeatable random number generator (mulberry32)
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function riskAfter(state, side) {
  const fx = state.current[side].fx || {};
  if (state.current[side].end) return 999; // the smart player never sells
  let worst = 0;
  E.METERS.forEach(m => {
    const v = state.meters[m] + (fx[m] || 0) - (m === "cash" ? E.MONTHLY_BURN : 0);
    worst = Math.max(worst, Math.abs(v - 50));
  });
  return worst;
}

const players = {
  random: (s, rng) => (rng() < 0.5 ? "left" : "right"),
  smart:  (s) => (riskAfter(s, "left") <= riskAfter(s, "right") ? "left" : "right")
};

function simulate(kind, games) {
  let totalMonths = 0, wins = 0;
  const endings = {};
  for (let g = 0; g < games; g++) {
    const rng = seeded(g + 1);
    const s = E.newGame({ name: "Sim", rng });
    while (!s.over) E.choose(s, players[kind](s, rng));
    totalMonths += s.monthsSurvived;
    if (s.ending.win) wins++;
    endings[s.ending.key] = (endings[s.ending.key] || 0) + 1;
  }
  return { avgMonths: +(totalMonths / games).toFixed(1), winRate: +(100 * wins / games).toFixed(1) + "%", endings };
}

const results = { random: simulate("random", 2000), smart: simulate("smart", 2000) };
console.log(JSON.stringify(results, null, 2));
module.exports = { simulate };
