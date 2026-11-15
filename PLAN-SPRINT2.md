# Sprint 2 — Whitepaper Experience · Implementatieplan

Fase 2 uit de TO (§3.1). Status: **akkoord** (echte secp256k1, kort citaat per sectie, alle 12 secties).

| Stap | Status |
|---|---|
| 1 Data en engines | ✅ 46 nieuwe unit tests; merkle getest op echt blok 170; §11-tabellen exact |
| 2 Reader-framework | ✅ 12 secties × 3 niveaus + citaat, inhoudsopgave, opdracht/demo-opbouw, voortgang + playerStore, 01 startbaar |
| 3 Secties 1–4 | ✅ vier demo's met opdracht; 5 nieuwe e2e-tests; rode kleur `fault` alleen voor ongeldig/gebroken |
| 4 Secties 5–8 | ✅ vier demo's met opdracht; 3 unit + 4 e2e-tests erbij |
| 5 Secties 9–12 + lancering | ✅ vier demo's; Launch the network voltooit 01, opent 02 en blokdetails in de Control Room |
| 6 Testen, demo, documentatie | ✅ 15 nov: alles groen (113 unit, 67 e2e); doorlooptest opening → level 3 → hoofdstuk 02 op desktop en mobiel; oude routes doorgestuurd; README, docs en demo bijgewerkt |

## Doel

Hoofdstuk 01 volledig speelbaar maken: de speler is Satoshi en legt de wereld de whitepaper uit, sectie voor sectie, niet als tekst maar als interactieve demonstraties. Aan het eind besluit de speler het netwerk te lanceren. Dat voltooit hoofdstuk 01 en opent hoofdstuk 02.

## Ervaring

- Route `/chapter/01/play`. Links staat het "document": de twaalf secties als inhoudsopgave met voortgang. Rechts staat de actieve sectie.
- Elke sectie heeft vijf vaste onderdelen (FO §1.4):
  1. **Uitleg** in drie niveaus (Beginner / Intermediate / Deep Dive).
  2. **Visual**: een animatie die het mechanisme laat zien.
  3. **Demo**: iets dat echt rekent, geen nagespeeld effect.
  4. **Opdracht**: een korte actie of vraag; pas daarna telt de sectie als gedaan.
  5. **Bron**: een kort citaat (< 15 woorden) uit de whitepaper met sectienummer, plus een link naar de PDF.
- Volgorde is vrij, maar de opdracht van sectie 12 (het netwerk lanceren) opent pas als 1–11 gedaan zijn.
- Aan het eind: de filosofie samengevat en de knop **Launch the network**. Die legt een `PlayerDecision` vast, voltooit 01 en zet in de Control Room de eerste nieuwe onderdelen open.

## Per sectie

| # | Sectie | Demo (echt gerekend) | Opdracht |
|---|---|---|---|
| 1 | Introduction | Kosten van vertrouwen: een omkeerbare betaling via een tussenpersoon tegenover een onomkeerbare betaling | Kies welke partij in elk geval risico loopt |
| 2 | Transactions | Transactie bouwen: UTXO kiezen, bedrag, wisselgeld, **echt ondertekenen** en verifiëren; één byte wijzigen maakt de handtekening ongeldig | Stuur 0,3 BTC uit een UTXO van 1 BTC en zorg voor correct wisselgeld |
| 2b | Double spending | Twee tegenstrijdige transacties met dezelfde UTXO; zonder volgorde zijn beide geldig | Ontdek dat je een gedeelde volgorde nodig hebt |
| 3 | Timestamp Server | Keten van hashes (echte SHA-256); een oud item wijzigen breekt alle latere hashes | Pas iets aan en bekijk welke links breken |
| 4 | Proof-of-Work | Zelf een blok minen (nonce, target, moeilijkheid instelbaar); daarna kosten van het herschrijven van eerdere blokken | Vind een geldige hash; herschrijf blok 2 en zie wat het kost |
| 5 | Network | De zes stappen uit de paper als animatie; twee miners vinden tegelijk een blok en de keten met het meeste werk wint | Kies bij een splitsing welke keten nodes volgen |
| 6 | Incentive | Beloning (50 BTC) + fees; rekenmodel "eerlijk minen of aanvallen" | Bereken wat een aanvaller met 30% rekenkracht kiest |
| 7 | Reclaiming Disk Space | Echte merkle-boom bouwen; takken snoeien, root blijft gelijk; 80 bytes × 6 × 24 × 365 ≈ 4,2 MB per jaar | Snoei een blok tot alleen jouw transactie overblijft |
| 8 | Simplified Payment Verification | Merkle-bewijs: inclusie aantonen met log₂(n) hashes | Verifieer een betaling met alleen headers + bewijs |
| 9 | Combining and Splitting Value | Meerdere inputs samenvoegen, meerdere outputs maken | Betaal 1,7 BTC met UTXO's van 0,5 / 0,8 / 0,6 |
| 10 | Privacy | Traditioneel model tegenover het Bitcoin-model; nieuw sleutelpaar per transactie; koppelen via gedeelde inputs | Wijs aan welke adressen aan elkaar gekoppeld zijn |
| 11 | Calculations | Kans dat een aanvaller z blokken achterstand inhaalt (formule uit de paper), grafiek; reproduceert de tabel (q = 0,1, z = 5 → 0,0009137) | Hoeveel bevestigingen bij q = 0,3 voor < 0,1%? |
| 12 | Conclusion | De bouwstenen op één scherm, met de filosofie: geen centrale autoriteit, geen toestemming nodig, verifieerbare regels, open source, voorspelbare uitgifte | **Launch the network** |

## Techniek

**Nieuwe simulatiemodules** (los van de UI, met unit tests, TO §2.4 en §2.9):
- `simulation/transactions/utxo.ts`: UTXO-set, invoerselectie, wisselgeld, fee, validatie (geen dubbel gebruik, som in ≥ som uit), alles in satoshis.
- `simulation/transactions/signing.ts`: sleutelpaar, ondertekenen, verifiëren (zie vraag 1).
- `simulation/blockchain/hashChain.ts`: timestamp-keten.
- `simulation/blockchain/merkle.ts`: merkle root zoals Bitcoin (dubbele SHA-256, laatste element dupliceren bij oneven), merkle-bewijs, verificatie.
- `simulation/mining/miner.ts`: hergebruik van de bestaande SHA-256 met instelbaar target; zwaarder werk in een Web Worker.
- `simulation/governance/attack.ts`: aanvalskans uit sectie 11 en het incentive-rekenmodel.

**UI:**
- `chapters/whitepaper/`: `WhitepaperReader` (layout + inhoudsopgave), `SectionShell` (de vijf onderdelen), per sectie een eigen demo-component.
- Inhoud per sectie en niveau in `data/whitepaper/sections.ts`.

**State:**
- gameStore: `sectionProgress` per sectie.
- `playerStore` (TO §2.5) voor `PlayerDecision`s, met opslag.

**Kwaliteit:** unit tests per module, e2e voor de hele doorloop van 01, mobiel-check, geen console-errors.

**Verificatie tegen het echte protocol:**
- Merkle root van een echt blok met meerdere transacties.
- De berekeningstabel uit sectie 11.

## Stappen (met stop voor controle na elke stap)

1. Data en engines: UTXO, signing, merkle, hash-keten, aanvalskans, met tests.
2. Reader-framework: layout, inhoudsopgave, `SectionShell`, voortgang en opslag.
3. Secties 1–4 (inclusief double spending).
4. Secties 5–8.
5. Secties 9–12 en Launch the network; koppeling met Control Room en hoofdstuk 02.
6. Testen, demo bijwerken, documentatie.

## Besluiten

1. Handtekeningen: echte secp256k1 via `@noble/secp256k1` 3.2.
2. Citaten: één kort citaat (< 15 woorden) per sectie, met sectienummer en link naar de PDF.
3. Omvang: alle twaalf secties in sprint 2.

## Stap 3 — opgeleverd

| § | Demo | Wat echt gerekend wordt | Opdracht klaar als |
|---|---|---|---|
| 1 | `TrustDemo` | Kostenmodel tussenpersoon in centen (verzonnen tarief €0,30 + 1,5%, gelabeld SIM) | Drie risicovragen goed (verkoper / koper / niemand extra) |
| 2 | `TransactionDemo` | UTXO-validatie in satoshis, echte secp256k1-handtekening, verificatie na wijzigen, dubbele uitgave in twee volgordes | Ondertekend met correct wisselgeld én dubbele uitgave verwerkt |
| 3 | `TimestampDemo` | SHA-256-keten; gepubliceerde hashes tegenover herberekende | Een niet-laatste item gewijzigd |
| 4 | `PowDemo` | Dubbele SHA-256 met 8–20 nul-bits in tijdsblokjes per frame; keten van 4 blokken herschrijven | Geldige hash gevonden én gewijzigde keten opnieuw gemined |

**Bewuste vereenvoudigingen (gedocumenteerd in code):**
- Transacties worden als leesbare tekst gehasht, niet in het binaire Bitcoin-formaat; adressen zijn ingekorte SHA-256 van de publieke sleutel.
- Moeilijkheid in nul-bits in plaats van een 256-bit target uit `nBits`; de PoW-blokken hashen tekst, geen 80-byte header.
- Minen draait op de main thread in blokjes van ~12 ms per frame (~90.000 hashes/s): soepel genoeg voor ≤ 20 bits. Een Web Worker volgt pas als zwaardere simulaties dat vragen (fase 3).
- Voor de opdracht van §2 moet precies de UTXO van 1 BTC gebruikt worden en is een fee tot 0,001 BTC toegestaan.

## Stap 4 — opgeleverd

| § | Demo | Wat echt gerekend wordt | Opdracht klaar als |
|---|---|---|---|
| 5 | `NetworkDemo` | Zes stappen als netwerkschema; splitsing waarbij de vinder van #102 willekeurig wordt gekozen, gewogen naar rekenkracht (55/45) | Splitsing opgelost en goed antwoord op "wat gebeurt er met het andere blok?" |
| 6 | `IncentiveDemo` | `incentiveComparison` met aanvalskans uit §11; aandeel, bevestigingen en buit instelbaar | Bij 30% het juiste antwoord gekozen (modeluitkomst, dus ook bij andere instellingen correct) |
| 7 | `PruneDemo` | Echte merkle-boom over 8 txid's; root wordt herberekend uit wat na het snoeien over is | Alleen jouw transactie nog volledig bewaard |
| 8 | `SpvDemo` | Merkle-bewijs stap voor stap hashen tegen de root in een header; vals bewijs faalt | Echt bewijs geaccepteerd én vals bewijs geweigerd |

**Bewuste vereenvoudigingen:**
- §5: zes vaste nodes; de splitsing begint altijd 55/45. De paper zegt "langste keten"; in de demo staat erbij dat Bitcoin de keten met het meeste werk volgt.
- §6: rekenmodel met verwachte waarden, vaste beloning (50 BTC, 144 blokken), zonder fees of stroomkosten. Boven 50% zegt het model "aanvallen"; de demo legt uit dat Satoshi's argument (de waarde van je eigen munten) niet in de som zit.
- §7: transactiegrootte 250 bytes is indicatief. De demo-headers zijn geen echte 80-byte headers.
- §8: de headers zijn gesimuleerd (hash van vorige + root + hoogte), maar het merkle-bewijs is exact zoals Bitcoin het controleert.

## Stap 5 — opgeleverd

| § | Demo | Wat echt gerekend wordt | Opdracht klaar als |
|---|---|---|---|
| 9 | `CombineDemo` | Drie UTXO's (0,5 / 0,8 / 0,6) samenvoegen; validatie, secp256k1-handtekening, nieuwe UTXO-set | Betaling van 1,7 BTC met wisselgeld verstuurd |
| 10 | `PrivacyDemo` | Twee privacymodellen uit de paper; koppelen via "common input ownership" over vier transacties | Precies de drie koppelbare adressen gekozen |
| 11 | `CalculationsDemo` | Formule uit §11 voor z = 0–30 bij gekozen q (log-grafiek); tabel q = 0,1 zoals in de paper | Juiste z voor q = 30% (24) |
| 12 | `ConclusionDemo` | Overzicht van de bouwstenen en de filosofie; besluit | **Launch the network** |

**Lancering:** legt `PlayerDecision` `01.launch-network` vast (met gevolgen), rondt §12 en hoofdstuk 01 af. Gevolgen: hoofdstuk 02 ontgrendeld (inhoud volgt later, eerlijk gemarkeerd) en in de Control Room de blokdetails (header, merkle root, nonce), die nu na 01 openen in plaats van na 02.

**Gewijzigde regel voor ontgrendelen:** een hoofdstuk gaat open zodra zijn voorganger voltooid is. Voorheen moest ook 00 af zijn voordat 02 openging; nu volstaat 01. Het huidige hoofdstuk blijft het eerste open hoofdstuk dat nog niet af is.

**Overig:** geschatte speelduur van 01 aangepast van 15 naar 40 minuten.

**Bewuste vereenvoudigingen:**
- §9: één handtekening over de hele transactie; in Bitcoin ondertekent elke input apart.
- §10: de adressen zijn verzonnen korte codes; alleen de common-input-vuistregel wordt gebruikt (geen wisselgeld-heuristiek).
- §12: "Open source" en "voorspelbare uitgifte" komen uit de software van januari 2009, niet uit de paper; dat staat er per principe bij.
