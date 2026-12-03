/**
 * Betona Originals — local demo games rendered into the page.
 * Never frame these: the host sends X-Frame-Options: DENY / frame-ancestors 'none'
 * for every Betona URL, including same-origin pages.
 * Used by the casino overlay (js/app.js) and the standalone /casino/local-*.html pages.
 */
(function (global) {
  const STYLE_ID = "lg-style";
  const START_CREDITS = 2500;
  const BET = 10;

  const CSS = `
.lg { box-sizing: border-box; width: 100%; min-height: 100%; display: grid; align-content: center; justify-items: center;
  gap: 14px; padding: 18px 16px calc(22px + env(safe-area-inset-bottom, 0px)); color: #eef4ee;
  font: 14px/1.35 "Segoe UI", system-ui, -apple-system, Arial, sans-serif; text-align: center; }
.lg *, .lg *::before, .lg *::after { box-sizing: border-box; }
.lg-fruit { background: radial-gradient(circle at 50% 22%, #3f7a46, #1d3d23 55%, #0c1a0f); }
.lg-wheel { background: radial-gradient(circle at 50% 30%, #2b1752, #120a2a 60%, #05030f); }
.lg-title { margin: 0; font-size: 30px; font-weight: 900; letter-spacing: .06em; line-height: 1; }
.lg-fruit .lg-title { color: #f2d26b; text-shadow: 0 3px 0 #3b1d0e, 0 6px 14px rgba(0,0,0,.45); }
.lg-wheel .lg-title { color: #ff8be8; text-shadow: 0 0 10px rgba(255,63,209,.8), 0 0 22px rgba(255,63,209,.45); }
.lg-sub { margin: 4px 0 0; font-size: 11px; letter-spacing: .22em; text-transform: uppercase; opacity: .75; }
.lg-stats { width: min(380px, 100%); display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.lg-stats div { display: grid; gap: 2px; padding: 8px 6px; border-radius: 10px; background: rgba(0,0,0,.32); border: 1px solid rgba(255,255,255,.08); }
.lg-stats span { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; opacity: .7; }
.lg-stats b { font-size: 17px; font-variant-numeric: tabular-nums; }
.lg-fruit .lg-stats b { color: #f2d26b; }
.lg-wheel .lg-stats b { color: #a9f3ff; }
.lg-machine { position: relative; width: min(360px, 100%); padding: 10px; border-radius: 20px;
  background: linear-gradient(#fff2b0, #e8c65a 45%, #a7791f); box-shadow: 0 10px 28px rgba(0,0,0,.45); }
.lg-reels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 8px; border-radius: 14px; background: #3b1d0e; }
.lg-reel { height: 104px; display: grid; place-items: center; border-radius: 10px; font-size: 52px; line-height: 1;
  background: linear-gradient(#d9ded9, #fff 18%, #fff 82%, #cfd5cf); overflow: hidden; }
.lg-reel.spinning { animation: lg-blur .12s linear infinite; }
.lg-reel.hit { box-shadow: inset 0 0 0 4px #f2d26b, 0 0 18px rgba(242,210,107,.7); }
@keyframes lg-blur { 0% { transform: translateY(-6px); filter: blur(1.5px); } 100% { transform: translateY(6px); filter: blur(1.5px); } }
.lg-payline { position: absolute; left: 18px; right: 18px; top: 50%; height: 2px; background: rgba(232,198,90,.55); pointer-events: none; }
.lg-wheel-box { position: relative; width: min(300px, 78vw); aspect-ratio: 1; }
/* Rotated, the wheel's square box reaches over the spin button. */
.lg-wheel-rot { width: 100%; height: 100%; pointer-events: none; transition: transform 3.2s cubic-bezier(.12,.75,.12,1); will-change: transform; }
.lg-wheel-rot svg { display: block; width: 100%; height: 100%; filter: drop-shadow(0 0 10px rgba(255,63,209,.55)); }
.lg-pointer { position: absolute; left: 50%; top: -6px; z-index: 2; width: 0; height: 0; transform: translateX(-50%);
  border-left: 14px solid transparent; border-right: 14px solid transparent; border-top: 26px solid #fff;
  filter: drop-shadow(0 0 6px #ff3fd1); }
.lg-spin { min-width: 200px; min-height: 50px; padding: 0 28px; border: 0; border-radius: 999px; cursor: pointer;
  font: 900 16px/1 "Segoe UI", system-ui, sans-serif; letter-spacing: .12em; }
.lg-fruit .lg-spin { background: linear-gradient(#fff2b0, #e8c65a 50%, #b8862a); color: #3b1d0e; box-shadow: 0 4px 0 #6d4a12; }
.lg-wheel .lg-spin { background: linear-gradient(#ff8be8, #ff3fd1); color: #fff; box-shadow: 0 0 18px rgba(255,63,209,.6); }
.lg-spin:disabled { opacity: .55; cursor: default; }
.lg-spin:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.lg-msg { margin: 0; min-height: 1.4em; font-weight: 700; }
.lg-msg.win { color: #9fe8a8; }
.lg-pay { margin: 0; max-width: 360px; font-size: 12px; opacity: .72; }
.lg-refill { border: 1px solid rgba(255,255,255,.35); background: transparent; color: inherit; border-radius: 999px; padding: 8px 16px; font: inherit; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .lg-reel.spinning { animation: none; } .lg-wheel-rot { transition: none; } }
`;

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function reducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function timers() {
    const ids = new Set();
    return {
      after(ms, fn) {
        const id = setTimeout(() => { ids.delete(id); fn(); }, ms);
        ids.add(id);
        return id;
      },
      every(ms, fn) {
        const id = setInterval(fn, ms);
        ids.add(id);
        return id;
      },
      stop(id) {
        clearTimeout(id);
        clearInterval(id);
        ids.delete(id);
      },
      dispose() {
        ids.forEach((id) => { clearTimeout(id); clearInterval(id); });
        ids.clear();
      },
    };
  }

  function pickWeighted(items) {
    const total = items.reduce((a, x) => a + x.weight, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i += 1) {
      r -= items[i].weight;
      if (r < 0) return i;
    }
    return items.length - 1;
  }

  /** Shared wallet + chrome for one game instance. */
  function shell(root, kind, title, payText) {
    root.innerHTML = `
      <div class="lg lg-${kind}">
        <header>
          <h2 class="lg-title">${title}</h2>
          <p class="lg-sub">Betona Originals · kredite virtuale</p>
        </header>
        <div class="lg-stats">
          <div><span>Kredite</span><b data-lg-credits>${START_CREDITS}</b></div>
          <div><span>Basti</span><b>${BET}</b></div>
          <div><span>Fitimi</span><b data-lg-win>0</b></div>
        </div>
        <div data-lg-stage></div>
        <button type="button" class="lg-spin" data-lg-spin>RROTULLO</button>
        <p class="lg-msg" data-lg-msg role="status" aria-live="polite">Shtyp RROTULLO për të filluar</p>
        <p class="lg-pay">${payText}</p>
      </div>`;
    const q = (sel) => root.querySelector(sel);
    const state = { credits: START_CREDITS };
    const ui = {
      game: q(".lg"),
      stage: q("[data-lg-stage]"),
      spin: q("[data-lg-spin]"),
      msg: q("[data-lg-msg]"),
      credits: q("[data-lg-credits]"),
      win: q("[data-lg-win]"),
    };
    return {
      ui,
      /** Debits the bet; false (with a refill offer) when credits run out. */
      debit() {
        if (state.credits < BET) {
          ui.msg.className = "lg-msg";
          ui.msg.textContent = "Kreditet mbaruan. ";
          const refill = document.createElement("button");
          refill.type = "button";
          refill.className = "lg-refill";
          refill.textContent = "Rimbush 2500";
          refill.addEventListener("click", () => {
            state.credits = START_CREDITS;
            ui.credits.textContent = String(state.credits);
            ui.msg.textContent = "Kreditet u rimbushën.";
          });
          ui.msg.appendChild(refill);
          return false;
        }
        state.credits -= BET;
        ui.credits.textContent = String(state.credits);
        ui.win.textContent = "0";
        return true;
      },
      settle(amount, text) {
        state.credits += amount;
        ui.credits.textContent = String(state.credits);
        ui.win.textContent = String(amount);
        ui.msg.className = amount > 0 ? "lg-msg win" : "lg-msg";
        ui.msg.textContent = text;
      },
    };
  }

  // ---------- Fruit Rush ----------
  const FRUITS = ["🍒", "🍋", "🍉", "🔔", "⭐", "7️⃣"];
  const SEVEN = "7️⃣";
  const PAY_TRIPLE_SEVEN = 50;
  const PAY_TRIPLE = 14;
  const PAY_PAIR = 1;

  function fruitRush(root) {
    const t = timers();
    const g = shell(root, "fruit", "FRUIT RUSH",
      `3 × 7️⃣ = ${PAY_TRIPLE_SEVEN * BET} · 3 të njëjta = ${PAY_TRIPLE * BET} · Çift = ${PAY_PAIR * BET}`);
    g.ui.stage.innerHTML = `
      <div class="lg-machine">
        <div class="lg-reels">
          <div class="lg-reel" data-lg-reel>🍒</div>
          <div class="lg-reel" data-lg-reel>7️⃣</div>
          <div class="lg-reel" data-lg-reel>🍋</div>
        </div>
        <div class="lg-payline" aria-hidden="true"></div>
      </div>`;
    const reels = [...g.ui.stage.querySelectorAll("[data-lg-reel]")];
    const randomFruit = () => FRUITS[Math.floor(Math.random() * FRUITS.length)];

    function finish(result) {
      const [a, b, c] = result;
      let mult = 0;
      let text = "Pa fitim — provo përsëri";
      let hits = [];
      if (a === b && b === c) {
        mult = a === SEVEN ? PAY_TRIPLE_SEVEN : PAY_TRIPLE;
        text = a === SEVEN ? "JACKPOT 7-7-7!" : "Tre të njëjta!";
        hits = [0, 1, 2];
      } else if (a === b || b === c || a === c) {
        mult = PAY_PAIR;
        text = "Çift — basti u kthye";
        hits = a === b ? [0, 1] : b === c ? [1, 2] : [0, 2];
      }
      hits.forEach((i) => reels[i].classList.add("hit"));
      g.settle(mult * BET, mult > PAY_PAIR ? `${text} +${mult * BET}` : text);
      g.ui.spin.disabled = false;
    }

    g.ui.spin.addEventListener("click", () => {
      if (g.ui.spin.disabled || !g.debit()) return;
      g.ui.spin.disabled = true;
      g.ui.msg.className = "lg-msg";
      g.ui.msg.textContent = "Duke rrotulluar…";
      const result = reels.map(randomFruit);
      reels.forEach((r) => r.classList.remove("hit"));
      if (reducedMotion()) {
        reels.forEach((r, i) => { r.textContent = result[i]; });
        finish(result);
        return;
      }
      const stops = [650, 900, 1150];
      reels.forEach((reel, i) => {
        reel.classList.add("spinning");
        const tick = t.every(70, () => { reel.textContent = randomFruit(); });
        t.after(stops[i], () => {
          t.stop(tick);
          reel.classList.remove("spinning");
          reel.textContent = result[i];
          if (i === reels.length - 1) finish(result);
        });
      });
    });
    return () => t.dispose();
  }

  // ---------- Neon Wheel ----------
  // Segment i spans [30i, 30i + 30) degrees clockwise from the pointer at 12 o'clock.
  // Keep in sync with img/casino/neon-wheel.svg.
  // Weights are percentages; the six "0" slices share what the paying slices leave (RTP 96%).
  const LOSE = (100 - (10 + 4 + 6 + 1 + 10 + 0.16)) / 6;
  const SEGMENTS = [
    { label: "x2", mult: 2, color: "#ff3fd1", weight: 10 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
    { label: "x5", mult: 5, color: "#20e3ff", weight: 4 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
    { label: "x3", mult: 3, color: "#ffd23f", weight: 6 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
    { label: "x10", mult: 10, color: "#3dff8f", weight: 1 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
    { label: "x2", mult: 2, color: "#ff3fd1", weight: 10 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
    { label: "x50", mult: 50, color: "#ff5e5e", weight: 0.16 },
    { label: "0", mult: 0, color: "#231a45", weight: LOSE },
  ];
  const SLICE = 360 / SEGMENTS.length;

  function wheelSvg() {
    const r = 150;
    const pt = (deg, rad) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return `${(rad * Math.cos(a)).toFixed(2)} ${(rad * Math.sin(a)).toFixed(2)}`;
    };
    const slices = SEGMENTS.map((s, i) => {
      const a0 = i * SLICE;
      const a1 = a0 + SLICE;
      const dark = s.mult === 0;
      return `<path d="M0 0 L${pt(a0, r)} A${r} ${r} 0 0 1 ${pt(a1, r)} Z" fill="${s.color}" stroke="#140b2e" stroke-width="2"/>
        <text transform="rotate(${a0 + SLICE / 2}) translate(0 -106)" text-anchor="middle" dominant-baseline="middle"
          font-family="'Arial Black','Segoe UI',system-ui,sans-serif" font-weight="900" font-size="${s.label.length > 2 ? 19 : 22}"
          fill="${dark ? "#8f84c8" : "#140b2e"}">${s.label}</text>`;
    }).join("");
    const studs = SEGMENTS.map((_, i) => `<circle cx="${pt(i * SLICE, 158).split(" ")[0]}" cy="${pt(i * SLICE, 158).split(" ")[1]}" r="3.2" fill="#fff"/>`).join("");
    return `<svg viewBox="-170 -170 340 340" aria-hidden="true">
      <circle r="166" fill="#140b2e" stroke="#ff3fd1" stroke-width="7"/>
      ${slices}
      <circle r="150" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="22"/>
      ${studs}
      <circle r="30" fill="#f2c94c" stroke="#5e3d07" stroke-width="3"/>
      <circle r="12" fill="#fff6c4"/>
    </svg>`;
  }

  function neonWheel(root) {
    const t = timers();
    const g = shell(root, "wheel", "NEON WHEEL", `0 = humbje · x2, x3, x5, x10, x50 × basti (${BET})`);
    g.ui.stage.innerHTML = `
      <div class="lg-wheel-box">
        <div class="lg-pointer" aria-hidden="true"></div>
        <div class="lg-wheel-rot" data-lg-wheel>${wheelSvg()}</div>
      </div>`;
    const rot = g.ui.stage.querySelector("[data-lg-wheel]");
    let angle = 0;

    g.ui.spin.addEventListener("click", () => {
      if (g.ui.spin.disabled || !g.debit()) return;
      g.ui.spin.disabled = true;
      g.ui.msg.className = "lg-msg";
      g.ui.msg.textContent = "Duke rrotulluar…";
      const idx = pickWeighted(SEGMENTS);
      const jitter = (Math.random() - 0.5) * (SLICE - 8);
      const target = (((360 - (idx * SLICE + SLICE / 2) + jitter) % 360) + 360) % 360;
      const current = ((angle % 360) + 360) % 360;
      angle += 5 * 360 + ((target - current + 360) % 360);
      rot.style.transform = `rotate(${angle}deg)`;
      g.ui.game.dataset.lgLanded = String(idx);
      t.after(reducedMotion() ? 0 : 3300, () => {
        const seg = SEGMENTS[idx];
        const amount = seg.mult * BET;
        g.settle(amount, amount ? `${seg.label} — fitove ${amount}!` : "0 — provo përsëri");
        g.ui.spin.disabled = false;
      });
    });
    return () => t.dispose();
  }

  const GAMES = {
    "local-fruit-rush": fruitRush,
    "local-neon-wheel": neonWheel,
  };

  /** Renders a game into `root`; returns an unmount function, or null for an unknown id. */
  function mount(id, root) {
    const game = GAMES[id];
    if (!game || !root) return null;
    ensureStyle();
    const dispose = game(root);
    return () => {
      dispose();
      root.replaceChildren();
    };
  }

  global.BetonaLocalGames = { mount, has: (id) => Object.prototype.hasOwnProperty.call(GAMES, id) };
})(window);
