/**
 * Betona API config — no competitor hubs.
 * Set window.BETONA_API before app scripts, or edit defaults after you have contracts.
 */
(function (global) {
  const defaults = {
    mode: "mock", // "mock" | "live"
    sportsBaseUrl: "", // e.g. your licensed sports module origin
    casinoBaseUrl: "",
    virtualsBaseUrl: "",
    walletBaseUrl: "",
    // Optional SignalR / websocket hub for live odds — only after licence
    liveHubUrl: "",
  };

  const fromWindow =
    global.BETONA_API && typeof global.BETONA_API === "object" ? global.BETONA_API : {};

  global.BetonaApiConfig = Object.freeze({ ...defaults, ...fromWindow });
})(window);
