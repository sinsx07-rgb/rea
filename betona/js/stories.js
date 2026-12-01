/* Betona Stories — overlapping circles + Instagram-like viewer; data from local admin store */
const BetonaStories = (() => {
  const KEY = "betona.stories";

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(value) {
    const s = String(value ?? "").trim();
    if (!s) return "";
    if (/^(https?:|data:image\/|\/|\.\/|[a-z0-9_\-]+\.html)/i.test(s) && !/^javascript:/i.test(s)) return s;
    return "";
  }

  const DEFAULTS = [
    {
      id: "s1",
      title: "Promo Live",
      active: true,
      order: 1,
      circle: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4a7a52"/><stop offset="1" stop-color="#2a3d2e"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><text x="40" y="46" text-anchor="middle" fill="#fff" font-size="14" font-family="sans-serif">LIVE</text></svg>`),
      slides: [
        {
          image: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280"><rect width="720" height="1280" fill="#1b241c"/><text x="360" y="600" text-anchor="middle" fill="#c9c48a" font-size="42" font-family="sans-serif">Bastet Live</text><text x="360" y="660" text-anchor="middle" fill="#ddd" font-size="22" font-family="sans-serif">Ndeshjet në kohë reale</text></svg>`),
          caption: "Bastet Live — ndjek ndeshjet në kohë reale",
          link: "live.html",
          duration: 4,
        },
      ],
    },
    {
      id: "s2",
      title: "Casino",
      active: true,
      order: 2,
      circle: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#3a2a45"/><text x="40" y="46" text-anchor="middle" fill="#e0c56a" font-size="13" font-family="sans-serif">CASINO</text></svg>`),
      slides: [
        {
          image: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280"><rect width="720" height="1280" fill="#241828"/><text x="360" y="600" text-anchor="middle" fill="#e0c56a" font-size="42" font-family="sans-serif">Casino</text><text x="360" y="660" text-anchor="middle" fill="#ddd" font-size="22" font-family="sans-serif">Slotet e reja të javës</text></svg>`),
          caption: "Provo slotet e reja",
          link: "casino.html",
          duration: 4,
        },
      ],
    },
    {
      id: "s3",
      title: "Jackpot",
      active: true,
      order: 3,
      circle: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#4a3a20"/><text x="40" y="46" text-anchor="middle" fill="#ffe08a" font-size="12" font-family="sans-serif">JP</text></svg>`),
      slides: [
        {
          image: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280"><rect width="720" height="1280" fill="#2a2418"/><text x="360" y="600" text-anchor="middle" fill="#ffe08a" font-size="40" font-family="sans-serif">Jackpot</text><text x="360" y="660" text-anchor="middle" fill="#ddd" font-size="22" font-family="sans-serif">Shiko rezultatet</text></svg>`),
          caption: "Rezultatet e jackpoteve",
          link: "jackpots.html",
          duration: 4,
        },
      ],
    },
  ];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        localStorage.setItem(KEY, JSON.stringify(DEFAULTS));
        return structuredClone(DEFAULTS);
      }
      return JSON.parse(raw);
    } catch {
      return structuredClone(DEFAULTS);
    }
  }

  function save(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function activeStories() {
    return load()
      .filter((s) => s.active && s.slides?.length)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function renderCircles(mount) {
    if (!mount) return;
    const stories = activeStories();
    if (!stories.length) {
      mount.hidden = true;
      mount.innerHTML = "";
      return;
    }
    mount.hidden = false;
    mount.innerHTML = stories
      .map(
        (s, i) => `
      <button type="button" class="story-circle" data-story-open="${escapeHtml(s.id)}" style="z-index:${stories.length - i}" aria-label="${escapeHtml(s.title)}">
        <img src="${escapeHtml(safeUrl(s.circle))}" alt="" />
      </button>`
      )
      .join("");
    mount.querySelectorAll("[data-story-open]").forEach((btn) => {
      btn.addEventListener("click", () => openViewer(btn.getAttribute("data-story-open")));
    });
  }

  let timer = null;
  let state = { storyIdx: 0, slideIdx: 0, stories: [] };

  function clearTimer() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function ensureViewer() {
    let el = document.querySelector("[data-story-viewer]");
    if (el) return el;
    el = document.createElement("div");
    el.className = "story-viewer";
    el.setAttribute("data-story-viewer", "");
    el.hidden = true;
    el.innerHTML = `
      <div class="story-viewer-inner">
        <div class="story-progress" data-story-progress></div>
        <div class="story-top">
          <strong data-story-title></strong>
          <button type="button" class="story-close" data-story-close aria-label="Mbyll">✕</button>
        </div>
        <img class="story-img" data-story-img alt="" />
        <p class="story-caption" data-story-caption></p>
        <a class="story-cta" data-story-cta hidden>Shiko</a>
        <button type="button" class="story-hit left" data-story-prev aria-label="Previous"></button>
        <button type="button" class="story-hit right" data-story-next aria-label="Next"></button>
      </div>`;
    document.body.appendChild(el);
    el.querySelector("[data-story-close]")?.addEventListener("click", closeViewer);
    el.querySelector("[data-story-prev]")?.addEventListener("click", () => step(-1));
    el.querySelector("[data-story-next]")?.addEventListener("click", () => step(1));
    return el;
  }

  function openViewer(startId) {
    const stories = activeStories();
    if (!stories.length) return;
    state.stories = stories;
    state.storyIdx = Math.max(0, stories.findIndex((s) => s.id === startId));
    state.slideIdx = 0;
    const viewer = ensureViewer();
    viewer.hidden = false;
    paintSlide();
  }

  function closeViewer() {
    clearTimer();
    const viewer = document.querySelector("[data-story-viewer]");
    if (viewer) viewer.hidden = true;
  }

  function paintSlide() {
    clearTimer();
    const story = state.stories[state.storyIdx];
    const slide = story?.slides?.[state.slideIdx];
    const viewer = ensureViewer();
    if (!story || !slide) {
      closeViewer();
      return;
    }
    viewer.querySelector("[data-story-title]").textContent = story.title;
    viewer.querySelector("[data-story-img]").src = safeUrl(slide.image);
    viewer.querySelector("[data-story-caption]").textContent = slide.caption || "";
    const cta = viewer.querySelector("[data-story-cta]");
    const link = safeUrl(slide.link);
    if (link) {
      cta.hidden = false;
      cta.href = link;
      cta.textContent = "Shiko";
    } else {
      cta.hidden = true;
      cta.removeAttribute("href");
    }
    const prog = viewer.querySelector("[data-story-progress]");
    prog.innerHTML = story.slides
      .map((_, i) => `<span class="${i < state.slideIdx ? "done" : i === state.slideIdx ? "active" : ""}"><i></i></span>`)
      .join("");
    const dur = Math.max(2, Number(slide.duration) || 4) * 1000;
    const activeBar = prog.querySelector("span.active i");
    if (activeBar) {
      activeBar.style.animation = `storyFill ${dur}ms linear forwards`;
    }
    timer = setTimeout(() => step(1), dur);
  }

  function step(dir) {
    const story = state.stories[state.storyIdx];
    if (!story) return closeViewer();
    const nextSlide = state.slideIdx + dir;
    if (nextSlide >= 0 && nextSlide < story.slides.length) {
      state.slideIdx = nextSlide;
      return paintSlide();
    }
    const nextStory = state.storyIdx + dir;
    if (nextStory >= 0 && nextStory < state.stories.length) {
      state.storyIdx = nextStory;
      state.slideIdx = dir > 0 ? 0 : state.stories[nextStory].slides.length - 1;
      return paintSlide();
    }
    closeViewer();
  }

  const api = { load, save, activeStories, renderCircles, openViewer, DEFAULTS, KEY };
  if (typeof window !== "undefined") window.BetonaStories = api;
  return api;
})();
