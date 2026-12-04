/*
 * Startup Survival – user interface
 * ------------------------------------------------------------
 * Connects the game engine to the page: screens, meters,
 * swipe / click / keyboard input, animations and best score.
 */
(function () {
  "use strict";

  const E = window.StartupEngine;
  const BEST_KEY = "startupSurvival.best";
  const SWIPE_COMMIT = 110;   // px the card must travel to count as a choice
  const SWIPE_PREVIEW = 35;   // px before the choice preview appears

  const $ = id => document.getElementById(id);
  const el = {
    screens: { start: $("screen-start"), game: $("screen-game"), end: $("screen-end") },
    btnStart: $("btn-start"), nameInput: $("startup-name"), bestStart: $("best-start"),
    company: $("company-name"), monthLabel: $("month-label"), progress: $("progress-fill"),
    meters: $("meters"), card: $("card"),
    emoji: $("card-emoji"), who: $("card-who"), role: $("card-role"), text: $("card-text"),
    tagLeft: $("tag-left"), tagRight: $("tag-right"),
    btnLeft: $("btn-left"), btnRight: $("btn-right"),
    labelLeft: $("label-left"), labelRight: $("label-right"),
    announcer: $("announcer"),
    endEmoji: $("end-emoji"), endKicker: $("end-kicker"), endTitle: $("end-title"), endText: $("end-text"),
    statMonths: $("stat-months"), statBest: $("stat-best"),
    styleTitle: $("style-title"), styleText: $("style-text"), finalMeters: $("final-meters"),
    btnAgain: $("btn-again"), btnMenu: $("btn-menu")
  };

  let state = null;
  let busy = false;          // true while a card animation is running
  const meterEls = {};

  /* ---------- best score (localStorage can be blocked, so be careful) ---------- */
  function getBest() {
    try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { return 0; }
  }
  function setBest(value) {
    try { localStorage.setItem(BEST_KEY, String(value)); } catch (e) { /* ignore */ }
  }
  function showBestOnStart() {
    const best = getBest();
    el.bestStart.textContent = best > 0 ? "🏅 Best so far: " + best + " months" : "";
  }

  /* ---------- screens ---------- */
  function show(name) {
    Object.keys(el.screens).forEach(k => el.screens[k].classList.toggle("active", k === name));
    window.scrollTo(0, 0);
  }

  /* ---------- meters ---------- */
  function buildMeters() {
    el.meters.innerHTML = "";
    E.METERS.forEach(m => {
      const info = E.METER_INFO[m];
      const wrap = document.createElement("div");
      wrap.className = "meter";
      wrap.innerHTML =
        '<div class="meter-dot"></div>' +
        '<div class="meter-bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="' + info.label + '">' +
          '<div class="meter-fill"></div><div class="meter-icon" aria-hidden="true">' + info.icon + '</div>' +
        '</div>' +
        '<div class="meter-name">' + info.label + '</div>' +
        '<div class="meter-value"></div>';
      el.meters.appendChild(wrap);
      meterEls[m] = {
        wrap,
        dot: wrap.querySelector(".meter-dot"),
        bar: wrap.querySelector(".meter-bar"),
        fill: wrap.querySelector(".meter-fill"),
        value: wrap.querySelector(".meter-value")
      };
    });
  }

  function renderMeters(before) {
    E.METERS.forEach(m => {
      const v = state.meters[m];
      const me = meterEls[m];
      me.fill.style.height = v + "%";
      me.value.textContent = v;
      me.bar.setAttribute("aria-valuenow", v);
      me.wrap.classList.toggle("danger", v <= 20 || v >= 80);

      if (before && before[m] !== v) {
        const d = v - before[m];
        const tag = document.createElement("div");
        tag.className = "delta " + (d > 0 ? "up" : "down");
        tag.textContent = (d > 0 ? "+" : "") + d;
        me.wrap.appendChild(tag);
        setTimeout(() => tag.remove(), 1100);
      }
    });
  }

  /** Show dots above the meters that a choice will change (size only, not direction). */
  function preview(side) {
    const fx = side && state && state.current ? (state.current[side].fx || {}) : {};
    E.METERS.forEach(m => {
      const dot = meterEls[m].dot;
      dot.classList.remove("small", "big");
      if (fx[m]) dot.classList.add(Math.abs(fx[m]) >= 15 ? "big" : "small");
    });
    el.tagLeft.classList.toggle("show", side === "left");
    el.tagRight.classList.toggle("show", side === "right");
  }

  /* ---------- card ---------- */
  function renderCard() {
    const c = state.current;
    el.emoji.textContent = c.emoji;
    el.who.textContent = c.who;
    el.role.textContent = c.role;
    el.text.textContent = c.text;
    el.tagLeft.textContent = c.left.label;
    el.tagRight.textContent = c.right.label;
    el.labelLeft.textContent = c.left.label;
    el.labelRight.textContent = c.right.label;

    el.monthLabel.textContent = "Month " + state.month + " / " + E.MONTHS_TO_WIN;
    el.progress.style.width = ((state.month - 1) / E.MONTHS_TO_WIN * 100) + "%";
    el.progress.parentElement.setAttribute("aria-valuenow", state.month);

    el.card.classList.remove("animate", "enter");
    el.card.style.transform = "";
    el.card.style.opacity = "";
    void el.card.offsetWidth; // restart the enter animation
    el.card.classList.add("enter");
    preview(null);
  }

  function setButtonsEnabled(on) {
    el.btnLeft.disabled = !on;
    el.btnRight.disabled = !on;
  }

  /* ---------- game flow ---------- */
  function startGame(name) {
    state = E.newGame({ name: name });
    el.company.textContent = state.name;
    show("game");
    renderMeters(null);
    renderCard();
    setButtonsEnabled(true);
    busy = false;
    el.announcer.textContent = "Month 1. " + state.current.who + ": " + state.current.text;
  }

  function decide(side) {
    if (busy || !state || state.over) return;
    busy = true;
    setButtonsEnabled(false);
    preview(side);

    // Fly the card out in the chosen direction
    const dir = side === "left" ? -1 : 1;
    el.card.classList.remove("enter");
    el.card.classList.add("animate");
    el.card.style.transform = "translateX(" + (dir * 520) + "px) rotate(" + (dir * 28) + "deg)";
    el.card.style.opacity = "0";

    const before = Object.assign({}, state.meters);
    E.choose(state, side);

    setTimeout(() => {
      renderMeters(before);
      preview(null);
      if (state.over) {
        setTimeout(showEnd, 900);
        return;
      }
      renderCard();
      announce(before);
      setButtonsEnabled(true);
      busy = false;
    }, 320);
  }

  function announce(before) {
    const changes = E.METERS
      .filter(m => state.meters[m] !== before[m])
      .map(m => E.METER_INFO[m].label + " " + state.meters[m]);
    el.announcer.textContent = changes.join(", ") + ". Month " + state.month + ". " +
      state.current.who + ": " + state.current.text;
  }

  function showEnd() {
    const end = state.ending;
    const months = state.monthsSurvived;
    const best = Math.max(getBest(), months);
    setBest(best);

    el.endEmoji.textContent = end.key === "win" ? "🏆" : end.key === "acquired" ? "💼" : "💥";
    el.endKicker.textContent = end.win ? "You made it" : "Game over";
    el.endKicker.classList.toggle("win", !!end.win);
    el.endTitle.textContent = end.title;
    el.endText.textContent = end.text;
    el.statMonths.textContent = months;
    el.statBest.textContent = best;

    const style = E.founderStyle(state);
    el.styleTitle.textContent = style.title;
    el.styleText.textContent = style.text;

    el.finalMeters.innerHTML = E.METERS.map(m => {
      const v = state.meters[m];
      const hit = v <= E.MIN || v >= E.MAX;
      return '<span class="' + (hit ? "hit" : "") + '">' + E.METER_INFO[m].icon + " <b>" + v + "</b></span>";
    }).join("");

    show("end");
    el.btnAgain.focus();
  }

  /* ---------- swipe (mouse + touch via pointer events) ---------- */
  let drag = null;

  el.card.addEventListener("pointerdown", e => {
    if (busy || !state || state.over) return;
    drag = { x: e.clientX, dx: 0, id: e.pointerId };
    el.card.setPointerCapture(e.pointerId);
    el.card.classList.remove("animate", "enter");
  });

  el.card.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    el.card.style.transform = "translateX(" + drag.dx + "px) rotate(" + (drag.dx / 14) + "deg)";
    if (drag.dx <= -SWIPE_PREVIEW) preview("left");
    else if (drag.dx >= SWIPE_PREVIEW) preview("right");
    else preview(null);
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = drag.dx;
    drag = null;
    if (dx <= -SWIPE_COMMIT) return decide("left");
    if (dx >= SWIPE_COMMIT) return decide("right");
    // not far enough: snap back
    el.card.classList.add("animate");
    el.card.style.transform = "";
    preview(null);
  }
  el.card.addEventListener("pointerup", endDrag);
  el.card.addEventListener("pointercancel", endDrag);

  /* ---------- buttons and keyboard ---------- */
  el.btnLeft.addEventListener("click", () => decide("left"));
  el.btnRight.addEventListener("click", () => decide("right"));
  [["left", el.btnLeft], ["right", el.btnRight]].forEach(([side, btn]) => {
    btn.addEventListener("mouseenter", () => { if (!busy) preview(side); });
    btn.addEventListener("mouseleave", () => { if (!busy) preview(null); });
    btn.addEventListener("focus", () => { if (!busy) preview(side); });
    btn.addEventListener("blur", () => { if (!busy) preview(null); });
  });

  document.addEventListener("keydown", e => {
    if (!el.screens.game.classList.contains("active")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); decide("left"); }
    if (e.key === "ArrowRight") { e.preventDefault(); decide("right"); }
  });

  // A plain button (not a <form>), so it also works inside sandboxed previews.
  el.btnStart.addEventListener("click", () => startGame(el.nameInput.value));
  el.nameInput.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); startGame(el.nameInput.value); }
  });
  el.btnAgain.addEventListener("click", () => startGame(state ? state.name : ""));
  el.btnMenu.addEventListener("click", () => { showBestOnStart(); show("start"); el.nameInput.focus(); });

  /* ---------- init ---------- */
  buildMeters();
  showBestOnStart();
})();
