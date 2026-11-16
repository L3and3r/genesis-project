# Nog niet geïmplementeerd — na Sprint 2 (15 november 2026)

## Bekende punten (eerst oppakken)

| Punt | Toelichting | Voorstel |
|---|---|---|
| ~~Contrast gedimde tekst~~ | **Opgelost na akkoord:** `fg-3` is nu #828282: 5,2:1 op de achtergrond, 4,9:1 op panelen, 4,6:1 op kaarten (WCAG AA). | — |
| ~~FO: aantal whitepaper-secties~~ | **Besloten:** de Whitepaper Experience behandelt alle twaalf secties. | Vastgelegd in "Beslissingen na Sprint 1" in het project. |
| **Historische review** | Tijdlijnteksten en hoofdstukintroducties zijn opgesteld met bronnen, maar nog niet extern gecontroleerd. | Review vóór publicatie. |
| **Bundelgrootte** | Eén JS-bundel van 827 kB (258 kB gzip). Vite waarschuwt boven 500 kB. | Code-splitting per route (fase 8). |
| **Tycoon na 2009** | Het idee is één doorlopend spel tot nu, met hoofdstukken als tijdperken. Dat schuift de fasering uit de TO (fase 3 en verder) op en is nog niet besloten. | Besluit nemen vóór sprint 3. |
| **Speelse finale (§12)** | De lancering zit nu aan het eind van de whitepaper-modus; in de spelroute begint hoofdstuk 02 direct na level 3. | Een speelse finale, of bewust weglaten. |

## Functionaliteit uit FO/TO die nog komt

| Onderdeel | Status nu | Gepland |
|---|---|---|
| Hoofdstuk 00–01 | ✅ Spel (opening, levels 1–3, extra levels 4–6) en whitepaper-modus als verdieping | — |
| Hoofdstuk 02 | ✅ Genesis Tycoon, 3 januari – 5 oktober 2009 | — |
| Hoofdstuk 03 | ✅ Tijdperk 1 · Wapenwedloop speelbaar; aha-momenten en los startpunt volgen (sprint 3 stap 4–5) | Sprint 3 |
| Hoofdstukken 04–09 | Framework met metadata; vergrendeld; worden tijdperk 2–5 | Sprint 4–7 |
| Sandbox | Zichtbaar als "soon", route toont "Coming soon" | Fase 7 |
| Knowledge Base | Zichtbaar als "soon"; "Verder lezen" opent nu de externe primaire bron | Later |
| Achievements (FO §1.6, §1.8) | Niet aanwezig | Later |
| What-if-scenario's | Niet aanwezig | Fase 7 |
| Geluid | `soundEnabled` bestaat; schakelaar "binnenkort". Plan: Web Audio, gekoppeld aan animatiesnelheid | Later |
| Lightning-status in permanent dashboard (FO §1.8) | Niet aanwezig | Fase 6 |
| Difficulty adjustment | ✅ In de tycoon-engine (2016 blokken, ×4/÷4, minimum 1) | — |
| UTXO's | ✅ Engine en demo's (whitepaper-modus, level 6) | — |
| Mempool en fees | Niet gesimuleerd | Fase 4 |
| playerStore (TO §2.5) | ✅ Beslissingen worden opgeslagen (`genesis.player`) | — |
| historyStore (TO §2.5) | Niet nodig tot nu toe | Bij sandbox/what-if |
| Web Workers (TO §2.6) | Niet nodig: mining doet ~500 hashes/s zonder lange taken op de hoofdthread | Bij zwaardere simulaties |
| Meertaligheid | Hoofdstuk- en tijdlijninhoud staat centraal in `src/data/`; UI-teksten staan nog in componenten | Bij i18n-keuze |
| Toegankelijkheidsaudit | Basis aanwezig (focusstijlen, labels, toetsenbord in tijdlijn, minder beweging); geen volledige WCAG-audit | Fase 8 |
| Browsers | Automatisch getest in Chrome/Chromium; Firefox en Safari niet | Fase 8 |

## Bewuste vereenvoudigingen in de Control Room

- Blokken vanaf 6 zijn gesimuleerd: echte dubbele SHA-256, maar over een leesbare header-string i.p.v. de 80-byte serialisatie, en het target is "begint met 000" (~4.096 pogingen) i.p.v. een 256-bit getal.
- Merkle root van gesimuleerde blokken is een hash over gesimuleerde transactiegegevens, geen echte merkle-boom.
- Tijd: 1 echte seconde = 1 virtuele minuut. Hashrate, mempool en nodes zijn fictief (`SIM`).
- De simulatie wordt niet opgeslagen en begint elke sessie opnieuw na de echte blokken 0–5.

## Tijdelijk voor review (verwijderen vóór publicatie)

- Review-schakelaar in Instellingen ("Prototype · review"): simuleert voortgang en overschrijft echte voortgang.
- `?view=full` op de Control Room: toont de volledige eindtoestand.
- Route `/design-system`: interne referentie.

## Ontwerpbeslissingen (bevestigd na Sprint 1)

- **Taal:** titel- en merkcopy Engels, uitleg en UI Nederlands.
- **Tokens en hoeken:** sprintwaarden (#080808, haakse panelen) gaan voor op de TO-voorbeelden.
- **Contrast:** `fg-3` = #828282.
