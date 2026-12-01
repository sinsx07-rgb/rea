(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };

  async function listEvents() {
    if (cfg().mode !== "live" || !cfg().virtualsBaseUrl) {
      return { mode: "mock", events: null };
    }
    throw new Error("BetonaVirtualsApi.listEvents: live adapter not configured");
  }

  global.BetonaVirtualsApi = { listEvents };
})(window);
