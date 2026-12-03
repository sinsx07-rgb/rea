/* Betona Office local store — demo data for LiveOffice-like modules */
window.OfficeStore = (() => {
  const KEY = "betona.office.v1";
  const SEED_VERSION = 2;
  // v1 shipped sample rows for players that no longer exist (arlind, mysafir).
  const LEGACY_SAMPLE_IDS = new Set(["t1", "t2", "t3", "c1", "c2", "h1", "s1", "l2", "f1", "f2", "f3", "x1"]);
  const LEGACY_SAMPLE_LISTS = ["tickets", "casinoSpins", "pokerHands", "support", "logs", "feeds", "cryptoTx"];

  function seed() {
    const now = Date.now();
    return {
      seedVersion: SEED_VERSION,
      session: null,
      users: [
        { id: "u1", username: "admin", name: "Admin", surname: "Betona", email: "admin@betona.local", role: "Admin", active: true },
        { id: "u2", username: "manager", name: "Test", surname: "Arl", email: "manager@betona.local", role: "Manager", active: true },
      ],
      players: [],
      branches: [
        { id: "b1", name: "Tirana", company: "Betona SHPK", currency: "EUR", playerLimit: 500, payLimit: 5000, active: true },
        { id: "b2", name: "Durres", company: "Betona SHPK", currency: "EUR", playerLimit: 200, payLimit: 2000, active: true },
      ],
      payments: [],
      tickets: [],
      casinoSpins: [],
      pokerHands: [],
      support: [],
      logs: [
        { id: "l1", who: "manager", ip: "127.0.0.1", type: "LOGIN", action: "Hyrje", time: new Date(now - 3600000).toISOString(), detail: "Office login" },
      ],
      feeds: [],
      cryptoTx: [],
      history: [
        { year: "2026", title: "Betona Office", text: "Paneli lokal i menaxhimit për sports, casino, virtuale, poker dhe suport." },
        { year: "2026", title: "Stories Admin", text: "Kontrolli i reklamave circular stories në player topbar." },
        { year: "2025", title: "Player Mobile UI", text: "Shell mobile me drawer A-Z dhe betslip panel." },
      ],
    };
  }

  function scrubSecrets(state) {
    let changed = false;
    (state.users || []).forEach((u) => {
      if (Object.prototype.hasOwnProperty.call(u, "password")) {
        delete u.password;
        changed = true;
      }
    });
    if (changed) save(state);
    return state;
  }

  function mergeSeed(partial) {
    const base = seed();
    const next = { ...base, ...(partial && typeof partial === "object" ? partial : {}) };
    // Keep arrays/objects from seed when partial wiped them
    for (const k of Object.keys(base)) {
      if (next[k] == null) next[k] = base[k];
    }
    if (partial && partial.session) next.session = partial.session;
    if (!partial || partial.seedVersion !== SEED_VERSION) {
      LEGACY_SAMPLE_LISTS.forEach((k) => {
        if (Array.isArray(next[k])) next[k] = next[k].filter((x) => !LEGACY_SAMPLE_IDS.has(x && x.id));
      });
      next.seedVersion = SEED_VERSION;
    }
    return scrubSecrets(next);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const s = seed();
        save(s);
        if (window.BetonaDemo?.syncOfficePlayers) {
          window.BetonaDemo.syncOfficePlayers(window.BetonaDemo.load());
          try { return JSON.parse(localStorage.getItem(KEY)) || s; } catch { return s; }
        }
        return s;
      }
      const merged = mergeSeed(JSON.parse(raw));
      save(merged);
      if (window.BetonaDemo?.syncOfficePlayers) {
        window.BetonaDemo.syncOfficePlayers(window.BetonaDemo.load());
        try {
          const again = JSON.parse(localStorage.getItem(KEY));
          if (again) return scrubSecrets(again);
        } catch { /* keep merged */ }
      }
      return merged;
    } catch {
      const s = seed();
      save(s);
      return s;
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private / full storage — keep in-memory only for this page */
    }
  }

  function update(fn) {
    const state = load();
    fn(state);
    save(state);
    return state;
  }

  const DEMO_ROLES = {
    manager: { username: "manager", name: "Test Arl", role: "Manager" },
    admin: { username: "admin", name: "Admin Betona", role: "Admin" },
  };

  /** Open a mock Office role — no passwords; not real authentication. */
  function enterAs(username) {
    const key = String(username || "").trim().toLowerCase();
    const fallback = DEMO_ROLES[key];
    const state = load();
    if (!Array.isArray(state.users) || !state.users.length) {
      state.users = seed().users;
    }
    let user = state.users.find((u) => String(u.username).toLowerCase() === key);
    if (!user && fallback) {
      user = {
        id: "u-" + key,
        username: fallback.username,
        name: fallback.name.split(" ")[0],
        surname: fallback.name.split(" ").slice(1).join(" ") || fallback.role,
        email: key + "@betona.local",
        role: fallback.role,
        active: true,
      };
      state.users.push(user);
    }
    if (!user) return null;
    state.session = {
      username: user.username,
      name: `${user.name} ${user.surname}`.trim(),
      role: user.role,
      at: new Date().toISOString(),
    };
    if (!Array.isArray(state.logs)) state.logs = [];
    state.logs.unshift({
      id: "l" + Date.now(),
      who: user.username,
      ip: "127.0.0.1",
      type: "LOGIN",
      action: "Hyrje",
      time: new Date().toISOString(),
      detail: "Office demo role selected",
    });
    save(state);
    return state.session;
  }

  function logout() {
    update((s) => { s.session = null; });
  }

  function requireSession() {
    const s = load().session;
    if (!s) location.assign("/office/");
    return s;
  }

  function stats() {
    const s = load();
    const players = s.players;
    const active = players.filter((p) => p.status === "Aktiv").length;
    const tickets = s.tickets;
    const inSum = tickets.reduce((a, t) => a + Number(t.played || 0), 0) + s.casinoSpins.reduce((a, c) => a + Number(c.bet || 0), 0);
    const outSum = tickets.reduce((a, t) => a + Number(t.won || 0), 0) + s.casinoSpins.reduce((a, c) => a + Number(c.won || 0), 0);
    return {
      playersTotal: players.length,
      playersActive: active,
      playersOnline: Math.min(active, 1),
      tickets: tickets.length,
      bets: tickets.reduce((a, t) => a + Number(t.bets || 0), 0),
      spins: s.casinoSpins.length,
      inflow: inSum,
      outflow: outSum,
      jackpots: 942 + 99,
    };
  }

  return { KEY, load, save, update, enterAs, logout, requireSession, stats, seed };
})();
