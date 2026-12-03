/**
 * Betona closed-demo shared backend (localStorage).
 * Single source of truth for accounts, balance, tickets, and transactions
 * used by both the player front and Live Office in the same browser.
 *
 * Multi-device / multi-browser: state does NOT sync across devices or
 * private windows. Use one phone/browser profile for the closed demo.
 */
(function (global) {
  const KEY = "betona.demo.v1";
  const SESSION_KEY = "betona.session";
  const OFFICE_KEY = "betona.office.v1";
  const CHANNEL = "betona-demo-sync";
  const STARTING_BALANCE = 25;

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
    return cleaned || "";
  }

  function moneyRound(n) {
    return Number((Number(n) || 0).toFixed(2));
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function nowLocal() {
    return new Date().toLocaleString("sq-AL", { hour12: false });
  }

  function feedTime() {
    return new Date().toLocaleTimeString("sq-AL", { hour: "2-digit", minute: "2-digit" });
  }

  function seedAccounts() {
    return [
      {
        username: "arlind",
        password: "demo",
        name: "Arlind",
        surname: "Demo",
        branch: "Tirana",
        balance: 25,
        currency: "EUR",
        status: "Aktiv",
        registered: "2026-03-01",
        lastLogin: nowLocal(),
      },
      {
        username: "mysafir",
        password: "demo",
        name: "My",
        surname: "Safir",
        branch: "Durres",
        balance: 10,
        currency: "EUR",
        status: "Aktiv",
        registered: "2026-02-20",
        lastLogin: nowLocal(),
      },
      {
        username: "guest01",
        password: "demo",
        name: "Guest",
        surname: "One",
        branch: "Tirana",
        balance: 0,
        currency: "EUR",
        status: "Jo Aktiv",
        registered: "2026-01-11",
        lastLogin: "—",
      },
    ];
  }

  function emptyState() {
    return {
      version: 1,
      accounts: seedAccounts(),
      tickets: [],
      transactions: [],
      ticketSeq: 20000,
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const s = emptyState();
        save(s, { silent: true });
        migrateLegacy(s);
        return s;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") throw new Error("bad state");
      if (!Array.isArray(parsed.accounts)) parsed.accounts = seedAccounts();
      if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
      if (!Array.isArray(parsed.transactions)) parsed.transactions = [];
      if (!parsed.ticketSeq) parsed.ticketSeq = 20000;
      return parsed;
    } catch {
      const s = emptyState();
      save(s, { silent: true });
      return s;
    }
  }

  function save(state, opts) {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (!opts || !opts.silent) broadcast();
  }

  function broadcast() {
    try {
      if (global.BroadcastChannel) {
        const ch = new BroadcastChannel(CHANNEL);
        ch.postMessage({ type: "sync", at: Date.now() });
        ch.close();
      }
    } catch {
      /* ignore */
    }
    try {
      // Touch a ping key so other tabs get a storage event even if KEY write
      // was same-tab (storage events don't fire in the writing tab).
      localStorage.setItem("betona.demo.ping", String(Date.now()));
    } catch {
      /* ignore */
    }
  }

  function migrateLegacy(state) {
    try {
      const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (sess && sess.user) {
        const u = sanitizeUsername(sess.user);
        let acc = state.accounts.find((a) => a.username === u);
        if (!acc) {
          acc = {
            username: u,
            password: "demo",
            name: u,
            surname: "",
            branch: "Tirana",
            balance: moneyRound(sess.balance ?? STARTING_BALANCE),
            currency: "EUR",
            status: "Aktiv",
            registered: new Date().toISOString().slice(0, 10),
            lastLogin: nowLocal(),
          };
          state.accounts.push(acc);
        } else if (sess.balance != null && Number.isFinite(Number(sess.balance))) {
          // Prefer higher of the two so we don't wipe office-credited funds
          acc.balance = moneyRound(Math.max(Number(acc.balance) || 0, Number(sess.balance) || 0));
        }
        save(state, { silent: true });
        mirrorSession(acc);
      }
    } catch {
      /* ignore */
    }
    syncOfficePlayers(state);
  }

  function findAccount(state, username) {
    const u = sanitizeUsername(username).toLowerCase();
    return state.accounts.find((a) => a.username.toLowerCase() === u) || null;
  }

  function mirrorSession(acc) {
    if (!acc) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        user: acc.username,
        balance: moneyRound(acc.balance),
        currency: acc.currency || "EUR",
      }),
    );
  }

  function syncOfficePlayers(state) {
    try {
      let office = null;
      try {
        office = JSON.parse(localStorage.getItem(OFFICE_KEY) || "null");
      } catch {
        office = null;
      }
      if (!office || typeof office !== "object") office = {};
      const byUser = new Map((office.players || []).map((p) => [String(p.username).toLowerCase(), p]));
      office.players = state.accounts.map((a) => {
        const prev = byUser.get(a.username.toLowerCase()) || {};
        return {
          id: prev.id || "p-" + a.username,
          username: a.username,
          name: a.name || a.username,
          surname: a.surname || "",
          branch: a.branch || prev.branch || "Tirana",
          credit: moneyRound(a.balance),
          currency: a.currency || "EUR",
          status: a.status || "Aktiv",
          registered: a.registered || new Date().toISOString().slice(0, 10),
          lastLogin: a.lastLogin || "—",
        };
      });
      // Mirror live tickets into office ticket list (keep non-demo module samples only if no shared tickets)
      const live = (state.tickets || []).map((t) => ({
        id: t.id,
        branch: t.branch || "Tirana",
        player: t.player,
        ticket: t.ticket,
        bets: t.bets || (t.selections || []).length || 1,
        played: moneyRound(t.stake),
        won: moneyRound(t.won || 0),
        status: t.status,
        time: t.timeDisplay || t.time,
        module: t.module || "sports",
      }));
      if (live.length) {
        const others = (office.tickets || []).filter((t) => !(state.tickets || []).some((x) => x.id === t.id || x.ticket === t.ticket));
        office.tickets = live.concat(others).slice(0, 200);
      }
      localStorage.setItem(OFFICE_KEY, JSON.stringify(office));
    } catch {
      /* ignore */
    }
  }

  function pushOfficeFeed(text) {
    try {
      const office = JSON.parse(localStorage.getItem(OFFICE_KEY) || "null") || {};
      if (!Array.isArray(office.feeds)) office.feeds = [];
      office.feeds.unshift({ id: "f" + Date.now(), time: feedTime(), text: String(text || "").slice(0, 200) });
      office.feeds = office.feeds.slice(0, 50);
      localStorage.setItem(OFFICE_KEY, JSON.stringify(office));
    } catch {
      /* ignore */
    }
  }

  function pushOfficePayment(entry) {
    try {
      const office = JSON.parse(localStorage.getItem(OFFICE_KEY) || "null") || {};
      if (!Array.isArray(office.payments)) office.payments = [];
      office.payments.unshift(entry);
      office.payments = office.payments.slice(0, 200);
      localStorage.setItem(OFFICE_KEY, JSON.stringify(office));
    } catch {
      /* ignore */
    }
  }

  function pushOfficeLog(entry) {
    try {
      const office = JSON.parse(localStorage.getItem(OFFICE_KEY) || "null") || {};
      if (!Array.isArray(office.logs)) office.logs = [];
      office.logs.unshift(entry);
      office.logs = office.logs.slice(0, 200);
      localStorage.setItem(OFFICE_KEY, JSON.stringify(office));
    } catch {
      /* ignore */
    }
  }

  function recordTx(state, tx) {
    state.transactions.unshift(tx);
    state.transactions = state.transactions.slice(0, 300);
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (!s || !s.user) return null;
      const state = load();
      const acc = findAccount(state, s.user);
      if (!acc) return null;
      return { user: acc.username, balance: moneyRound(acc.balance), currency: acc.currency || "EUR" };
    } catch {
      return null;
    }
  }

  function register({ username, password, name }) {
    const u = sanitizeUsername(username);
    const pass = String(password || "").slice(0, 64);
    if (!u || u.length < 3) return { ok: false, error: "Username must be at least 3 characters." };
    if (!pass || pass.length < 3) return { ok: false, error: "Password must be at least 3 characters." };
    const state = load();
    if (findAccount(state, u)) return { ok: false, error: "Username already exists." };
    const acc = {
      username: u,
      password: pass,
      name: String(name || u).trim().slice(0, 40) || u,
      surname: "",
      branch: "Tirana",
      balance: STARTING_BALANCE,
      currency: "EUR",
      status: "Aktiv",
      registered: new Date().toISOString().slice(0, 10),
      lastLogin: nowLocal(),
    };
    state.accounts.push(acc);
    recordTx(state, {
      id: "tx" + Date.now(),
      player: u,
      type: "Bonus",
      amount: STARTING_BALANCE,
      balanceAfter: STARTING_BALANCE,
      note: "Welcome bonus (demo)",
      time: nowIso(),
      timeDisplay: nowLocal(),
      source: "player",
    });
    save(state);
    syncOfficePlayers(state);
    pushOfficeFeed(`Llogari e re: ${u} (+${STARTING_BALANCE} EUR bonus)`);
    mirrorSession(acc);
    return { ok: true, session: getSession() };
  }

  function login({ username, password }) {
    const u = sanitizeUsername(username);
    const pass = String(password || "");
    const state = load();
    let acc = findAccount(state, u);
    // Demo convenience: unknown users get auto-created on login (legacy behaviour),
    // but register is preferred for closed demos.
    if (!acc) {
      return register({ username: u, password: pass || "demo", name: u });
    }
    if (String(acc.password) !== pass) {
      // Allow legacy "any password" only for seeded demo accounts if password was never set
      if (acc.password != null && String(acc.password).length) {
        return { ok: false, error: "Wrong username or password." };
      }
    }
    acc.lastLogin = nowLocal();
    acc.status = "Aktiv";
    save(state);
    syncOfficePlayers(state);
    mirrorSession(acc);
    pushOfficeLog({
      id: "l" + Date.now(),
      who: acc.username,
      ip: "127.0.0.1",
      type: "LOGIN",
      action: "Hyrje player",
      time: nowIso(),
      detail: "Player login",
    });
    return { ok: true, session: getSession() };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    broadcast();
  }

  function requireSession() {
    const s = getSession();
    if (!s) {
      location.href = "/index.html";
      return null;
    }
    return s;
  }

  function adjustBalance(username, delta, meta) {
    const state = load();
    const acc = findAccount(state, username);
    if (!acc) return { ok: false, error: "Player not found." };
    const next = moneyRound(acc.balance + delta);
    if (next < -0.001) return { ok: false, error: "Insufficient balance." };
    acc.balance = Math.max(0, next);
    const tx = {
      id: "tx" + Date.now() + Math.floor(Math.random() * 1000),
      player: acc.username,
      type: meta.type || "Adjust",
      amount: moneyRound(Math.abs(delta)),
      signedAmount: moneyRound(delta),
      balanceAfter: acc.balance,
      note: String(meta.note || "").slice(0, 200),
      time: nowIso(),
      timeDisplay: nowLocal(),
      source: meta.source || "system",
    };
    recordTx(state, tx);
    save(state);
    syncOfficePlayers(state);
    const sess = getSession();
    if (sess && sess.user.toLowerCase() === acc.username.toLowerCase()) {
      mirrorSession(acc);
    }
    return { ok: true, balance: acc.balance, tx, account: acc };
  }

  function deposit(username, amount, meta) {
    const amt = moneyRound(amount);
    if (!(amt > 0)) return { ok: false, error: "Invalid amount." };
    const res = adjustBalance(username, amt, {
      type: "Depozitim",
      note: (meta && meta.note) || "Deposit",
      source: (meta && meta.source) || "player",
    });
    if (!res.ok) return res;
    pushOfficePayment({
      id: "pay" + Date.now(),
      branch: (meta && meta.branch) || res.account.branch || "Tirana",
      player: res.account.username,
      type: "Depozitim",
      amount: amt,
      note: String((meta && meta.note) || "Deposit").slice(0, 200),
      time: nowLocal(),
    });
    pushOfficeFeed(`Depozitë +${amt.toFixed(2)} EUR (${res.account.username})`);
    return res;
  }

  function withdraw(username, amount, meta) {
    const amt = moneyRound(amount);
    if (!(amt > 0)) return { ok: false, error: "Invalid amount." };
    const state = load();
    const acc = findAccount(state, username);
    if (!acc) return { ok: false, error: "Player not found." };
    if (acc.balance < amt) return { ok: false, error: "Insufficient balance." };
    const res = adjustBalance(username, -amt, {
      type: "Tërheqje",
      note: (meta && meta.note) || "Withdraw",
      source: (meta && meta.source) || "player",
    });
    if (!res.ok) return res;
    pushOfficePayment({
      id: "pay" + Date.now(),
      branch: (meta && meta.branch) || res.account.branch || "Tirana",
      player: res.account.username,
      type: "Tërheqje",
      amount: amt,
      note: String((meta && meta.note) || "Withdraw").slice(0, 200),
      time: nowLocal(),
    });
    pushOfficeFeed(`Tërheqje −${amt.toFixed(2)} EUR (${res.account.username})`);
    return res;
  }

  function placeBet({ player, selections, stake, module }) {
    const sessPlayer = player || (getSession() && getSession().user);
    const u = sanitizeUsername(sessPlayer);
    const stakeVal = moneyRound(stake);
    if (!u) return { ok: false, error: "Not logged in." };
    if (!(stakeVal > 0)) return { ok: false, error: "Invalid stake." };
    if (!selections || !selections.length) return { ok: false, error: "Empty betslip." };

    const state = load();
    const acc = findAccount(state, u);
    if (!acc) return { ok: false, error: "Account not found." };
    if (acc.balance < stakeVal) return { ok: false, error: "Insufficient balance." };

    let totalOdds = 1;
    selections.forEach((s) => {
      totalOdds *= Number(s.odds) || 1;
    });
    totalOdds = moneyRound(totalOdds);
    const potential = moneyRound(stakeVal * totalOdds);

    state.ticketSeq = (state.ticketSeq || 20000) + 1;
    const ticketNo = String(state.ticketSeq);
    const ticket = {
      id: "t" + Date.now(),
      ticket: ticketNo,
      player: acc.username,
      branch: acc.branch || "Tirana",
      selections: selections.map((s) => ({
        id: String(s.id || ""),
        label: String(s.label || ""),
        odds: Number(s.odds) || 0,
        event: String(s.event || ""),
      })),
      bets: selections.length,
      stake: stakeVal,
      played: stakeVal,
      odds: totalOdds,
      potential,
      won: 0,
      status: "Aktive",
      module: module || "sports",
      time: nowIso(),
      timeDisplay: nowLocal(),
    };

    acc.balance = moneyRound(acc.balance - stakeVal);
    state.tickets.unshift(ticket);
    state.tickets = state.tickets.slice(0, 200);
    recordTx(state, {
      id: "tx" + Date.now(),
      player: acc.username,
      type: "Bast",
      amount: stakeVal,
      signedAmount: -stakeVal,
      balanceAfter: acc.balance,
      note: `Ticket ${ticketNo}`,
      time: nowIso(),
      timeDisplay: nowLocal(),
      source: "player",
      ticketId: ticket.id,
    });
    save(state);
    syncOfficePlayers(state);
    mirrorSession(acc);
    pushOfficeFeed(`Bast ${stakeVal.toFixed(2)} EUR · biletë ${ticketNo} (${acc.username})`);
    pushOfficeLog({
      id: "l" + Date.now(),
      who: acc.username,
      ip: "127.0.0.1",
      type: "BET",
      action: "Vendos bast",
      time: nowIso(),
      detail: `Ticket ${ticketNo} stake ${stakeVal}`,
    });
    return { ok: true, ticket, balance: acc.balance };
  }

  function settleTicket(ticketId, outcome, opts) {
    // outcome: "win" | "lose" | "void"
    const state = load();
    const ticket = state.tickets.find((t) => t.id === ticketId || t.ticket === ticketId);
    if (!ticket) return { ok: false, error: "Ticket not found." };
    if (ticket.status !== "Aktive") return { ok: false, error: "Ticket already settled." };

    const acc = findAccount(state, ticket.player);
    if (!acc) return { ok: false, error: "Player not found." };

    let credit = 0;
    let status = "Humbur";
    let won = 0;
    if (outcome === "win") {
      credit = moneyRound(ticket.potential || ticket.stake * ticket.odds);
      won = credit;
      status = "Fituese";
    } else if (outcome === "void") {
      credit = moneyRound(ticket.stake);
      won = 0;
      status = "Anuluar";
    } else {
      status = "Humbur";
      won = 0;
      credit = 0;
    }

    ticket.status = status;
    ticket.won = won;
    ticket.settledAt = nowIso();
    ticket.settledBy = (opts && opts.by) || "office";

    if (credit > 0) {
      acc.balance = moneyRound(acc.balance + credit);
      recordTx(state, {
        id: "tx" + Date.now(),
        player: acc.username,
        type: outcome === "void" ? "Anulim" : "Fitim",
        amount: credit,
        signedAmount: credit,
        balanceAfter: acc.balance,
        note: `Ticket ${ticket.ticket} ${status}`,
        time: nowIso(),
        timeDisplay: nowLocal(),
        source: (opts && opts.source) || "office",
        ticketId: ticket.id,
      });
    } else {
      recordTx(state, {
        id: "tx" + Date.now(),
        player: acc.username,
        type: "Humbje",
        amount: 0,
        signedAmount: 0,
        balanceAfter: acc.balance,
        note: `Ticket ${ticket.ticket} Humbur`,
        time: nowIso(),
        timeDisplay: nowLocal(),
        source: (opts && opts.source) || "office",
        ticketId: ticket.id,
      });
    }

    save(state);
    syncOfficePlayers(state);
    const sess = getSession();
    if (sess && sess.user.toLowerCase() === acc.username.toLowerCase()) {
      mirrorSession(acc);
    }
    pushOfficeFeed(`Biletë ${ticket.ticket} → ${status}${credit ? " +" + credit.toFixed(2) + " EUR" : ""}`);
    return { ok: true, ticket, balance: acc.balance };
  }

  function listTickets(filter) {
    const state = load();
    let list = state.tickets.slice();
    if (filter && filter.player) {
      const u = sanitizeUsername(filter.player).toLowerCase();
      list = list.filter((t) => t.player.toLowerCase() === u);
    }
    if (filter && filter.status) {
      list = list.filter((t) => t.status === filter.status);
    }
    if (filter && filter.module) {
      list = list.filter((t) => t.module === filter.module);
    }
    return list;
  }

  function listTransactions(filter) {
    const state = load();
    let list = state.transactions.slice();
    if (filter && filter.player) {
      const u = sanitizeUsername(filter.player).toLowerCase();
      list = list.filter((t) => t.player.toLowerCase() === u);
    }
    return list;
  }

  function listAccounts() {
    return load().accounts.map((a) => ({
      username: a.username,
      name: a.name,
      surname: a.surname,
      branch: a.branch,
      balance: moneyRound(a.balance),
      currency: a.currency,
      status: a.status,
      registered: a.registered,
      lastLogin: a.lastLogin,
    }));
  }

  function getBalance(username) {
    const acc = findAccount(load(), username);
    return acc ? moneyRound(acc.balance) : null;
  }

  function onChange(cb) {
    if (typeof cb !== "function") return () => {};
    const handler = () => {
      try {
        cb(getSession());
      } catch {
        /* ignore */
      }
    };
    global.addEventListener("storage", (e) => {
      if (!e.key || e.key === KEY || e.key === SESSION_KEY || e.key === "betona.demo.ping" || e.key === OFFICE_KEY) {
        handler();
      }
    });
    let ch = null;
    try {
      if (global.BroadcastChannel) {
        ch = new BroadcastChannel(CHANNEL);
        ch.onmessage = handler;
      }
    } catch {
      /* ignore */
    }
    return () => {
      try {
        ch && ch.close();
      } catch {
        /* ignore */
      }
    };
  }

  // Ensure store exists + migrate on first load
  const boot = load();
  migrateLegacy(boot);

  global.BetonaDemo = {
    KEY,
    SESSION_KEY,
    STARTING_BALANCE,
    escapeHtml,
    sanitizeUsername,
    moneyRound,
    load,
    getSession,
    requireSession,
    register,
    login,
    logout,
    deposit,
    withdraw,
    placeBet,
    settleTicket,
    listTickets,
    listTransactions,
    listAccounts,
    getBalance,
    syncOfficePlayers,
    onChange,
    adjustBalance,
  };
})(window);
