/**
 * Betona in-app notifications (toast + dialog) shared by player, Office, and Stories admin.
 * Replaces native alert()/confirm(). All text is set via textContent.
 * Theme via CSS custom properties (--bx-*); Office overrides them in office.css.
 */
(function (global) {
  const STYLE_ID = "bx-ui-style";
  const CSS = `
:root {
  --bx-surface: #1e231f;
  --bx-surface-2: #262c27;
  --bx-border: #34403a;
  --bx-text: #eef2ee;
  --bx-muted: #a3b0a5;
  --bx-accent: #3d5c42;
  --bx-accent-text: #f2f6f2;
  --bx-ok: #7fbf8a;
  --bx-err: #e08a80;
  --bx-info: #c9c48a;
  --bx-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  --bx-backdrop: rgba(6, 9, 7, 0.62);
  --bx-font: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
}
.bx-toasts {
  position: fixed; left: 0; right: 0; top: calc(10px + env(safe-area-inset-top, 0px));
  z-index: 200; display: grid; justify-items: center; gap: 8px; padding: 0 10px; pointer-events: none;
}
.bx-toast {
  pointer-events: auto; width: min(420px, 100%); display: grid; grid-template-columns: 4px 1fr auto;
  gap: 0 12px; align-items: start; background: var(--bx-surface); color: var(--bx-text);
  border: 1px solid var(--bx-border); border-radius: 12px; box-shadow: var(--bx-shadow);
  padding: 12px 12px 12px 0; font: 14px/1.35 var(--bx-font); overflow: hidden;
  transform: translateY(-8px); opacity: 0; transition: transform .2s ease, opacity .2s ease;
}
.bx-toast.in { transform: none; opacity: 1; }
.bx-toast-bar { align-self: stretch; border-radius: 0 4px 4px 0; background: var(--bx-info); }
.bx-toast.ok .bx-toast-bar { background: var(--bx-ok); }
.bx-toast.err .bx-toast-bar { background: var(--bx-err); }
.bx-toast-title { font-weight: 700; margin: 0 0 2px; }
.bx-toast-msg { color: var(--bx-muted); font-size: 13px; white-space: pre-line; }
.bx-toast-action { display: inline-block; margin-top: 8px; color: var(--bx-ok); font-weight: 700; font-size: 13px; text-decoration: none; background: none; border: 0; padding: 0; cursor: pointer; font-family: inherit; }
.bx-toast-close { border: 0; background: transparent; color: var(--bx-muted); font-size: 18px; line-height: 1; padding: 2px 4px; cursor: pointer; }
.bx-backdrop {
  position: fixed; inset: 0; z-index: 210; background: var(--bx-backdrop);
  display: grid; place-items: end center; padding: 12px; opacity: 0; transition: opacity .18s ease;
}
@media (min-width: 640px) { .bx-backdrop { place-items: center; } }
.bx-backdrop.in { opacity: 1; }
.bx-dialog {
  width: min(420px, 100%); background: var(--bx-surface); color: var(--bx-text);
  border: 1px solid var(--bx-border); border-radius: 16px; box-shadow: var(--bx-shadow);
  font: 14px/1.4 var(--bx-font); padding: 18px 16px calc(16px + env(safe-area-inset-bottom, 0px));
  transform: translateY(12px); transition: transform .2s ease;
}
.bx-backdrop.in .bx-dialog { transform: none; }
.bx-dialog-icon {
  width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center;
  margin: 0 auto 10px; font-size: 22px; font-weight: 800; background: var(--bx-surface-2); color: var(--bx-info);
}
.bx-dialog.ok .bx-dialog-icon { color: var(--bx-ok); }
.bx-dialog.err .bx-dialog-icon { color: var(--bx-err); }
.bx-dialog-title { margin: 0 0 4px; text-align: center; font-size: 17px; font-weight: 800; }
.bx-dialog-msg { margin: 0 0 12px; text-align: center; color: var(--bx-muted); font-size: 13px; white-space: pre-line; }
.bx-dialog-rows { display: grid; gap: 0; margin: 0 0 14px; background: var(--bx-surface-2); border: 1px solid var(--bx-border); border-radius: 10px; overflow: hidden; }
.bx-dialog-row { display: flex; justify-content: space-between; gap: 12px; padding: 9px 12px; font-size: 13px; }
.bx-dialog-row + .bx-dialog-row { border-top: 1px solid var(--bx-border); }
.bx-dialog-row span:first-child { color: var(--bx-muted); }
.bx-dialog-row span:last-child { font-weight: 700; text-align: right; }
.bx-dialog-actions { display: grid; gap: 8px; }
.bx-btn {
  min-height: 44px; border-radius: 10px; border: 1px solid var(--bx-border); background: transparent;
  color: var(--bx-text); font: 700 14px var(--bx-font); cursor: pointer; text-decoration: none;
  display: inline-flex; align-items: center; justify-content: center; padding: 0 14px;
}
.bx-btn.primary { background: var(--bx-accent); border-color: var(--bx-accent); color: var(--bx-accent-text); }
.bx-btn.danger { background: #7a3a33; border-color: #7a3a33; color: #fff; }
.bx-btn:focus-visible, .bx-toast-close:focus-visible, .bx-toast-action:focus-visible { outline: 2px solid var(--bx-ok); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .bx-toast, .bx-backdrop, .bx-dialog { transition: none; } }
`;

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.prepend(style);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function toastRegion() {
    let region = document.querySelector(".bx-toasts");
    if (!region) {
      region = el("div", "bx-toasts");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    return region;
  }

  const KIND_CLASS = { success: "ok", error: "err", info: "" };

  function toast(opts) {
    ensureStyle();
    const o = typeof opts === "string" ? { message: opts } : opts || {};
    const kind = o.kind || "info";
    const node = el("div", `bx-toast ${KIND_CLASS[kind] || ""}`.trim());
    node.setAttribute("role", kind === "error" ? "alert" : "status");
    node.dataset.kind = kind;
    node.appendChild(el("span", "bx-toast-bar"));
    const body = el("div");
    if (o.title) body.appendChild(el("p", "bx-toast-title", o.title));
    if (o.message) body.appendChild(el("div", "bx-toast-msg", o.message));
    if (o.action && o.action.label) {
      const a = o.action.href ? el("a", "bx-toast-action", o.action.label) : el("button", "bx-toast-action", o.action.label);
      if (o.action.href) a.href = o.action.href;
      else a.type = "button";
      if (typeof o.action.onClick === "function") a.addEventListener("click", o.action.onClick);
      body.appendChild(a);
    }
    node.appendChild(body);
    const close = el("button", "bx-toast-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Mbyll");
    node.appendChild(close);

    const region = toastRegion();
    region.appendChild(node);
    while (region.children.length > 3) region.firstElementChild.remove();
    requestAnimationFrame(() => node.classList.add("in"));

    let timer = null;
    const dismiss = () => {
      clearTimeout(timer);
      node.classList.remove("in");
      setTimeout(() => node.remove(), 220);
    };
    close.addEventListener("click", dismiss);
    const ms = o.timeout != null ? o.timeout : kind === "error" ? 6000 : 3800;
    if (ms > 0) timer = setTimeout(dismiss, ms);
    return { dismiss, node };
  }

  /**
   * Modal dialog. Resolves with the clicked action's `value` (or null on dismiss).
   * actions: [{ label, value, variant: "primary"|"danger"|"", href }]
   * rows: [[label, value], ...] for a compact summary table.
   */
  function dialog(opts) {
    ensureStyle();
    const o = opts || {};
    const kind = o.kind || "info";
    return new Promise((resolve) => {
      const previous = document.activeElement;
      const backdrop = el("div", "bx-backdrop");
      const box = el("div", `bx-dialog ${KIND_CLASS[kind] || ""}`.trim());
      box.setAttribute("role", kind === "error" ? "alertdialog" : "dialog");
      box.setAttribute("aria-modal", "true");
      const titleId = "bx-dlg-" + Date.now();
      box.setAttribute("aria-labelledby", titleId);

      const icon = el("div", "bx-dialog-icon", o.icon || (kind === "success" ? "✓" : kind === "error" ? "!" : "i"));
      icon.setAttribute("aria-hidden", "true");
      box.appendChild(icon);
      const title = el("h2", "bx-dialog-title", o.title || "");
      title.id = titleId;
      box.appendChild(title);
      if (o.message) box.appendChild(el("p", "bx-dialog-msg", o.message));
      if (Array.isArray(o.rows) && o.rows.length) {
        const rows = el("div", "bx-dialog-rows");
        o.rows.forEach(([k, v]) => {
          const row = el("div", "bx-dialog-row");
          row.appendChild(el("span", "", k));
          row.appendChild(el("span", "", v));
          rows.appendChild(row);
        });
        box.appendChild(rows);
      }
      const actions = el("div", "bx-dialog-actions");
      const list = Array.isArray(o.actions) && o.actions.length ? o.actions : [{ label: "OK", value: true, variant: "primary" }];
      let firstButton = null;
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        document.removeEventListener("keydown", onKey, true);
        backdrop.classList.remove("in");
        setTimeout(() => backdrop.remove(), 200);
        if (previous && typeof previous.focus === "function") {
          try { previous.focus(); } catch { /* element gone */ }
        }
        resolve(value);
      };
      list.forEach((a) => {
        const btn = a.href ? el("a", `bx-btn ${a.variant || ""}`.trim(), a.label) : el("button", `bx-btn ${a.variant || ""}`.trim(), a.label);
        if (a.href) btn.href = a.href;
        else btn.type = "button";
        if (a.testId) btn.dataset.testid = a.testId;
        btn.addEventListener("click", () => finish(a.value !== undefined ? a.value : a.label));
        actions.appendChild(btn);
        if (!firstButton) firstButton = btn;
      });
      box.appendChild(actions);
      backdrop.appendChild(box);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop && o.dismissible !== false) finish(null);
      });
      const onKey = (e) => {
        if (e.key === "Escape" && o.dismissible !== false) {
          e.preventDefault();
          finish(null);
        } else if (e.key === "Tab") {
          const focusables = [...box.querySelectorAll("button, a[href]")];
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => {
        backdrop.classList.add("in");
        if (firstButton) firstButton.focus();
      });
    });
  }

  function confirm(opts) {
    const o = typeof opts === "string" ? { message: opts } : opts || {};
    return dialog({
      kind: o.kind || "info",
      icon: o.icon || "?",
      title: o.title || "Konfirmo",
      message: o.message,
      rows: o.rows,
      actions: [
        { label: o.confirmLabel || "Po, vazhdo", value: true, variant: o.danger ? "danger" : "primary", testId: "confirm-yes" },
        { label: o.cancelLabel || "Anulo", value: false, testId: "confirm-no" },
      ],
    }).then((v) => v === true);
  }

  global.BetonaUI = { toast, dialog, confirm };
})(window);
