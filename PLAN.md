# Sprint 1 — Implementatieplan

## Stand
| Stap | Onderdeel | Status |
|---|---|---|
| 1 | Omgeving inspecteren | ✅ Leeg project, Node 22, npm-registry bereikbaar |
| 2 | Implementatieplan | ✅ Dit document |
| 3 | Projectstructuur | ✅ Mappen conform hoofd-TO §2.2 aangemaakt |
| 4 | Design system | ✅ Tokens, fonts, UI-basiscomponenten, preview op `/design-system` |
| 5 | Introductie (`/`) | ✅ Canvas-netwerk + blockchain, titel, overgang naar tijdlijn met eerste gebeurtenis |
| 6 | Probleem + tijdlijn (`/before-bitcoin`, `/timeline`) | ✅ 3 interactieve scenario's, tijdlijn met filter, detail, bronnen, toetsenbord |
| 7 | Control Room (`/control-room`) | ✅ Layout, gesimuleerde keten met echte SHA-256 mini-PoW, mining-console, node-wereldbol, statistieken met herkomst, tijdlijn, voortgang |
| 7b | Control Room voor leken | ✅ Meegroeiend per hoofdstuk, gewone taal per leerniveau, rondleiding bij eerste bezoek |
| 7c | Echte blokken 0–5 | ✅ Keten begint met echte, in de browser geverifieerde blokken; genesis-krantenkop; grens echt/simulatie |
| 8 | Hoofdstuknavigatie (`/chapters`, `/chapter/:id`) | ✅ 10 tegels met eigen visualisatie, status, speelduur; introductieframework met 3 leerniveaus; 00 speelbaar en afrondbaar; 01 intro (inhoud sprint 2) |
| 9 | Lokale opslag | ✅ Voortgang + instellingen in localStorage, hervatten, wissen, veilige fallback |
| 10 | Testen en documenteren | ✅ Lint schoon, 41 unit + 24 e2e tests, README en docs/ |

## Stack
React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · Framer Motion · Zustand · React Router 7 · Lucide · Vitest + Testing Library.
Fonts lokaal via `@fontsource` (geen externe requests, app blijft offline speelbaar).

## Projectstructuur
```
src/
  components/
    ui/           Panel, Eyebrow, OriginTag, Button, StatReadout, markers   ← stap 4
    layout/       AppLayout, TopNavigation, SideNavigation, MainContent      ← stap 7
    dashboard/    NetworkDashboard, NetworkStatCard, BlockchainVisualizer,
                  NetworkTimeline, ChapterProgress                           ← stap 7
    navigation/   ChapterSelector, ChapterCard, TimelineNavigation           ← stap 6/8
    animations/   NodeNetwork (canvas), BlockchainAnimation,
                  AnimatedCounter, PageTransition                            ← stap 5
    charts/       (sprint 3+)
  chapters/
    introduction/ ChapterIntroduction, LearningLevelSelector, ChapterNavigation ← stap 8
    whitepaper/ genesis/ mining/ … today/   (lege mappen, latere sprints)
  simulation/     blockchain/ mining/ … governance/  (leeg; engine vanaf sprint 3)
  data/
    historical-events/  timeline.ts — HistoricalEvent incl. bronverwijzingen
    chapters/           chapters.ts — metadata 00–09
  store/          gameStore.ts, settingsStore.ts
  hooks/          useMotionAllowed (systeem + instelling)
  pages/          één bestand per route
  types/  utils/  styles/
```

## Ontwerpbeslissingen
- **Herkomst van data is een vaste visuele taal.** Elk getal krijgt een label: `HIST` (doorgetrokken, wit), `SIM` (gestreept, oranje + gearceerde ondergrond), `RULE` (protocolregel, grijs). `StatReadout` kan niet zonder `origin` worden gebruikt.
- **Haakse panelen met hoekmarkeringen** in plaats van afgeronde kaarten. Oranje hoeken = actief paneel.
- **Tijdlijncategorieën** onderscheiden via vorm én tint (cirkel/ruit/vierkant), ook leesbaar zonder kleurwaarneming.
- **NodeNetwork** wordt een `<canvas>` (niet SVG/DOM) zodat het veel bewegende data aankan zonder framedrops; Framer Motion voor UI-overgangen.
- **Reduced motion**: CSS-fallback staat al; in stap 5 komt een hook die systeemvoorkeur en `settingsStore.reducedMotion` combineert.

## Open punten (alle vier bevestigd na Sprint 1 — zie "Beslissingen na Sprint 1")
1. **Taal.** FO §1.10 eist volledig Nederlands; de sprintteksten (titel, subtitel, knoppen) zijn Engels. Voorstel: merk- en titelcopy Engels laten (`BITCOIN — THE GENESIS PROJECT`, `START YOUR JOURNEY`), alle uitleg en UI-labels Nederlands, en teksten centraal in `data/` zodat meertaligheid later kan.
2. **Tokens.** Sprint (#080808, border #292929) wijkt af van TO §2.7 (#090909, #303030). Sprint aangehouden.
3. **Hoeken.** TO zegt "ronde panelen", sprint zegt "vermijd overal afgeronde kaarten". Sprint aangehouden: 0–2px radius.
4. **Tijdlijn "2026 — Bitcoin today".** Waarden voor "vandaag" komen als `SIM` of met peildatum `HIST`; live data valt buiten sprint 1 (geen externe API's).

## Nog niet geïmplementeerd (bijgehouden)
- **Geluid**: `soundEnabled` bestaat in settingsStore, nog geen audio. Plan: Web Audio API, start op de klik van START YOUR JOURNEY, ambient drone + functionele cues, gekoppeld aan dezelfde snelheidswaarde als de animaties.
- **Tijdlijn-inhoud**: teksten zijn opgesteld met bronverwijzingen, maar nog niet extern historisch gereviewd.
- **"Verder lezen"** opent nu de primaire bron (extern). Een interne Knowledge Base volgt later.
- **Hoofdstuk 01** (`/chapter/01`) is het doel van scenario C; nu nog 'coming soon' tot stap 8.

## Vereenvoudigingen in de Control Room-simulatie (bewust, gedocumenteerd)
- Block-hashes zijn echte dubbele SHA-256-hashes, maar over een leesbare header-string, niet over de 80-byte Bitcoin-serialisatie, en niet byte-omgekeerd weergegeven.
- Target = "hash begint met 000" (~4.096 pogingen), niet het echte 256-bit target. Difficulty-weergave = 1 (protocolminimum, zoals in 2009).
- Merkle root = hash over gesimuleerde transactie-gegevens, geen echte merkle-boom.
- Tijd: 1 echte seconde = 1 virtuele minuut. Hashrate, mempool en nodes zijn fictief (SIM).
- Block reward en supply zijn berekend met de echte uitgifteregel (integer, satoshis), toegepast op de gesimuleerde keten.

## Control Room voor leken (bijsturing na review)
- Onderdelen worden zichtbaar per voltooid hoofdstuk (`src/data/dashboard/features.ts`). Vergrendelde onderdelen tonen een vraag die nieuwsgierig maakt + het hoofdstuk met het antwoord.
- Afwijking van het voorstel: "Blokken in de keten" is direct zichtbaar (in plaats van na 02), omdat de keten zelf vanaf het begin zichtbaar is.
- Leerniveau: Beginner = Nederlandse labels + één zin uitleg, geen hashes; Intermediate = technische termen, hashes, details; Deep Dive = extra formules in toelichting.
- Rondleiding (4 stappen) bij eerste bezoek, onthouden in instellingen, opnieuw te starten.
- PROTOTYPE: in Instellingen staat een review-schakelaar om voortgang te simuleren, en `?view=full` toont de volledige eindtoestand. Beide verdwijnen/veranderen zodra hoofdstukken speelbaar zijn.

## Echte blokken (stap 7c)
- Blokken 0–5 zijn echte mainnet-blokken (`src/data/historical-blocks/firstBlocks.ts`). Elke header (80 bytes) wordt bij het laden in de browser opnieuw dubbel gehasht en vergeleken met de bekende hash (✓ op de kaart). Unit tests doen hetzelfde.
- De genesis-coinbase-transactie (204 bytes) is opgenomen; hij hasht exact naar de merkle root en bevat de krantenkop.
- De simulatie bouwt verder op de hash van blok 5. In de 2009-fase hebben gesimuleerde blokken vooral 1 transactie, zoals toen.
- Bronnen: Bitcoin Core chainparams (genesis), blockchain.com en blockchair.com (blokken 1–5), gecontroleerd via header-hash.

## Hoofdstukken (stap 8)
- Statussen worden afgeleid uit gameStore (`chapterStatus`): Locked / Available / In Progress / Completed. 00 en 01 zijn direct beschikbaar.
- Hoofdstuk 00 start bij openen van `/before-bitcoin` en is voltooid na scenario A + B en het bereiken van C. Dat ontgrendelt ook in de Control Room het volgende stuk.
- Hoofdstuk 01: volledige introductie in 3 niveaus; de startknop is uitgeschakeld en gemarkeerd "Coming soon · sprint 2".
- Hoofdstukken 02–09: framework met metadata, vergrendeld; volledige introductie volgt later.

## Inhoudelijk aandachtspunt voor sprint 2
- De FO noemt "de negen oorspronkelijke hoofdstukken" van de whitepaper. De whitepaper heeft er twaalf: 1 Introduction, 2 Transactions, 3 Timestamp Server, 4 Proof-of-Work, 5 Network, 6 Incentive, 7 Reclaiming Disk Space, 8 Simplified Payment Verification, 9 Combining and Splitting Value, 10 Privacy, 11 Calculations, 12 Conclusion. In de app staan er twaalf.

## Lokale opslag (stap 9)
- `genesis.progress`: hoofdstukvoortgang (voltooid, gestart, huidig hoofdstuk, laatst bezochte scherm). `genesis.settings`: leerniveau, beweging, rondleiding.
- Bij het laden wordt ontgrendeling altijd opnieuw afgeleid uit de voltooide hoofdstukken; aangepaste opslag kan niets ontgrendelen wat niet klopt.
- Als de browser opslag blokkeert, speelt de app gewoon door en meldt de bovenbalk "Opslag niet beschikbaar".
- Hervatten: "Continue journey" op het introscherm. Wissen: Instellingen → Voortgang wissen (met bevestiging in de pagina).
- Niet opgeslagen (bewust): de Control Room-simulatie begint elke sessie opnieuw vanaf de echte blokken 0–5.
- Let op: de review-schakelaar (prototype) overschrijft echte voortgang.
