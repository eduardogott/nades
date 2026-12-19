# Nade lineup trainer

A phone-first Counter-Strike 2 utility trainer. Pick a map, then a bombsite (or mid / outside), then a
**one-man execute**: a step-by-step player walks you through every grenade one player throws while
the team swings, with where to stand, where to aim, how to throw, and your own screenshots.

It is plain HTML/CSS/JS with no build step. It runs at **https://nades.gttr.com.br** and is served
by Cloudflare as a static-assets Worker.

## What's in it

- **Maps:** Mirage, Inferno, Dust II, Nuke, Ancient, Anubis, Overpass.
- **Executes:** one or two per site. Each step shows the grenade, a *Move* line (how to get there from the
  previous spot), the stand and aim screenshot slots, and the throw type. The last screen says what the
  team does and when. Move between steps with the big Back / Next buttons, by swiping, or with the arrow keys.
- **Single grenades:** every lineup of a site, filterable by grenade type and side.
- **Your own content:** add single grenades and build your own executes (tap grenades in throw order).
- **Screenshots:** tap a slot to add one. Each lineup also has a field for your `getpos` output, with a Copy button.
- **Setup:** a practice-server config to paste into the CS2 console.

Screenshots, your own lineups and executes, and the "learned" ticks are saved **in your browser only**
(IndexedDB and localStorage). Nothing is uploaded, so they don't move between devices, and clearing site
data deletes them.

The built-in lineups and executes are written descriptions to start from. Check each one on a practice
server; map updates can move lineups.

## Project layout

```
public/                 the site, served as-is
  index.html, style.css, app.js, favicon.svg
  data.js               maps, single lineups and one-man executes (browser and Node)
  fonts/                Barlow and Barlow Condensed (SIL OFL), self-hosted
  _headers              CSP and other security headers
test/                   node:test tests (npm test)
wrangler.toml           Cloudflare Worker config: static assets + custom domain
.github/workflows/      CI (tests) and Deploy (tests, then deploy to Cloudflare)
```

## Adding lineups and executes

Edit `public/data.js`:

- `L['<map>-<site>']` holds single lineups: `[type, side, title, from, stand, aim, throw, note]`.
  `type` is `S` (smoke), `F` (flash), `M` (molotov) or `H` (HE).
- `EX['<map>-<site>']` holds executes: `[id, title, summary, team, steps]`. A step is a lineup's title
  as a slug (`'Jungle smoke'` → `'jungle-smoke'`), optionally followed by `|` and how to move there.

A lineup's id comes from its title, and saved screenshots are keyed by that id: renaming a lineup
detaches its screenshots. `npm test` checks that every execute step points at a real lineup.

## Development

```bash
npm install
npm run dev      # http://localhost:8787 (or simply open public/index.html)
npm test
```

## Deploying

Every push to `main` runs the tests and then deploys (`.github/workflows/deploy.yml`). Other
branches and pull requests only run the tests and a Wrangler dry run (`ci.yml`). You can also run
the deploy by hand from the Actions tab.

Add these repository secrets (Settings → Secrets and variables → Actions):

| Secret | Where to get it |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → Account ID (right side) |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create Token → template **Edit Cloudflare Workers**. Under *Zone Resources*, include the `gttr.com.br` zone. |

On the first deploy, Cloudflare attaches the custom domain `nades.gttr.com.br`, which creates
the DNS record and the certificate. The `gttr.com.br` zone must be in the same Cloudflare account,
and there must not already be a DNS record named `nades`. The site is also served at
`https://nades.<your-subdomain>.workers.dev`.

To deploy from your own machine: `npx wrangler login`, then `npm run deploy`.
