/* Betona Live Office — SPA shell + modules */
window.OfficeApp = (() => {
  const routes = {
    home: { title: "Kryesore", render: pageHome },
    "admin-users": { title: "Admin Përdorues", render: pageUsers },
    "admin-players": { title: "Admin Lojtarët", render: pagePlayers },
    "admin-payments": { title: "Financa · Pagesat", render: pagePayments },
    "admin-finance-reports": { title: "Financa · Raporte", render: pageFinanceReports },
    "admin-branches": { title: "Partnerët · Degët", render: pageBranches },
    "admin-partner-reports": { title: "Partnerët · Raporte", render: pagePartnerReports },
    "admin-logs-users": { title: "Siguria · Përdorues Logs", render: () => pageLogs("user") },
    "admin-logs-players": { title: "Siguria · Lojtarë Logs", render: () => pageLogs("player") },
    "sports-home": { title: "Sistemi i Basteve", render: () => pageModuleHome("sports") },
    "sports-turnover": { title: "Raport Xhiro · Sport", render: () => pageTurnover("sports") },
    "sports-tickets": { title: "Raport Biletash · Sport", render: () => pageTickets("sports") },
    "virtuals-home": { title: "Lojra Virtuale", render: () => pageModuleHome("virtuals") },
    "virtuals-turnover": { title: "Raport Xhiro · Virtuale", render: () => pageTurnover("virtuals") },
    "virtuals-tickets": { title: "Raport Biletash · Virtuale", render: () => pageTickets("virtuals") },
    "poker-home": { title: "Poker", render: () => pageModuleHome("poker") },
    "poker-turnover": { title: "Raport Xhiro · Poker", render: () => pageTurnover("poker") },
    "poker-tx": { title: "Transaksione · Poker", render: pagePokerTx },
    "poker-hands": { title: "Historiku i Duarve", render: pagePokerHands },
    "casino-home": { title: "Kazino", render: () => pageModuleHome("casino") },
    "casino-turnover": { title: "Raport Xhiro · Kazino", render: () => pageTurnover("casino") },
    "casino-tx": { title: "Transaksione · Kazino", render: pageCasinoTx },
    "casino-history": { title: "Historiku Lojrash · Kazino", render: pageCasinoHistory },
    "crypto-home": { title: "Kripto", render: pageCrypto },
    "crypto-tx": { title: "Kripto · Transaksione", render: pageCryptoTx },
    "support-tickets": { title: "Ticket Support B2B", render: pageSupport },
    "support-help": { title: "Ndihmë", render: pageHelp },
    "stories": { title: "Stories / Reklama", render: pageStories },
    "toptech": { title: "TopTech · Historiku", render: pageToptech },
  };

  function $(sel, root = document) { return root.querySelector(sel); }
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function money(n) {
    return Number(n || 0).toFixed(2);
  }

  function fmtTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString("sq-AL", { hour12: false });
    } catch { return iso; }
  }

  function table(headers, rowsHtml) {
    if (!rowsHtml) {
      return `<div class="empty">Nuk Ka të Dhëna në Tabelë</div>`;
    }
    return `<div class="table-wrap"><table class="data"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
  }

  function filterBar(extra = "") {
    return `
      <div class="filters">
        <label>Dega<select><option>Të gjitha</option><option>Tirana</option><option>Durres</option></select></label>
        <label>Nga<input type="date" /></label>
        <label>Deri<input type="date" /></label>
        ${extra}
        <button type="button" class="btn sm">Shfaq</button>
        <button type="button" class="btn sm ghost">CSV</button>
        <button type="button" class="btn sm ghost">Printo</button>
      </div>`;
  }

  function feedsCard() {
    const feeds = OfficeStore.load().feeds;
    return `
      <div class="card">
        <div class="card-h">Feeds</div>
        <div class="card-b">
          <div class="feed-list">
            ${feeds.map((f) => `<div class="feed-item"><div class="t">${escapeHtml(f.time)}</div>${escapeHtml(f.text)}</div>`).join("") || `<div class="empty">Nuk ka feeds</div>`}
          </div>
        </div>
      </div>`;
  }

  function pageHome() {
    const st = OfficeStore.stats();
    const logs = OfficeStore.load().logs.slice(0, 8);
    return `
      <div class="crumb">Home › Kryesore</div>
      <h1 class="page-title">Kryesore</h1>
      <div class="tiles">
        <div class="tile red"><div class="lbl">Players → Total/Active/Online</div><div class="val">${st.playersTotal}/${st.playersActive}/${st.playersOnline}</div><a class="more" href="#admin-players">MË SHUMË</a></div>
        <div class="tile blue"><div class="lbl">Tickets/Bets/Spins</div><div class="val">${st.tickets}/${st.bets}/${st.spins}</div><a class="more" href="#sports-tickets">MË SHUMË</a></div>
        <div class="tile green"><div class="lbl">Hyrje/Dalje $</div><div class="val">${money(st.inflow)} / ${money(st.outflow)}</div><a class="more" href="#admin-finance-reports">MË SHUMË</a></div>
        <div class="tile purple"><div class="lbl">Jackpots Tot</div><div class="val">${money(st.jackpots)}</div><a class="more" href="#stories">MË SHUMË</a></div>
      </div>
      <div class="grid-2">
        ${feedsCard()}
        <div class="card">
          <div class="card-h">Ticket Feeds</div>
          <div class="card-b">
            ${table(["Bileta", "Lojtari", "Status"], OfficeStore.load().tickets.slice(0, 5).map((t) =>
              `<tr><td>${escapeHtml(t.ticket)}</td><td>${escapeHtml(t.player)}</td><td><span class="badge ${t.status === "Fituese" ? "ok" : t.status === "Aktive" ? "warn" : ""}">${escapeHtml(t.status)}</span></td></tr>`
            ).join(""))}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="tabs" data-tabs>
          <button type="button" class="active" data-tab="credit">Historik Crediti</button>
          <button type="button" data-tab="login">Hyrje në sistem</button>
          <button type="button" data-tab="act">Aktivitetet e mia</button>
        </div>
        <div class="card-b" data-tab-panels>
          <div data-panel="credit">
            ${table(["Data", "Nr", "Depozitim", "Tërheqje", "Diferenca"], OfficeStore.load().payments.length
              ? OfficeStore.load().payments.map((p) => `<tr><td>${p.time}</td><td>${escapeHtml(p.id)}</td><td>${p.type === "Depozitim" ? money(p.amount) : "0.00"}</td><td>${p.type === "Tërheqje" ? money(p.amount) : "0.00"}</td><td>${money(p.amount)}</td></tr>`).join("")
              : "")}
          </div>
          <div data-panel="login" hidden>
            ${table(["Data", "Përdoruesi", "IP", "Veprimi"], logs.filter((l) => l.type === "LOGIN").map((l) =>
              `<tr><td>${fmtTime(l.time)}</td><td>${escapeHtml(l.who)}</td><td>${escapeHtml(l.ip)}</td><td>${escapeHtml(l.action)}</td></tr>`
            ).join(""))}
          </div>
          <div data-panel="act" hidden>
            ${table(["Data", "Përdoruesi", "Tipi", "Detaje"], logs.map((l) =>
              `<tr><td>${fmtTime(l.time)}</td><td>${escapeHtml(l.who)}</td><td>${escapeHtml(l.type)}</td><td>${escapeHtml(l.detail)}</td></tr>`
            ).join(""))}
          </div>
        </div>
      </div>`;
  }

  function pageUsers() {
    const users = OfficeStore.load().users;
    return `
      <h1 class="page-title">Admin Përdorues</h1>
      <div class="card">
        <div class="tabs"><button class="active" type="button">Administrimi i Përdoruesve</button><button type="button">Juridiksionet</button></div>
        <div class="card-b">
          ${table(["Përdorues", "Emri", "Email", "Roli", "Status"], users.map((u) =>
            `<tr><td>${escapeHtml(u.username)}</td><td>${escapeHtml(u.name)} ${escapeHtml(u.surname)}</td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.role)}</td><td>${u.active ? "Aktiv" : "Jo"}</td></tr>`
          ).join(""))}
          <h3 style="margin:16px 0 8px;font-size:14px">Shto / Ndrysho</h3>
          <form class="form-grid" data-user-form>
            <label>Përdoruesi<input name="username" required /></label>
            <label>Email<input name="email" type="email" /></label>
            <label>Emri<input name="name" /></label>
            <label>Mbiemri<input name="surname" /></label>
            <label>Roli<select name="role"><option>Manager</option><option>Admin</option><option>Cashier</option></select></label>
            <label>Faqja e Parë<select name="home"><option>Kryesore</option><option>Sistemi i Basteve</option></select></label>
            <div class="full"><button class="btn" type="submit">Ruaj Ndryshimet</button></div>
          </form>
        </div>
      </div>`;
  }

  function pagePlayers() {
    if (window.BetonaDemo?.syncOfficePlayers) {
      window.BetonaDemo.syncOfficePlayers(window.BetonaDemo.load());
    }
    const demo = window.BetonaDemo?.listAccounts?.() || [];
    const players = demo.length
      ? demo.map((a) => ({
          username: a.username,
          name: a.name,
          surname: a.surname,
          branch: a.branch,
          credit: a.balance,
          currency: a.currency || "EUR",
          status: a.status,
          lastLogin: a.lastLogin,
        }))
      : OfficeStore.load().players;
    return `
      <h1 class="page-title">Admin Lojtarët</h1>
      <div class="card">
        <div class="tabs"><button class="active" type="button">Administrimi i Lojtarëve</button><button type="button">Veprime në Masë</button></div>
        <div class="card-b">
          ${table(["Lojtari", "Emri", "Dega", "Krediti", "Status", "Logini Fundit"], players.map((p) =>
            `<tr><td>${escapeHtml(p.username)}</td><td>${escapeHtml(p.name)} ${escapeHtml(p.surname)}</td><td>${escapeHtml(p.branch)}</td><td>${money(p.credit)} ${escapeHtml(p.currency)}</td><td>${escapeHtml(p.status)}</td><td>${escapeHtml(p.lastLogin)}</td></tr>`
          ).join(""))}
          <h3 style="margin:16px 0 8px;font-size:14px">Shto Lojtar</h3>
          <form class="form-grid" data-player-form>
            <label>Dega<select name="branch"><option>Tirana</option><option>Durres</option></select></label>
            <label>Lojtari<input name="username" required /></label>
            <label>Emri<input name="name" /></label>
            <label>Mbiemri<input name="surname" /></label>
            <label>Krediti<input name="credit" type="number" step="0.01" value="0" /></label>
            <label>Status<select name="status"><option>Aktiv</option><option>Jo Aktiv</option></select></label>
            <div class="full"><button class="btn" type="submit">Ruaj Ndryshimet</button></div>
          </form>
        </div>
      </div>`;
  }

  function pagePayments() {
    const players = (window.BetonaDemo?.listAccounts?.() || OfficeStore.load().players).map((p) => ({
      username: p.username,
      credit: p.balance != null ? p.balance : p.credit,
    }));
    const payments = OfficeStore.load().payments || [];
    return `
      <h1 class="page-title">Pagesat</h1>
      <div class="card">
        <div class="tabs"><button class="active" type="button">Pagesat</button><button type="button">Cashier</button></div>
        <div class="card-b">
          <form class="form-grid" data-pay-form>
            <label>Dega<select name="branch"><option>Tirana</option><option>Durres</option></select></label>
            <label>Lojtari<input name="player" list="playerList" required maxlength="32" /></label>
            <label>Veprimi<select name="type"><option>Depozitim</option><option>Tërheqje</option></select></label>
            <label>Shuma<input name="amount" type="number" step="0.01" min="0.01" required /></label>
            <label class="full">Përshkrimi<input name="note" maxlength="200" /></label>
            <div class="full"><button class="btn" type="submit">Kryej Transaksionin</button></div>
          </form>
          <datalist id="playerList">${players.map((p) => `<option value="${escapeHtml(p.username)}">`).join("")}</datalist>
          <p style="font-size:12px;color:#8a9a8a;margin:8px 0 0">Bilancet ndahen me player front (i njëjti browser). Lojtarë: ${players.map((p) => `${escapeHtml(p.username)} ${money(p.credit)}`).join(" · ") || "—"}</p>
          <h3 style="margin:16px 0 8px;font-size:14px">Historiku</h3>
          ${table(["Data", "Dega", "Lojtari", "Veprimi", "Shuma", "Përshkrimi"], payments.map((p) =>
            `<tr><td>${escapeHtml(p.time)}</td><td>${escapeHtml(p.branch)}</td><td>${escapeHtml(p.player)}</td><td>${escapeHtml(p.type)}</td><td>${money(p.amount)}</td><td>${escapeHtml(p.note || "")}</td></tr>`
          ).join(""))}
        </div>
      </div>`;
  }

  function pageFinanceReports() {
    const rows = OfficeStore.load().payments.map((p) =>
      `<tr><td>${escapeHtml(p.time)}</td><td>manager</td><td>${escapeHtml(p.branch)}</td><td>${escapeHtml(p.player)}</td><td>Office</td><td>${escapeHtml(p.type)}</td><td>EUR</td><td>${money(p.amount)}</td><td>OK</td><td>${escapeHtml(p.note || "")}</td></tr>`
    ).join("");
    return `
      <h1 class="page-title">Financa · Raporte</h1>
      <div class="card"><div class="card-b">
        ${filterBar(`<label>Portali<select><option>Office</option></select></label>`)}
        ${table(["Data", "Përdoruesi", "Dega", "Lojtari", "Portali", "Veprimi", "Valuta", "Shuma", "Gjendja", "Përshkrimi"], rows)}
      </div></div>`;
  }

  function pageBranches() {
    return `
      <h1 class="page-title">Degët</h1>
      <div class="card"><div class="card-b">
        ${table(["Dega", "Kompania", "Valuta", "Limiti Lojtarë", "Limiti Pagesë", "Aktive"], OfficeStore.load().branches.map((b) =>
          `<tr><td>${escapeHtml(b.name)}</td><td>${escapeHtml(b.company)}</td><td>${escapeHtml(b.currency)}</td><td>${b.playerLimit}</td><td>${b.payLimit}</td><td>${b.active ? "Po" : "Jo"}</td></tr>`
        ).join(""))}
        <h3 style="margin:16px 0 8px;font-size:14px">Shto Degë</h3>
        <form class="form-grid" data-branch-form>
          <label>Dega<input name="name" required /></label>
          <label>Kompania<input name="company" value="Betona SHPK" /></label>
          <label>Valuta<select name="currency"><option>EUR</option><option>USD</option></select></label>
          <label>Limiti Lojtarë<input name="playerLimit" type="number" value="100" /></label>
          <label>Limiti Pagesë<input name="payLimit" type="number" value="1000" /></label>
          <div class="full"><button class="btn" type="submit">Ruaj</button></div>
        </form>
      </div></div>`;
  }

  function pagePartnerReports() {
    return `
      <h1 class="page-title">Partnerët · Raporte</h1>
      <div class="card"><div class="card-b">
        ${filterBar()}
        ${table(["Dega", "LojtarID", "Lojtari", "Krediti", "Valuta", "Regjistrimi", "Status"], OfficeStore.load().players.map((p) =>
          `<tr><td>${escapeHtml(p.branch)}</td><td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.username)}</td><td>${money(p.credit)}</td><td>${escapeHtml(p.currency)}</td><td>${escapeHtml(p.registered)}</td><td>${escapeHtml(p.status)}</td></tr>`
        ).join(""))}
      </div></div>`;
  }

  function pageLogs(kind) {
    const logs = OfficeStore.load().logs.filter((l) => kind === "user" ? l.type === "LOGIN" || l.who === "manager" || l.who === "admin" : true);
    return `
      <h1 class="page-title">${kind === "user" ? "Përdorues Logs" : "Lojtarë Logs"}</h1>
      <div class="card"><div class="card-b">
        ${filterBar()}
        ${table(["Përdoruesi", "IP", "Tipi Cmd", "Veprimi", "Data", "Detaje"], logs.map((l) =>
          `<tr><td>${escapeHtml(l.who)}</td><td>${escapeHtml(l.ip)}</td><td>${escapeHtml(l.type)}</td><td>${escapeHtml(l.action)}</td><td>${fmtTime(l.time)}</td><td>${escapeHtml(l.detail)}</td></tr>`
        ).join(""))}
      </div></div>`;
  }

  function pageModuleHome(mod) {
    const st = OfficeStore.stats();
    const titles = { sports: "Sistemi i Basteve", virtuals: "Lojra Virtuale", poker: "Poker", casino: "Kazino" };
    let tiles = "";
    if (mod === "sports") {
      tiles = `
        <div class="tile dark"><div class="lbl">Bet Hapur</div><div class="val">${OfficeStore.load().tickets.filter((t) => t.status === "Aktive").length}</div></div>
        <div class="tile blue"><div class="lbl">Bet Mbyllur</div><div class="val">${OfficeStore.load().tickets.filter((t) => t.status !== "Aktive").length}</div></div>
        <div class="tile red"><div class="lbl">Totali/Aktiv/Online</div><div class="val">${st.playersTotal}/${st.playersActive}/${st.playersOnline}</div></div>
        <div class="tile green"><div class="lbl">Hyrje/Dalje</div><div class="val">${money(st.inflow)}/${money(st.outflow)}</div></div>`;
    } else if (mod === "virtuals") {
      tiles = `
        <div class="tile purple"><div class="lbl">Blitz Jackpot</div><div class="val">120.00</div></div>
        <div class="tile blue"><div class="lbl">Mega Jackpot</div><div class="val">940.00</div></div>
        <div class="tile red"><div class="lbl">Players T/A/O</div><div class="val">${st.playersTotal}/${st.playersActive}/${st.playersOnline}</div></div>
        <div class="tile green"><div class="lbl">Hyrje/Dalje</div><div class="val">${money(st.inflow)}/${money(st.outflow)}</div></div>`;
    } else if (mod === "poker") {
      const rake = OfficeStore.load().pokerHands.reduce((a, h) => a + h.rake, 0);
      tiles = `
        <div class="tile red"><div class="lbl">Totali/Aktiv/Online</div><div class="val">${st.playersTotal}/${st.playersActive}/${st.playersOnline}</div></div>
        <div class="tile blue"><div class="lbl">Tavolina Aktive</div><div class="val">1</div></div>
        <div class="tile green"><div class="lbl">Luajtur / Rake</div><div class="val">${money(20)} / ${money(rake)}</div></div>
        <div class="tile purple"><div class="lbl">DayWin</div><div class="val">${money(-12)}</div></div>`;
    } else {
      tiles = `
        <div class="tile red"><div class="lbl">Players T/A/O</div><div class="val">${st.playersTotal}/${st.playersActive}/${st.playersOnline}</div></div>
        <div class="tile blue"><div class="lbl">Total Bet/Won</div><div class="val">${money(st.spins)} / ${money(OfficeStore.load().casinoSpins.reduce((a, c) => a + c.won, 0))}</div></div>
        <div class="tile green"><div class="lbl">JackPot Now</div><div class="val">320 / 1200 / 12400</div></div>
        <div class="tile purple"><div class="lbl">JackPot Won</div><div class="val">0 / 0 / 0</div></div>`;
    }
    const tickets = OfficeStore.load().tickets.filter((t) => (mod === "sports" ? t.module === "sports" : mod === "virtuals" ? t.module === "virtuals" : true));
    return `
      <h1 class="page-title">${titles[mod]}</h1>
      <div class="tiles">${tiles}</div>
      <div class="grid-2">
        ${feedsCard()}
        <div class="card">
          <div class="card-h">Historiku i basteve</div>
          <div class="card-b">
            ${table(["Data", "Luajtur", "Fituar", "Diferenca"], tickets.map((t) =>
              `<tr><td>${escapeHtml(t.time)}</td><td>${money(t.played)}</td><td>${money(t.won)}</td><td>${money(t.won - t.played)}</td></tr>`
            ).join(""))}
          </div>
        </div>
      </div>`;
  }

  function pageTurnover(mod) {
    const players = OfficeStore.load().players;
    const rows = players.map((p) => {
      const tix = OfficeStore.load().tickets.filter((t) => t.player === p.username && (mod === "sports" || mod === "virtuals" ? t.module === mod || mod === "sports" && t.module !== "virtuals" : true));
      const played = tix.reduce((a, t) => a + t.played, 0);
      const won = tix.reduce((a, t) => a + t.won, 0);
      return `<tr><td>${escapeHtml(p.branch)}</td><td>${escapeHtml(p.username)}</td><td>${tix.length}</td><td>${tix.reduce((a, t) => a + t.bets, 0)}</td><td>EUR</td><td>${money(played)}</td><td>${money(won)}</td><td>0.00</td><td>0.00</td><td>${money(won - played)}</td><td>—</td><td>On</td></tr>`;
    }).join("");
    return `
      <h1 class="page-title">Raport Xhiro</h1>
      <div class="card"><div class="card-b">
        ${filterBar(`<label><input type="checkbox" /> Vetëm lojtarë që luajnë</label>`)}
        ${table(["Dega", "Lojtari", "Bileta", "Baste", "Valuta", "Hyrje", "Dalje", "Jackpot", "Bonus", "Diferenca", "Perqindja", "On"], rows)}
      </div></div>`;
  }

  function pageTickets(mod) {
    const demoTickets = window.BetonaDemo?.listTickets?.({}) || [];
    const officeTickets = OfficeStore.load().tickets || [];
    // Prefer shared backend tickets; merge unique office samples
    const byKey = new Map();
    demoTickets.forEach((t) => byKey.set(t.ticket || t.id, {
      id: t.id,
      branch: t.branch,
      player: t.player,
      ticket: t.ticket,
      bets: t.bets,
      played: t.stake ?? t.played,
      won: t.won,
      status: t.status,
      time: t.timeDisplay || t.time,
      module: t.module || "sports",
      live: true,
    }));
    officeTickets.forEach((t) => {
      if (!byKey.has(t.ticket)) byKey.set(t.ticket, { ...t, live: false });
    });
    const list = [...byKey.values()].filter((t) =>
      mod === "virtuals" ? t.module === "virtuals" : t.module === "sports" || !t.module || mod === "sports"
    );
    const rows = list.map((t) => {
      const actions = t.status === "Aktive" && t.live
        ? `<div class="row-actions">
            <button type="button" class="btn sm" data-settle="${escapeHtml(t.id)}" data-outcome="win">Fitim</button>
            <button type="button" class="btn sm ghost" data-settle="${escapeHtml(t.id)}" data-outcome="lose">Humbje</button>
            <button type="button" class="btn sm ghost" data-settle="${escapeHtml(t.id)}" data-outcome="void">Anulo</button>
          </div>`
        : "—";
      return `<tr>
        <td>${escapeHtml(t.branch)}</td>
        <td>${escapeHtml(t.player)}</td>
        <td>${escapeHtml(t.ticket)}</td>
        <td>${Number(t.bets || 0)}</td>
        <td>${money(t.played)}</td>
        <td>${money(t.won)}</td>
        <td>0.00</td>
        <td>${escapeHtml(t.time)}</td>
        <td><span class="badge ${t.status === "Fituese" ? "ok" : t.status === "Aktive" ? "warn" : ""}">${escapeHtml(t.status)}</span></td>
        <td>${actions}</td>
      </tr>`;
    }).join("");
    return `
      <h1 class="page-title">Raport Biletash</h1>
      <div class="card"><div class="card-b">
        ${filterBar(`<label>Gjendja<select><option>Të gjitha</option><option>Aktive</option><option>Fituese</option><option>Humbur</option><option>Anuluar</option></select></label>`)}
        <p style="font-size:12px;color:#8a9a8a;margin:0 0 10px">Settle / void updates the shared player balance in this browser.</p>
        ${table(["Dega", "Lojtari", "Nr.Bilete", "Nr.Bastesh", "Luajtur", "Fituar", "Bonus", "Koha", "Gjendja", "Veprime"], rows)}
      </div></div>`;
  }

  function pagePokerTx() {
    return `<h1 class="page-title">Poker · Transaksione</h1><div class="card"><div class="card-b">${filterBar()}${table(["Data", "Lojtari", "Tipi", "Shuma"], `<tr><td>2026-03-01</td><td>mysafir</td><td>Buy-in</td><td>20.00</td></tr>`)}</div></div>`;
  }
  function pagePokerHands() {
    return `<h1 class="page-title">Historiku i Duarve</h1><div class="card"><div class="card-b">${filterBar()}${table(["Data", "Lojtari", "Tavolina", "Luajtur", "Fituar", "Rake"], OfficeStore.load().pokerHands.map((h) =>
      `<tr><td>${escapeHtml(h.time)}</td><td>${escapeHtml(h.player)}</td><td>${escapeHtml(h.table)}</td><td>${money(h.played)}</td><td>${money(h.won)}</td><td>${money(h.rake)}</td></tr>`
    ).join(""))}</div></div>`;
  }
  function pageCasinoTx() {
    return `<h1 class="page-title">Kazino · Transaksione</h1><div class="card"><div class="card-b">${filterBar()}${table(["Data", "Lojtari", "Loja", "Bet", "Won"], OfficeStore.load().casinoSpins.map((c) =>
      `<tr><td>${escapeHtml(c.time)}</td><td>${escapeHtml(c.player)}</td><td>${escapeHtml(c.game)}</td><td>${money(c.bet)}</td><td>${money(c.won)}</td></tr>`
    ).join(""))}</div></div>`;
  }
  function pageCasinoHistory() {
    return pageCasinoTx().replace("Transaksione", "Historiku Lojrash");
  }

  function pageCrypto() {
    const tx = OfficeStore.load().cryptoTx;
    return `
      <h1 class="page-title">Kripto</h1>
      <div class="tiles">
        <div class="tile blue"><div class="lbl">Lojtarët total / me kripto</div><div class="val">${OfficeStore.load().players.length} / ${tx.length}</div></div>
        <div class="tile green"><div class="lbl">Fitime sot</div><div class="val">0.00</div></div>
        <div class="tile purple"><div class="lbl">Java</div><div class="val">0.00</div></div>
        <div class="tile red"><div class="lbl">Muaji</div><div class="val">0.00</div></div>
      </div>
      <div class="grid-2">
        ${feedsCard()}
        <div class="card"><div class="card-h">Crypto Bank</div><div class="card-b muted">Promo / stories për depozita kripto (lidhur me Stories admin).</div></div>
      </div>`;
  }
  function pageCryptoTx() {
    return `<h1 class="page-title">Kripto · Transaksione</h1><div class="card"><div class="card-b">${filterBar()}${table(["Data", "Lojtari", "Tipi", "Asset", "Shuma", "Status"], OfficeStore.load().cryptoTx.map((x) =>
      `<tr><td>${escapeHtml(x.time)}</td><td>${escapeHtml(x.player)}</td><td>${escapeHtml(x.type)}</td><td>${escapeHtml(x.asset)}</td><td>${money(x.amount)}</td><td>${escapeHtml(x.status)}</td></tr>`
    ).join(""))}</div></div>`;
  }

  function pageSupport() {
    return `
      <h1 class="page-title">Ticket Support B2B</h1>
      <div class="card">
        <div class="tabs" data-tabs>
          <button type="button" class="active" data-tab="mine">Ticket-at e Mia</button>
          <button type="button" data-tab="new">Ticket e Re</button>
        </div>
        <div class="card-b" data-tab-panels>
          <div data-panel="mine">
            ${table(["Zotëruesi", "Departamenti", "Mesazhi i fundit", "Titulli", "Gjendja"], OfficeStore.load().support.map((s) =>
              `<tr><td>${escapeHtml(s.owner)}</td><td>${escapeHtml(s.dept)}</td><td>${escapeHtml(s.last)}</td><td>${escapeHtml(s.title)}</td><td>${escapeHtml(s.status)}</td></tr>`
            ).join(""))}
          </div>
          <div data-panel="new" hidden>
            <form class="form-grid" data-support-form>
              <label>Titulli<input name="title" required /></label>
              <label>Departamenti<select name="dept"><option>Support</option><option>Payments</option><option>Technical</option></select></label>
              <label class="full">Mesazhi<textarea name="msg" required></textarea></label>
              <div class="full"><button class="btn" type="submit">Dërgo Ticket</button></div>
            </form>
          </div>
        </div>
      </div>`;
  }

  function pageHelp() {
    return `
      <h1 class="page-title">Ndihmë</h1>
      <div class="card"><div class="card-b">
        <p>Betona Office është paneli lokal demo. Lidhet me player site-in në <code>../home.html</code> dhe Stories në këtë panel.</p>
        <ul>
          <li>Menaxho lojtarë, degë, pagesa</li>
          <li>Shiko raporte sportive / virtuale / poker / kazino</li>
          <li>Kontrollo stories (reklama circular)</li>
          <li>Support tickets B2B</li>
        </ul>
      </div></div>`;
  }

  function pageStories() {
    const stories = (typeof BetonaStories !== "undefined" ? BetonaStories.load() : []).sort((a, b) => a.order - b.order);
    return `
      <h1 class="page-title">Stories / Reklama</h1>
      <div class="card"><div class="card-b">
        <p class="muted">Këto rrethë shfaqen te player topbar (si Instagram stories). Ruajtja është lokale në browser.</p>
        <div class="toolbar">
          <a class="btn" href="../admin/">Hap editorin e plotë</a>
          <button type="button" class="btn ghost" data-reset-stories>Rivendos default</button>
        </div>
        ${table(["Titulli", "Renditja", "Aktive", "Slides"], stories.map((s) =>
          `<tr><td>${escapeHtml(s.title)}</td><td>${s.order}</td><td>${s.active ? "Po" : "Jo"}</td><td>${s.slides?.length || 0}</td></tr>`
        ).join(""))}
      </div></div>`;
  }

  function pageToptech() {
    return `
      <h1 class="page-title">TopTech · Historiku</h1>
      <div class="timeline">
        ${OfficeStore.load().history.map((h) => `
          <article class="tl-card">
            <div class="tl-year">${h.year}</div>
            <div class="tl-body"><h3>${h.title}</h3><p>${h.text}</p></div>
          </article>`).join("")}
      </div>`;
  }

  function wireTabs(root) {
    root.querySelectorAll("[data-tabs]").forEach((tabs) => {
      const panels = tabs.parentElement.querySelector("[data-tab-panels]");
      tabs.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          tabs.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          panels.querySelectorAll("[data-panel]").forEach((p) => {
            p.hidden = p.getAttribute("data-panel") !== btn.getAttribute("data-tab");
          });
        });
      });
    });
  }

  function wireForms(root) {
    root.querySelector("[data-user-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      OfficeStore.update((s) => {
        s.users.push({
          id: "u" + Date.now(),
          username: String(fd.get("username")),
          name: String(fd.get("name") || ""),
          surname: String(fd.get("surname") || ""),
          email: String(fd.get("email") || ""),
          role: String(fd.get("role") || "Manager"),
          active: true,
        });
      });
      route();
    });

    root.querySelector("[data-player-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const username = window.BetonaDemo?.sanitizeUsername
        ? window.BetonaDemo.sanitizeUsername(fd.get("username"))
        : String(fd.get("username") || "").trim();
      const credit = Number(fd.get("credit") || 0);
      if (!username) return;
      if (window.BetonaDemo?.register) {
        const existing = window.BetonaDemo.listAccounts().some((a) => a.username.toLowerCase() === username.toLowerCase());
        if (!existing) {
          const res = window.BetonaDemo.register({
            username,
            password: "demo",
            name: String(fd.get("name") || username).slice(0, 40),
          });
          if (!res.ok) {
            alert(res.error || "Could not create player");
            return;
          }
          // Align starting credit with Office form (register grants 25; adjust delta)
          const bal = window.BetonaDemo.getBalance(username);
          const delta = Number((credit - bal).toFixed(2));
          if (delta !== 0) {
            window.BetonaDemo.adjustBalance(username, delta, {
              type: delta > 0 ? "Depozitim" : "Tërheqje",
              note: "Office create adjust",
              source: "office",
            });
          }
        }
      }
      OfficeStore.update((s) => {
        if (!s.players.some((p) => p.username === username)) {
          s.players.push({
            id: "p" + Date.now(),
            username,
            name: String(fd.get("name") || "").slice(0, 40),
            surname: String(fd.get("surname") || "").slice(0, 40),
            branch: String(fd.get("branch") || "Tirana"),
            credit: Number(credit.toFixed(2)),
            currency: "EUR",
            status: String(fd.get("status") || "Aktiv"),
            registered: new Date().toISOString().slice(0, 10),
            lastLogin: "—",
          });
        }
        s.feeds.unshift({
          id: "f" + Date.now(),
          time: new Date().toLocaleTimeString("sq-AL", { hour: "2-digit", minute: "2-digit" }),
          text: `Lojtar i ri: ${username}`,
        });
      });
      window.BetonaDemo?.syncOfficePlayers?.(window.BetonaDemo.load());
      route();
    });

    root.querySelector("[data-pay-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount = Number(fd.get("amount") || 0);
      const player = window.BetonaDemo?.sanitizeUsername
        ? window.BetonaDemo.sanitizeUsername(fd.get("player"))
        : String(fd.get("player") || "").trim();
      const type = String(fd.get("type"));
      const note = String(fd.get("note") || "").slice(0, 200);
      const branch = String(fd.get("branch") || "Tirana");
      if (!player || !(amount > 0)) {
        alert("Lojtari / shuma e pavlefshme");
        return;
      }
      if (window.BetonaDemo) {
        const res = type === "Depozitim"
          ? window.BetonaDemo.deposit(player, amount, { source: "office", note, branch })
          : window.BetonaDemo.withdraw(player, amount, { source: "office", note, branch });
        if (!res.ok) {
          alert(res.error || "Transaksioni dështoi");
          return;
        }
      } else {
        OfficeStore.update((s) => {
          const p = s.players.find((x) => x.username === player);
          if (p) {
            if (type === "Depozitim") p.credit = Number((p.credit + amount).toFixed(2));
            else p.credit = Math.max(0, Number((p.credit - amount).toFixed(2)));
          }
          s.payments.unshift({
            id: "pay" + Date.now(),
            branch,
            player,
            type,
            amount,
            note,
            time: new Date().toLocaleString("sq-AL", { hour12: false }),
          });
        });
      }
      route();
    });

    root.querySelectorAll("[data-settle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-settle");
        const outcome = btn.getAttribute("data-outcome");
        if (!window.BetonaDemo?.settleTicket) {
          alert("Shared backend unavailable");
          return;
        }
        const res = window.BetonaDemo.settleTicket(id, outcome, { by: "office", source: "office" });
        if (!res.ok) {
          alert(res.error || "Settle failed");
          return;
        }
        route();
      });
    });

    root.querySelector("[data-branch-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      OfficeStore.update((s) => {
        s.branches.push({
          id: "b" + Date.now(),
          name: String(fd.get("name")),
          company: String(fd.get("company") || "Betona SHPK"),
          currency: String(fd.get("currency") || "EUR"),
          playerLimit: Number(fd.get("playerLimit") || 100),
          payLimit: Number(fd.get("payLimit") || 1000),
          active: true,
        });
      });
      route();
    });

    root.querySelector("[data-support-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      OfficeStore.update((s) => {
        s.support.unshift({
          id: "s" + Date.now(),
          owner: s.session?.username || "manager",
          dept: String(fd.get("dept")),
          title: String(fd.get("title")),
          last: String(fd.get("msg")),
          status: "Hapur",
          created: new Date().toISOString().slice(0, 10),
          replyAvg: "—",
        });
      });
      route();
    });

    root.querySelector("[data-reset-stories]")?.addEventListener("click", () => {
      if (typeof BetonaStories === "undefined") return;
      BetonaStories.save(structuredClone(BetonaStories.DEFAULTS));
      route();
    });
  }

  function setActiveNav(hash) {
    document.querySelectorAll(".nav-item, .nav-children a").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${hash}`);
    });
    document.querySelectorAll(".nav-group").forEach((g) => {
      const childActive = [...g.querySelectorAll("a")].some((a) => a.classList.contains("active"));
      g.classList.toggle("open", childActive || g.dataset.keep === "1");
    });
  }

  function renderShell(session) {
    const app = $("#app");
    app.innerHTML = `
      <div class="side-backdrop" data-side-backdrop></div>
      <aside class="sidebar" data-sidebar>
        <div class="side-brand">BETONA <span>OFFICE</span></div>
        <input class="side-search" type="search" placeholder="Kërko menu..." data-side-search />
        <nav class="side-nav">
          <a class="nav-item" href="#home">Kryesore</a>
          <div class="nav-group" data-group>
            <button type="button">Administrimi <span>▾</span></button>
            <div class="nav-children">
              <a href="#admin-users">Admin Përdorues</a>
              <a href="#admin-players">Admin Lojtarët</a>
              <a href="#admin-payments">Financa · Pagesat</a>
              <a href="#admin-finance-reports">Financa · Raporte</a>
              <a href="#admin-branches">Partnerët · Degët</a>
              <a href="#admin-partner-reports">Partnerët · Raporte</a>
              <a href="#admin-logs-users">Siguria · Përdorues Logs</a>
              <a href="#admin-logs-players">Siguria · Lojtarë Logs</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Sistemi i Basteve <span>▾</span></button>
            <div class="nav-children">
              <a href="#sports-home">Kryesore</a>
              <a href="#sports-turnover">Raport Xhiro</a>
              <a href="#sports-tickets">Raport Biletash</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Lojra Virtuale <span>▾</span></button>
            <div class="nav-children">
              <a href="#virtuals-home">Kryesore</a>
              <a href="#virtuals-turnover">Raport Xhiro</a>
              <a href="#virtuals-tickets">Raport Biletash</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Poker <span>▾</span></button>
            <div class="nav-children">
              <a href="#poker-home">Kryesore</a>
              <a href="#poker-turnover">Raport Xhiro</a>
              <a href="#poker-tx">Transaksione</a>
              <a href="#poker-hands">Historiku i Duarve</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Kazino <span>▾</span></button>
            <div class="nav-children">
              <a href="#casino-home">Kryesore</a>
              <a href="#casino-turnover">Raport Xhiro</a>
              <a href="#casino-tx">Transaksione</a>
              <a href="#casino-history">Historiku Lojrash</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Kripto <span>▾</span></button>
            <div class="nav-children">
              <a href="#crypto-home">Kryesore</a>
              <a href="#crypto-tx">Transaksione</a>
            </div>
          </div>
          <div class="nav-group" data-group>
            <button type="button">Suport <span>▾</span></button>
            <div class="nav-children">
              <a href="#support-tickets">Ticket Support B2B</a>
              <a href="#support-help">Ndihmë</a>
            </div>
          </div>
          <a class="nav-item" href="#stories">Stories / Reklama</a>
          <div class="nav-group" data-group>
            <button type="button">TopTech <span>▾</span></button>
            <div class="nav-children">
              <a href="#toptech">Historiku</a>
            </div>
          </div>
        </nav>
      </aside>
      <div class="main">
        <div class="mock-banner" role="status">Mock admin — not secure · open demo UI · sample data only</div>
        <header class="topbar">
          <button class="icon-btn" type="button" data-open-side aria-label="Menu">☰</button>
          <div class="logo">BETONA <b>OFFICE</b></div>
          <div class="story-stack" data-office-stories></div>
          <div class="clock" data-clock></div>
          <div class="top-actions">
            <button class="icon-btn" type="button" title="Gjuha">🌐</button>
            <button class="icon-btn" type="button" title="Mesazhe">✉</button>
            <a class="icon-btn" href="/home.html" title="Player" style="display:grid;place-items:center">▶</a>
            <div class="user-menu">
              <button class="user-btn" type="button" data-user-toggle>
                <span class="avatar">${escapeHtml((session.name || "U").slice(0, 1))}</span>
                <span>${escapeHtml(session.name)} (${escapeHtml(session.role)})</span>
              </button>
              <div class="dropdown" data-user-menu>
                <a href="#admin-users">Profili im</a>
                <a href="#admin-branches">Organigrama</a>
                <a href="#admin-payments">Krediti</a>
                <a href="#admin-players">Shto Lojtar</a>
                <button type="button" data-logout>Dalje</button>
              </div>
            </div>
          </div>
        </header>
        <div class="content" data-view></div>
      </div>`;

    app.querySelectorAll("[data-group] > button").forEach((btn) => {
      btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
    });
    $("[data-side-search]")?.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      app.querySelectorAll(".nav-children a, .nav-item").forEach((a) => {
        a.style.display = a.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
    $("[data-open-side]")?.addEventListener("click", () => {
      $("[data-sidebar]")?.classList.add("open");
      $("[data-side-backdrop]")?.classList.add("open");
    });
    $("[data-side-backdrop]")?.addEventListener("click", () => {
      $("[data-sidebar]")?.classList.remove("open");
      $("[data-side-backdrop]")?.classList.remove("open");
    });
    $("[data-user-toggle]")?.addEventListener("click", () => $("[data-user-menu]")?.classList.toggle("open"));
    $("[data-logout]")?.addEventListener("click", () => {
      OfficeStore.logout();
      location.assign("/office/");
    });

    // office header stories (same store as player)
    if (typeof BetonaStories !== "undefined") {
      const mount = $("[data-office-stories]");
      const stories = BetonaStories.activeStories();
      mount.innerHTML = stories.map((s, i) =>
        `<button type="button" class="story-circle" style="z-index:${stories.length - i}" data-open-story="${escapeHtml(s.id)}"><img src="${escapeHtml(s.circle || "")}" alt=""></button>`
      ).join("");
      mount.querySelectorAll("[data-open-story]").forEach((btn) => {
        btn.addEventListener("click", () => BetonaStories.openViewer(btn.getAttribute("data-open-story")));
      });
    }

    const clock = $("[data-clock]");
    const tick = () => {
      const d = new Date();
      clock.textContent = d.toLocaleString("sq-AL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    };
    tick();
    setInterval(tick, 1000);
  }

  function closeMobileNav() {
    $("[data-sidebar]")?.classList.remove("open");
    $("[data-side-backdrop]")?.classList.remove("open");
  }

  function route() {
    const hash = (location.hash || "#home").slice(1);
    const conf = routes[hash] || routes.home;
    const view = $("[data-view]");
    if (!view) return;
    view.innerHTML = conf.render();
    setActiveNav(routes[hash] ? hash : "home");
    wireTabs(view);
    wireForms(view);
    closeMobileNav();
    document.title = `Betona Office — ${conf.title}`;
  }

  function boot() {
    const session = OfficeStore.requireSession();
    if (!session) return;
    renderShell(session);
    window.addEventListener("hashchange", route);
    if (!location.hash) location.hash = "#home";
    else route();
  }

  return { boot, routes };
})();
