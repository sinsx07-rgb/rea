# Betona closed demo

Original mobile sportsbook UI with a **shared mock backend** (same-browser `localStorage`) for player + Live Office: accounts, balance, tickets, payments.

## Open

- Player: `/` — **Regjistrohu** (register) or log in with an account an operator created in Live Office. There are no seed or open logins.
- Live Office: `/office/` — Open as Manager / Admin (mock roles, no passwords)
- Stories admin: `/admin/`
- Casino local always-on demos (Fruit Rush, Neon Wheel): `js/games/local-games.js` renders them inside the casino page; `/casino/local-fruit.html` and `/casino/local-wheel.html` are full-page versions (tile art in `img/casino/`). The host sends `X-Frame-Options: DENY` / `frame-ancestors 'none'` on every Betona URL, so Betona pages can never be iframed, even by Betona itself. Luelon `/embed/` and Exactplay demos are third-party and still play in the casino iframe.

## Accounts

Players get an account in one of two ways:

1. **Self-registration** on `/` → Regjistrohu: username (3–32 of `A-Z a-z 0-9 _ . - @`), password (min 6), 18+ confirmation. Grants a 25 EUR welcome bonus and signs in.
2. **Operator-created** in Live Office → Admin → Lojtarët → **Shto Lojtar**: username, password, optional opening credit and status. The player then logs in on `/` with that username and password. Status **Jo Aktiv** blocks login.

Unknown usernames and wrong passwords are rejected; login never creates accounts. Upgrading from the first demo build removes its `arlind` / `mysafir` / `guest01` seed logins and their sample history.

## Shared money loop

State key: `betona.demo.v1` (plus mirrors into `betona.session` / `betona.office.v1`).

- Player deposit/withdraw and Office payments change the same balance
- Sports and virtual bets debit the stake; the ticket shows immediately under **Bastet** (top bar counter, empty betslip, and `tickets.html`)
- Office **Fitim / Humbje / Anulo** on Raport Biletash settles/voids after an in-app confirmation and credits the player
- All feedback uses the in-app toast/dialog in `js/ui.js` (`BetonaUI`); the app never calls `alert()` / `confirm()`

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
