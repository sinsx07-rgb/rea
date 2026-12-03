/**
 * Sports adapter — demo feeds (TipsAudit fair odds + AsianScore scores/odds).
 * UI calls BetonaSportsApi; mock arrays in app.js remain the fallback.
 */
(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };
  const CACHE_MS = 5 * 60 * 1000;
  let cache = null;

  function round2(n) {
    return Math.round(Number(n) * 100) / 100;
  }

  function hoursUntil(iso) {
    if (!iso) return 24;
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return 24;
    return Math.max(0, (t - Date.now()) / 36e5);
  }

  function formatWhen(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    try {
      return new Intl.DateTimeFormat("sq-AL", {
        timeZone: "Europe/Tirane",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return d.toISOString().slice(0, 16).replace("T", " ");
    }
  }

  function sportCode(raw) {
    const s = String(raw || "").toLowerCase();
    if (s.includes("basket")) return "2";
    if (s.includes("tennis")) return "5";
    return "1";
  }

  function footballOdds(id, fair) {
    if (!fair) return [];
    const h = round2(fair.home);
    const d = round2(fair.draw);
    const a = round2(fair.away);
    if (!(h > 1 && a > 1)) return [];
    const out = [
      { id: `${id}-1`, label: "1", odds: h },
      { id: `${id}-2`, label: "2", odds: a },
    ];
    if (d > 1) out.splice(1, 0, { id: `${id}-x`, label: "X", odds: d });
    return out;
  }

  function twoWayOdds(id, home, away) {
    const h = round2(home);
    const a = round2(away);
    if (!(h > 1 && a > 1)) return [];
    return [
      { id: `${id}-1`, label: "1", odds: h },
      { id: `${id}-2`, label: "2", odds: a },
    ];
  }

  /** Soft demo moneyline from predicted scores when market odds are missing. */
  function derivedBasketOdds(id, predH, predA) {
    const dh = Number(predH);
    const da = Number(predA);
    if (!Number.isFinite(dh) || !Number.isFinite(da)) {
      return twoWayOdds(id, 1.91, 1.91);
    }
    const pHome = 1 / (1 + Math.exp((da - dh) / 8));
    const margin = 0.95;
    const h = Math.max(1.25, Math.min(6.5, (1 / Math.max(0.08, pHome)) * margin));
    const a = Math.max(1.25, Math.min(6.5, (1 / Math.max(0.08, 1 - pHome)) * margin));
    return twoWayOdds(id, h, a);
  }

  function mapTipsPrediction(p) {
    const id = `ta-${p.id}`;
    const odds = footballOdds(id, p.fair_odds);
    if (!odds.length) return null;
    const kickoff = p.kickoff_utc;
    return {
      id,
      sport: "1",
      league: p.league || "Football",
      home: p.home,
      away: p.away,
      kickoff,
      when: formatWhen(kickoff),
      hours: hoursUntil(kickoff),
      odds,
      source: "tipsaudit",
      live: false,
      status: p.status || "upcoming",
    };
  }

  function mapAsianMatch(m) {
    const sport = sportCode(m.sport);
    const id = `as-${m.id || m.sourceEventId || `${m.home}-${m.away}`}`;
    const status = String(m.status || "").toUpperCase();
    const live =
      status === "LIVE" ||
      status === "IN" ||
      status === "1H" ||
      status === "2H" ||
      status === "HT" ||
      status === "Q1" ||
      status === "Q2" ||
      status === "Q3" ||
      status === "Q4";
    const finished = status === "FT" || status === "FINAL" || status === "AOT";
    let odds = [];
    if (m.oddsHome != null && m.oddsAway != null) {
      if (sport === "1" && m.oddsDraw != null) {
        odds = footballOdds(id, {
          home: m.oddsHome,
          draw: m.oddsDraw,
          away: m.oddsAway,
        });
      } else {
        odds = twoWayOdds(id, m.oddsHome, m.oddsAway);
      }
    } else if (sport === "2" && !finished) {
      odds = derivedBasketOdds(id, m.predH, m.predA);
    }
    if (!finished && !odds.length) return null;
    const kickoff = m.kickoffAt || (m.day && m.time ? `${m.day}T${m.time}:00Z` : null);
    let score = "";
    if (m.scoreH != null && m.scoreA != null) {
      score = `${m.scoreH}-${m.scoreA}`;
    } else if (live) {
      score = "0-0";
    }
    return {
      id,
      sport,
      league: m.league || (sport === "2" ? "Basketball" : "Football"),
      home: m.home,
      away: m.away,
      kickoff,
      when: formatWhen(kickoff),
      hours: hoursUntil(kickoff),
      odds,
      source: "asianscore",
      live,
      finished,
      status,
      clock: live ? m.liveMin || "LIVE" : "",
      score: finished || live ? score : "",
      derivedOdds: sport === "2" && m.oddsHome == null,
    };
  }

  async function fetchJson(url) {
    const res = await fetch(url, { credentials: "omit", cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }

  async function loadDemoFeeds() {
    const c = cfg();
    const tipsUrl = `${String(c.sportsBaseUrl || "https://tipsaudit.com/api/v1").replace(/\/$/, "")}/predictions`;
    const scoresUrl = c.sportsScoresUrl || "https://asianscore.com/api/scores";

    const [tipsSettled, scoresSettled] = await Promise.allSettled([
      fetchJson(tipsUrl),
      fetchJson(scoresUrl),
    ]);

    const upcoming = [];
    const live = [];
    const results = [];
    const sources = [];
    const notes = [];

    if (tipsSettled.status === "fulfilled") {
      sources.push("tipsaudit");
      const preds = tipsSettled.value.predictions || [];
      for (const p of preds) {
        const mapped = mapTipsPrediction(p);
        if (!mapped) continue;
        if (mapped.hours > 168) continue;
        upcoming.push(mapped);
      }
    } else {
      notes.push(`TipsAudit unavailable: ${tipsSettled.reason?.message || tipsSettled.reason}`);
    }

    if (scoresSettled.status === "fulfilled") {
      sources.push("asianscore");
      const matches = scoresSettled.value.matches || [];
      for (const m of matches) {
        const mapped = mapAsianMatch(m);
        if (!mapped) continue;
        if (mapped.finished) {
          results.push({
            league: mapped.league,
            home: mapped.home,
            away: mapped.away,
            score: mapped.score || "—",
            when: mapped.when,
            sport: mapped.sport,
          });
          continue;
        }
        if (mapped.live) live.push(mapped);
        else if (mapped.sport === "2") upcoming.push(mapped);
        else if (!sources.includes("tipsaudit") && mapped.sport === "1") upcoming.push(mapped);
      }
    } else {
      notes.push(`AsianScore unavailable: ${scoresSettled.reason?.message || scoresSettled.reason}`);
    }

    upcoming.sort((a, b) => (a.hours || 0) - (b.hours || 0));
    return {
      mode: "demo",
      sources,
      notes,
      attribution: (c.attribution && c.attribution.sports) || [],
      updatedAt: new Date().toISOString(),
      upcoming,
      live,
      results,
      matches: upcoming,
    };
  }

  async function loadLiveFeeds() {
    const c = cfg();
    // Paid sports vendor hook: expect upcoming/live/results arrays or {events:[]}
    // Configure sportsBaseUrl (+ optional sportsScoresUrl) and mode:"live".
    if (!c.sportsBaseUrl) {
      return { mode: "mock", upcoming: [], live: [], results: [], notes: ["live sportsBaseUrl missing"] };
    }
    const headers = {};
    if (c.sportsApiKey) headers.Authorization = `Bearer ${c.sportsApiKey}`;
    const base = String(c.sportsBaseUrl).replace(/\/$/, "");
    const res = await fetch(`${base}/matches`, { headers, credentials: "omit" });
    if (!res.ok) throw new Error(`Live sports HTTP ${res.status}`);
    const raw = await res.json();
    const upcoming = raw.upcoming || raw.matches || raw.events || [];
    const live = raw.live || [];
    const results = raw.results || [];
    return {
      mode: "live",
      sources: [c.sportsProvider || "live"],
      notes: [],
      attribution: (c.attribution && c.attribution.sports) || [],
      updatedAt: new Date().toISOString(),
      upcoming,
      live,
      results,
      matches: upcoming,
    };
  }

  async function listMatches(query = {}) {
    const mode = cfg().mode || "mock";
    if (mode === "mock") {
      return { mode: "mock", matches: null, note: "Use local mock matches in app.js" };
    }

    if (cache && Date.now() - cache.at < CACHE_MS && cache.data.mode === mode) {
      return filterBundle(cache.data, query);
    }

    try {
      const data = mode === "live" ? await loadLiveFeeds() : await loadDemoFeeds();
      if (!(data.upcoming.length || data.live.length || data.results.length)) {
        return {
          mode: "mock",
          matches: null,
          note: "Sports feeds returned no usable events",
          error: (data.notes || []).join("; "),
        };
      }
      cache = { at: Date.now(), data };
      return filterBundle(data, query);
    } catch (err) {
      return {
        mode: "mock",
        matches: null,
        note: "Sports feed failed — using mock",
        error: String(err && err.message ? err.message : err),
      };
    }
  }

  function filterBundle(data, query) {
    const sport = query && query.sport != null ? String(query.sport) : null;
    const filterSport = (list) =>
      sport ? list.filter((m) => String(m.sport) === sport) : list.slice();
    return {
      ...data,
      upcoming: filterSport(data.upcoming),
      live: filterSport(data.live),
      matches: filterSport(data.upcoming),
      results: sport
        ? data.results.filter((r) => String(r.sport) === sport)
        : data.results.slice(),
    };
  }

  async function placeTicket(ticket) {
    // Wallet settlement is owned by BetonaDemo (shared local backend), not the odds feed.
    if (global.BetonaDemo && typeof global.BetonaDemo.placeBet === "function") {
      return global.BetonaDemo.placeBet(ticket);
    }
    return { mode: "mock", ok: true, ticket, note: "Demo tickets stay local — no real settlement" };
  }

  global.BetonaSportsApi = { listMatches, placeTicket };
})(window);
