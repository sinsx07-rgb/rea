# Betona closed demo

Original mobile sportsbook UI with a **shared mock backend** (same-browser `localStorage`) for player + Live Office: accounts, balance, tickets, payments.

## Open

- Player: `/` or `/home.html` — register or login (`arlind` / `demo`)
- Live Office: `/office/` — Open as Manager / Admin (no passwords)
- Stories admin: `/admin/`
- Casino local always-on demos: `/casino/local-fruit.html`, `/casino/local-wheel.html`

## Shared money loop

State key: `betona.demo.v1` (plus mirrors into `betona.session` / `betona.office.v1`).

- Register/login updates shared accounts
- Player deposit/withdraw and Office payments change the same balance
- Sports bets debit stake; Office **Fitim / Humbje / Anulo** on Sports → Raport Biletash settles/voids and credits correctly

**Limit:** one browser profile only — phones/devices do not share `localStorage`.

## Demo → live feeds

Edit `js/api/config.js` or set `window.BETONA_API` before API scripts:

```js
window.BETONA_API = {
  mode: "live", // was "demo"
  sportsBaseUrl: "https://api.example.com/sports",
  casinoBaseUrl: "https://api.example.com/casino",
  casinoProvider: "your-aggregator",
  // casinoApiKey / sportsApiKey: inject at launch — do not commit secrets
};
```

`mode: "demo"` = TipsAudit + AsianScore + Luelon/Exactplay + local HTML5 fallbacks.  
`mode: "mock"` = local arrays only.

No real payment rails. No Verona/xplay scraping.
