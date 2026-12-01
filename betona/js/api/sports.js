/**
 * Sports adapter boundary. UI should call BetonaSportsApi, not raw fetch URLs.
 * Mock keeps current demo behaviour; live path is a stub until a feed is contracted.
 */
(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };

  async function listMatches(query) {
    if (cfg().mode !== "live" || !cfg().sportsBaseUrl) {
      return { mode: "mock", matches: null, note: "Use local mock matches in app.js" };
    }
    // TODO: map vendor payload → { id, league, sport, home, away, kickoff, odds, hours }
    throw new Error("BetonaSportsApi.listMatches: live adapter not configured");
  }

  async function placeTicket(ticket) {
    if (cfg().mode !== "live" || !cfg().sportsBaseUrl) {
      return { mode: "mock", ok: true, ticket };
    }
    throw new Error("BetonaSportsApi.placeTicket: live adapter not configured");
  }

  global.BetonaSportsApi = { listMatches, placeTicket };
})(window);
