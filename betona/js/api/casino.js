/**
 * Casino adapter — Luelon Play public demo catalogue (CORS) + Exactplay static demos.
 * Games launch in an iframe; virtual credits only, no real money.
 */
(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };
  const CACHE_MS = 5 * 60 * 1000;
  let cache = null;

  async function fetchJson(url) {
    const res = await fetch(url, { credentials: "omit", cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }

  function mapLuelon(g) {
    return {
      id: `lp-${g.id}`,
      name: g.name,
      provider: "Luelon Play",
      category: g.category || "slot",
      artworkUrl: g.artworkUrl || (g.thumbnail && g.thumbnail.url) || "",
      embedUrl: g.embedUrl || g.playUrl,
      playUrl: g.playUrl || g.embedUrl,
      source: "luelon",
      startingCredits: 2500,
    };
  }

  function mapExact(g) {
    return {
      id: g.id || `ep-${g.name}`,
      name: g.name,
      provider: g.provider || "Exactplay",
      category: g.category || "slot",
      artworkUrl: g.artworkUrl || "",
      embedUrl: g.embedUrl || g.playUrl,
      playUrl: g.playUrl || g.embedUrl,
      source: "exactplay",
    };
  }

  async function loadDemoCatalog() {
    const c = cfg();
    const luelonUrl = `${String(c.casinoBaseUrl || "https://luelonplay.com/demo-api/v1").replace(/\/$/, "")}/games?lang=en`;
    const exactUrl = c.casinoExactplayCatalogUrl || "data/exactplay-demo.json";
    const notes = [];
    const sources = [];
    let games = [];

    const [luelonSettled, exactSettled] = await Promise.allSettled([
      fetchJson(luelonUrl),
      fetchJson(exactUrl),
    ]);

    if (luelonSettled.status === "fulfilled") {
      sources.push("luelon");
      const list = luelonSettled.value.games || [];
      games = games.concat(list.map(mapLuelon));
    } else {
      notes.push(`Luelon unavailable: ${luelonSettled.reason?.message || luelonSettled.reason}`);
    }

    if (exactSettled.status === "fulfilled") {
      sources.push("exactplay-static");
      const list = exactSettled.value.games || exactSettled.value || [];
      games = games.concat(list.map(mapExact));
    } else {
      notes.push(`Exactplay snapshot unavailable: ${exactSettled.reason?.message || exactSettled.reason}`);
    }

    // Prefer slots / fruit-style first, then the rest
    const rank = (g) => {
      const cat = String(g.category || "").toLowerCase();
      if (cat === "slot") return 0;
      if (g.source === "exactplay") return 1;
      return 2;
    };
    games.sort((a, b) => rank(a) - rank(b) || String(a.name).localeCompare(String(b.name)));

    return {
      mode: "demo",
      sources,
      notes,
      attribution: (c.attribution && c.attribution.casino) || [],
      libraryUrl:
        (luelonSettled.status === "fulfilled" && luelonSettled.value.libraryUrl) ||
        "https://luelonplay.com/embed/library/?lang=en",
      games,
      updatedAt: new Date().toISOString(),
    };
  }

  async function listGames(lobby) {
    const mode = cfg().mode || "mock";
    if (mode === "mock") {
      return { mode: "mock", games: null, note: "Use local casino mock tiles" };
    }

    if (cache && Date.now() - cache.at < CACHE_MS) {
      return filterGames(cache.data, lobby);
    }

    try {
      const data = await loadDemoCatalog();
      if (!data.games.length) {
        return {
          mode: "mock",
          games: null,
          note: "Demo casino catalogues empty",
          error: data.notes.join("; "),
        };
      }
      cache = { at: Date.now(), data };
      return filterGames(data, lobby);
    } catch (err) {
      return {
        mode: "mock",
        games: null,
        note: "Demo casino feed failed — using mock tiles",
        error: String(err && err.message ? err.message : err),
      };
    }
  }

  function filterGames(data, lobby) {
    const filter = lobby && lobby.filter ? String(lobby.filter).toLowerCase() : "";
    let games = data.games.slice();
    if (filter === "slots") games = games.filter((g) => String(g.category).toLowerCase() === "slot" || g.source === "exactplay");
    if (filter === "luelon") games = games.filter((g) => g.source === "luelon");
    if (filter === "exactplay") games = games.filter((g) => g.source === "exactplay");
    return { ...data, games };
  }

  async function launchGame(gameId) {
    const bundle = await listGames({});
    if (bundle.mode === "mock" || !bundle.games) {
      return { mode: "mock", url: null };
    }
    const game = bundle.games.find((g) => g.id === gameId);
    if (!game) return { mode: "demo", url: null, error: "Game not found" };
    return {
      mode: "demo",
      url: game.embedUrl || game.playUrl,
      game,
      note: "Demo play only — virtual credits, no deposits",
    };
  }

  global.BetonaCasinoApi = { listGames, launchGame };
})(window);
