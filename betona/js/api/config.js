/**
 * Betona API config — free/public demo feeds only (no competitor hubs).
 * Override with window.BETONA_API before these scripts if needed.
 * mode: "demo" tries public CORS feeds, then falls back to local mock data.
 */
(function (global) {
  const defaults = {
    mode: "demo", // "mock" | "demo" | "live"
    sportsBaseUrl: "https://tipsaudit.com/api/v1",
    sportsScoresUrl: "https://asianscore.com/api/scores",
    casinoBaseUrl: "https://luelonplay.com/demo-api/v1",
    casinoExactplayCatalogUrl: "/data/exactplay-demo.json",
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
      ],
    },
  };

  const fromWindow =
    global.BETONA_API && typeof global.BETONA_API === "object" ? global.BETONA_API : {};

  global.BetonaApiConfig = Object.freeze({ ...defaults, ...fromWindow });
})(window);
