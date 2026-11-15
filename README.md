# Bitcoin: The Genesis Project

Interactieve, Nederlandstalige webapplicatie waarin je de ontwikkeling van Bitcoin vanaf 2008 zelf beleeft — in de rol van Satoshi Nakamoto.

**Status:** Sprint 1 (Visual Foundation) afgerond · versie 0.1.0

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
| `/` | Introductie: titel, START YOUR JOURNEY, tijdlijn met eerste gebeurtenis, Continue journey |
| `/before-bitcoin` | Hoofdstuk 00 — The Problem with Trust: drie interactieve scenario's |
| `/timeline` | Historische tijdlijn 2008–2026 met filter, detail en bronnen |
| `/control-room` | Control Room: blockchain (echte blokken 0–5 + simulatie), statistieken, voortgang |
| `/chapters` | Hoofdstukselectie (10 hoofdstukken) |
| `/chapter/:id` | Hoofdstukintroductie (volledig voor 00 en 01) |
| `/sandbox` | Coming soon |
| `/design-system` | Interne referentie van het design system |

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
  simulation/     simulatielogica, los van de UI (blockchain, monetary, transactions)
  data/           historische gebeurtenissen, echte blokken, hoofdstukken, dashboardontgrendeling
  store/          Zustand: gameStore, settingsStore, simulationStore, opslag
  hooks/  utils/  types/  pages/
e2e/              Playwright-tests
docs/             componenten, testresultaten, nog niet geïmplementeerd
```

## Afspraken die overal gelden

- **Herkomst van data is altijd zichtbaar.** Elk getal krijgt een label: `HIST` (historisch, met bron), `SIM` (simulatie, fictief), `RULE` (protocolregel). `StatReadout` en `NetworkStatCard` kunnen niet zonder herkomst worden gebruikt.
- **Echt is echt.** De eerste zes blokken in de Control Room zijn echte mainnet-blokken; de browser rekent hun 80-byte headers opnieuw door SHA-256 en toont ✓ als de hash klopt.
- **Geen bedragen in floating point.** Block subsidy en uitgifte worden in hele satoshis berekend.
- **Niets doet alsof het werkt.** Onderdelen die nog niet bestaan zijn zichtbaar maar gemarkeerd als "soon" of "coming soon".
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
- [`PLAN.md`](PLAN.md) — implementatieplan en ontwerpbeslissingen van sprint 1

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Framer Motion · Zustand · React Router 7 · Lucide · Vitest · Playwright · oxlint
