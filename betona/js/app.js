/* Betona — mobile IA + working destinations mirrored from m-site IA */
const Betona = (() => {
  const KEY = "betona.session";
  const SLIP = "betona.slip";
  const SPORT_MAP = { "1": "Football", "2": "Basketball", "5": "Tennis" };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUsername(raw) {
    const cleaned = String(raw ?? "").trim().slice(0, 32).replace(/[^\w.\-@]/g, "");
    return cleaned || "player";
  }

  function session() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s.user === "string") s.user = sanitizeUsername(s.user);
      return s;
    } catch { return null; }
  }
  function setSession(s) {
    if (s && s.user != null) s.user = sanitizeUsername(s.user);
    localStorage.setItem(KEY, JSON.stringify(s));
  }
  function requireAuth() { if (!session()) location.href = "index.html"; }
  function logout() {
    localStorage.removeItem(KEY);
    location.href = "index.html";
  }

  function getSlip() {
    try { return JSON.parse(localStorage.getItem(SLIP) || "[]"); }
    catch { return []; }
  }
  function setSlip(items) {
    localStorage.setItem(SLIP, JSON.stringify(items));
    renderSlip();
    syncChrome();
  }

  function syncChrome() {
    const n = getSlip().length;
    document.querySelectorAll("[data-slip-n]").forEach((el) => {
      el.textContent = String(n);
      if (n > 0) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    });
    document.querySelectorAll("[data-slip-bar]").forEach((el) => {
      el.classList.toggle("show", n > 0);
      el.innerHTML = `<span class="badge">${n}</span> Betslip`;
    });
    const s = session();
    if (s) {
      document.querySelectorAll("[data-slip-bal]").forEach((el) => {
        el.textContent = `${Number(s.balance).toFixed(2)} EUR`;
      });
      document.querySelectorAll(".tb-account .bal-num").forEach((el) => {
        el.textContent = Number(s.balance).toFixed(2);
      });
      document.querySelectorAll("[data-bal-text]").forEach((el) => {
        el.textContent = `${Number(s.balance).toFixed(2)} EUR`;
      });
    }
    document.body.style.paddingBottom = n > 0 ? "70px" : "";
  }

  function openDrawer() {
    document.querySelector("[data-drawer]")?.classList.add("open");
    document.querySelector("[data-drawer-backdrop]")?.classList.add("open");
  }
  function closeDrawer() {
    document.querySelector("[data-drawer]")?.classList.remove("open");
    document.querySelector("[data-drawer-backdrop]")?.classList.remove("open");
  }
  function openSlip() {
    document.querySelector("[data-slip-panel]")?.classList.add("open");
    document.querySelector("[data-sheet-backdrop]")?.classList.add("open");
  }
  function closeSlip() {
    document.querySelector("[data-slip-panel]")?.classList.remove("open");
    document.querySelector("[data-sheet-backdrop]")?.classList.remove("open");
  }

  function toggleOdd(selection) {
    let slip = getSlip().filter((x) => x.event !== selection.event || x.id === selection.id);
    const exists = slip.some((x) => x.id === selection.id);
    if (exists) slip = slip.filter((x) => x.id !== selection.id);
    else slip.push(selection);
    setSlip(slip);
    refreshOddActive();
  }

  function refreshOddActive() {
    const slip = getSlip();
    document.querySelectorAll("[data-odd-id]").forEach((el) => {
      el.classList.toggle("active", slip.some((x) => x.id === el.getAttribute("data-odd-id")));
    });
  }

  function shellHtml(active) {
    const s = session() || { user: "mysafir", balance: 0 };
    const bal = Number(s.balance).toFixed(2);
    const userLabel = escapeHtml(s.user || "mysafir");
    return `
      <header class="topbar">
        <button type="button" class="tb-btn" data-open-drawer aria-label="Menu"><span data-icon="menu"></span> A-Z</button>
        <div class="story-stack" data-story-stack aria-label="Stories"></div>
        <a class="brand" href="home.html">BET<b>ONA</b></a>
        <a class="tb-link ${active === "tickets" ? "active" : ""}" href="tickets.html">Bastet</a>
        <button type="button" class="tb-account" data-open-slip aria-label="Betslip">
          <span data-icon="person"></span>
          <span class="bal-num">${bal}</span>
          <span class="n" data-slip-n hidden>0</span>
        </button>
      </header>
      <nav class="desk-nav" aria-label="Desktop">
        <a href="home.html" class="${active === "home" ? "active" : ""}">Kryefaqja</a>
        <a href="sports.html" class="${active === "sports" ? "active" : ""}">Baste Sportive</a>
        <a href="live.html" class="${active === "live" ? "active" : ""}">Baste Live</a>
        <a href="casino.html" class="${active === "casino" ? "active" : ""}">Casino</a>
        <a href="poker.html" class="${active === "poker" ? "active" : ""}">Top Poker</a>
        <a href="virtuals.html" class="${active === "virtuals" ? "active" : ""}">Virtuale</a>
        <a href="account.html" class="${active === "account" ? "active" : ""}">Llogaria</a>
      </nav>

      <div class="drawer-backdrop" data-drawer-backdrop></div>
      <aside class="drawer" data-drawer>
        <div class="drawer-search">
          <span data-icon="search"></span>
          <input type="search" placeholder="Kërko..." />
          <button type="button" class="close-x" data-close-drawer aria-label="Mbyll">×</button>
        </div>
        <div class="drawer-account">
          <div class="title-row">
            <strong>Llogaria ime</strong>
            <span class="user">( ${userLabel} )</span>
          </div>
          <div class="drawer-balance">
            <span class="eye" aria-hidden="true">◉</span>
            <span>Balanca <span class="amt" data-bal-text>${bal} EUR</span></span>
            <span class="more">···</span>
          </div>
        </div>

        <button type="button" class="drawer-row" data-toggle="notif">
          <span data-icon="bell" data-icon-class="accent"></span>
          <span>Njoftimet e mia</span>
          <span class="chev">›</span>
        </button>
        <div class="drawer-panel" data-panel="notif" hidden>
          <label class="tog"><input type="checkbox" checked /> Ndezje jackpoti</label>
          <label class="tog"><input type="checkbox" checked /> Fitime</label>
          <label class="tog"><input type="checkbox" checked /> Depozitim</label>
          <label class="tog"><input type="checkbox" checked /> Turnamente Pokeri</label>
          <label class="tog"><input type="checkbox" checked /> Lojtarët e preferuar të pokeri</label>
          <label class="tog"><input type="checkbox" /> Njoftime Ndeshjesh</label>
          <label class="tog"><input type="checkbox" /> Njoftime Push</label>
        </div>

        <div class="drawer-quick">
          <a href="support.html"><span data-icon="mail"></span> Suport</a>
          <a href="transactions.html"><span data-icon="transfer"></span> Transaksionet</a>
        </div>
        <button type="button" class="drawer-collapse" data-toggle="acct">▾</button>
        <div class="drawer-panel" data-panel="acct" hidden>
          <a class="drawer-link" href="account.html">Profili</a>
          <a class="drawer-link" href="deposit.html">Depozito</a>
          <a class="drawer-link" href="withdraw.html">Tërhiq</a>
          <a class="drawer-link" href="transactions.html">Transfero</a>
        </div>

        <button type="button" class="drawer-row" data-logout>
          <span data-icon="power"></span>
          <span>Dil</span>
        </button>

        <div class="drawer-body">
          <div class="drawer-acc-head">
            <span>Baste Sportive</span>
            <span class="chev">▾</span>
          </div>
          <div class="drawer-grid-2">
            <a href="sports.html"><span data-icon="home"></span> Skedina</a>
            <a href="live.html"><span data-icon="live"></span> Live</a>
            <a href="results.html"><span data-icon="chart"></span> Rezultatet</a>
            <a href="tickets.html"><span data-icon="ticket"></span> Biletat</a>
          </div>
          <a class="drawer-link" href="jackpots.html"><span data-icon="jackpot"></span> Rezultatet e Jackpoteve</a>
          <a class="drawer-link sport" href="sports.html#sport=1">Football</a>
          <a class="drawer-link sport" href="sports.html#sport=2">Basketball</a>
          <a class="drawer-link sport" href="sports.html#sport=5">Tennis</a>
          <a class="drawer-link" href="live.html">Baste Live</a>
          <a class="drawer-link" href="casino.html">Casino</a>
          <a class="drawer-link" href="poker.html">Top Poker</a>
          <a class="drawer-link" href="virtuals.html">Virtuale</a>

          <button type="button" class="drawer-link as-btn" data-toggle="help">
            Ndihmë <span class="chev">›</span>
          </button>
          <div class="drawer-panel" data-panel="help" hidden>
            <a class="drawer-link nested" href="help.html#top">Kryesore / Artikujt Top 5</a>
            <a class="drawer-link nested" href="help.html#sports">Baste Sportive</a>
            <a class="drawer-link nested" href="help.html#virtuals">Lojra Virtuale</a>
            <a class="drawer-link nested" href="help.html#poker">Top Poker</a>
            <a class="drawer-link nested" href="help.html#terms">Rregullat &amp; Kushtet</a>
          </div>

          <button type="button" class="drawer-link as-btn" data-toggle="cfg">
            Konfigurime <span class="chev">▾</span>
          </button>
          <div class="drawer-panel" data-panel="cfg" hidden>
            <label class="cfg-line">Formati i Koeficientëve
              <select><option>Decimal</option><option>Fractional</option><option>American</option></select>
            </label>
            <label class="cfg-line">Tema
              <select><option>Jeshile</option><option>Errët</option></select>
            </label>
            <label class="cfg-line">Gjuha
              <select><option>Albanian</option><option>English</option></select>
            </label>
            <label class="cfg-line">TimeZone
              <select disabled><option>Europe/Tirane</option></select>
            </label>
          </div>
        </div>
      </aside>

      <button type="button" class="slip-bar" data-slip-bar data-open-slip>Betslip</button>
      <div class="sheet-backdrop" data-sheet-backdrop></div>
      <aside class="slip-panel" data-slip-panel>
        <div class="sheet-head">
          <button type="button" class="slip-back" data-close-slip aria-label="Mbyll">‹ Betslip</button>
          <div class="slip-head-right">
            <span class="slip-wallet"><span data-icon="wallet"></span><span data-slip-bal>${bal} EUR</span></span>
            <button type="button" class="slip-trash" data-clear-slip title="Pastro" aria-label="Pastro">🗑</button>
          </div>
        </div>
        <div class="sheet-body" data-slip-body></div>
      </aside>
    `;
  }

  function wireDrawerToggles(mount) {
    mount.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle");
        const panel = mount.querySelector(`[data-panel="${id}"]`);
        if (!panel) return;
        const open = panel.hasAttribute("hidden");
        panel.toggleAttribute("hidden", !open);
      });
    });
  }

  function loadScript(src, marker, done) {
    if (marker === "stories" && window.BetonaStories) return done();
    if (marker === "icons" && window.BetonaIcons) return done();
    const sel = `script[data-betona-${marker}]`;
    const existing = document.querySelector(sel);
    if (existing) {
      existing.addEventListener("load", done);
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.setAttribute(`data-betona-${marker}`, "1");
    s.onload = done;
    document.head.appendChild(s);
  }
  function loadStoriesThen(done) { loadScript("js/stories.js", "stories", done); }
  function loadIconsThen(done) { loadScript("js/icons.js", "icons", done); }

  function renderHeader(active) {
    document.body.classList.add("app-body");
    const mount = document.querySelector("[data-shell]");
    if (!mount) return;
    mount.innerHTML = shellHtml(active);
    mount.querySelector("[data-open-drawer]")?.addEventListener("click", openDrawer);
    mount.querySelector("[data-drawer-backdrop]")?.addEventListener("click", closeDrawer);
    mount.querySelector("[data-close-drawer]")?.addEventListener("click", closeDrawer);
    mount.querySelector("[data-logout]")?.addEventListener("click", logout);
    mount.querySelectorAll("[data-open-slip]").forEach((el) => el.addEventListener("click", openSlip));
    mount.querySelector("[data-close-slip]")?.addEventListener("click", closeSlip);
    mount.querySelector("[data-sheet-backdrop]")?.addEventListener("click", closeSlip);
    mount.querySelector("[data-clear-slip]")?.addEventListener("click", () => {
      setSlip([]);
      refreshOddActive();
    });
    mount.querySelector("[data-slip-bar]")?.addEventListener("click", openSlip);
    wireDrawerToggles(mount);
    loadStoriesThen(() => {
      BetonaStories.renderCircles(mount.querySelector("[data-story-stack]"));
    });
    loadIconsThen(() => BetonaIcons.mountAll(document));
    renderSlip();
    syncChrome();
  }

  function renderSlip() {
    const root = document.querySelector("[data-slip-body]");
    if (!root) return;
    const slip = getSlip();
    if (!slip.length) {
      root.innerHTML = `
        <div class="slip-empty">
          <div class="slip-brand">BET<span>ONA</span></div>
          <p>Nuk ka baste në Betslip. Klikoni tek koeficientët për të vendosur bast.</p>
          <div class="slip-or">Ose</div>
          <button type="button" class="btn-place" data-load-reserved>Ngarko Bastet e Rezervuara</button>
        </div>`;
      root.querySelector("[data-load-reserved]")?.addEventListener("click", () => {
        alert("Demo: nuk ka baste të rezervuara.");
      });
      return;
    }
    let total = 1;
    slip.forEach((x) => { total *= x.odds; });
    root.innerHTML = `
      <div class="slip-tabs">
        <button type="button" class="active">TEKE</button>
        <button type="button">SHUMËFISH</button>
        <button type="button">SISTEM</button>
      </div>
      ${slip.map((x) => `
        <div class="slip-item">
          <div class="sel">${x.label} @ ${x.odds.toFixed(2)}</div>
          <div class="ev">${x.event}</div>
          <button class="btn-ghost" type="button" data-remove="${x.id}">Hiq</button>
        </div>`).join("")}
      <div class="stake-row">
        <input type="number" min="0.5" step="0.5" value="5" data-stake inputmode="decimal" />
        <span style="align-self:center;color:var(--muted)">EUR</span>
      </div>
      <div class="slip-total"><span>Totali kuotave</span><span>${total.toFixed(2)}</span></div>
      <div class="slip-total"><span>Fitimi i mundshëm</span><span data-payout>—</span></div>
      <button class="btn-place" type="button" data-place>Vendos bast</button>
    `;
    const stake = root.querySelector("[data-stake]");
    const payout = root.querySelector("[data-payout]");
    const upd = () => { payout.textContent = (Number(stake.value || 0) * total).toFixed(2) + " EUR"; };
    upd();
    stake.addEventListener("input", upd);
    root.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSlip(getSlip().filter((x) => x.id !== btn.getAttribute("data-remove")));
        refreshOddActive();
      });
    });
    root.querySelector("[data-place]")?.addEventListener("click", () => {
      const s = session();
      const stakeVal = Number(stake.value || 0);
      if (s && stakeVal > 0) {
        s.balance = Math.max(0, Number((s.balance - stakeVal).toFixed(2)));
        setSession(s);
        syncChrome();
      }
      alert("Demo: bast mock lokal — jo API e jashtme.");
      setSlip([]);
      refreshOddActive();
      closeSlip();
    });
  }

  const LIVE = [
    { id: "l1", sport: "1", league: "Vietnam V-League 2", home: "CLB Bong da Hue", away: "PVF-CAND", score: "0-0", clock: "09:30",
      odds: [{ id: "l1-1", label: "1", odds: 2.85 }, { id: "l1-x", label: "X", odds: 2.95 }, { id: "l1-2", label: "2", odds: 2.55 }] },
    { id: "l2", sport: "2", league: "EuroCup", home: "Trento", away: "Hamburg", score: "44-41", clock: "Q2",
      odds: [{ id: "l2-1", label: "1", odds: 1.92 }, { id: "l2-x", label: "X", odds: 12 }, { id: "l2-2", label: "2", odds: 1.88 }] },
    { id: "l3", sport: "1", league: "Serie A", home: "Lazio", away: "Torino", score: "1-0", clock: "67'",
      odds: [{ id: "l3-1", label: "1", odds: 1.70 }, { id: "l3-x", label: "X", odds: 3.60 }, { id: "l3-2", label: "2", odds: 5.20 }] },
    { id: "l4", sport: "5", league: "ATP Challenger", home: "Player A", away: "Player B", score: "6-4 3-2", clock: "Set 2",
      odds: [{ id: "l4-1", label: "1", odds: 1.85 }, { id: "l4-x", label: "X", odds: 0 }, { id: "l4-2", label: "2", odds: 1.95 }] },
  ];

  const UPCOMING = [
    { id: "u1", sport: "1", league: "England Premier League", home: "Arsenal", away: "Chelsea", when: "Sot 21:00", hours: 8,
      odds: [{ id: "u1-1", label: "1", odds: 2.10 }, { id: "u1-x", label: "X", odds: 3.40 }, { id: "u1-2", label: "2", odds: 3.25 }] },
    { id: "u2", sport: "1", league: "England Premier League", home: "Liverpool", away: "Everton", when: "Sot 18:30", hours: 5,
      odds: [{ id: "u2-1", label: "1", odds: 1.55 }, { id: "u2-x", label: "X", odds: 4.00 }, { id: "u2-2", label: "2", odds: 6.00 }] },
    { id: "u3", sport: "1", league: "Serie A", home: "Inter", away: "Napoli", when: "Nesër 20:45", hours: 28,
      odds: [{ id: "u3-1", label: "1", odds: 2.05 }, { id: "u3-x", label: "X", odds: 3.30 }, { id: "u3-2", label: "2", odds: 3.55 }] },
    { id: "u6", sport: "1", league: "Bundesliga", home: "Dortmund", away: "Leipzig", when: "Sot 20:30", hours: 7,
      odds: [{ id: "u6-1", label: "1", odds: 2.20 }, { id: "u6-x", label: "X", odds: 3.50 }, { id: "u6-2", label: "2", odds: 3.05 }] },
    { id: "u4", sport: "2", league: "USA NBA", home: "Lakers", away: "Celtics", when: "Sot 02:00", hours: 10,
      odds: [{ id: "u4-1", label: "1", odds: 1.90 }, { id: "u4-2", label: "2", odds: 1.95 }] },
    { id: "u7", sport: "2", league: "USA NBA", home: "Warriors", away: "Nuggets", when: "Sot 04:30", hours: 12,
      odds: [{ id: "u7-1", label: "1", odds: 2.05 }, { id: "u7-2", label: "2", odds: 1.80 }] },
    { id: "u8", sport: "2", league: "EuroLeague", home: "Real Madrid", away: "Olympiacos", when: "Nesër 21:00", hours: 30,
      odds: [{ id: "u8-1", label: "1", odds: 1.80 }, { id: "u8-2", label: "2", odds: 2.05 }] },
    { id: "u5", sport: "5", league: "UTR Pro Tennis Series", home: "Player C", away: "Player D", when: "Sot 15:00", hours: 2,
      odds: [{ id: "u5-1", label: "1", odds: 1.65 }, { id: "u5-2", label: "2", odds: 2.20 }] },
    { id: "u9", sport: "5", league: "ITF Women", home: "Player E", away: "Player F", when: "Sot 17:30", hours: 4,
      odds: [{ id: "u9-1", label: "1", odds: 1.45 }, { id: "u9-2", label: "2", odds: 2.70 }] },
    { id: "u10", sport: "5", league: "ATP Challenger", home: "Player G", away: "Player H", when: "Nesër 11:00", hours: 20,
      odds: [{ id: "u10-1", label: "1", odds: 2.10 }, { id: "u10-2", label: "2", odds: 1.72 }] },
  ];

  const RESULTS = [
    { league: "Premier League", home: "Tottenham", away: "Brentford", score: "2-1", when: "Dje" },
    { league: "Serie A", home: "Milan", away: "Roma", score: "1-1", when: "Dje" },
    { league: "Bundesliga", home: "Bayern", away: "Wolfsburg", score: "3-0", when: "Dje" },
  ];

  function wireOdds(root) {
    root.querySelectorAll("[data-odd-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const odds = Number(btn.getAttribute("data-odds"));
        if (!odds) return;
        toggleOdd({
          id: btn.getAttribute("data-odd-id"),
          label: btn.getAttribute("data-label"),
          odds,
          event: btn.getAttribute("data-event"),
        });
      });
    });
    refreshOddActive();
  }

  function oddCells(event, odds, labels = ["1", "X", "2"]) {
    const map = Object.fromEntries(odds.map((o) => [o.label, o]));
    return labels.map((lab) => {
      const o = map[lab];
      if (!o || !o.odds) return `<span class="odd-cell locked">—</span>`;
      return `<button type="button" class="odd-cell" data-odd-id="${o.id}" data-label="${o.label}" data-odds="${o.odds}" data-event="${event}">${o.odds.toFixed(2)}</button>`;
    }).join("");
  }

  function marketLabels(sport) {
    return sport === "2" || sport === "5" ? ["1", "2"] : ["1", "X", "2"];
  }

  function sportFromHash() {
    const m = location.hash.match(/sport=(\d+)/);
    return m ? m[1] : null;
  }

  function renderHome() {
    const car = document.querySelector("[data-carousel]");
    if (car) {
      const epl = UPCOMING.filter((m) => m.league.includes("Premier"));
      car.innerHTML = epl.map((m) => {
        const event = `${m.home} vs ${m.away}`;
        return `<article class="match-mini">
          <div class="when">${m.when}</div>
          <div class="teams">${m.home}<br>${m.away}</div>
          <div class="odds-row">
            ${m.odds.map((o) => `<button type="button" class="odd-btn" data-odd-id="${o.id}" data-label="${o.label}" data-odds="${o.odds}" data-event="${event}">${o.label}<strong>${o.odds.toFixed(2)}</strong></button>`).join("")}
          </div>
        </article>`;
      }).join("");
      wireOdds(car);
    }

    const live = document.querySelector("[data-live-table]");
    if (live) {
      live.innerHTML = `<div class="table-head"><span></span><span>1</span><span>X</span><span>2</span></div>` +
        LIVE.slice(0, 3).map((m) => {
          const event = `${m.home} vs ${m.away}`;
          return `<div class="table-row live">
            <div class="meta"><div class="league">● ${m.league} · ${m.clock} · ${m.score}</div><div class="names">${m.home} — ${m.away}</div></div>
            ${oddCells(event, m.odds)}
          </div>`;
        }).join("");
      wireOdds(live);
    }

    const up = document.querySelector("[data-up-table]");
    if (up) {
      up.innerHTML = `<div class="table-head"><span></span><span>1</span><span>X</span><span>2</span></div>` +
        UPCOMING.map((m) => {
          const event = `${m.home} vs ${m.away}`;
          return `<div class="table-row">
            <div class="meta"><div class="league">${m.league} · ${m.when}</div><div class="names">${m.home} — ${m.away}</div></div>
            ${oddCells(event, m.odds)}
          </div>`;
        }).join("");
      wireOdds(up);
    }
  }

  function renderMatchList(root, matches, liveMode) {
    const groups = {};
    matches.forEach((m) => { (groups[m.league] ||= []).push(m); });
    if (!Object.keys(groups).length) {
      root.innerHTML = `<div class="empty-bar">Nuk ka të dhëna!</div>`;
      return;
    }
    root.innerHTML = Object.entries(groups).map(([league, list]) => {
      const labels = marketLabels(list[0]?.sport);
      const two = labels.length === 2;
      const head = two ? `<span></span><span>1</span><span>2</span>` : `<span></span><span>1</span><span>X</span><span>2</span>`;
      const market = two ? "Home/Away" : "Rezultati Final";
      return `
      <div class="section-wrap">
        <div class="section-bar">
          <span>${league} (${list.length})</span>
          <span class="market-bar"><select aria-label="Tregu"><option>${market}</option><option>Handicap</option><option>Total</option></select></span>
        </div>
        <div class="table-head ${two ? "cols-2" : ""}">${head}</div>
        ${list.map((m) => {
          const event = `${m.home} vs ${m.away}`;
          const sub = liveMode ? `● LIVE ${m.clock} ${m.score}` : m.when;
          return `<div class="table-row ${two ? "cols-2" : ""} ${liveMode ? "live" : ""}">
            <div class="meta"><div class="league">${sub}</div><div class="names">${m.home} — ${m.away}</div></div>
            ${oddCells(event, m.odds, labels)}
          </div>`;
        }).join("")}
      </div>`;
    }).join("");
    wireOdds(root);
  }

  function dateTilesFor(list) {
    const all = list.length;
    const h3 = list.filter((m) => (m.hours || 24) <= 3).length;
    const h6 = list.filter((m) => (m.hours || 24) <= 6).length;
    const h12 = list.filter((m) => (m.hours || 24) <= 12).length;
    const h24 = list.filter((m) => (m.hours || 24) <= 24).length;
    const days = [
      { id: "d1", label: "Mar 01", count: Math.max(1, Math.round(all * 0.7)), flag: true },
      { id: "d2", label: "Mer 02", count: Math.max(1, Math.round(all * 0.4)) },
      { id: "d3", label: "Enj 03", count: Math.max(1, Math.round(all * 0.3)) },
      { id: "d4", label: "Pre 04", count: Math.max(1, Math.round(all * 0.5)) },
      { id: "d5", label: "Sht 05", count: Math.max(1, Math.round(all * 0.8)) },
      { id: "d6", label: "Die 06", count: Math.max(1, Math.round(all * 0.6)) },
    ];
    return [
      { id: "all", label: "Gjithë datat", count: all + 1100 },
      { id: "3h", label: "Deri 3h", count: h3 + 40 },
      { id: "6h", label: "Deri 6h", count: h6 + 80 },
      { id: "12h", label: "Deri 12h", count: h12 + 160 },
      { id: "24h", label: "Deri 24h", count: h24 + 190, active: true },
      ...days,
    ];
  }

  function filterByTile(list, tileId) {
    if (tileId === "3h") return list.filter((m) => (m.hours || 24) <= 3);
    if (tileId === "6h") return list.filter((m) => (m.hours || 24) <= 6);
    if (tileId === "12h") return list.filter((m) => (m.hours || 24) <= 12);
    if (tileId === "24h") return list.filter((m) => (m.hours || 24) <= 24);
    if (tileId === "d1") return list.filter((m) => (m.hours || 24) <= 24);
    if (tileId === "d2") return list.filter((m) => (m.hours || 24) > 12 && (m.hours || 24) <= 30);
    if (tileId === "d3") return list.filter((m) => (m.hours || 24) > 6 && (m.hours || 24) <= 28);
    if (tileId === "d4") return list.filter((m) => (m.hours || 24) <= 12);
    if (tileId === "d5") return list.slice();
    if (tileId === "d6") return list.filter((m) => (m.hours || 24) > 3);
    return list;
  }

  function renderSports() {
    const root = document.querySelector("[data-sports-list]");
    if (!root) return;
    const sport = sportFromHash();
    const title = document.querySelector("[data-sports-title]");
    let base = UPCOMING;
    if (sport) base = UPCOMING.filter((m) => m.sport === sport);
    // Keep title as Ndeshjet Kryesore like better888
    if (title) title.textContent = "Ndeshjet Kryesore";

    const strip = document.querySelector("[data-date-strip]");
    const tiles = dateTilesFor(base);
    if (strip) {
      strip.innerHTML = tiles.map((t) => `
        <button type="button" class="date-tile ${t.active ? "active" : ""}" data-date-tile="${t.id}">
          ${t.flag ? `<span class="flag" aria-hidden="true"></span>` : ""}
          <span class="lbl">${t.label}</span>
          <span class="cnt">${t.count}</span>
        </button>`).join("");
    }

    const paint = (tileId) => {
      const list = filterByTile(base, tileId);
      renderMatchList(root, list, false);
    };
    paint("24h");

    document.querySelector("[data-toggle-calendar]")?.addEventListener("click", () => {
      strip?.classList.toggle("open");
    });
    strip?.querySelectorAll("[data-date-tile]").forEach((btn) => {
      btn.addEventListener("click", () => {
        strip.querySelectorAll("[data-date-tile]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        paint(btn.getAttribute("data-date-tile"));
      });
    });

    // open calendar by default on sports (like after tapping once); keep closed initially, user taps calendar
    window.addEventListener("hashchange", () => location.reload());
  }

  function renderLive() {
    const root = document.querySelector("[data-live-list]");
    if (!root) return;
    const sport = sportFromHash();
    let list = LIVE;
    if (sport) list = LIVE.filter((m) => m.sport === sport);
    document.querySelectorAll("[data-sport-tab]").forEach((el) => {
      const id = el.getAttribute("data-sport-tab");
      el.classList.toggle("active", (!sport && id === "all") || id === sport);
    });
    renderMatchList(root, list, true);
    window.addEventListener("hashchange", () => location.reload());
  }

  function renderResults() {
    const root = document.querySelector("[data-results-list]");
    if (!root) return;
    root.innerHTML = RESULTS.map((r) => `
      <div class="result-row">
        <div>
          <div class="league">${r.league} · ${r.when}</div>
          <div class="names">${r.home} — ${r.away}</div>
        </div>
        <strong>${r.score}</strong>
      </div>`).join("");
  }

  function initLogin() {
    const form = document.querySelector("#loginForm");
    if (!form) return;
    if (session()) location.href = "home.html";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      setSession({ user: sanitizeUsername(form.user.value), balance: 25 });
      setSlip([]);
      location.href = "home.html";
    });
  }

  function moneyAction(kind) {
    const form = document.querySelector("[data-money-form]");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = Number(form.amount.value || 0);
      const s = session();
      if (!s || amount <= 0) return;
      if (kind === "deposit") s.balance = Number((s.balance + amount).toFixed(2));
      else s.balance = Math.max(0, Number((s.balance - amount).toFixed(2)));
      setSession(s);
      syncChrome();
      alert(`Demo: ${kind === "deposit" ? "depozitë" : "tërheqje"} ${amount.toFixed(2)} EUR`);
      form.reset();
    });
  }

  return {
    requireAuth, renderHeader, renderHome, renderSports, renderLive, renderResults,
    initLogin, moneyAction, session, escapeHtml, sanitizeUsername,
  };
})();
