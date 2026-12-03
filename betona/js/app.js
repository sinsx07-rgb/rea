/* Betona — mobile IA + working destinations mirrored from m-site IA */
const Betona = (() => {
  const SLIP = "betona.slip";
  const SPORT_MAP = { "1": "Football", "2": "Basketball", "5": "Tennis" };
  const Demo = () => window.BetonaDemo;
  let lastPlacedTicket = null;

  function escapeHtml(value) {
    return Demo().escapeHtml(value);
  }

  function sanitizeUsername(raw) {
    return Demo().sanitizeUsername(raw);
  }

  function money(n) {
    return `${Number(n || 0).toFixed(2)} EUR`;
  }

  function notify(opts) {
    if (window.BetonaUI) window.BetonaUI.toast(opts);
  }

  function session() {
    return Demo().getSession();
  }
  function requireAuth() { if (!session()) location.href = "index.html"; }
  function logout() {
    Demo().logout();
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
        el.textContent = money(s.balance);
      });
      document.querySelectorAll(".tb-account .bal-num").forEach((el) => {
        el.textContent = Number(s.balance).toFixed(2);
      });
      document.querySelectorAll("[data-bal-text]").forEach((el) => {
        el.textContent = money(s.balance);
      });
      const open = Demo().listTickets({ player: s.user, status: "Aktive" }).length;
      document.querySelectorAll("[data-open-n]").forEach((el) => {
        el.textContent = String(open);
        el.toggleAttribute("hidden", open === 0);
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
    const s = session() || { user: "—", balance: 0 };
    const bal = Number(s.balance).toFixed(2);
    const userLabel = escapeHtml(s.user);
    return `
      <header class="topbar">
        <button type="button" class="tb-btn" data-open-drawer aria-label="Menu"><span data-icon="menu"></span> A-Z</button>
        <div class="story-stack" data-story-stack aria-label="Stories"></div>
        <a class="brand" href="home.html">BET<b>ONA</b></a>
        <a class="tb-link ${active === "tickets" ? "active" : ""}" href="tickets.html">Bastet<span class="tb-count" data-open-n hidden>0</span></a>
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
    refreshOddActive();
  }

  const MIN_STAKE = 0.5;
  const QUICK_STAKES = [2, 5, 10, 20];

  function openBetsHtml(s) {
    const open = s ? Demo().listTickets({ player: s.user, status: "Aktive" }) : [];
    if (!open.length) return "";
    return `
      <section class="slip-open" data-slip-open>
        <div class="slip-open-head">
          <span>Bastet e hapura</span>
          <span class="slip-open-n">${open.length}</span>
        </div>
        ${open.slice(0, 3).map((t) => `
          <a class="slip-open-card" href="tickets.html#t-${escapeHtml(t.ticket)}">
            <span class="soc-top"><b>#${escapeHtml(t.ticket)}</b><span class="badge warn">Aktive</span></span>
            <span class="soc-ev">${escapeHtml((t.selections || []).map((x) => x.event).join(" · "))}</span>
            <span class="soc-foot"><span>${money(t.stake)} · @${Number(t.odds).toFixed(2)}</span><span>→ ${money(t.potential)}</span></span>
          </a>`).join("")}
        <a class="btn-place slip-open-all" href="tickets.html">Shiko të gjitha biletat</a>
      </section>`;
  }

  function renderSlip() {
    const root = document.querySelector("[data-slip-body]");
    if (!root) return;
    const s = session();
    const slip = getSlip();
    if (!slip.length) {
      const placed = lastPlacedTicket
        ? `<div class="slip-placed" role="status">
            <span class="slip-placed-ico" aria-hidden="true">✓</span>
            <span>Bileta <b>#${escapeHtml(lastPlacedTicket.ticket)}</b> u vendos · ${money(lastPlacedTicket.stake)}</span>
          </div>`
        : "";
      root.innerHTML = `
        ${placed}
        <div class="slip-empty">
          <div class="slip-brand">BET<span>ONA</span></div>
          <p>Betslip është bosh. Prekni një koeficient për të shtuar zgjedhje.</p>
        </div>
        ${openBetsHtml(s)}`;
      return;
    }

    const total = slip.reduce((acc, x) => acc * (Number(x.odds) || 1), 1);
    const balance = s ? Number(s.balance) : 0;
    root.innerHTML = `
      <div class="slip-tabs">
        <button type="button" class="${slip.length === 1 ? "active" : ""}">TEKE</button>
        <button type="button" class="${slip.length > 1 ? "active" : ""}">SHUMËFISH</button>
        <button type="button" disabled>SISTEM</button>
      </div>
      <div class="slip-items">
        ${slip.map((x) => `
          <div class="slip-item">
            <div class="slip-item-row">
              <div>
                <div class="sel">${escapeHtml(x.label)} <span class="sel-odds">@ ${Number(x.odds).toFixed(2)}</span></div>
                <div class="ev">${escapeHtml(x.event)}</div>
              </div>
              <button class="slip-remove" type="button" data-remove="${escapeHtml(x.id)}" aria-label="Hiq zgjedhjen">×</button>
            </div>
          </div>`).join("")}
      </div>
      <div class="slip-stake">
        <label class="slip-stake-label" for="slipStake">Shuma (EUR)</label>
        <div class="stake-row">
          <input id="slipStake" type="number" min="${MIN_STAKE}" step="0.5" value="5" data-stake inputmode="decimal" />
        </div>
        <div class="stake-chips">
          ${QUICK_STAKES.map((v) => `<button type="button" class="stake-chip" data-quick-stake="${v}">${v}</button>`).join("")}
        </div>
        <div class="slip-total"><span>Kuota totale</span><span>${total.toFixed(2)}</span></div>
        <div class="slip-total"><span>Fitimi i mundshëm</span><span data-payout>—</span></div>
        <div class="slip-total muted"><span>Bilanci</span><span>${money(balance)}</span></div>
        <p class="slip-error" data-slip-error role="alert" hidden></p>
        <button class="btn-place" type="button" data-place>Vendos bast</button>
      </div>
      ${openBetsHtml(s)}
    `;
    const stake = root.querySelector("[data-stake]");
    const payout = root.querySelector("[data-payout]");
    const errorEl = root.querySelector("[data-slip-error]");
    const placeBtn = root.querySelector("[data-place]");
    const showError = (msg) => {
      errorEl.textContent = msg || "";
      errorEl.hidden = !msg;
    };
    const upd = () => {
      payout.textContent = money(Number(stake.value || 0) * total);
      showError("");
    };
    upd();
    stake.addEventListener("input", upd);
    root.querySelectorAll("[data-quick-stake]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stake.value = btn.getAttribute("data-quick-stake");
        upd();
      });
    });
    root.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSlip(getSlip().filter((x) => x.id !== btn.getAttribute("data-remove")));
        refreshOddActive();
      });
    });
    placeBtn.addEventListener("click", () => {
      const current = session();
      if (!current) {
        location.href = "index.html";
        return;
      }
      const stakeVal = Number(stake.value || 0);
      if (!(stakeVal >= MIN_STAKE)) {
        showError(`Shuma minimale është ${money(MIN_STAKE)}.`);
        stake.focus();
        return;
      }
      if (stakeVal > Number(current.balance)) {
        showError(`Bilanc i pamjaftueshëm. Keni ${money(current.balance)}.`);
        stake.focus();
        return;
      }
      const selections = getSlip();
      if (!selections.length) return;
      placeBtn.disabled = true;
      const res = Demo().placeBet({
        player: current.user,
        selections,
        stake: stakeVal,
        module: selections.every((x) => x.module === "virtuals") ? "virtuals" : "sports",
      });
      placeBtn.disabled = false;
      if (!res.ok) {
        showError(res.error);
        syncChrome();
        return;
      }
      lastPlacedTicket = res.ticket;
      setSlip([]);
      refreshOddActive();
      closeSlip();
      window.BetonaUI.dialog({
        kind: "success",
        title: "Basti u vendos",
        message: `Bileta #${res.ticket.ticket} është e hapur te Bastet.`,
        rows: [
          ["Zgjedhje", String(res.ticket.bets)],
          ["Shuma", money(res.ticket.stake)],
          ["Kuota", Number(res.ticket.odds).toFixed(2)],
          ["Fitimi i mundshëm", money(res.ticket.potential)],
          ["Bilanci i ri", money(res.balance)],
        ],
        actions: [
          { label: "Shiko biletat", href: "tickets.html", variant: "primary", testId: "view-tickets" },
          { label: "Vazhdo bastet", value: "continue", testId: "continue" },
        ],
      });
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

  async function loadSportsBundle(query) {
    if (!window.BetonaSportsApi || typeof window.BetonaSportsApi.listMatches !== "function") {
      return { mode: "mock", upcoming: null, live: null, results: null };
    }
    try {
      return await window.BetonaSportsApi.listMatches(query || {});
    } catch (err) {
      return { mode: "mock", upcoming: null, live: null, results: null, error: String(err) };
    }
  }

  function paintAttribution(target, items, extra) {
    if (!target) return;
    const bits = (items || []).map((a) => {
      const text = escapeHtml(a.text || a.name || "Source");
      if (a.url) {
        return `<a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer nofollow">${text}</a>`;
      }
      return text;
    });
    if (extra) bits.push(escapeHtml(extra));
    if (!bits.length) {
      target.hidden = true;
      target.innerHTML = "";
      return;
    }
    target.hidden = false;
    target.innerHTML = bits.join(" · ");
  }

  function ensureFeedBanner() {
    let el = document.querySelector("[data-feed-banner]");
    if (el) return el;
    el = document.createElement("div");
    el.className = "feed-banner";
    el.setAttribute("data-feed-banner", "");
    el.hidden = true;
    const shell = document.querySelector("[data-shell]");
    if (shell && shell.nextSibling) shell.parentNode.insertBefore(el, shell.nextSibling);
    else document.body.prepend(el);
    return el;
  }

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

  async function renderHome() {
    const banner = ensureFeedBanner();
    banner.hidden = false;
    banner.textContent = "Duke ngarkuar kuotat demo…";

    const feed = await loadSportsBundle({});
    const upcoming = feed.mode === "demo" && feed.upcoming?.length ? feed.upcoming : UPCOMING;
    const liveList = feed.mode === "demo" && feed.live?.length ? feed.live : LIVE;
    const usingDemo = feed.mode === "demo" && (feed.upcoming?.length || feed.live?.length);
    paintAttribution(
      banner,
      usingDemo ? feed.attribution : [],
      usingDemo
        ? `Demo feed · ${feed.upcoming?.length || 0} ndeshje`
        : "Mock lokal (demo feed i padisponueshëm)",
    );

    const car = document.querySelector("[data-carousel]");
    if (car) {
      const featured = upcoming
        .filter((m) => /premier|epl|england/i.test(m.league) || m.sport === "1")
        .slice(0, 4);
      const epl = featured.length ? featured : upcoming.slice(0, 4);
      const bar = car.closest(".section-wrap")?.querySelector(".section-bar span");
      if (bar) bar.textContent = `${epl[0]?.league || "Football"} (${epl.length})`;
      car.innerHTML = epl.map((m) => {
        const event = `${m.home} vs ${m.away}`;
        return `<article class="match-mini">
          <div class="when">${escapeHtml(m.when)}</div>
          <div class="teams">${escapeHtml(m.home)}<br>${escapeHtml(m.away)}</div>
          <div class="odds-row">
            ${m.odds.map((o) => `<button type="button" class="odd-btn" data-odd-id="${escapeHtml(o.id)}" data-label="${escapeHtml(o.label)}" data-odds="${o.odds}" data-event="${escapeHtml(event)}">${escapeHtml(o.label)}<strong>${o.odds.toFixed(2)}</strong></button>`).join("")}
          </div>
        </article>`;
      }).join("");
      wireOdds(car);
    }

    const live = document.querySelector("[data-live-table]");
    if (live) {
      const rows = liveList.slice(0, 3);
      const liveBar = live.closest(".section-wrap")?.querySelector(".section-bar span");
      if (liveBar) liveBar.textContent = `LIVE NË LOJË (${rows.length})`;
      live.innerHTML = `<div class="table-head"><span></span><span>1</span><span>X</span><span>2</span></div>` +
        rows.map((m) => {
          const event = `${m.home} vs ${m.away}`;
          const labels = marketLabels(m.sport);
          return `<div class="table-row live">
            <div class="meta"><div class="league">● ${escapeHtml(m.league)} · ${escapeHtml(m.clock || m.when || "")} · ${escapeHtml(m.score || "")}</div><div class="names">${escapeHtml(m.home)} — ${escapeHtml(m.away)}</div></div>
            ${oddCells(escapeHtml(event), m.odds, labels)}
          </div>`;
        }).join("");
      wireOdds(live);
    }

    const up = document.querySelector("[data-up-table]");
    if (up) {
      const rows = upcoming.slice(0, 12);
      up.innerHTML = `<div class="table-head"><span></span><span>1</span><span>X</span><span>2</span></div>` +
        rows.map((m) => {
          const event = `${m.home} vs ${m.away}`;
          const labels = marketLabels(m.sport);
          return `<div class="table-row">
            <div class="meta"><div class="league">${escapeHtml(m.league)} · ${escapeHtml(m.when)}</div><div class="names">${escapeHtml(m.home)} — ${escapeHtml(m.away)}</div></div>
            ${oddCells(escapeHtml(event), m.odds, labels)}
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
          <span>${escapeHtml(league)} (${list.length})</span>
          <span class="market-bar"><select aria-label="Tregu"><option>${market}</option><option>Handicap</option><option>Total</option></select></span>
        </div>
        <div class="table-head ${two ? "cols-2" : ""}">${head}</div>
        ${list.map((m) => {
          const event = `${m.home} vs ${m.away}`;
          const sub = liveMode
            ? `● LIVE ${escapeHtml(m.clock || "")} ${escapeHtml(m.score || "")}`
            : escapeHtml(m.when || "");
          return `<div class="table-row ${two ? "cols-2" : ""} ${liveMode ? "live" : ""}">
            <div class="meta"><div class="league">${sub}</div><div class="names">${escapeHtml(m.home)} — ${escapeHtml(m.away)}</div></div>
            ${oddCells(escapeHtml(event), m.odds, labels)}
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

  async function renderSports() {
    const root = document.querySelector("[data-sports-list]");
    if (!root) return;
    const sport = sportFromHash();
    const title = document.querySelector("[data-sports-title]");
    if (title) title.textContent = "Ndeshjet Kryesore";
    root.innerHTML = `<div class="empty-bar">Duke ngarkuar ndeshjet…</div>`;

    const feed = await loadSportsBundle(sport ? { sport } : {});
    let base = UPCOMING;
    if (sport) base = UPCOMING.filter((m) => m.sport === sport);
    if (feed.mode === "demo" && feed.upcoming?.length) {
      base = feed.upcoming;
      // Tennis still mock-only — merge mock tennis when browsing all sports
      if (!sport) {
        const tennis = UPCOMING.filter((m) => m.sport === "5");
        base = base.concat(tennis);
      } else if (sport === "5" && !base.length) {
        base = UPCOMING.filter((m) => m.sport === "5");
      }
    }

    const banner = ensureFeedBanner();
    paintAttribution(
      banner,
      feed.mode === "demo" ? feed.attribution : [],
      feed.mode === "demo"
        ? `${base.length} events · fair/demo odds`
        : "Mock lokal",
    );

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

    window.addEventListener("hashchange", () => location.reload());
  }

  async function renderLive() {
    const root = document.querySelector("[data-live-list]");
    if (!root) return;
    const sport = sportFromHash();
    root.innerHTML = `<div class="empty-bar">Duke ngarkuar live…</div>`;
    const feed = await loadSportsBundle(sport ? { sport } : {});
    let list = LIVE;
    if (sport) list = LIVE.filter((m) => m.sport === sport);
    if (feed.mode === "demo" && feed.live?.length) list = feed.live;
    else if (feed.mode === "demo" && feed.upcoming?.length) {
      // No in-play rows right now — show soonest kickoffs as near-live board
      list = feed.upcoming.filter((m) => (m.hours || 99) <= 3).slice(0, 20);
      if (!list.length) list = feed.upcoming.slice(0, 8);
      list = list.map((m) => ({
        ...m,
        clock: m.when || "Pre",
        score: m.score || "—",
      }));
    }
    const banner = ensureFeedBanner();
    paintAttribution(
      banner,
      feed.mode === "demo" ? feed.attribution : [],
      feed.live?.length ? "Live board" : "Pre-match (no in-play rows from free feeds)",
    );
    document.querySelectorAll("[data-sport-tab]").forEach((el) => {
      const id = el.getAttribute("data-sport-tab");
      el.classList.toggle("active", (!sport && id === "all") || id === sport);
    });
    renderMatchList(root, list, true);
    window.addEventListener("hashchange", () => location.reload());
  }

  async function renderResults() {
    const root = document.querySelector("[data-results-list]");
    if (!root) return;
    const feed = await loadSportsBundle({});
    const rows = feed.mode === "demo" && feed.results?.length ? feed.results.slice(0, 40) : RESULTS;
    const banner = ensureFeedBanner();
    paintAttribution(
      banner,
      feed.mode === "demo" ? feed.attribution : [],
      feed.mode === "demo" ? "Finished fixtures" : "Mock lokal",
    );
    root.innerHTML = rows.map((r) => `
      <div class="result-row">
        <div>
          <div class="league">${escapeHtml(r.league)} · ${escapeHtml(r.when)}</div>
          <div class="names">${escapeHtml(r.home)} — ${escapeHtml(r.away)}</div>
        </div>
        <strong>${escapeHtml(r.score)}</strong>
      </div>`).join("");
  }

  let unmountInlineGame = null;

  function closeGamePlayer() {
    if (unmountInlineGame) {
      unmountInlineGame();
      unmountInlineGame = null;
    }
    document.querySelector("[data-game-player]")?.remove();
    document.body.classList.remove("game-open");
  }

  function openExternalDemo(game, url) {
    const win = window.open(url, "_blank", "noopener,noreferrer");
    closeGamePlayer();
    document.body.classList.add("game-open");
    const wrap = document.createElement("div");
    wrap.className = "game-player game-player-external";
    wrap.setAttribute("data-game-player", "");
    wrap.innerHTML = `
      <div class="game-player-bar">
        <button type="button" class="game-player-back" data-close-game>‹ Kazino</button>
        <strong>${escapeHtml(game.name || "Demo")}</strong>
        <span class="game-player-note">${win ? "Hapur në tab të ri" : "Popup u bllokua"}</span>
      </div>
      <div class="game-external-card">
        <p><strong>${escapeHtml(game.name || "Demo")}</strong> luhet në një tab të ri sepse studio nuk lejon ngulitjen.</p>
        <p class="muted">Vetëm kredite virtuale · kthehu këtu kur të mbarosh.</p>
        <div class="game-external-actions">
          <a class="btn-place" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Hap lojën në tab të ri</a>
          <button type="button" class="btn-ghost" data-close-game>Kthehu te Kazino</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelectorAll("[data-close-game]").forEach((btn) => btn.addEventListener("click", closeGamePlayer));
  }

  function openInlineGame(game, url) {
    const games = window.BetonaLocalGames;
    if (!games || !games.has(game.id)) {
      location.assign(url);
      return;
    }
    closeGamePlayer();
    document.body.classList.add("game-open");
    const wrap = document.createElement("div");
    wrap.className = "game-player";
    wrap.setAttribute("data-game-player", "");
    wrap.innerHTML = `
      <div class="game-player-bar">
        <button type="button" class="game-player-back" data-close-game>‹ Kazino</button>
        <strong>${escapeHtml(game.name || "Demo")}</strong>
        <span class="game-player-note">Kredite virtuale</span>
      </div>
      <div class="game-player-stage" data-game-stage></div>`;
    document.body.appendChild(wrap);
    wrap.querySelector("[data-close-game]")?.addEventListener("click", closeGamePlayer);
    unmountInlineGame = games.mount(game.id, wrap.querySelector("[data-game-stage]"));
  }

  function openGamePlayer(game, url, opts) {
    const mode = (opts && opts.mode) || game.launchMode || "iframe";
    if (mode === "tab" || mode === "external") {
      openExternalDemo(game, url);
      return;
    }
    if (mode === "inline") {
      openInlineGame(game, url);
      return;
    }
    const sameOrigin = new URL(url, location.href).origin === location.origin;
    closeGamePlayer();
    document.body.classList.add("game-open");
    const wrap = document.createElement("div");
    wrap.className = "game-player";
    wrap.setAttribute("data-game-player", "");
    wrap.innerHTML = `
      <div class="game-player-bar">
        <button type="button" class="game-player-back" data-close-game>‹ Kazino</button>
        <strong>${escapeHtml(game.name || "Demo")}</strong>
        ${sameOrigin
          ? `<span class="game-player-note">Kredite virtuale</span>`
          : `<button type="button" class="game-player-tab" data-open-tab>Tab i ri ↗</button>`}
      </div>
      <div class="game-player-frame-wrap">
        <iframe
          title="${escapeHtml(game.name || "Demo game")}"
          src="${escapeHtml(url)}"
          allow="autoplay; fullscreen; gamepad; clipboard-write"
          allowfullscreen
          referrerpolicy="no-referrer-when-downgrade"
          data-game-frame
        ></iframe>
        <div class="game-frame-fallback" data-frame-fallback hidden>
          <p>Loja po vonon të ngarkohet. Mund ta hapësh në një tab të ri.</p>
          <button type="button" class="btn-place" data-open-tab>Hap në tab të ri</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector("[data-close-game]")?.addEventListener("click", closeGamePlayer);
    wrap.querySelectorAll("[data-open-tab]").forEach((btn) => btn.addEventListener("click", () => openExternalDemo(game, url)));
    if (sameOrigin) return;
    let loaded = false;
    wrap.querySelector("[data-game-frame]")?.addEventListener("load", () => { loaded = true; }, { once: true });
    setTimeout(() => {
      const fb = wrap.querySelector("[data-frame-fallback]");
      if (!loaded && fb && document.body.contains(wrap)) fb.hidden = false;
    }, 8000);
  }

  const TILE_PALETTES = [
    ["#2f5a38", "#162418"],
    ["#5a4a2a", "#221c10"],
    ["#2a4a5a", "#101c22"],
    ["#5a2f3c", "#221016"],
    ["#3e3a5e", "#16142a"],
  ];

  function tileFallbackArt(game) {
    const name = String(game.name || "Casino");
    let h = 0;
    for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    const [a, b] = TILE_PALETTES[h % TILE_PALETTES.length];
    return `<span class="game-tile-fallback" style="background:linear-gradient(150deg, ${a}, ${b})">
      <span class="gtf-suits" aria-hidden="true">♠ ♥ ♦ ♣</span>
      <span class="gtf-name">${escapeHtml(name)}</span>
    </span>`;
  }

  async function renderCasino() {
    const grid = document.querySelector("[data-game-grid]");
    if (!grid) return;
    grid.innerHTML = `<div class="empty-bar" style="grid-column:1/-1">Duke ngarkuar lojërat demo…</div>`;

    let bundle = { mode: "mock", games: null };
    if (window.BetonaCasinoApi?.listGames) {
      try { bundle = await window.BetonaCasinoApi.listGames({}); }
      catch (err) { bundle = { mode: "mock", games: null, error: String(err) }; }
    }

    const games = bundle.games || [];
    const banner = ensureFeedBanner();
    paintAttribution(
      banner,
      bundle.mode !== "mock" ? bundle.attribution : [],
      bundle.mode !== "mock"
        ? `${games.length} lojëra demo · vetëm kredite virtuale`
        : "Lojëra lokale (feed-i i kazinosë i padisponueshëm)",
    );

    const tabs = document.querySelector("[data-casino-tabs]");
    if (tabs && games.length) {
      const count = (src) => games.filter((g) => g.source === src).length;
      const slots = games.filter((g) => String(g.category).toLowerCase() === "slot" || g.source === "exactplay" || g.source === "local").length;
      tabs.innerHTML = `
        <a class="active" href="#" data-casino-filter="all">Të gjitha (${games.length})</a>
        <a href="#" data-casino-filter="slots">Slots (${slots})</a>
        <a href="#" data-casino-filter="local">Betona (${count("local")})</a>
        ${count("luelon") ? `<a href="#" data-casino-filter="luelon">Luelon (${count("luelon")})</a>` : ""}
        ${count("exactplay") ? `<a href="#" data-casino-filter="exactplay">Exactplay (${count("exactplay")})</a>` : ""}`;
    }

    const paint = (filter) => {
      let list = games;
      if (filter === "slots") {
        list = games.filter((g) => String(g.category).toLowerCase() === "slot" || g.source === "exactplay" || g.source === "local");
      } else if (filter && filter !== "all") list = games.filter((g) => g.source === filter);
      grid.innerHTML = list.map((g) => {
        const art = g.artworkUrl
          ? `<img src="${escapeHtml(g.artworkUrl)}" alt="" loading="lazy" width="240" height="160" />`
          : tileFallbackArt(g);
        const playable = Boolean(g.launchUrl || g.embedUrl || g.playUrl);
        return `<button type="button" class="game-tile ${playable ? "playable" : ""}" data-game-id="${escapeHtml(g.id)}" ${playable ? "" : "disabled"}>
          <span class="game-tile-art">${art}</span>
          <span class="game-tile-meta">
            <span class="game-tile-name">${escapeHtml(g.name)}</span>
            <span class="game-tile-prov">${escapeHtml(g.provider || "")}</span>
          </span>
        </button>`;
      }).join("") || `<div class="empty-bar" style="grid-column:1/-1">Nuk ka lojëra</div>`;

      grid.querySelectorAll(".game-tile-art img").forEach((img) => {
        img.addEventListener("error", () => {
          const tile = img.closest("[data-game-id]");
          const game = games.find((g) => g.id === tile?.getAttribute("data-game-id"));
          img.replaceWith(document.createRange().createContextualFragment(tileFallbackArt(game || { name: "" })));
        }, { once: true });
      });

      grid.querySelectorAll("[data-game-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-game-id");
          const launch = await window.BetonaCasinoApi.launchGame(id);
          if (!launch.url) {
            notify({ kind: "error", title: "Loja nuk u hap", message: launch.error || "Provo një lojë tjetër." });
            return;
          }
          openGamePlayer(launch.game || { name: id }, launch.url, {
            mode: launch.launchMode || launch.game?.launchMode || "iframe",
          });
        });
      });
    };

    paint("all");
    tabs?.querySelectorAll("[data-casino-filter]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        tabs.querySelectorAll("[data-casino-filter]").forEach((x) => x.classList.remove("active"));
        a.classList.add("active");
        paint(a.getAttribute("data-casino-filter"));
      });
    });

    const providerBar = document.querySelector("[data-provider-bar]");
    if (providerBar && bundle.mode !== "mock") {
      providerBar.textContent = "Ofruesit — Betona · Luelon Play · Exactplay";
    }
  }

  function bindFormError(form) {
    const el = form.querySelector("[data-form-error]");
    const show = (msg) => {
      if (!el) return;
      el.textContent = msg || "";
      el.hidden = !msg;
    };
    form.addEventListener("input", () => show(""));
    return show;
  }

  function initLogin() {
    const form = document.querySelector("#loginForm");
    const regForm = document.querySelector("#registerForm");
    if (session()) {
      location.href = "home.html";
      return;
    }

    const showTab = (tab) => {
      document.querySelectorAll("[data-auth-tab]").forEach((b) => {
        const on = b.getAttribute("data-auth-tab") === tab;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      form?.toggleAttribute("hidden", tab !== "login");
      regForm?.toggleAttribute("hidden", tab !== "register");
      (tab === "login" ? form : regForm)?.querySelector("input")?.focus();
    };
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => showTab(btn.getAttribute("data-auth-tab")));
    });
    document.querySelectorAll("[data-auth-switch]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showTab(a.getAttribute("data-auth-switch"));
      });
    });
    if (location.hash === "#register") showTab("register");

    if (form) {
      const showError = bindFormError(form);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const res = Demo().login({ username: form.user.value, password: form.pass.value });
        if (!res.ok) {
          showError(res.error);
          form.pass.select();
          return;
        }
        setSlip([]);
        location.href = "home.html";
      });
    }

    if (regForm) {
      const showError = bindFormError(regForm);
      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!regForm.adult.checked) {
          showError("Konfirmo që je mbi 18 vjeç për të vazhduar.");
          return;
        }
        if (regForm.pass.value !== regForm.pass2.value) {
          showError("Fjalëkalimet nuk përputhen.");
          regForm.pass2.focus();
          return;
        }
        const res = Demo().register({
          username: regForm.user.value,
          password: regForm.pass.value,
          name: regForm.name.value,
        });
        if (!res.ok) {
          showError(res.error);
          return;
        }
        setSlip([]);
        location.href = "home.html";
      });
    }
  }

  function moneyAction(kind) {
    const form = document.querySelector("[data-money-form]");
    if (!form) return;
    const showError = bindFormError(form);
    const submit = form.querySelector("[type=submit]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const s = session();
      if (!s) {
        location.href = "index.html";
        return;
      }
      const amount = Number(form.amount.value || 0);
      if (!(amount > 0)) {
        showError("Shuma e pavlefshme.");
        return;
      }
      submit.disabled = true;
      const res = kind === "deposit"
        ? Demo().deposit(s.user, amount, { source: "player", note: "Depozitë nga lojtari" })
        : Demo().withdraw(s.user, amount, { source: "player", note: "Tërheqje nga lojtari" });
      submit.disabled = false;
      syncChrome();
      if (!res.ok) {
        showError(res.error);
        return;
      }
      notify({
        kind: "success",
        title: kind === "deposit" ? "Depozita u krye" : "Tërheqja u krye",
        message: `${money(res.amount)} · Bilanci ${money(res.balance)}`,
        action: { label: "Transaksionet", href: "transactions.html" },
      });
      form.reset();
    });
  }

  const TICKET_STATUS = {
    Aktive: { label: "Aktive", cls: "warn" },
    Fituese: { label: "Fituese", cls: "ok" },
    Humbur: { label: "Humbur", cls: "bad" },
    Anuluar: { label: "Anuluar", cls: "" },
  };
  const MODULE_LABEL = { sports: "Sport", virtuals: "Virtuale", casino: "Kazino" };

  function ticketCardHtml(t) {
    const st = TICKET_STATUS[t.status] || { label: t.status, cls: "" };
    const sels = (t.selections || [])
      .map((x) => `<div class="ticket-sel"><span>${escapeHtml(x.event)}</span><b>${escapeHtml(x.label)} @ ${Number(x.odds).toFixed(2)}</b></div>`)
      .join("");
    let result;
    if (t.status === "Fituese") result = ["Fitim", money(t.won), "ticket-won"];
    else if (t.status === "Anuluar") result = ["Rimbursim", money(t.stake), ""];
    else if (t.status === "Humbur") result = ["Fitim", money(0), ""];
    else result = ["Fitimi i mundshëm", money(t.potential), ""];
    return `<article class="ticket-card" id="t-${escapeHtml(t.ticket)}" data-ticket="${escapeHtml(t.ticket)}">
        <div class="ticket-top">
          <strong>#${escapeHtml(t.ticket)}</strong>
          <span class="badge ${st.cls}">${escapeHtml(st.label)}</span>
        </div>
        <div class="ticket-meta">${escapeHtml(t.timeDisplay || t.time)} · ${escapeHtml(MODULE_LABEL[t.module] || t.module)}</div>
        ${sels}
        <div class="ticket-stats">
          <div><span>Shuma</span><b>${money(t.stake)}</b></div>
          <div><span>Kuota</span><b>${Number(t.odds).toFixed(2)}</b></div>
          <div><span>${result[0]}</span><b class="${result[2]}">${result[1]}</b></div>
        </div>
      </article>`;
  }

  function renderTickets() {
    const root = document.querySelector("[data-tickets-list]");
    if (!root) return;
    let filter = "all";
    const chips = document.querySelectorAll("[data-ticket-filter]");
    const paint = () => {
      const s = session();
      const all = s ? Demo().listTickets({ player: s.user }) : [];
      chips.forEach((chip) => {
        const f = chip.getAttribute("data-ticket-filter");
        const n = f === "all" ? all.length : all.filter((t) => t.status === f).length;
        chip.querySelector("[data-n]")?.replaceChildren(String(n));
        chip.classList.toggle("active", f === filter);
        chip.setAttribute("aria-pressed", String(f === filter));
      });
      const list = filter === "all" ? all : all.filter((t) => t.status === filter);
      if (!list.length) {
        root.innerHTML = `<div class="empty-state">
          <p>${all.length ? "Nuk ka bileta me këtë gjendje." : "Ende nuk keni vendosur baste."}</p>
          ${all.length ? "" : `<a class="btn-place" href="sports.html">Shko te Sporti</a>`}
        </div>`;
        return;
      }
      root.innerHTML = list.map(ticketCardHtml).join("");
      const target = location.hash.startsWith("#t-") ? root.querySelector(location.hash) : null;
      if (target) {
        target.classList.add("highlight");
        target.scrollIntoView({ block: "center" });
      }
    };
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filter = chip.getAttribute("data-ticket-filter");
        paint();
      });
    });
    paint();
    Demo().onChange(paint);
  }

  function renderTransactions() {
    const root = document.querySelector("[data-tx-list]");
    if (!root) return;
    const paint = () => {
      const s = session();
      const list = s ? Demo().listTransactions({ player: s.user }) : [];
      if (!list.length) {
        root.innerHTML = `<div class="empty-state"><p>Nuk ka transaksione ende.</p></div>`;
        return;
      }
      root.innerHTML = list.map((t) => {
        const signed = Number(t.signedAmount || 0);
        const sign = signed > 0 ? "+" : signed < 0 ? "−" : "";
        const cls = signed > 0 ? "pos" : signed < 0 ? "neg" : "";
        return `<div class="tx-row">
          <div>
            <div class="names">${escapeHtml(t.type)}</div>
            <div class="league">${escapeHtml(t.timeDisplay || t.time)}${t.note ? " · " + escapeHtml(t.note) : ""}</div>
          </div>
          <div class="tx-amt">
            <strong class="${cls}">${sign}${Math.abs(signed).toFixed(2)}</strong>
            <div class="league">Bilanci ${Number(t.balanceAfter).toFixed(2)}</div>
          </div>
        </div>`;
      }).join("");
    };
    paint();
    Demo().onChange(paint);
  }

  // Keep chrome balance fresh across Office ↔ player tabs
  Demo().onChange(() => {
    syncChrome();
    if (!getSlip().length) renderSlip();
  });

  const api = {
    requireAuth, renderHeader, renderHome, renderSports, renderLive, renderResults,
    renderCasino, renderTickets, renderTransactions, initLogin, moneyAction,
    session, escapeHtml, sanitizeUsername, logout, toggleOdd, openSlip, getSlip,
  };
  // Expose on window — top-level const is not a window property
  globalThis.Betona = api;
  return api;
})();
