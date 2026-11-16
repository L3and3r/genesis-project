# Sprint 3 — Tijdperk 1 · Wapenwedloop (2010–2012)

Status: **stap 1–4 klaar (engine, balans, scherm, aha-momenten). Volgende: stap 5 (startpunt per tijdperk).** Besluiten 16 november 2026: speler wordt node runner na Satoshi's vertrek · koers alleen bij mijlpalen · elk tijdperk los te starten.
Eis van Leander: **het spel moet echt uitdagend zijn en je grijpen.**

## Wat "uitdagend" hier betekent (gemeten)
Het spel kan verloren worden, en dat gebeurt ook als je niet oplet. Computerspelers speelden het hele tijdperk 100 keer (verschillende seeds):

| Speler | Speelt zo | Resultaat (100 spellen) |
|---|---|---|
| Passief | doet niets | **100× verloren** in aug 2010 (overflow-bug) |
| Wegklikker | lost de crisis op, klikt verder alles weg | **100× verloren** in 2011 (DeepBit neemt over) |
| Waarschuwer | doet alleen mee met waarschuwen en de oproep | **100× verloren** (overname) |
| Hebzuchtig | koopt maximaal hardware, kiest de grootste pool | **100× verloren** (overname) |
| Zuinig | alles goed, maar zonder eigen pool | wint, maar **98× C** (Mallory slaagt, geen topscore) |
| Slim | alle middelen: vertellen, eigen pool (begrensd), waarschuwen, oproep, juiste bevestigingen | **79× S, 21× A** |

Conclusie: één truc is nooit genoeg. De topscore vraagt dat je alle middelen combineert, en blijft afhankelijk van Mallory's geluk. De oorspronkelijke doelen ("slim ≤ 25% topscore") zijn losgelaten: een computerspeler die elke tik perfect reageert, mag meestal de topscore halen; voor een mens is het opsporen van die strategie de uitdaging. De balanstest (`balance.test.ts`) bewaakt deze curve.

**Wat de balans opleverde aan ontwerp:**
- **Eigen pool:** onmisbaar, maar gewaarschuwde miners stromen naar jou, tot jouw pool zelf de reus wordt. Daarom kun je je pool begrenzen (zoals GHash.io in 2014 onder de 40% beloofde te blijven).
- **De oproep van mei 2011:** de DeepBit-kaart is een keuze. Doe je mee met "Move to other pools", dan verhuist bijna een derde van de miners.
- **Waarschuwen:** kost geen reputatie, maar kan maar eens per 3 weken. Vertellen kan eens per 3 weken.
- **ArtForz:** volgens Theymos had hij in oktober 2010 20–30% van de rekenkracht. In het spel wordt hij in die periode de grootste partij.
- **Topscore (S):** Mallory slaagt nooit · de klok van 50% heeft nooit gelopen · 130.000 gebruikers · 1.000 BTC eigen stapel.

## Kernlus: drie dingen tegelijk in de lucht houden
1. **Veiligheid.** Hoeveel eerlijke rekenkracht staat er tegenover een aanvaller?
2. **Decentralisatie.** Hoe groot is de grootste partij (pool of jij)? Boven de 50% begint de klok te tikken.
3. **Jouw kas.** Hardware en stroom kosten dollars; je verdient BTC. Verkoop je te vroeg, dan mis je later veel. Verkoop je niet, dan gaat je hardware uit.

Daarbij groeit het netwerk: meer **gebruikers** trekken meer **miners** aan. Of minen loont hangt af van de beloning, de koers en de stroomkosten.

## Verliezen (alle drie als *Wat als* gelabeld)
- **Overgenomen:** één partij heeft 14 dagen achter elkaar meer dan 50%.
- **Inflatiebug wint:** tijdens de overflow-crisis haalt de foute keten het.
- **Netwerk sterft:** de gebruikers vallen weg na geslaagde aanvallen.

## De lijn van het tijdperk (echt gebeurd = vaste datum)
| Wanneer | Wat | Wat jij doet |
|---|---|---|
| jan 2010 | Start (of vervolg op hoofdstuk 02) | Jij bent nog Satoshi, met CPU's |
| 22 mei 2010 | **Pizza Day**: 10.000 BTC voor twee pizza's | Koers verschijnt; verkopen of houden |
| 11–16 jul 2010 | Slashdot-artikel, difficulty ×4 | Golf nieuwe gebruikers en miners |
| 15 aug 2010 | **Overflow-bug**: 184 miljard BTC in blok 74.638 | **Race:** de reparatie moet de meerderheid halen voordat de foute keten te ver uitloopt. Forum, mailinglijst, grote miners bellen. Echt: reparatie binnen ~5 uur, goede keten weer voor bij blok 74.691 |
| 1 okt 2010 | Eerste openbare GPU-miner | GPU's ×50 rekenkracht; wapenwedloop begint |
| dec 2010 | Eerste pools (Slush, eerste blok 16 dec) | Solo of pool: wisselvallig of stabiel inkomen |
| 12 dec 2010 | **Satoshi's laatste forumbericht** | Rolwissel: je wordt node runner. Je knoppen voor regels en reparaties verdwijnen |
| 9 feb 2011 | **Dollarpariteit** op Mt. Gox | Exchanges worden doelwit: Mallory komt |
| mei 2011 | **DeepBit nadert 50%** | Waarschuwen, eigen pool, miners overtuigen |
| 8 jun 2011 | Piek $31,91 | Verkopen of houden |
| 19 jun 2011 | **Mt. Gox gehackt**, koers stort in | Gebruikers en miners vertrekken |
| 2012 | Rustiger jaren, FPGA's | Opbouwen, Mallory test opnieuw |
| blok 210.000 | **Eerste halving** (echt: 28 nov 2012) | Inkomen halveert; miners met dure stroom stoppen; eindstand |

## Mallory (*Wat als*, steeds gelabeld)
Mallory huurt rekenkracht en probeert een exchange te beroven met een dubbele betaling. Jij adviseert hoeveel bevestigingen de exchange wacht: 1, 3 of 6.
- **Kans:** de formule uit §11 van de whitepaper, met haar aandeel q en jouw z.
- **Afweging:** meer bevestigingen is veiliger, maar trager. De groei van het aantal gebruikers vertraagt dan even.
- **Boven 50%:** heeft een pool meer dan 50%, dan lukt haar aanval altijd.

## Aha-momenten
1. **Rode koningin:** je eerste GPU vindt ineens veel blokken. Een paar weken later doet iedereen het, stijgt de difficulty en is je voordeel weg. Het netwerk is wel veiliger geworden.
2. **Pools:** solo is gokken, met maanden niets en dan 50 BTC. In een pool verdien je elke dag een beetje, maar je maakt de grootste partij groter.
3. **Soft fork:** de reparatie van de overflow-bug maakt iets ongeldig dat eerst mocht. Wie niet upgradet, mint op een keten die verdwijnt.
4. **Halving:** blok 210.000 valt wanneer het valt. Je inkomen halveert en de difficulty past zich daarna aan.

## Wat grijpt
- **Tijdsdruk met pauze:** de klok loopt, gebeurtenissen zetten hem stil voor een keuze. Crises hebben een zichtbare aftelklok.
- **Een tegenstander:** Mallory komt terug en reageert op jouw zwakke plekken.
- **Gevolgen die je voelt:** verkochte BTC staan in je logboek met hun waarde op de piek ("10.000 BTC = $319.100 op 8 juni 2011").
- **Een emotioneel moment:** Satoshi vertrekt, en jij gaat alleen verder.
- **Eindscore:** S/A/B/C op vier punten: veilig, nooit boven 50%, 130.000 gebruikers, 1.000 BTC. Opnieuw spelen loont.

## Techniek
- `src/game/era1/`: engine los van de weergave, deterministisch (seed), alle bedragen BTC in satoshis.
  - Hergebruik: `retarget`, `attackerSuccess` (§11), de halvingregel.
- **Koers:** historische stappen, alleen bijgewerkt bij een mijlpaal.
- **Startstand 1 januari 2010:** blok 32.490, difficulty 1,18 (bron: Bitcoin Wiki, 2010).
- **Computerspelers** (`bots.ts`) en een balanstest die de doelen hierboven controleert.

## Stappen (stop na elke stap)
1. ✅ Ontwerp vastleggen (dit document)
2. ✅ Engine (`src/game/era1/`) + 14 tests op historische ijkpunten en regels + 6 balanstests → **stop: balansresultaten laten zien**
3. ✅ Scherm op `/chapter/03/play`: de ring, jouw stand, het netwerk, acties met sneltoetsen, berichten, crisis met aftelklok, intro en eindstand
4. ✅ Aha-momenten en Satoshi-moment (zie hieronder)
5. Startpunt per tijdperk; koppeling met hoofdstuk 02 en hoofdstukoverzicht
6. Tests, mobiel, documentatie, demo

## Bronnen
- [Bitcoin Wiki: 2010](https://en.bitcoin.it/wiki/2010)
- [Bitcoin Wiki: 2011](https://en.bitcoin.it/wiki/2011)
- [Value overflow incident (Bitcoin Wiki)](https://en.bitcoin.it/wiki/CVE-2010-5139)
- [Slush Pool: eerste pool-blok 97.834](https://www.blockchain.com/explorer/blocks/btc/97834)
- [BitcoinTalk: "You are threatening Bitcoin's security" (DeepBit, mei 2011)](https://bitcointalk.org/index.php?topic=8653.0)
- [ArtForz 20–30% van de rekenkracht (Theymos, 3 okt 2010)](https://ofnumbers.com/2014/04)
- [GHash.io belooft onder 40% te blijven (TechCrunch, juli 2014)](https://techcrunch.com/2014/07/16/popular-bitcoin-mining-pool-promises-to-restrict-its-compute-power-to-prevent-feared-51-fiasco)

## Stap 3 — het scherm (16 november 2026)
**Het opvallende element: de ring.** Alle rekenkracht van het netwerk als één donut, per partij van groot naar klein met de klok mee vanaf boven. Onderaan staat de helft als harde streep. Loopt de grootste partij daar voorbij, dan zie je het meteen.
- **Kleuren:** jij in Bitcoin-oranje en dikker; andere partijen in fosfor. Boven 42% kleurt een partij oranjerood en gloeit; boven 50% rood en knipperend.
- **Losse miners:** korrelig patroon van duizenden streepjes, omdat het veel kleine partijen zijn.
- **Buitenring:** dunne lijn die aftelt naar blok 210.000, met een streepje per 4 difficulty-periodes.
- **Midden:** datum, blokhoogte, blokken tot de halving; "+50 BTC" licht op als jij solo een blok vindt.

**Rond de ring:**
- **Links (jij):** BTC, spaargeld, stroom met dagen over, rekenkracht en aandeel, hardware, pool, reputatie, logboek.
- **Rechts (netwerk):** gebruikers met doel, koers met mijlpaal, rekenkracht, difficulty, tijd per blok, en "als Mallory nu rekenkracht huurt".
- **Onderaan:** acties als shellcommando's met sneltoets (`$ koop gpu [G]`), met de reden als iets nog niet kan; daaronder "mine bij" met kosten per pool.

**Berichten:** elke gebeurtenis komt binnen als mail (from / date / subject). Wat-als-momenten (Mallory, verlies) hebben het label "wat als · geen historisch feit". Satoshi's vertrek komt van zijn eigen adres.

**Crisis:** de ring maakt plaats voor twee ketens die blok voor blok groeien, een aftelklok in uren, een balk "rekenkracht op de reparatie" met de 50%-streep, en de acties met sneltoetsen R/F/M/B/A.

**Sneltoetsen:** spatie pauze, 1–3 snelheid, C/G/P kopen, V verkopen, U aan/uit, T vertellen, W waarschuwen, E eigen pool.

**Tests:** 3 end-to-end-tests (intro → Pizza Day → crisis met sneltoets → GPU → Satoshi's vertrek; Mallory-bericht; mobiel zonder horizontaal scrollen). Volledige set: 133 unit, 70 end-to-end.

## Stap 4 — aha-momenten (16 november 2026)
Elk moment komt binnen als bericht van **"zo werkt het"**. Het zet de klok stil en laat één begrip zien, met de getallen uit jouw eigen spel. De kaarten veranderen niets aan het spel: geen effect op de stand, en ze gebruiken een eigen toeval, zodat de balans gelijk blijft (getest).

| Moment | Wanneer | Wat je ziet |
|---|---|---|
| **Soft fork** | direct na "Gered" bij de overflow-crisis | Geneste vakken: wat een nieuwe node accepteert ligt binnen wat een oude node accepteert. Hoeveel blokken op de foute keten verdwenen. |
| **Rode koningin** | ≥ 45 dagen na je eerste GPU, zodra de difficulty ×2 is (uiterlijk na 150 dagen) | Wat dezelfde GPU toen en nu per dag oplevert, de groei van het netwerk, je aandeel. "Wie wil aanvallen, moet nu N× zoveel huren." |
| **Solo of samen** | direct na het bericht over de eerste pool | 60 dagen solo (steekproef: staafjes van 50 BTC) naast 60 dagen pool (elke dag een stukje), langste droge periode, en het addertje: grote pools groeien omdat ze groot zijn. |
| **Halving** | blok 210.000 | Winst per dag per apparaat (CPU, GPU, FPGA) voor en na; wie verlies maakt stopt, en de difficulty zakt. Met de echte datum ernaast. |

**Satoshi-moment:** het bericht van satoshi@vistomail.com toont nu wat je achterlaat (doorgestreept: Satoshi's BTC, het alarmbericht naar alle nodes, je naam als bedenker) en wat je houdt (één GPU en $1.500, je eigen node, je stem op het forum). Slot: "Niemand kan nu nog de regels veranderen, ook jij niet. Je kunt alleen anderen overtuigen. Precies zoals het bedoeld was."

**Techniek:** `Card` kreeg het type `lesson`, en de engine een rij (`queue`) voor kaarten die na een andere komen (soft fork na "Gered", halving als er net een waarschuwing staat). Weergave in `pages/eras/era1/Lessons.tsx`.

**Tests:** 5 nieuwe unit tests (alle vier de momenten in de goede volgorde, elk één keer; rode koningin, pools en halving rekenen kloppend; wegklikken laat stand en toeval ongemoeid) en 2 uitgebreide e2e-tests (soft fork en Satoshi in de bestaande doorloop; nieuw: solo of samen). Volledige set: 138 unit, 71 end-to-end.
