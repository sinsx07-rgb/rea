(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };

  async function listGames(lobby) {
    if (cfg().mode !== "live" || !cfg().casinoBaseUrl) {
      return { mode: "mock", games: null, note: "Use local casino mock tiles" };
    }
    throw new Error("BetonaCasinoApi.listGames: live adapter not configured");
  }

  async function launchGame(gameId) {
    if (cfg().mode !== "live" || !cfg().casinoBaseUrl) {
      return { mode: "mock", url: null };
    }
    throw new Error("BetonaCasinoApi.launchGame: live adapter not configured");
  }

  global.BetonaCasinoApi = { listGames, launchGame };
})(window);
