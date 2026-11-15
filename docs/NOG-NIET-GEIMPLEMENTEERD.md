# Nog niet geïmplementeerd — na Sprint 1

## Bekende punten (eerst oppakken)

| Punt | Toelichting | Voorstel |
|---|---|---|
| ~~Contrast gedimde tekst~~ | **Opgelost na akkoord:** `fg-3` is nu #828282: 5,2:1 op de achtergrond, 4,9:1 op panelen, 4,6:1 op kaarten (WCAG AA). | — |
| ~~FO: aantal whitepaper-secties~~ | **Besloten:** de Whitepaper Experience behandelt alle twaalf secties. | Vastgelegd in "Beslissingen na Sprint 1" in het project. |
| **Historische review** | Tijdlijnteksten en hoofdstukintroducties zijn opgesteld met bronnen, maar nog niet extern gecontroleerd. | Review vóór publicatie. |
| **Bundelgrootte** | Eén JS-bundel van 577 kB (183 kB gzip). Vite waarschuwt boven 500 kB. | Code-splitting per route (fase 8). |

## Functionaliteit uit FO/TO die nog komt

| Onderdeel | Status nu | Gepland |
|---|---|---|
| Hoofdstuk 01 — Whitepaper Experience | Volledig speelbaar als whitepaper-modus. Spelmodus: alleen level 1 (prototype); levels 2–6 en finale volgen na akkoord (zie SPELMODUS.md) | Bijsturing spelvorm |
| Hoofdstukken 02–09 | Framework met metadata; vergrendeld; geen inhoud | Fase 3–6 |
| Sandbox | Zichtbaar als "soon", route toont "Coming soon" | Fase 7 |
| Knowledge Base | Zichtbaar als "soon"; "Verder lezen" opent nu de externe primaire bron | Later |
| Achievements (FO §1.6, §1.8) | Niet aanwezig | Later |
| What-if-scenario's | Niet aanwezig | Fase 7 |
| Geluid | `soundEnabled` bestaat; schakelaar "binnenkort". Plan: Web Audio, start op START YOUR JOURNEY, gekoppeld aan animatiesnelheid | Later |
| Lightning-status in permanent dashboard (FO §1.8) | Niet aanwezig | Fase 6 |
| Difficulty adjustment, mempool-fees, UTXO's | Niet gesimuleerd | Fase 3–4 |
| playerStore, historyStore (TO §2.5) | Niet nodig in sprint 1; game- en settingsStore dekken de eisen | Wanneer beslissingen worden opgeslagen |
| Web Workers (TO §2.6) | Niet nodig: mining doet ~500 hashes/s zonder lange taken op de hoofdthread | Bij zwaardere simulaties |
| Meertaligheid | Hoofdstuk- en tijdlijninhoud staat centraal in `src/data/`; UI-teksten staan nog in componenten | Bij i18n-keuze |
| Toegankelijkheidsaudit | Basis aanwezig (focusstijlen, labels, toetsenbord in tijdlijn, minder beweging); geen volledige WCAG-audit | Fase 8 |
| Browsers | Automatisch getest in Chrome/Chromium; Firefox en Safari niet | Fase 8 |

## Bewuste vereenvoudigingen in de Control Room

- Blokken vanaf 6 zijn gesimuleerd: echte dubbele SHA-256, maar over een leesbare header-string i.p.v. de 80-byte serialisatie, en het target is "begint met 000" (~4.096 pogingen) i.p.v. een 256-bit getal.
- Merkle root van gesimuleerde blokken is een hash over gesimuleerde transactiegegevens, geen echte merkle-boom.
- Tijd: 1 echte seconde = 1 virtuele minuut. Hashrate, mempool en nodes zijn fictief (`SIM`).
- De simulatie wordt niet opgeslagen en begint elke sessie opnieuw na de echte blokken 0–5.

## Tijdelijk voor review (verwijderen zodra hoofdstukken speelbaar zijn)

- Review-schakelaar in Instellingen ("Prototype · review"): simuleert voortgang en overschrijft echte voortgang.
- `?view=full` op de Control Room: toont de volledige eindtoestand.
- Route `/design-system`: interne referentie.

## Ontwerpbeslissingen (bevestigd na Sprint 1)

- **Taal:** titel- en merkcopy Engels, uitleg en UI Nederlands.
- **Tokens en hoeken:** sprintwaarden (#080808, haakse panelen) gaan voor op de TO-voorbeelden.
- **Contrast:** `fg-3` = #828282.
