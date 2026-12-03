/* Betona colored icon set — filled/product style, consistent weight */
(function () {
  const PATHS = {
    spade: `
      <path fill="#d0d4da" d="M12 2.2C8.6 6.4 5.2 9.2 5.2 12.6c0 2.4 1.7 4.2 3.9 4.2 1 0 1.9-.4 2.5-1.1-.3 1.6-.9 2.9-2 4.1h5.8c-1.1-1.2-1.7-2.5-2-4.1.6.7 1.5 1.1 2.5 1.1 2.2 0 3.9-1.8 3.9-4.2 0-3.4-3.4-6.2-6.8-10.4z"/>`,
    diamond: `
      <path fill="#d0d4da" d="M12 2.4 19.8 12 12 21.6 4.2 12 12 2.4z"/>`,
    flag: `
      <path fill="#9aa3ad" d="M4 3h2.4v18H4V3z"/>
      <path fill="#f4f6f8" d="M6.4 4.2h5.8l1.2 2.1H21V13.8h-7.1l-1.2-2.1H6.4V4.2z"/>
      <g fill="#111">
        <rect x="7.2" y="5" width="2" height="2"/>
        <rect x="11.2" y="5" width="2" height="2"/>
        <rect x="15.2" y="5" width="2" height="2"/>
        <rect x="9.2" y="7" width="2" height="2"/>
        <rect x="13.2" y="7" width="2" height="2"/>
        <rect x="17.2" y="7" width="2" height="2"/>
        <rect x="7.2" y="9" width="2" height="2"/>
        <rect x="11.2" y="9" width="2" height="2"/>
        <rect x="15.2" y="9" width="2" height="2"/>
      </g>`,
    football: `
      <circle cx="12" cy="12" r="9.2" fill="#3b82f6"/>
      <circle cx="12" cy="12" r="9.2" fill="url(#fbGlow)" opacity=".35"/>
      <path fill="#f8fafc" d="M12 7.4l2.4 1.7-.9 2.9h-3l-.9-2.9L12 7.4z"/>
      <path fill="none" stroke="#e8eefc" stroke-width="1.2" d="M12 7.4 9.1 4.4M12 7.4l2.9-3M14.4 9.1l4.2-.5M9.6 9.1l-4.2-.5M13.5 12l2.5 3.5M10.5 12 8 15.5"/>
      <path fill="none" stroke="#dbe7ff" stroke-width="1.2" d="M8.2 16.4c1.2 1.4 2.5 2.4 3.8 3.2 1.3-.8 2.6-1.8 3.8-3.2"/>`,
    basket: `
      <circle cx="12" cy="12" r="9.2" fill="#f97316"/>
      <circle cx="12" cy="12" r="9.2" fill="url(#bbGlow)" opacity=".28"/>
      <path fill="none" stroke="#1f1208" stroke-width="1.35" d="M3 12h18M12 3v18M4.6 6.2c4.4 2.4 10.4 2.4 14.8 0M4.6 17.8c4.4-2.4 10.4-2.4 14.8 0"/>`,
    tennis: `
      <circle cx="12" cy="12" r="9.2" fill="#a3e635"/>
      <path fill="none" stroke="#3f6212" stroke-width="1.5" d="M5.2 5.4c3.4 2.2 5.3 5.2 5.3 9.1 0 1.5-.3 2.8-.8 4M18.8 5.4c-3.4 2.2-5.3 5.2-5.3 9.1 0 1.5.3 2.8.8 4"/>`,
    calendar: `
      <rect x="3.2" y="5.2" width="17.6" height="15.2" rx="2.2" fill="#5b8def"/>
      <rect x="3.2" y="5.2" width="17.6" height="4.2" rx="2.2" fill="#3b6fd8"/>
      <path stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M8 3.6v3.4M16 3.6v3.4"/>
      <rect x="7" y="12" width="2.2" height="2.2" rx=".4" fill="#fff"/>
      <rect x="10.9" y="12" width="2.2" height="2.2" rx=".4" fill="#fff"/>
      <rect x="14.8" y="12" width="2.2" height="2.2" rx=".4" fill="#fff"/>
      <rect x="7" y="15.6" width="2.2" height="2.2" rx=".4" fill="#dbe7ff"/>
      <rect x="10.9" y="15.6" width="2.2" height="2.2" rx=".4" fill="#dbe7ff"/>`,
    more: `
      <circle cx="12" cy="5.5" r="1.8" fill="#e8eaed"/>
      <circle cx="12" cy="12" r="1.8" fill="#e8eaed"/>
      <circle cx="12" cy="18.5" r="1.8" fill="#e8eaed"/>`,
    search: `
      <circle cx="11" cy="11" r="6.2" fill="none" stroke="#e8eaed" stroke-width="2"/>
      <path stroke="#e8eaed" stroke-width="2" stroke-linecap="round" d="m16.3 16.3 3.4 3.4"/>`,
    home: `
      <path fill="#9ad0a5" d="M4 11.2 12 4.4l8 6.8V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-8.8z"/>`,
    person: `
      <circle cx="12" cy="8" r="3.4" fill="#e8eaed"/>
      <path fill="#e8eaed" d="M5.2 19.6c1.1-3.4 3.4-5 6.8-5s5.7 1.6 6.8 5"/>`,
    bell: `
      <path fill="#8fb392" d="M6.4 16.6h11.2l-1.1-2.1V11a4.5 4.5 0 1 0-9 0v3.5l-1.1 2.1z"/>
      <path fill="#8fb392" d="M10.2 18.4a1.8 1.8 0 0 0 3.6 0"/>`,
    mail: `
      <rect x="3.2" y="6" width="17.6" height="12" rx="2" fill="#9aa7b5"/>
      <path fill="none" stroke="#1b1f24" stroke-width="1.4" d="m4.4 8.1 7.6 5.2 7.6-5.2"/>`,
    transfer: `
      <path fill="none" stroke="#9ad0a5" stroke-width="2" stroke-linecap="round" d="M4 8h13M14.2 5.2 17.8 8l-3.6 2.8M20 16H7M9.8 13.2 6.2 16l3.6 2.8"/>`,
    power: `
      <path fill="none" stroke="#e8a0a0" stroke-width="2" stroke-linecap="round" d="M12 3.4v7.8"/>
      <path fill="none" stroke="#e8a0a0" stroke-width="2" d="M7.1 6.5a7 7 0 1 0 9.8 0"/>`,
    live: `
      <circle cx="12" cy="12" r="8" fill="#c45a5a"/>
      <path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M12 8v4.2l2.4 2.2"/>`,
    chart: `
      <path stroke="#8fb392" stroke-width="2.2" stroke-linecap="round" d="M5 19V10M10 19V6M15 19v-7M20 19V8"/>`,
    ticket: `
      <path fill="#c9c48a" d="M4 8.4A2.4 2.4 0 0 0 6.4 6h11.2A2.4 2.4 0 0 1 20 8.4v1.1a1.5 1.5 0 0 0 0 2.9v1.2a1.5 1.5 0 0 0 0 2.9v1.1A2.4 2.4 0 0 1 17.6 20H6.4A2.4 2.4 0 0 0 4 17.6v-1.1a1.5 1.5 0 0 1 0-2.9v-1.2a1.5 1.5 0 0 1 0-2.9V8.4z"/>
      <path stroke="#2a2a2a" stroke-width="1.4" stroke-dasharray="2 2" d="M9 7.2v9.6"/>`,
    jackpot: `
      <path fill="#e8c547" d="M12 3.2 14.4 9h5.5l-4.4 3.4 1.7 5.3L12 14.8 6.8 17.7l1.7-5.3L4.1 9h5.5L12 3.2z"/>`,
    wallet: `
      <rect x="3.2" y="7" width="17.6" height="12" rx="2" fill="#c9c48a"/>
      <path fill="#8a8040" d="M3.2 10h17.6v2.2H3.2z"/>
      <rect x="15.4" y="13.4" width="3.4" height="2.2" rx=".5" fill="#5c5528"/>`,
    back: `
      <path fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M14.8 5.2 7.8 12l7 6.8"/>`,
    trophy: `
      <path fill="#e8c547" d="M8 4h8v3.2a4 4 0 0 1-8 0V4z"/>
      <path fill="#c9a63a" d="M10 14.8h4V17h-4zM9 19.4h6V21H9z"/>
      <path fill="none" stroke="#e8c547" stroke-width="1.8" d="M7.1 5.1H4.6v1.4A2.8 2.8 0 0 0 7.2 9.2M16.9 5.1h2.5v1.4a2.8 2.8 0 0 1-2.6 2.7"/>`,
    dog: `
      <path fill="#c4a484" d="M5.2 14.2c0-3 2-5.4 4.9-6.1L11 5.2l1.9 3c1.2.2 2.3.8 3.1 1.7L19 9.2v4.3c0 3.1-2.4 5.3-5.8 5.3H9.1c-2.2 0-3.9-1.8-3.9-4.6z"/>
      <circle cx="14.6" cy="12.5" r="1.1" fill="#2a2a2a"/>`,
    keno: `
      <rect x="4" y="4" width="16" height="16" rx="2.2" fill="#7aa2ff"/>
      <circle cx="9" cy="9" r="1.5" fill="#fff"/>
      <circle cx="15" cy="9" r="1.5" fill="#fff"/>
      <circle cx="9" cy="15" r="1.5" fill="#fff"/>
      <circle cx="15" cy="15" r="1.5" fill="#fff"/>`,
    bingo: `
      <rect x="4" y="4" width="16" height="16" rx="2.2" fill="#7dd3a0"/>
      <path stroke="#14532d" stroke-width="1.4" d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>`,
    menu: `
      <path stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"/>`,
  };

  const DEFS = `
    <defs>
      <radialGradient id="fbGlow" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="bbGlow" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
      </radialGradient>
    </defs>`;

  function svg(name, cls = "") {
    const body = PATHS[name];
    if (!body) return "";
    const needsDefs = name === "football" || name === "basket";
    return `<svg class="bi bi-color ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${needsDefs ? DEFS : ""}${body}</svg>`;
  }

  function mountAll(root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      const cls = el.getAttribute("data-icon-class") || "";
      el.innerHTML = svg(name, cls);
    });
  }

  const api = { svg, mountAll, PATHS };
  if (typeof window !== "undefined") window.BetonaIcons = api;
})();
