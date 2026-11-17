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

## Versie 2 (17 november 2026): keuzes met een prijs
Feedback: "de gameplay zint me nog niet helemaal". Oorzaak in versie 1: elke keuze had één goed antwoord, fout kiezen kostte niets, en je kon alles tegelijk doen. Versie 2 draait om drie regels.

1. **Alles kost jouw tijd.** Je kunt maar één ding tegelijk: narekenen 5 min, tests 10, chatten 10, mailen 5, forumbericht 15, mailinglijst 10. Alleen bouwen (30 min) doet je computer, dan heb je je handen vrij. Bovenin staat waar je mee bezig bent.
2. **Je mag ook het verkeerde uitbrengen.** Testen is niet verplicht en scheelt 10 minuten. De wereld laat merken wat je versie doet:
   - **Houdt niets tegen** (alleen de som): na 40 minuten merkt sjoerd_mint het.
   - **Te streng** (grens 1.000 BTC): na 90 minuten kan de exchange niet meer uitbetalen.
   - **Noodfix** (alleen blok 74.638 verbieden): werkt drie uur, dan komt de aanval terug.
   - In alle drie gevallen wordt de versie teruggetrokken: −25% vertrouwen, de losse miners haken grotendeels af, en je bouwt 0.3.10.1.
3. **Snelle wegen hebben een prijs.**
   - **koelkast (22%) slaapt tot 07:00.** Mailen kost niets maar duurt de hele nacht. Wakker bellen kan: dan wil hij 600 BTC voor zijn gemiste blokken. Betalen werkt meteen, maar 45 minuten later staat het op het forum ("wie betaalt, beslist?"): −25% vertrouwen.
   - **teun64 (8%) volgt de meerderheid.** Zeggen dat iedereen al over is, werkt direct. Is het na een uur nog niet waar, dan komt het uit: hij zet zijn oude versie terug, wil niets meer van je horen, en je verliest 30% vertrouwen. Is het dan wel waar, dan merkt niemand het.
   - **sjoerd_mint (12%) wil bewijs:** geslaagde tests van precies de versie die online staat.

**Twee meters** naast de race: vertrouwen in jou, en gebruikers die vertrekken (9 per uur zolang de foute keten leeft, plus 25 als de exchange wordt opgelicht; spelregel, geen historisch cijfer). Lager vertrouwen maakt je forumbericht en mailinglijst minder effectief.

**Geen beste afloop.** Gemeten met vaste strategieën:

| Weg | Goede keten wint | Vertrouwen | Afloop |
|---|---|---|---|
| Netjes (testen, juiste argumenten, mailen) | ma 03:48 | 100% | "Gered. Niemand heeft het bevolen." |
| Betalen | zo 23:29 | 75% | "Gered. Maar je hebt ervoor betaald." |
| Vroeg bluffen | ma 05:29 | 70% | "Gered, ondanks je leugen." |
| Ongetest de goede regel | ma 09:26 | 100% | gered, maar sjoerd doet niet mee zonder tests |
| Noodfix + betalen, daarna niets | nooit | 50% | "De 184 miljard BTC blijven bestaan." |

Het eindscherm noemt wat je deed en wat het kostte, zet jouw nacht naast de echte, en sluit met een feit: er bestond die nacht geen manier om alle nodes te bereiken; het alarmsysteem kwam pas in 0.3.11, twaalf dagen later, en Satoshi heeft het zelf nooit gebruikt.

**Gecorrigeerd:** versie 1 had een "alarmbericht naar alle nodes". Dat is een anachronisme en is vervangen door de mailinglijst. In tijdperk 1 heet de actie nu "Zet 0.3.10 als officiële versie op bitcoin.org".

## Hoe het speelt (±8 minuten op snel, ±15 op normaal)
Zondag 15 augustus 2010, 18:00 UTC. Je bent Satoshi en je computer staat aan. De klok loopt (spatie pauze, 1 normaal, 2 snel).

**Je computer:** zes vensters met een teller voor ongelezen berichten: chat, forum (met de mailinglijst), mail, node (het log en blok 74.638), code en mensen. Rechts staat de race tussen de ketens, de twee meters en een korte lijst met wat er moet gebeuren.

**Zelf het werk doen**
1. **Node:** open blok 74.638 en de verdachte transactie: 0,5 BTC erin, twee keer 92.233.720.368,54277039 BTC eruit. Reken het na en je ziet de 64-bits teller overlopen naar −0,00997538 BTC.
2. **Code:** in `CheckTransaction()` zet je regels aan en uit. Juist is een grens per output van 21 miljoen BTC; de echte reparatie had die grens plus de som-controle.
3. **Mensen, forum, mailinglijst:** zie versie 2 hierboven.

**Afloop:** gered als de goede keten langer wordt dan de foute (een soft fork: ook oude nodes stappen dan over). Te laat na 30 uur (wat als).

## Echt of verzonnen
- **Echt:** het blok, de transactie en de bedragen; de overloop naar −0,00997538 BTC (afgerond −0,01); 18:08 de draad "Strange block 74638"; 20:59 een eerste versie van de reparatie, 21:35 in de code; de grens van 21 miljoen per output en voor de som; ingehaald bij blok 74.691.
- **Echt:** het alarmsysteem bestond die nacht nog niet. Het kwam in versie 0.3.11 (27 augustus 2010); Satoshi heeft het zelf nooit gebruikt.
- **Verzonnen (spelregels):** de personages, hun aandelen en motieven; Bitwissel; de snelheden; de tijdslimiet van 30 uur; alle gevolgen van jouw keuzes (teruggetrokken versies, betalen, bluffen, vertrokken gebruikers).
- **Echte personen:** die komen in de proef niet als personage voor. De draad werd in het echt geopend door Jeff Garzik; in het spel is dat het verzonnen "kweekvijver".

## Techniek
- `src/game/overflow/engine.ts` bevat de spelregels: puur en deterministisch, met een echte 64-bits optelling (`addInt64`) en de regels die tegen de vier tests draaien. De tests staan in `engine.test.ts` (19).
- `src/pages/proef/OverflowPage.tsx` is het scherm: menubalk, vensters, race, afvinklijst, begin en einde.
- `src/pages/proef/overflow/Windows.tsx` bevat de vensters: node, code, forum, mensen en de berichtenstroom.
- `e2e/proef-overflow.spec.ts`: de nacht doorspelen met betalen als snelle weg; een ongeteste versie die wordt teruggetrokken; mobiel.

## Bronnen
- [Bitcoin Wiki: Alert system (ingevoerd na het incident, nooit door Satoshi gebruikt)](https://en.bitcoin.it/wiki/Alerts)
- [Satoshi: Version 0.3.11 with upgrade alerts (27 augustus 2010)](https://bitcointalk.org/index.php?topic=941)
- [Bitcoin Wiki: Value overflow incident (CVE-2010-5139)](https://en.bitcoin.it/wiki/CVE-2010-5139)
- [Learn Bitcoin: inflation bug postmortem (tijden 18:08, 20:59, 21:35; de grens van 21 miljoen)](https://www.learnbitcoin.com/rabbit-hole/inflation-bug-postmortem)
- [blockchain.com: blok 74.638 (3 transacties)](https://www.blockchain.com/btc/block/74638)
