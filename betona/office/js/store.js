/* Betona Office local store — demo data for LiveOffice-like modules */
window.OfficeStore = (() => {
  const KEY = "betona.office.v1";

  function seed() {
    const now = Date.now();
    return {
      session: null,
      users: [
        { id: "u1", username: "admin", name: "Admin", surname: "Betona", email: "admin@betona.local", role: "Admin", active: true },
        { id: "u2", username: "manager", name: "Test", surname: "Arl", email: "manager@betona.local", role: "Manager", active: true },
      ],
      players: [
        { id: "p1", username: "arlind", name: "Arlind", surname: "Demo", branch: "Tirana", credit: 25, currency: "EUR", status: "Aktiv", registered: "2026-03-01", lastLogin: "2026-03-01 12:00" },
        { id: "p2", username: "mysafir", name: "My", surname: "Safir", branch: "Durres", credit: 10, currency: "EUR", status: "Aktiv", registered: "2026-02-20", lastLogin: "2026-02-28 19:10" },
        { id: "p3", username: "guest01", name: "Guest", surname: "One", branch: "Tirana", credit: 0, currency: "EUR", status: "Jo Aktiv", registered: "2026-01-11", lastLogin: "—" },
      ],
      branches: [
        { id: "b1", name: "Tirana", company: "Betona SHPK", currency: "EUR", playerLimit: 500, payLimit: 5000, active: true },
        { id: "b2", name: "Durres", company: "Betona SHPK", currency: "EUR", playerLimit: 200, payLimit: 2000, active: true },
      ],
      payments: [],
      tickets: [
        { id: "t1", branch: "Tirana", player: "arlind", ticket: "10021", bets: 2, played: 5, won: 0, status: "Humbur", time: "2026-03-01 11:20", module: "sports" },
        { id: "t2", branch: "Tirana", player: "arlind", ticket: "10022", bets: 1, played: 2, won: 4.2, status: "Fituese", time: "2026-03-01 11:40", module: "sports" },
        { id: "t3", branch: "Durres", player: "mysafir", ticket: "V9001", bets: 1, played: 1, won: 0, status: "Aktive", time: "2026-03-01 12:01", module: "virtuals" },
      ],
      casinoSpins: [
        { id: "c1", branch: "Tirana", player: "arlind", game: "Neon Reels", bet: 1, won: 0, time: "2026-03-01 10:11" },
        { id: "c2", branch: "Tirana", player: "arlind", game: "Lucky Fruits", bet: 0.5, won: 12, time: "2026-03-01 10:18" },
      ],
      pokerHands: [
        { id: "h1", player: "mysafir", table: "NL Hold'em 1/2", played: 20, won: 8, rake: 1.2, time: "2026-03-01 09:40" },
      ],
      support: [
        { id: "s1", owner: "arlind", dept: "Support", title: "Mirësevini", last: "Faleminderit që u regjistruat", status: "E Mbyllur", created: "2026-02-20", replyAvg: "—" },
      ],
      logs: [
        { id: "l1", who: "manager", ip: "127.0.0.1", type: "LOGIN", action: "Hyrje", time: new Date(now - 3600000).toISOString(), detail: "Office login" },
        { id: "l2", who: "arlind", ip: "127.0.0.1", type: "BET", action: "Vendos bast", time: new Date(now - 1800000).toISOString(), detail: "Ticket 10022" },
      ],
      feeds: [
        { id: "f1", time: "12:05", text: "Lojtari arlind vendosi bast 2.00 EUR" },
        { id: "f2", time: "11:58", text: "Depozitë demo +10 EUR (arlind)" },
        { id: "f3", time: "11:40", text: "Biletë fituese 10022" },
      ],
      cryptoTx: [
        { id: "x1", player: "arlind", type: "Depozitë", asset: "USDT", amount: 50, status: "E Konfirmuar", time: "2026-02-28 16:00" },
      ],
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
