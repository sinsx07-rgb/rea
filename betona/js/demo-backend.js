/**
 * Betona closed-demo shared backend (localStorage).
 * Single source of truth for accounts, balance, tickets, and transactions
 * used by both the player front and Live Office in the same browser.
 *
 * Accounts exist only through player registration or Office "Shto Lojtar";
 * login never creates an account.
 *
 * Multi-device / multi-browser: state does NOT sync across devices or
 * private windows. Use one phone/browser profile for the closed demo.
 */
(function (global) {
  const KEY = "betona.demo.v1";
  const SESSION_KEY = "betona.session";
  const OFFICE_KEY = "betona.office.v1";
  const CHANNEL = "betona-demo-sync";
  const STATE_VERSION = 2;
  const WELCOME_BONUS = 25;
  const USERNAME_RE = /^[A-Za-z0-9_.\-@]{3,32}$/;
  const PASSWORD_MIN = 6;
  const LEGACY_SEED_USERS = ["arlind", "mysafir", "guest01"];

  const ERR = {
    username: "Përdoruesi duhet të ketë 3–32 shkronja, numra ose . _ - @",
    password: `Fjalëkalimi duhet të ketë të paktën ${PASSWORD_MIN} karaktere.`,
    exists: "Ky përdorues ekziston tashmë.",
    badLogin: "Përdoruesi ose fjalëkalimi është i gabuar.",
    inactive: "Llogaria është çaktivizuar. Kontakto operatorin.",
    noPlayer: "Lojtari nuk u gjet.",
    amount: "Shuma e pavlefshme.",
    funds: "Bilanc i pamjaftueshëm.",
    auth: "Duhet të hyni në llogari.",
    emptySlip: "Betslip është bosh.",
    noTicket: "Bileta nuk u gjet.",
    settled: "Bileta është mbyllur tashmë.",
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUsername(raw) {
    return String(raw ?? "").trim().slice(0, 32).replace(/[^\w.\-@]/g, "");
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

  function emptyState() {
    return { version: STATE_VERSION, accounts: [], tickets: [], transactions: [], ticketSeq: 20000 };
  }

  /** v1 shipped public seed logins (password "demo"); drop the ones never used. */
  // v1 shipped open seed logins (password "demo"); they and their history do not survive the upgrade.
  function migrateV1(state) {
    const dropped = new Set(
      state.accounts
        .filter((a) => LEGACY_SEED_USERS.includes(String(a.username || "").toLowerCase()) && a.password === "demo")
        .map((a) => String(a.username).toLowerCase()),
    );
    const kept = (x) => !dropped.has(String(x.player || "").toLowerCase());
    state.accounts = state.accounts.filter((a) => !dropped.has(String(a.username || "").toLowerCase()));
    state.tickets = state.tickets.filter(kept);
    state.transactions = state.transactions.filter(kept);
    state.version = STATE_VERSION;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const s = emptyState();
        save(s, { silent: true });
        return s;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") throw new Error("bad state");
      if (!Array.isArray(parsed.accounts)) parsed.accounts = [];
      if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
      if (!Array.isArray(parsed.transactions)) parsed.transactions = [];
      if (!parsed.ticketSeq) parsed.ticketSeq = 20000;
      if ((parsed.version || 1) < STATE_VERSION) {
        migrateV1(parsed);
        save(parsed, { silent: true });
      }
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
      /* BroadcastChannel unavailable */
    }
    try {
      // storage events don't fire in the writing tab; the ping reaches other tabs
      localStorage.setItem("betona.demo.ping", String(Date.now()));
    } catch {
      /* storage full / blocked */
    }
  }

  function findAccount(state, username) {
    const u = sanitizeUsername(username).toLowerCase();
    if (!u) return null;
    return state.accounts.find((a) => a.username.toLowerCase() === u) || null;
  }

  function isActive(acc) {
    return acc && acc.status !== "Jo Aktiv";
  }

  function mirrorSession(acc) {
    if (!acc) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user: acc.username, balance: moneyRound(acc.balance), currency: acc.currency || "EUR" }),
    );
  }

  function readOffice() {
    try {
      const office = JSON.parse(localStorage.getItem(OFFICE_KEY) || "null");
      return office && typeof office === "object" ? office : {};
    } catch {
      return {};
    }
  }

  function writeOffice(office) {
    try {
      localStorage.setItem(OFFICE_KEY, JSON.stringify(office));
    } catch {
      /* storage full / blocked */
    }
  }

  function syncOfficePlayers(state) {
    const office = readOffice();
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
    office.tickets = (state.tickets || []).slice(0, 200).map((t) => ({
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
    writeOffice(office);
  }

  function pushOffice(listKey, entry, cap) {
    const office = readOffice();
    if (!Array.isArray(office[listKey])) office[listKey] = [];
    office[listKey].unshift(entry);
    office[listKey] = office[listKey].slice(0, cap);
    writeOffice(office);
  }

  function pushOfficeFeed(text) {
    pushOffice("feeds", { id: "f" + Date.now(), time: feedTime(), text: String(text || "").slice(0, 200) }, 50);
  }

  function pushOfficePayment(entry) {
    pushOffice("payments", entry, 200);
  }

  function pushOfficeLog(entry) {
    pushOffice("logs", entry, 200);
  }

  function recordTx(state, tx) {
    state.transactions.unshift({
      id: "tx" + Date.now() + Math.floor(Math.random() * 1000),
      time: nowIso(),
      timeDisplay: nowLocal(),
      ...tx,
    });
    state.transactions = state.transactions.slice(0, 300);
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (!s || !s.user) return null;
      const acc = findAccount(load(), s.user);
      if (!acc || !isActive(acc)) return null;
      return { user: acc.username, balance: moneyRound(acc.balance), currency: acc.currency || "EUR" };
    } catch {
      return null;
    }
  }

  function validateNewAccount(state, username, password) {
    const raw = String(username ?? "").trim();
    if (!USERNAME_RE.test(raw)) return { error: ERR.username };
    if (String(password || "").length < PASSWORD_MIN) return { error: ERR.password };
    if (findAccount(state, raw)) return { error: ERR.exists };
    return { username: raw };
  }

  function newAccount(username, password, fields) {
    return {
      username,
      password: String(password).slice(0, 64),
      name: String(fields.name || username).trim().slice(0, 40) || username,
      surname: String(fields.surname || "").trim().slice(0, 40),
      branch: String(fields.branch || "Tirana").slice(0, 40),
      balance: 0,
      currency: "EUR",
      status: fields.status === "Jo Aktiv" ? "Jo Aktiv" : "Aktiv",
      registered: new Date().toISOString().slice(0, 10),
      lastLogin: "—",
      createdBy: fields.createdBy || "player",
    };
  }

  /** Player self-registration: creates the account, grants the welcome bonus, and signs in. */
  function register({ username, password, name }) {
    const state = load();
    const v = validateNewAccount(state, username, password);
    if (v.error) return { ok: false, error: v.error };
    const acc = newAccount(v.username, password, { name, createdBy: "player" });
    acc.balance = WELCOME_BONUS;
    acc.lastLogin = nowLocal();
    state.accounts.push(acc);
    recordTx(state, {
      player: acc.username,
      type: "Bonus",
      amount: WELCOME_BONUS,
      signedAmount: WELCOME_BONUS,
      balanceAfter: acc.balance,
      note: "Bonus mirëseardhjeje",
      source: "player",
    });
    save(state);
    syncOfficePlayers(state);
    pushOfficeFeed(`Llogari e re: ${acc.username} (+${WELCOME_BONUS.toFixed(2)} EUR bonus)`);
    mirrorSession(acc);
    return { ok: true, session: getSession() };
  }

  /** Office "Shto Lojtar": creates a login for the player without touching this browser's player session. */
  function createPlayer({ username, password, name, surname, branch, credit, status }) {
    const state = load();
    const v = validateNewAccount(state, username, password);
    if (v.error) return { ok: false, error: v.error };
    const opening = moneyRound(credit);
    if (opening < 0 || !Number.isFinite(opening)) return { ok: false, error: ERR.amount };
    const acc = newAccount(v.username, password, { name, surname, branch, status, createdBy: "office" });
    acc.balance = opening;
    state.accounts.push(acc);
    if (opening > 0) {
      recordTx(state, {
        player: acc.username,
        type: "Depozitim",
        amount: opening,
        signedAmount: opening,
        balanceAfter: opening,
        note: "Kredit fillestar nga Office",
        source: "office",
      });
    }
    save(state);
    syncOfficePlayers(state);
    pushOfficeFeed(`Lojtar i ri nga Office: ${acc.username}${opening > 0 ? ` (${opening.toFixed(2)} EUR)` : ""}`);
    return { ok: true, account: publicAccount(acc) };
  }

  function login({ username, password }) {
    const state = load();
    const acc = findAccount(state, username);
    if (!acc || String(acc.password) !== String(password || "")) return { ok: false, error: ERR.badLogin };
    if (!isActive(acc)) return { ok: false, error: ERR.inactive };
    acc.lastLogin = nowLocal();
    save(state);
    syncOfficePlayers(state);
    mirrorSession(acc);
    pushOfficeLog({
      id: "l" + Date.now(),
      who: acc.username,
      ip: "—",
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

  function adjustBalance(username, delta, meta) {
    const state = load();
    const acc = findAccount(state, username);
    if (!acc) return { ok: false, error: ERR.noPlayer };
    const next = moneyRound(acc.balance + delta);
    if (next < 0) return { ok: false, error: ERR.funds };
    acc.balance = next;
    recordTx(state, {
      player: acc.username,
      type: meta.type || "Rregullim",
      amount: moneyRound(Math.abs(delta)),
      signedAmount: moneyRound(delta),
      balanceAfter: acc.balance,
      note: String(meta.note || "").slice(0, 200),
      source: meta.source || "system",
    });
    save(state);
    syncOfficePlayers(state);
    const sess = getSession();
    if (sess && sess.user.toLowerCase() === acc.username.toLowerCase()) mirrorSession(acc);
    return { ok: true, balance: acc.balance, account: acc };
  }

  function moneyMove(kind, username, amount, meta) {
    const amt = moneyRound(amount);
    if (!(amt > 0)) return { ok: false, error: ERR.amount };
    const deposit = kind === "deposit";
    const type = deposit ? "Depozitim" : "Tërheqje";
    const note = String((meta && meta.note) || (deposit ? "Depozitë" : "Tërheqje")).slice(0, 200);
    const res = adjustBalance(username, deposit ? amt : -amt, {
      type,
      note,
      source: (meta && meta.source) || "player",
    });
    if (!res.ok) return res;
    pushOfficePayment({
      id: "pay" + Date.now(),
      branch: (meta && meta.branch) || res.account.branch || "Tirana",
      player: res.account.username,
      type,
      amount: amt,
      note,
      time: nowLocal(),
    });
    pushOfficeFeed(`${type} ${deposit ? "+" : "−"}${amt.toFixed(2)} EUR (${res.account.username})`);
    return { ok: true, balance: res.balance, amount: amt, player: res.account.username };
  }

  function deposit(username, amount, meta) {
    return moneyMove("deposit", username, amount, meta);
  }

  function withdraw(username, amount, meta) {
    return moneyMove("withdraw", username, amount, meta);
  }

  function placeBet({ player, selections, stake, module }) {
    const sess = getSession();
    const u = player || (sess && sess.user);
    const stakeVal = moneyRound(stake);
    if (!u) return { ok: false, error: ERR.auth };
    if (!(stakeVal > 0)) return { ok: false, error: ERR.amount };
    if (!selections || !selections.length) return { ok: false, error: ERR.emptySlip };

    const state = load();
    const acc = findAccount(state, u);
    if (!acc || !isActive(acc)) return { ok: false, error: ERR.auth };
    if (acc.balance < stakeVal) return { ok: false, error: ERR.funds };

    const totalOdds = moneyRound(selections.reduce((acc2, s) => acc2 * (Number(s.odds) || 1), 1));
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
      module: module === "virtuals" ? "virtuals" : "sports",
      time: nowIso(),
      timeDisplay: nowLocal(),
    };

    acc.balance = moneyRound(acc.balance - stakeVal);
    state.tickets.unshift(ticket);
    state.tickets = state.tickets.slice(0, 200);
    recordTx(state, {
      player: acc.username,
      type: "Bast",
      amount: stakeVal,
      signedAmount: -stakeVal,
      balanceAfter: acc.balance,
      note: `Bileta #${ticketNo}`,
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
      ip: "—",
      type: "BET",
      action: "Vendos bast",
      time: nowIso(),
      detail: `Bileta ${ticketNo} · ${stakeVal.toFixed(2)} EUR`,
    });
    return { ok: true, ticket, balance: acc.balance };
  }

  /** outcome: "win" | "lose" | "void" */
  function settleTicket(ticketId, outcome, opts) {
    const state = load();
    const ticket = state.tickets.find((t) => t.id === ticketId || t.ticket === ticketId);
    if (!ticket) return { ok: false, error: ERR.noTicket };
    if (ticket.status !== "Aktive") return { ok: false, error: ERR.settled };
    const acc = findAccount(state, ticket.player);
    if (!acc) return { ok: false, error: ERR.noPlayer };

    let credit = 0;
    let status = "Humbur";
    if (outcome === "win") {
      credit = moneyRound(ticket.potential || ticket.stake * ticket.odds);
      status = "Fituese";
    } else if (outcome === "void") {
      credit = moneyRound(ticket.stake);
      status = "Anuluar";
    }

    ticket.status = status;
    ticket.won = outcome === "win" ? credit : 0;
    ticket.settledAt = nowIso();
    ticket.settledBy = (opts && opts.by) || "office";
    acc.balance = moneyRound(acc.balance + credit);
    recordTx(state, {
      player: acc.username,
      type: outcome === "void" ? "Anulim" : outcome === "win" ? "Fitim" : "Humbje",
      amount: credit,
      signedAmount: credit,
      balanceAfter: acc.balance,
      note: `Bileta #${ticket.ticket} · ${status}`,
      source: (opts && opts.source) || "office",
      ticketId: ticket.id,
    });

    save(state);
    syncOfficePlayers(state);
    const sess = getSession();
    if (sess && sess.user.toLowerCase() === acc.username.toLowerCase()) mirrorSession(acc);
    pushOfficeFeed(`Biletë ${ticket.ticket} → ${status}${credit ? " +" + credit.toFixed(2) + " EUR" : ""}`);
    return { ok: true, ticket, credit, balance: acc.balance };
  }

  function listTickets(filter) {
    let list = load().tickets.slice();
    if (filter && filter.player) {
      const u = sanitizeUsername(filter.player).toLowerCase();
      list = list.filter((t) => t.player.toLowerCase() === u);
    }
    if (filter && filter.status) list = list.filter((t) => t.status === filter.status);
    if (filter && filter.module) list = list.filter((t) => t.module === filter.module);
    return list;
  }

  function listTransactions(filter) {
    let list = load().transactions.slice();
    if (filter && filter.player) {
      const u = sanitizeUsername(filter.player).toLowerCase();
      list = list.filter((t) => t.player.toLowerCase() === u);
    }
    return list;
  }

  function publicAccount(a) {
    return {
      username: a.username,
      name: a.name,
      surname: a.surname,
      branch: a.branch,
      balance: moneyRound(a.balance),
      currency: a.currency,
      status: a.status,
      registered: a.registered,
      lastLogin: a.lastLogin,
      createdBy: a.createdBy || "player",
    };
  }

  function listAccounts() {
    return load().accounts.map(publicAccount);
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
        /* subscriber error must not break sync */
      }
    };
    const onStorage = (e) => {
      if (!e.key || e.key === KEY || e.key === SESSION_KEY || e.key === "betona.demo.ping" || e.key === OFFICE_KEY) handler();
    };
    global.addEventListener("storage", onStorage);
    let ch = null;
    try {
      if (global.BroadcastChannel) {
        ch = new BroadcastChannel(CHANNEL);
        ch.onmessage = handler;
      }
    } catch {
      ch = null;
    }
    return () => {
      global.removeEventListener("storage", onStorage);
      if (ch) ch.close();
    };
  }

  // Drop a stale session whose account no longer exists or was deactivated.
  (function bootValidate() {
    const state = load();
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (s && s.user) {
        const acc = findAccount(state, s.user);
        if (!acc || !isActive(acc)) localStorage.removeItem(SESSION_KEY);
        else mirrorSession(acc);
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    syncOfficePlayers(state);
  })();

  global.BetonaDemo = {
    KEY,
    SESSION_KEY,
    WELCOME_BONUS,
    PASSWORD_MIN,
    escapeHtml,
    sanitizeUsername,
    moneyRound,
    load,
    getSession,
    register,
    createPlayer,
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
