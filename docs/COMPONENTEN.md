# Componentenoverzicht — Sprint 1

Alle componenten uit Sprint 1 §9 zijn gebouwd (✓). Componenten die erbij zijn gekomen staan onder "Aanvullend".

## Layout — `src/components/layout/`

| Component | Bestand | Wat het doet |
|---|---|---|
| ✓ AppLayout | `AppLayout.tsx` | Schil van de game-schermen: bovenbalk, linker navigatie, inhoud |
| ✓ MainContent | `AppLayout.tsx` | Scrollbaar inhoudsvlak naast de navigatie |
| ✓ TopNavigation | `TopNavigation.tsx` | Logo, huidig hoofdstuk, virtuele klok (`SIM`) + pauze, opslagindicator, instellingen |
| ✓ SideNavigation | `SideNavigation.tsx` | Overview, Timeline, Chapters, Sandbox (soon), Knowledge Base (soon); onderbalk op mobiel |
| SettingsPopover | `SettingsPopover.tsx` | Animaties, minder beweging, geluid (binnenkort), leerniveau, rondleiding, voortgang wissen, review-schakelaar (prototype) |
| JourneyHeader | `JourneyHeader.tsx` | Slanke kopbalk voor de verhaalschermen |
| HudFrame, GenesisMark | `HudFrame.tsx` | Hoekmarkeringen rond het scherm; het logo |

## Dashboard — `src/components/dashboard/`

| Component | Bestand | Wat het doet |
|---|---|---|
| ✓ NetworkDashboard | `NetworkDashboard.tsx` | 7 statistieken met herkomstlabel; labels en uitleg per leerniveau; vergrendelde waarden als lijst |
| ✓ NetworkStatCard | `NetworkStatCard.tsx` | Eén statistiek met geanimeerd getal, sparkline en toelichting |
| ✓ BlockchainVisualizer | `BlockchainVisualizer.tsx` | Genesis vast links, nieuwste blokken, zoekend blok, grens echt/simulatie, blokdetail en krantenkop |
| ✓ NetworkTimeline | `NetworkTimeline.tsx` | Compacte historische tijdlijn met de virtuele "nu" |
| ✓ ChapterProgress | `ChapterProgress.tsx` | Voortgang over 10 hoofdstukken + volgende stap |
| MiningConsole | `MiningConsole.tsx` | Live proof-of-work: nonce, hashstroom, target (eenvoudig in Beginner) |
| LockedPanel | `LockedPanel.tsx` | Vergrendeld onderdeel met een vraag die nieuwsgierig maakt |
| CoachTour | `CoachTour.tsx` | Rondleiding van 4 stappen bij het eerste bezoek |

## Navigatie — `src/components/navigation/`

| Component | Bestand | Wat het doet |
|---|---|---|
| ✓ ChapterSelector | `ChapterSelector.tsx` | Raster van alle hoofdstukken met status |
| ✓ ChapterCard | `ChapterCard.tsx` | Tegel: visualisatie, nummer, titel, intro, status, speelduur |
| ✓ TimelineNavigation | `TimelineNavigation.tsx` | Proportionele horizontale tijdas, labels zonder overlap, pijltjestoetsen |
| ChapterMotif | `ChapterMotif.tsx` | Eigen SVG-visualisatie per hoofdstuk |

## Animaties — `src/components/animations/`

| Component | Bestand | Wat het doet |
|---|---|---|
| ✓ NodeNetwork | `NodeNetwork.tsx` | Canvas: zwevende nodes, oranje datapakketjes, hex-datastromen, parallax |
| ✓ AnimatedCounter | `AnimatedCounter.tsx` | Telt soepel naar een waarde; direct bij minder beweging |
| ✓ PageTransition | `PageTransition.tsx` | Overgang tussen routes |
| GlobeNetwork | `GlobeNetwork.tsx` | Canvas: wereldbol van nodes; een nieuw blok verspreidt zich als golf |

## Hoofdstukken — `src/chapters/`

| Component | Bestand | Wat het doet |
|---|---|---|
| ✓ ChapterIntroduction | `shared/ChapterIntroduction.tsx` | Herbruikbaar introscherm: nummer, titel, datum, verhaal, leerdoelen, start |
| ✓ LearningLevelSelector | `shared/LearningLevelSelector.tsx` | Beginner / Intermediate / Deep Dive, app-breed onthouden |
| ✓ ChapterNavigation | `shared/ChapterNavigation.tsx` | Terug naar overzicht, vorig/volgend hoofdstuk |
| ChapterHeroVisual | `shared/ChapterHeroVisual.tsx` | Groot visueel element (eigen animatie voor 00 en 01) |
| BankingScenario | `introduction/BankingScenario.tsx` | Scenario A: Alice → bank → Bob |
| DoubleSpendScenario | `introduction/DoubleSpendScenario.tsx` | Scenario B: met en zonder grootboek |
| AlternativeScenario | `introduction/AlternativeScenario.tsx` | Scenario C: de vraag van 2008 |
| ActorNode | `introduction/ActorNode.tsx` | Persoon of instelling in een scenario |

## Basiscomponenten — `src/components/ui/`

`Panel` (HUD-paneel met hoekmarkeringen) · `Button` (primary/ghost/quiet) · `Eyebrow` · `OriginTag` (HIST/SIM/RULE) · `StatReadout` · `CategoryMarker` · `StatusIndicator`

## Stores — `src/store/`

| Store | Velden (sprint-eis ✓) | Opslag |
|---|---|---|
| gameStore | ✓ currentChapter, ✓ currentScreen, ✓ completedChapters, ✓ unlockedChapters, ✓ currentYear, ✓ progress, startedChapters | `genesis.progress` |
| settingsStore | ✓ soundEnabled, ✓ animationsEnabled, ✓ reducedMotion, ✓ learningLevel, tourSeen | `genesis.settings` |
| simulationStore | keten, kandidaatblok, nonce, mempool, nodes, hashrate, virtuele tijd | niet opgeslagen (bewust) |
| storage | veilige localStorage-wrapper + opslagstatus | — |

## Simulatie en data

| Module | Wat het doet |
|---|---|
| `simulation/blockchain/simChain.ts` | Gesimuleerde keten met echte dubbele SHA-256 en demo-target |
| `simulation/monetary/subsidy.ts` | Block subsidy, halvings en uitgifte, integer in satoshis |
| `simulation/transactions/doubleSpendDemo.ts` | Model voor scenario B |
| `utils/sha256.ts` | Synchrone SHA-256 (getest tegen NIST-vectoren) |
| `utils/bitcoinHeader.ts` | Echte 80-byte header-serialisatie en verificatie |
| `data/historical-blocks/firstBlocks.ts` | Echte blokken 0–5 + genesis-coinbase-transactie |
| `data/historical-events/timeline.ts` | Tijdlijngebeurtenissen met technische uitleg en bronnen |
| `data/chapters/` | Hoofdstukmetadata en introducties per leerniveau |
| `data/dashboard/features.ts` | Welk Control Room-onderdeel na welk hoofdstuk vrijkomt |

## Sprint 2 — Whitepaper Experience

| Onderdeel | Wat het doet |
|---|---|
| `pages/WhitepaperPage.tsx` | Route `/chapter/01/play/:n?`: inhoudsopgave + actieve sectie; §12 opent na §1–11 |
| `chapters/whitepaper/SectionShell.tsx` | Vaste opbouw per sectie: citaat, uitleg op drie niveaus, opdracht, demo |
| `chapters/whitepaper/SectionNav.tsx` | Inhoudsopgave (desktop) en nummerstrook (mobiel) met voortgang |
| `chapters/whitepaper/demos/registry.ts` | Welke demo bij welke sectie hoort; ontbrekende demo's tonen "Coming soon" |
| `demos/parts.tsx` | `Step`, `Hash` (voorloopnullen oranje), `Verdict` (geldig/ongeldig), `Readout`, `Note` |
| `demos/TrustDemo.tsx` | §1 risico per betaling + kostenmodel tussenpersoon |
| `demos/TransactionDemo.tsx` | §2 UTXO kiezen, wisselgeld, secp256k1 ondertekenen, knoeien, dubbele uitgave |
| `demos/TimestampDemo.tsx` | §3 hashketen met gepubliceerde hashes |
| `demos/PowDemo.tsx` | §4 minen met instelbare moeilijkheid; keten herschrijven |
| `demos/NetworkDemo.tsx` | §5 zes stappen als netwerkschema; splitsing die zichzelf oplost |
| `demos/IncentiveDemo.tsx` | §6 verwachte opbrengst eerlijk minen tegenover aanval |
| `demos/PruneDemo.tsx` | §7 merkle-boom snoeien, root herberekenen; headers per jaar |
| `demos/SpvDemo.tsx` | §8 headers + merkle-bewijs stap voor stap; vals bewijs |
| `demos/CombineDemo.tsx` | §9 inputs samenvoegen, betaling + wisselgeld |
| `demos/PrivacyDemo.tsx` | §10 privacymodellen; adressen koppelen via gedeelde inputs |
| `demos/CalculationsDemo.tsx` | §11 log-grafiek van de aanvalskans; tabel uit de paper |
| `demos/ConclusionDemo.tsx` | §12 bouwstenen, filosofie, Launch the network (PlayerDecision) |
| `demos/demoBlock.ts` | Gedeeld gesimuleerd blok met acht transacties (§7 en §8) |
| `simulation/transactions/utxo.ts` · `signing.ts` | UTXO-regels in satoshis; echte secp256k1 |
| `simulation/blockchain/merkle.ts` · `hashChain.ts` | Merkle-boom en -bewijs (getest op blok 170); tijdstempelketen |
| `simulation/mining/miner.ts` | Proof-of-work met nul-bits, verwacht werk, herschrijfkosten |
| `simulation/governance/attack.ts` | Aanvalskans uit §11 (reproduceert de tabellen) |
| `utils/btcAmount.ts` | BTC-tekst ↔ satoshis zonder floating point |
| `store/playerStore.ts` | `PlayerDecision`s, opgeslagen als `genesis.player` |

Design token erbij: `--color-fault` (#ff5f52), alleen voor ongeldig of gebroken (handtekening, hash, regel).

## Spelmodus — `src/game/`, `src/pages/OpeningPage.tsx`, `src/pages/levels/`, `src/pages/chapters/`

| Onderdeel | Wat het doet |
|---|---|
| `game/Stage.tsx` | Volledig speelveld met netwerk-achtergrond, smalle balk, bewegingsschakelaar (`MotionToggle`, ook in de tycoon) |
| `game/dnd.tsx` | `DnDProvider`, `Draggable`, `DropZone`: slepen of tikken (oppakken → doel) |
| `game/Actor.tsx` | Personages (Alice, Bob, Charlie, Mallory, Bank) met "hand" en stemming |
| `game/Coin.tsx` · `Message.tsx` | Munt; betaalbericht met zegel (echte handtekening) |
| `game/Narration.tsx` | Eén regel verhaal + één opdracht |
| `game/ChoiceCards.tsx` · `ScrambleText.tsx` | Keuzes, Mallory's wijziging zichtbaar |
| `pages/OpeningPage.tsx` | De opening op `/` |
| `pages/levels/Level1Page.tsx` … `Level6Page.tsx` | Levels 1–3 (hoofdstuk 01) en extra levels 4–6 |
| `game/tycoon/engine.ts` | Genesis Tycoon: spelregels los van de weergave (blokken, difficulty, gebeurtenissen, doel), met unit tests |
| `pages/chapters/TycoonPage.tsx` | Hoofdstuk 02 · Genesis Tycoon op `/chapter/02/play` |
| `pages/chapters/tycoonLessons.tsx` | Aha-momenten: minen = gokken, difficulty, "Wat als" 51%, snelle check |
| `gameStore.levelStars` / `recordLevel` | Welke levels gespeeld zijn (de opslag heet nog "sterren"; sterren worden niet meer getoond) |

## Cypherpunk-stijl (15 november 2026)

| Onderdeel | Bestand | Wat het doet |
|---|---|---|
| CrtOverlay | `components/effects/CrtOverlay.tsx` | Vaste laag over de hele app: scanlines, vignet; rolbalk en flikkering alleen als beweging mag (`data-motion`) |
| PgpBlock | `components/ui/PgpBlock.tsx` | Bericht in PGP-stijl; de "handtekening" is de echte genesis-hash (vormgeving, geen echte PGP) |
| TerminalPath | `components/layout/HudFrame.tsx` | Shellprompt met het huidige pad, `satoshi@genesis:~/level/1$`, in alle kopbalken |
| `.type-in` · `.cursor` · `.prompt` | `index.css` | Regel wordt getypt (alleen visueel, tekst staat direct in de DOM), knipperende blokcursor, `> ` voor opdrachten |
| Stage / TycoonPage | | Speelveld in een terminalvenster met titelbalk |

## Tijdperk 1 · Wapenwedloop (sprint 3)

| Onderdeel | Bestand | Wat het doet |
|---|---|---|
| Engine | `game/era1/engine.ts` · `history.ts` | Spelregels en historische ijkpunten, deterministisch, getest |
| Computerspelers | `game/era1/bots.ts` | Strategieën voor de balanstest (`balance.test.ts`) en het meetinstrument (`balance/balance.sim.test.ts`, met `N=…`) |
| Era1Page | `pages/eras/Era1Page.tsx` | Scherm op `/chapter/03/play`: kop, bord, sneltoetsen |
| Ring · Legend | `pages/eras/era1/Ring.tsx` · `slices.ts` | De verdeling van de rekenkracht met de 50%-streep en de weg naar de halving |
| EventCard · Intro · End | `pages/eras/era1/Cards.tsx` | Berichten als mail, startscherm, eindstand of verlies |
| Crisis | `pages/eras/era1/Crisis.tsx` | De overflow-race: twee ketens, aftelklok, acties |
| Command | `pages/eras/era1/Command.tsx` | Actie als shellcommando met sneltoets en reden |
| LessonBody | `pages/eras/era1/Lessons.tsx` | De vier aha-momenten (soft fork, rode koningin, solo of samen, halving) |
