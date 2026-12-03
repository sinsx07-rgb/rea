/**
 * Casino adapter — Luelon Play public demo catalogue (CORS) + Exactplay static demos.
 * Prefer embedUrl for iframe (Luelon allows https frame-ancestors).
 * playUrl / studios that block embedding open in a new tab with return-to-Betona.
 *
 * Switch provider later via BetonaApiConfig (js/api/config.js):
 *   mode: "demo" | "mock" | "live"
 *   casinoProvider / casinoBaseUrl / casinoExactplayCatalogUrl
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

  function preferLaunch(game) {
    const embed = game.embedUrl || "";
    const play = game.playUrl || "";
    // Luelon: /embed/ allows https parents; /demos/ sets frame-ancestors 'none'
    if (embed && /\/embed\//i.test(embed)) {
      return { url: embed, launchMode: "iframe" };
    }
    if (game.source === "luelon" && embed) {
      return { url: embed, launchMode: "iframe" };
    }
    if (game.source === "exactplay") {
      // Exactplay Spin pages often work in iframe; keep new-tab fallback in UI
      return { url: embed || play, launchMode: "iframe" };
    }
    if (game.source === "local") {
      return { url: embed || play, launchMode: "iframe" };
    }
    if (embed && embed !== play) {
      return { url: embed, launchMode: "iframe" };
    }
    return { url: play || embed, launchMode: play && !embed ? "tab" : "iframe" };
  }

  function mapLuelon(g) {
    const embedUrl = g.embedUrl || null;
    const playUrl = g.playUrl || embedUrl;
    const base = {
      id: `lp-${g.id}`,
      name: g.name,
      provider: "Luelon Play",
      category: g.category || "slot",
      artworkUrl: g.artworkUrl || (g.thumbnail && g.thumbnail.url) || "",
      embedUrl,
      playUrl,
      source: "luelon",
      startingCredits: 2500,
    };
    const launch = preferLaunch(base);
    return { ...base, launchUrl: launch.url, launchMode: launch.launchMode };
  }

  function mapExact(g) {
    const base = {
      id: g.id || `ep-${g.name}`,
      name: g.name,
      provider: g.provider || "Exactplay",
      category: g.category || "slot",
      artworkUrl: g.artworkUrl || "",
      embedUrl: g.embedUrl || g.playUrl,
      playUrl: g.playUrl || g.embedUrl,
      source: "exactplay",
    };
    const launch = preferLaunch(base);
    return { ...base, launchUrl: launch.url, launchMode: launch.launchMode };
  }

  function localFallbackGames() {
    return [
      {
        id: "local-fruit-rush",
        name: "Fruit Rush",
        provider: "Betona Originals",
        category: "slot",
        artworkUrl: "/img/casino/fruit-rush.svg",
        embedUrl: "/casino/local-fruit.html",
        playUrl: "/casino/local-fruit.html",
        source: "local",
        launchUrl: "/casino/local-fruit.html",
        launchMode: "iframe",
      },
      {
        id: "local-neon-wheel",
        name: "Neon Wheel",
        provider: "Betona Originals",
        category: "slot",
        artworkUrl: "/img/casino/neon-wheel.svg",
        embedUrl: "/casino/local-wheel.html",
        playUrl: "/casino/local-wheel.html",
        source: "local",
        launchUrl: "/casino/local-wheel.html",
        launchMode: "iframe",
      },
    ];
  }

  async function loadDemoCatalog() {
    const c = cfg();
    const luelonUrl = `${String(c.casinoBaseUrl || "https://luelonplay.com/demo-api/v1").replace(/\/$/, "")}/games?lang=en`;
    const exactUrl = c.casinoExactplayCatalogUrl || "/data/exactplay-demo.json";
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

    // Always include local always-on demos so the lobby stays playable offline
    sources.push("local");
    games = localFallbackGames().concat(games);

    const rank = (g) => {
      const cat = String(g.category || "").toLowerCase();
      if (g.source === "local") return 0;
      if (cat === "slot") return 1;
      if (g.source === "exactplay") return 2;
      return 3;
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

  async function loadLiveCatalog() {
    const c = cfg();
    // Placeholder for paid aggregator: set casinoProvider + casinoBaseUrl + auth via launch seed.
    // Expected shape: { games: [{ id, name, provider, embedUrl|playUrl, category, artworkUrl }] }
    if (!c.casinoBaseUrl) {
      return { mode: "mock", games: null, note: "live casinoBaseUrl not configured" };
    }
    const url = String(c.casinoLobbyPath || `${String(c.casinoBaseUrl).replace(/\/$/, "")}/games`);
    const headers = {};
    if (c.casinoApiKey) headers.Authorization = `Bearer ${c.casinoApiKey}`;
    const res = await fetch(url, { headers, credentials: "omit" });
    if (!res.ok) throw new Error(`Live casino HTTP ${res.status}`);
    const data = await res.json();
    const list = (data.games || data.items || []).map((g) => {
      const base = {
        id: String(g.id),
        name: g.name,
        provider: g.provider || c.casinoProvider || "live",
        category: g.category || "slot",
        artworkUrl: g.artworkUrl || g.thumbnail || "",
        embedUrl: g.embedUrl || g.launchUrl || null,
        playUrl: g.playUrl || g.url || g.embedUrl,
        source: "live",
      };
      const launch = preferLaunch(base);
      return { ...base, launchUrl: launch.url, launchMode: launch.launchMode };
    });
    return {
      mode: "live",
      sources: [c.casinoProvider || "live"],
      notes: [],
      attribution: (c.attribution && c.attribution.casino) || [],
      games: list,
      updatedAt: new Date().toISOString(),
    };
  }

  async function listGames(lobby) {
    const mode = cfg().mode || "mock";
    if (mode === "mock") {
      return { mode: "mock", games: localFallbackGames(), note: "Local mock casino tiles" };
    }

    if (cache && Date.now() - cache.at < CACHE_MS && cache.data.mode === mode) {
      return filterGames(cache.data, lobby);
    }

    try {
      const data = mode === "live" ? await loadLiveCatalog() : await loadDemoCatalog();
      if (!data.games || !data.games.length) {
        return {
          mode: "mock",
          games: localFallbackGames(),
          note: "Casino catalogue empty — local demos only",
          error: (data.notes || []).join("; "),
        };
      }
      cache = { at: Date.now(), data };
      return filterGames(data, lobby);
    } catch (err) {
      return {
        mode: "mock",
        games: localFallbackGames(),
        note: "Casino feed failed — local demos only",
        error: String(err && err.message ? err.message : err),
      };
    }
  }

  function filterGames(data, lobby) {
    const filter = lobby && lobby.filter ? String(lobby.filter).toLowerCase() : "";
    let games = data.games.slice();
    if (filter === "slots") games = games.filter((g) => String(g.category).toLowerCase() === "slot" || g.source === "exactplay" || g.source === "local");
    if (filter === "luelon") games = games.filter((g) => g.source === "luelon");
    if (filter === "exactplay") games = games.filter((g) => g.source === "exactplay");
    if (filter === "local") games = games.filter((g) => g.source === "local");
    return { ...data, games };
  }

  async function launchGame(gameId) {
    const bundle = await listGames({});
    const game = (bundle.games || []).find((g) => g.id === gameId);
    if (!game) return { mode: bundle.mode || "demo", url: null, error: "Game not found" };
    const launch = preferLaunch(game);
    return {
      mode: bundle.mode || "demo",
      url: launch.url || game.launchUrl || game.embedUrl || game.playUrl,
      launchMode: launch.launchMode || game.launchMode || "iframe",
      game,
      note: "Demo play only — virtual credits, no deposits",
    };
  }

  global.BetonaCasinoApi = { listGames, launchGame };
})(window);
