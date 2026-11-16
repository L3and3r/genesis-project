# Proef · de overflow-nacht (16 november 2026)

## Waarom
Feedback van Leander op tijdperk 1: "Het ziet er mooi uit, maar het is niet veel meer dan op wat knoppen drukken en door het verhaal wandelen. Ik wil een écht gevoel: dat je er echt bij bent en echt invloed hebt."

Hij koos alle vier de richtingen:
1. achter je computer in 2010;
2. mensen overtuigen;
3. zelf het werk doen;
4. een wereld die afwijkt door jou.

Deze proef test die aanpak op één nacht, voordat we hem op het hele spel toepassen.

**Route:** `/proef/overflow`. Op het titelscherm staat de link "Proef: de overflow-nacht".

## Hoe het speelt (±8 minuten op snel, ±15 op normaal)
Zondag 15 augustus 2010, 18:00 UTC. Je bent Satoshi en je computer staat aan. De klok loopt (spatie pauze, 1 normaal, 2 snel).

**Je computer:** zes vensters met een teller voor ongelezen berichten:
- **chat:** #bitcoin-dev;
- **forum** en **mail;**
- **node:** het log, waarin elk nieuw blok van beide ketens binnenkomt;
- **code;**
- **mensen.**

Rechts staat de race tussen de ketens en een afvinklijst zonder uitleg.

**Zelf het werk doen**
1. **Node:** open blok 74.638 en dan de verdachte transactie. Je ziet 0,5 BTC erin en twee keer 92.233.720.368,54277039 BTC eruit. Met "Tel op zoals je node" zie je de 64-bits teller overlopen naar −0,00997538 BTC, en dus keurde de controle het goed.
2. **Code:** in `CheckTransaction()` zet je regels aan en uit, en bij de grens per output kies je het bedrag. De tests kosten 10 minuten. Elke verkeerde regel faalt op een andere test, met een hint zonder het antwoord:
   - **Alleen de som controleren:** de som is al overgelopen als je hem controleert.
   - **Blok 74.638 verbieden:** de volgende aanval in een ander blok komt erdoor.
   - **Grens van 1.000 BTC:** een gewone grote betaling sneuvelt.
   - **Juist:** een grens per output van 21 miljoen BTC. De echte reparatie had die grens plus de som-controle.
3. **Bouwen:** pas als alle tests slagen. Het bouwen kost 30 minuten.

**Mensen overtuigen.** Elk personage wil iets anders horen. Het verkeerde argument levert een hint op en 30 minuten wachten.

| Wie | Aandeel | Wat hem raakt | Bijzonder |
|---|---|---|---|
| koelkast | 22% | winst: "je verliest je beloning" | slaapt tot 07:00; je kunt hem alleen mailen, hij leest het als hij wakker is |
| sjoerd_mint | 12% | bewijs: "kijk zelf: transactie en tests" | werkt pas als je tests geslaagd zijn |
| vrijgeld | 9% | principe: "21 miljoen is de belofte" | |
| teun64 | 8% | "bijna iedereen is al over" | werkt pas boven 50%; eerder zeggen is liegen: −30% vertrouwen, en hij wantrouwt je |
| Bitwissel | exchange | "stop de stortingen" | niet gewaarschuwd? om 21:20 wordt hij opgelicht (wat als) |
| losse miners | 49% | via het forum (maximaal 2 argumenten), het alarmbericht, en als ze zien dat de rest overstapt | |

**De wereld kijkt mee.** Na een forumbericht volgen reacties: een bedankje, of twijfel als je geen bewijs gaf. In de chat komen tussenstanden, "meer dan de helft!", "nog maar 5 blokken achter", en de nacht om 03:00.

**Afloop**
- **Gered:** de goede keten wordt langer dan de foute. Dat is een soft fork: ook oude nodes stappen dan over.
- **Te laat:** na 30 uur is de foute keten nog de langste. Dat is een wat-als-einde: "De 184 miljard BTC blijven bestaan."

Op het eindscherm staat jouw nacht naast de echte: de draad om 18:08, de reparatie om 21:35 en het inhalen bij blok 74.691.

## Echt of verzonnen
- **Echt:** het blok, de transactie en de bedragen; de overloop naar −0,00997538 BTC (afgerond −0,01); 18:08 de draad "Strange block 74638"; 20:59 een eerste versie van de reparatie, 21:35 in de code; de grens van 21 miljoen per output en voor de som; ingehaald bij blok 74.691.
- **Verzonnen (spelregels):** de personages, hun aandelen en motieven; Bitwissel; de snelheden; de tijdslimiet van 30 uur.
- **Echte personen:** die komen in de proef niet als personage voor. De draad werd in het echt geopend door Jeff Garzik; in het spel is dat het verzonnen "kweekvijver".

## Techniek
- `src/game/overflow/engine.ts` bevat de spelregels: puur en deterministisch, met een echte 64-bits optelling (`addInt64`) en de regels die tegen de vier tests draaien. De tests staan in `engine.test.ts` (12).
- `src/pages/proef/OverflowPage.tsx` is het scherm: menubalk, vensters, race, afvinklijst, begin en einde.
- `src/pages/proef/overflow/Windows.tsx` bevat de vensters: node, code, forum, mensen en de berichtenstroom.
- `e2e/proef-overflow.spec.ts` speelt de nacht helemaal door: vinden, verkeerde en juiste regel, bouwen, overtuigen, forum, alarm, gered. Daarnaast test hij mobiel.

## Bronnen
- [Bitcoin Wiki: Value overflow incident (CVE-2010-5139)](https://en.bitcoin.it/wiki/CVE-2010-5139)
- [Learn Bitcoin: inflation bug postmortem (tijden 18:08, 20:59, 21:35; de grens van 21 miljoen)](https://www.learnbitcoin.com/rabbit-hole/inflation-bug-postmortem)
- [blockchain.com: blok 74.638 (3 transacties)](https://www.blockchain.com/btc/block/74638)
