/**
 * Betona API config — free/public demo feeds by default (no competitor hubs).
 *
 * Override before these scripts, e.g.:
 *   window.BETONA_API = { mode: "mock" };
 *
 * Flip demo → live (one change):
 *   window.BETONA_API = {
 *     mode: "live",
 *     sportsProvider: "your-sports-vendor",
 *     sportsBaseUrl: "https://api.example.com/sports",
 *     sportsScoresUrl: "https://api.example.com/scores",
 *     casinoProvider: "your-casino-aggregator",
 *     casinoBaseUrl: "https://api.example.com/casino",
 *     casinoLobbyPath: "https://api.example.com/casino/games",
 *     casinoApiKey: "", // prefer launch-time injection; do not commit secrets
 *   };
 *
 * mode:
 *   "demo" — public CORS feeds + static Exactplay snapshot + local fallbacks
 *   "mock" — local arrays / local HTML5 demos only
 *   "live" — paid provider base URLs (adapters already branched)
 */
(function (global) {
  const defaults = {
    mode: "demo", // "mock" | "demo" | "live"
    sportsProvider: "tipsaudit+asianscore",
    sportsBaseUrl: "https://tipsaudit.com/api/v1",
    sportsScoresUrl: "https://asianscore.com/api/scores",
    casinoProvider: "luelon+exactplay",
    casinoBaseUrl: "https://luelonplay.com/demo-api/v1",
    casinoLobbyPath: "",
    casinoApiKey: "",
    casinoExactplayCatalogUrl: "/data/exactplay-demo.json",
    virtualsProvider: "mock",
    virtualsBaseUrl: "",
    walletBaseUrl: "",
    liveHubUrl: "",
    attribution: {
      sports: [
        { name: "TipsAudit", url: "https://tipsaudit.com", text: "Data: TipsAudit" },
        { name: "AsianScore", url: "https://asianscore.com", text: "Scores: AsianScore" },
      ],
      casino: [
        { name: "Luelon Play", url: "https://luelonplay.com/developers/", text: "Demo slots: Luelon Play" },
        { name: "Exactplay", url: "https://gameserver.exactplay.com/", text: "Demo catalog: Exactplay" },
        { name: "Betona Originals", url: "/casino/local-fruit.html", text: "Local HTML5 demos" },
      ],
    },
  };

  const fromWindow =
    global.BETONA_API && typeof global.BETONA_API === "object" ? global.BETONA_API : {};

  global.BetonaApiConfig = Object.freeze({ ...defaults, ...fromWindow });
})(window);
