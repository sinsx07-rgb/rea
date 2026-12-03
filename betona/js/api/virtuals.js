/**
 * Virtuals adapter — still mock-only (no free public race API wired yet).
 */
(function (global) {
  const cfg = () => global.BetonaApiConfig || { mode: "mock" };

  async function listEvents() {
    if (cfg().mode === "mock" || !cfg().virtualsBaseUrl) {
      return { mode: "mock", events: null, note: "Virtuals stay on local mock HTML" };
    }
    throw new Error("BetonaVirtualsApi.listEvents: live adapter not configured");
  }

  global.BetonaVirtualsApi = { listEvents };
})(window);
