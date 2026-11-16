# Bitcoin: The Genesis Project

Interactieve, Nederlandstalige webapplicatie waarin je de ontwikkeling van Bitcoin vanaf 2008 zelf beleeft — in de rol van Satoshi Nakamoto.

**Status:** Sprint 2 afgerond, cypherpunk-stijl (15 november 2026) · versie 0.3.0

Hoofdstuk 00 en 01 zijn een spel (opening + levels 1–3, extra levels 4–6), hoofdstuk 02 is de Genesis Tycoon (2009). De whitepaper-modus blijft als verdieping. Zie [`docs/SPELMODUS.md`](docs/SPELMODUS.md).

---

## Snel starten

Vereist: **Node.js 22** of nieuwer (getest met 22.23) en npm.

```bash
npm install
npm run dev          # ontwikkelserver op http://localhost:5173
```

Productie-build:

```bash
npm run build        # typecheck + build naar dist/
npm run preview      # serveert dist/ op http://localhost:4173
```

De app draait volledig in de browser: geen backend, geen externe API's, fonts lokaal meegeleverd.

## Scripts

| Script | Doet |
|---|---|
| `npm run dev` | Ontwikkelserver met hot reload |
| `npm run build` | TypeScript-check + productie-build |
| `npm run preview` | Productie-build lokaal serveren |
| `npm run lint` | oxlint (React-, TypeScript- en correctheidsregels) |
| `npm test` | Unit tests (Vitest + Testing Library) |
| `npm run test:e2e` | End-to-end tests (Playwright) tegen de productie-build |
| `npm run test:all` | Lint + unit + e2e |

**Eerste keer e2e:** `npx playwright install chromium`. Eigen Chrome gebruiken: `PW_CHROME_PATH=/pad/naar/chrome npm run test:e2e`.

## Schermen en routes

| Route | Scherm |
|---|---|
| `/` | Opening (hoofdstuk 00 als spel): drie tikken, daarna de titel met "Speel level 1" of "Verder" |
| `/level/1` … `/level/3` | Hoofdstuk 01 als spel: Het zegel, De keten, De race. Level 3 rondt 01 af |
| `/level/4` … `/level/6` | Extra levels: De beloning, Licht reizen, Munten en privacy |
| `/chapter/02/play` | Hoofdstuk 02 · Genesis Tycoon (3 januari – 5 oktober 2009); `/chapter/02` stuurt hierheen |
| `/chapter/03/play` | Hoofdstuk 03 · Tijdperk 1 · Wapenwedloop (2010 tot de eerste halving); `/chapter/03` stuurt hierheen |
| `/chapter/01/play/:n` | Whitepaper-modus: 12 secties met demo's, drie niveaus, Launch the network |
| `/before-bitcoin` | Hoofdstuk 00 als scenario's (verdieping): bank, dubbel uitgeven, het alternatief |
| `/timeline` | Historische tijdlijn 2008–2026 met filter, detail en bronnen |
| `/control-room` | Control Room: blockchain (echte blokken 0–5 + simulatie), statistieken, voortgang |
| `/chapters` | Hoofdstukselectie (10 hoofdstukken) |
| `/chapter/:id` | Hoofdstukintroductie (volledig voor 00 en 01) |
| `/sandbox` | Coming soon |
| `/design-system` | Interne referentie van het design system |
| `/intro`, `/chapter/02/verhaal` | Oude versies; sturen door naar `/` en `/chapter/02/play` |

## Projectstructuur

Volgt de TO (§2.2). Belangrijkste mappen:

```
src/
  components/
    ui/           basiscomponenten (Panel, Button, OriginTag, …)
    layout/       AppLayout, TopNavigation, SideNavigation, …
    dashboard/    Control Room-onderdelen
    navigation/   hoofdstuktegels, tijdlijnnavigatie
    animations/   canvas-animaties, AnimatedCounter, PageTransition
  chapters/
    introduction/ inhoud hoofdstuk 00 (scenario's)
    shared/       herbruikbaar hoofdstukframework
    whitepaper/   whitepaper-modus: secties en demo's
  game/           spelonderdelen (Stage, Actor, Coin, TapTarget, …)
    tycoon/       Genesis Tycoon: spelregels los van de weergave, met tests
  simulation/     simulatielogica, los van de UI (blockchain, monetary, transactions)
  data/           historische gebeurtenissen, echte blokken, hoofdstukken, dashboardontgrendeling
  store/          Zustand: gameStore, settingsStore, simulationStore, opslag
  hooks/  utils/  types/
  pages/          schermen; levels/ en chapters/ (tycoon)
e2e/              Playwright-tests
docs/             componenten, testresultaten, nog niet geïmplementeerd
```

## Afspraken die overal gelden

- **Herkomst van data is altijd zichtbaar.** Elk getal krijgt een label: `HIST` (historisch, met bron), `SIM` (simulatie, fictief), `RULE` (protocolregel). `StatReadout` en `NetworkStatCard` kunnen niet zonder herkomst worden gebruikt.
- **Echt is echt.** De eerste zes blokken in de Control Room zijn echte mainnet-blokken; de browser rekent hun 80-byte headers opnieuw door SHA-256 en toont ✓ als de hash klopt.
- **Geen bedragen in floating point.** Block subsidy en uitgifte worden in hele satoshis berekend.
- **Niets doet alsof het werkt.** Onderdelen die nog niet bestaan zijn zichtbaar maar gemarkeerd als "soon" of "coming soon".
- **Amber terminal.** Eén fosforkleur op zwart, alles in JetBrains Mono, CRT-laag (scanlines, vignet, rolbalk, flikkering), terminalprompts en PGP-blokken. Kleuren staan als tokens in `src/index.css`; contrast is WCAG AA.
- **Beweging is optioneel.** `prefers-reduced-motion` wordt gerespecteerd en de speler kan beweging zelf uitzetten.

## Opslag

Voortgang en instellingen staan in `localStorage` (sleutels `genesis.progress` en `genesis.settings`), alleen in de browser van de speler. Wissen kan via Instellingen → Voortgang wissen. Blokkeert de browser opslag, dan werkt de app gewoon en meldt de bovenbalk "Opslag niet beschikbaar".

## Demo-build

Voor hosting zonder URL-paden (zoals een Claude-artifact):

```bash
VITE_ROUTER=memory npx vite build --base ./ --outDir demo
```

Gebruikt een router zonder adresbalk-paden; navigeren gaat via de app zelf.

## Documentatie

- [`docs/COMPONENTEN.md`](docs/COMPONENTEN.md) — overzicht van alle componenten en stores
- [`docs/TESTRESULTATEN.md`](docs/TESTRESULTATEN.md) — testresultaten en acceptatiecriteria
- [`docs/NOG-NIET-GEIMPLEMENTEERD.md`](docs/NOG-NIET-GEIMPLEMENTEERD.md) — open functionaliteit, vereenvoudigingen en bekende punten
- [`docs/SPELMODUS.md`](docs/SPELMODUS.md) — de spelvorm: levels, tycoon, vereenvoudigingen
- [`PLAN.md`](PLAN.md) · [`PLAN-SPRINT2.md`](PLAN-SPRINT2.md) — implementatieplannen sprint 1 en 2

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · JetBrains Mono (lokaal) · Framer Motion · Zustand · React Router 7 · Lucide · Vitest · Playwright · oxlint
