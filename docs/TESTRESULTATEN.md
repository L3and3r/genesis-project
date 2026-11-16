# Testresultaten — Sprint 1

Datum: 12 november 2026 · Node.js 22.23 · Vite 8.3 · Chrome (headless)

## Samenvatting

| Controle | Resultaat |
|---|---|
| Lint (`npm run lint`, oxlint) | ✅ 0 fouten, 0 waarschuwingen |
| Typecheck (`tsc -b`) | ✅ geslaagd |
| Unit tests (`npm test`) | ✅ 41 / 41 geslaagd (8 bestanden) |
| End-to-end (`npm run test:e2e`) | ✅ 24 / 24 geslaagd (14 desktop 1440×900, 10 mobiel 390×844) |
| Console-errors | ✅ geen — elke e2e-test faalt automatisch bij een console-error of onafgevangen fout |
| Framerate Control Room | ✅ 60 fps, 0 ms aan lange taken (gemeten over 3 s, headless) |
| Productie-build | 577 kB JS (183 kB gzip), 52 kB CSS (12 kB gzip), fonts lokaal |

## Acceptatiecriteria (Sprint 1 §10)

| # | Criterium | Status | Bewijs |
|---|---|---|---|
| 1 | De applicatie start lokaal | ✅ | `npm run dev` en `npm run build && npm run preview`; e2e draait tegen de productie-build |
| 2 | De introductie werkt volledig | ✅ | e2e: START YOUR JOURNEY → tijdlijn → eerste gebeurtenis → doorklik; Enter-toets |
| 3 | Navigeren tussen schermen | ✅ | e2e: intro → probleem, hoofdstuk 00 → 01, tijdlijn, mobiele onderbalk |
| 4 | De tijdlijn werkt interactief | ✅ | e2e: klikken, pijltjestoetsen, categoriefilter, bronlink |
| 5 | Het dashboard wordt correct weergegeven | ✅ | e2e: echte blokken met verificatie, vergrendelde panelen, meegroeien per hoofdstuk |
| 6 | De blockchainanimatie functioneert | ✅ | e2e: de simulatie vindt binnen 45 s een blok met echte proof-of-work; de grens echt/simulatie verschijnt |
| 7 | Hoofdstukselectie werkt | ✅ | e2e + unit: statussen, vergrendeling, 01 eerlijk "coming soon", leerniveau wisselt inhoud |
| 8 | Voortgang wordt lokaal opgeslagen | ✅ | unit: opslaan, herladen, wissen, gemanipuleerde en geblokkeerde opslag; e2e: hoofdstuk 00 voltooien, herladen, Continue journey |
| 9 | De applicatie is responsive | ✅ | e2e: geen horizontale scroll op 9 routes bij 390 px; schermafbeeldingen desktop/tablet/mobiel beoordeeld |
| 10 | De visuele stijl is consistent | ✅ (handmatig) | Eén set design tokens en basiscomponenten; schermafbeeldingen per stap beoordeeld. Zie contrastpunt in NOG-NIET-GEIMPLEMENTEERD.md |
| 11 | Geen kritieke console-errors | ✅ | e2e-fixture faalt bij elke error; alle 24 geslaagd |
| 12 | Belangrijkste interacties getest | ✅ | 41 unit + 24 e2e (lijsten hieronder) |

## Unit tests (41)

**Protocol en cryptografie**
- SHA-256: lege string, "abc", 448-bit bericht (NIST-testvectoren)
- Echte blokken 0–5: elke 80-byte header hasht naar de bekende block-hash; elk blok verwijst naar zijn voorganger; genesis heeft height 0 en geen voorganger
- Genesis-coinbase hasht naar de merkle root en bevat de krantenkop
- Eén veranderde nonce maakt een blok ongeldig
- Block subsidy: 50 BTC bij genesis; halving bij 210.000, 420.000, 630.000 en 840.000; 0 na 64 halvings
- Totale uitgifte exact 20.999.999,9769 BTC (≤ 21 miljoen); formattering zonder floating point
- Gesimuleerde keten: verwijzing naar vorige hash, aangepast blok ongeldig, demo-target

**Spel en opslag**
- Hoofdstukstatussen, starten, vergrendeling, ontgrendelen van 02 na 00 + 01
- Opslaan, herstellen na herladen, gemanipuleerde opslag ontgrendelt niets, wissen, doorwerken als localStorage faalt
- Double-spend-model: zonder grootboek €300 aan claims uit €100, met bank geweigerd, ongeldige bedragen
- Herkomstlabels: SIM, HIST en RULE altijd zichtbaar bij een getal

## End-to-end tests (24)

**Desktop**
- Introductie: START YOUR JOURNEY toont tijdlijn en eerste gebeurtenis; Enter start de reis
- Hoofdstuk 00: scenario's doorlopen voltooit het hoofdstuk en dat blijft bewaard na herladen
- Tijdlijn: selecteren, toetsenbord en filter
- Hoofdstukken: 00/01 beschikbaar, rest vergrendeld, 01 "coming soon", leerniveau wisselt inhoud; vergrendeld hoofdstuk toont vereiste
- Control Room: echte blokken geverifieerd + krantenkop; keten groeit; meegroeien per hoofdstuk; rondleiding eenmalig
- Opslag: wissen met bevestiging; app werkt bij geblokkeerde opslag
- Minder beweging: systeeminstelling gerespecteerd, intro blijft werken
- Niet-gebouwde onderdelen gemarkeerd als "soon" / "coming soon"

**Mobiel (390 × 844)**
- Geen horizontale scroll op `/`, `/before-bitcoin`, `/timeline`, `/control-room`, `/chapters`, `/chapter/00`, `/chapter/01`, `/chapter/05`, `/sandbox`
- Navigatie via de onderbalk

## Gevonden en opgelost tijdens het testen (selectie)

- Validatie van gesimuleerde blokken controleerde de merkle root niet (unit test ving het).
- Framerate zakte naar 38 fps door `backdrop-blur` op elk paneel; verwijderd → 60 fps.
- Blokken schoven over het genesis block heen bij krappe breedte; beschikbare ruimte wordt nu gemeten.
- Labels op tijdlijnen overlapten; verdeling over banen.
- Scrollpositie bleef staan bij wisselen van pagina.
- Vitest probeerde de Playwright-bestanden te draaien; testpaden gescheiden.

## Niet getest

- Firefox en Safari (alleen Chrome/Chromium).
- Echte telefoons en tablets (alleen viewport-emulatie).
- Volledige WCAG-audit en schermlezers.

---

# Sprint 2 — tussenstand na stap 3

| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten, 0 waarschuwingen |
| Unit tests | ✅ 94 / 94 (14 bestanden; nieuw: `btcAmount` — parsen zonder floating point, 0,1 + 0,2 = 0,3 exact) |
| End-to-end | ✅ 35 / 35 (nieuw: `whitepaper-demos.spec.ts` met 5 tests; mobiele scrollcheck nu ook op §1–§4) |

Nieuwe e2e-tests:
- §1: fout antwoord geeft een hint, drie goede antwoorden ronden af; kostenmodel reageert op het bedrag
- §2: vergeten wisselgeld wordt herkend (0,7 BTC fee), ondertekenen, wijzigen na ondertekenen maakt de handtekening ongeldig, Mallory's wijziging wordt geweigerd, dubbele uitgave: de tweede transactie wordt geweigerd
- §3: wijzigen van item #1 breekt 4 van de 5 gepubliceerde hashes; herstel
- §4: minen op 8 bits, blok 2 wijzigen, keten herschrijven
- Sectievoortgang blijft bewaard na herladen

Gevonden en opgelost: na het wijzigen van blok 2 bleven blok 3 en 4 als "geldig" gemarkeerd, omdat hun opgeslagen verwijzing niet tegen de nieuwe hash werd gecontroleerd. Nu cascadeert de controle: verwijzing naar een oude hash, of bouwen op een ongeldig blok, maakt een blok ongeldig.

## Sprint 2 — tussenstand na stap 4

| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten, 0 waarschuwingen |
| Unit tests | ✅ 97 / 97 (nieuw: uitgangspunten §6–§8: 30% → eerlijk wint, > 50% → aanval slaagt altijd, bewijs = 3 hashes, vals bewijs faalt) |
| End-to-end | ✅ 43 / 43 (nieuw: `whitepaper-demos-2.spec.ts` met 4 tests; mobiele scrollcheck ook op §5–§8) |

Gevonden en opgelost: de merkle-boom in §7 liep op 390 px over de rand van het paneel; minimale breedte verkleind.

## Sprint 2 — tussenstand na stap 5

| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten, 0 waarschuwingen |
| Unit tests | ✅ 99 / 99 (nieuw: lancering → 01 voltooid, 02 en blokdetails open, reset wist beslissing; ontgrendelen per voorganger) |
| End-to-end | ✅ 49 / 49 (nieuw: `whitepaper-demos-3.spec.ts` met 4 tests, waaronder de lancering met herladen; mobiele scrollcheck ook op §9–§10) |

Gevonden en opgelost:
- Na de lancering bleef hoofdstuk 02 dicht zolang 00 niet af was. De ontgrendelregel is aangepast (zie plan).
- De labels van de grafiek in §11 waren op 390 px onleesbaar klein; de grafiek past zich nu aan de breedte aan.

## Bijsturing spelvorm — prototype

| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten, 0 waarschuwingen |
| Unit tests | ✅ 100 / 100 (nieuw: sterren per level) |
| End-to-end | ✅ 54 / 54 (nieuw: `game.spec.ts`: opening met tikken en met slepen, level 1 volledig met 3 sterren en bewaarde voortgang; oude intro-tests nu op `/intro`; mobiele scrollcheck op `/level/1`) |
| Handmatig doorgespeeld | ✅ desktop 1440 en mobiel 390, met echte sleepbewegingen, geen console-errors |

## Spelmodus — level 2
✅ 56 / 56 end-to-end (nieuw: level 2 volledig doorgespeeld; mobiele scrollcheck op `/level/2`). Gevonden en opgelost: blok 3 bleef groen na het wijzigen van blok 1 (controle cascadeert nu); op mobiel viel het nieuwe blok buiten beeld (rij scrolt nu mee).

## Spelmodus — level 3
✅ Alle end-to-end tests geslaagd (nieuw: level 3 volledig doorgespeeld, met controle van 100% → 20% uit de formule; mobiele scrollcheck op `/level/3`).

## Spelmodus — level 4
✅ Alle end-to-end tests geslaagd (nieuw: level 4 doorgespeeld, controle 2.160 BTC en "5× minder"; mobiele scrollcheck op `/level/4`).

## Spelmodus — level 5
✅ Alle end-to-end tests geslaagd (nieuw: level 5 doorgespeeld, controle 2.000 B → 346 B, echt bewijs klopt, vals bewijs faalt; mobiele scrollcheck op `/level/5`).

## Spelmodus — level 6
✅ Alle end-to-end tests geslaagd (nieuw: level 6 doorgespeeld met wisselgeld en privacyvraag; na alle levels opent de finale en werkt de lancering; mobiele scrollcheck op `/level/6`).

## Inkorting H01 en hoofdstuk 02
✅ 67 / 67 end-to-end (nieuw: hoofdstuk 02 volledig doorgespeeld met controle van de echte krantenkop en nonce; level 3 rondt hoofdstuk 01 af; extra level 6 leidt naar hoofdstuk 02; hoofdstukkaart 01 start bij level 1; mobiele scrollcheck op `/chapter/02/play`).

## Hoofdstuk 02 als levenssimulatie
✅ Unit: 6 nieuwe tests voor de spelregels (genesis 18:15, aankondiging 19:27, Hal 11 jan, betalen vanaf 12 jan, blokhoogte 0→1→170, vanzelf in slaap, pauze). ✅ End-to-end: hoofdstuk 02 volledig doorgespeeld via menu's, tijdsnelheid en energie; verhaalversie bereikbaar.

## Hoofdstuk 02 als tycoon
✅ Unit: 111 / 111 (11 voor de tycoon-engine: starten, ±36 min per blok met 1 CPU, alle blokken van jou als je alleen bent, difficulty-regels, Hal-gebeurtenis, decentralisatie, afhaken bij overheersen, wachttijd voor werven en weggeven, doel, einde op 5 okt 2009).
✅ End-to-end: 68 / 68 (nieuw: tycoon doorgespeeld van genesis block via Hal tot de eerste wisselkoers en "Hoofdstuk 02 voltooid"; mobiele scrollcheck `/chapter/02/play` op 390 px).
Opgelost: horizontale scroll op mobiel door de blokkenstrook; doel was te snel haalbaar door onbeperkt weggeven (nu 1× per 3 dagen).

## Aha-momenten in de tycoon (13 november 2026)
✅ Unit: 113 / 113 (nieuw: terugdraaien lukt en kost miners; "niet doen" zonder schade; eerste difficulty-aanpassing pauzeert met gemeten bloktijd).
✅ End-to-end: 68 / 68. De tycoontest controleert nu: echte genesis-hash na het gokken, de "Wat als"-keuze, de difficulty-les en de drie vragen. 6× herhaald onder parallelle belasting: stabiel.

## Afronding sprint 2 (15 november 2026)
Node.js 22.23 · Chrome (headless) · desktop 1440×900 en mobiel 390×844

| Controle | Resultaat |
|---|---|
| Lint (oxlint) | ✅ 0 fouten, 0 waarschuwingen |
| Typecheck (`tsc -b`) | ✅ geslaagd |
| Unit tests | ✅ 113 / 113 (16 bestanden) |
| End-to-end | ✅ 67 / 67 |
| Console-errors | ✅ geen (elke e2e-test faalt bij een console-error) |
| Productie-build | 774 kB JS (242 kB gzip), 64 kB CSS (14 kB gzip); Vite waarschuwt boven 500 kB |

Wijzigingen in de tests:
- **Nieuw:** `doorloop.spec.ts` speelt als nieuwe speler opening → level 1 → 2 → 3 → begin hoofdstuk 02, zonder tussendoor adressen te openen, op desktop én mobiel; controleert ook dat de titel daarna "Verder: hoofdstuk 02" aanbiedt.
- **Nieuw:** oude adressen `/intro` en `/chapter/02/verhaal` sturen door.
- **Aangepast:** minder-beweging-test draait nu op de opening en de tycoon (de knop is uitgeschakeld bij systeeminstelling).
- **Vervallen:** de twee tests van de oude introductie (START YOUR JOURNEY, Enter), de scrollcheck op `/intro` en de test van de verhaalversie.

Handmatig bekeken: tycoon met de nieuwe beweging-knop op 1440 en 390 px; de bovenbalk blijft op één regel (desktop) en loopt netjes door (mobiel).

## Cypherpunk-stijl (15 november 2026)
| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten |
| Unit tests | ✅ 113 / 113 |
| End-to-end | ✅ 67 / 67 (standaard aantal workers) |
| Vloeiendheid | ✅ 60 fps, 0 ms lange taken op `/`, `/control-room`, `/chapter/02/play` (3 s gemeten) |
| Productie-build | 776 kB JS (242 kB gzip), 63 kB CSS (14 kB gzip) |

Nieuw in de tests: CRT-laag aan bij beweging en uit bij "minder beweging"; titelscherm toont het PGP-blok en het manifest-citaat.
Gevonden: met 4 parallelle browsers op 2 kernen haperde de doorlooptest. Oorzaak: level 2 rekende het minen synchroon in de klik. Nu vooruitgerekend; de klik reageert direct.
Handmatig bekeken op 1440 en 390 px: opening, titel, level 1, tycoon, Control Room, whitepaper §2, hoofdstukken, tijdlijn, hoofdstuk 00.

## Sprint 3 · tijdperk 1 (16 november 2026)
| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten |
| Unit tests | ✅ 133 / 133 (nieuw: 14 regels en ijkpunten van tijdperk 1, 6 balanstests) |
| End-to-end | ✅ 70 / 70 (nieuw: 3 voor tijdperk 1), era1-tests 2× herhaald: stabiel |
| Console-errors | ✅ geen |
| Productie-build | 827 kB JS (258 kB gzip) |

Gevonden en opgelost: twee berichten kort na elkaar stonden heel even allebei in beeld; het volgende bericht wacht nu tot het vorige weg is.

## Sprint 3 stap 4 · aha-momenten (16 november 2026)
| Controle | Resultaat |
|---|---|
| Lint + typecheck | ✅ 0 fouten |
| Unit tests | ✅ 138 / 138 (nieuw: 5 voor de aha-momenten) |
| End-to-end | ✅ 71 / 71 (nieuw: solo of samen; soft fork en Satoshi-moment in de doorloop) |
| Console-errors | ✅ geen |
| Productie-build | 839 kB JS (260 kB gzip) |

Bekeken op 1440 en 390 px: alle vier de uitleg-berichten en het Satoshi-bericht, zonder horizontaal scrollen.
Bijgestuurd na het kijken: op de rode koningin stonden difficulty (×54) en netwerkgroei (×15) naast elkaar; dat verwarde. Nu: netwerkgroei en jouw aandeel.
