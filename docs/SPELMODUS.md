# Bijsturing: van uitleg-met-demo naar spel

Datum: 12 november 2026. Aanleiding: feedback na sprint 2 stap 5, "nog erg abstract en veel tekst voor een leek; ik wil dat je bij het openen direct tot actie wordt uitgenodigd, en iets unieks".

## Uitgangspunten
1. **Eerst doen, dan begrijpen.** Elk scherm opent met één zin en één handeling. Uitleg komt pas na de actie en is hooguit twee zinnen.
2. **Een wereld met personages.** Alice, Bob, Charlie en tegenspeler Mallory. Mallory probeert per level een truc; jij als Satoshi verslaat haar.
3. **Voorwerpen in plaats van code.** Munten, berichten, zegels en sleutels die je sleept. Hashes en hex alleen in de laag "Wat gebeurt er echt?".
4. **Echte techniek eronder.** Zegels zijn echte secp256k1-handtekeningen; de bestaande rekenkernen blijven de basis.
5. **Lichte gamification.** Drie sterren per level voor ontdekkingen, geen punteneconomie.
6. Stijl blijft Mission Control (donker, oranje, HUD).

## Vereenvoudiging (feedback: "veel te ingewikkeld" — opening, level 1 en bediening)
- **Bediening:** één tik op het oplichtende doel, met een wijzend handje. Slepen mag nog, maar hoeft niet. Het oppakken-en-neerleggen in twee stappen is weg.
- **Tekst:** één korte zin per scherm, plus één regel "wat moet je doen".
- **Opening:** drie tikken (munt naar Bob, naar Charlie, "Kan het zonder bank?"). De bankkeuze is eruit.
- **Level 1:** één idee: Mallory verandert de betaling, het zegel verraadt haar. De openbare sleutel, het nep-zegel, het dubbel uitgeven en de sterren zijn eruit (dubbel uitgeven zit al in de opening).

## Prototype (eerste iteratie, inmiddels vereenvoudigd)
| Onderdeel | Route | Inhoud |
|---|---|---|
| Opening (hoofdstuk 00 als spel) | `/` | Munt naar Bob slepen → kopie blijft → naar Charlie → "geld uit het niets" → keuze: bank of iets beters → (bank: dubbel uitgeven geweigerd, maar iedereen moet de bank vertrouwen) → "Vanaf nu ben jij Satoshi" → titel. Rondt hoofdstuk 00 af. Terugkerende speler ziet direct de titel met "Level 1". |
| Level 1 · Het zegel | `/level/1` | Whitepaper §1–2. Mallory wijzigt een bericht onderweg → zegel (handtekening) → wijziging betrapt ★ → Mallory maakt een eigen zegel → controle met de openbare sleutel ★ → Mallory zegelt één munt twee keer → "wie heeft hem echt?" ★ (alleen bij eerste keer goed). Rondt §1 en §2 af. |
| Oude introductie | `/intro` | Verwijderd op 15 november; stuurt door naar `/`. |
| Whitepaper-modus | `/chapter/01/play` | De twaalf secties met demo's blijven bestaan als verdieping. |

**Bediening:** slepen (muis/touch) of tikken: voorwerp aantikken, dan het doel. Zo werkt het ook met toetsenbord en schermlezer.

## Voorstel vervolg (na akkoord op het gevoel)
| Level | Whitepaper | Kern |
|---|---|---|
| 1 Het zegel | §1–2 | Handtekeningen, dubbel uitgeven ✅ prototype |
| 2 De keten | §3–4 | ✅ Betalingen in een rij; Mallory verandert een oud blok (alles erna wordt rood) en rekent het simpel opnieuw uit; regel "code begint met 000" → zelf minen (echte dubbele SHA-256, pogingen versneld getoond); race: iedereen tegen Mallory |
| 3 De race | §5, §11 | ✅ Twee blokken tegelijk: computers splitsen (4 tegen 2), het volgende blok valt willekeurig op een tak, iedereen stapt over. Daarna wacht Bob blok voor blok; de kans dat Mallory (10%) terugdraait zakt van 100% via 20%, 5%, 1,3% naar 0,35% (formule uit de whitepaper) |
| 4 De beloning | §6 | ✅ Blok vinden → 50 nieuwe munten. Mallory vraagt je (30% rekenkracht) haar te helpen 1.000 BTC terug te halen. Keuze, daarna de vergelijking: eerlijk ±2.160 BTC per dag, helpen gemiddeld 417 BTC (lukt 13% van de keren bij 6 bevestigingen) |
| 5 Licht reizen | §7–8 | ✅ Snoeien: van 8 betalingen blijft jouw betaling + 3 codes over (2.000 → 346 B). Controleren: in 3 tikken zelf de blokcode narekenen (merkle-bewijs). Mallory's verzonnen betaling valt door dezelfde controle |
| 6 Munten en privacy | §9–10 | ✅ Fiets van 6 betalen met munten van 2, 3 en 5: munten gaan samen in één transactie, wisselgeld komt terug. Mallory bekijkt de openbare transactie: geen naam, wel een spoor (samen uitgegeven = één eigenaar). Na alle levels opent de finale |
| Finale | §12 | Voorlopig via de whitepaper-modus §12 (Launch the network); een speelse finale volgt |

## Level 2 · De keten — vereenvoudigingen
- De codes zijn echte dubbele SHA-256-hashes over vorige code + betaling + nonce; "begint met 000" = 12 nul-bits. In Bitcoin is het een 256-bit target over een 80-byte header.
- Het zoeken wordt versneld afgespeeld (~1,8 s), met het echte aantal pogingen.
- De race (stap 4) is een versnelde weergave met vaste tempo's (iedereen ≈ 2,7× zo snel als Mallory), geen berekening. De echte kansen staan in de whitepaper-modus §11.

## Level 3 · De race — vereenvoudigingen
- Wie blok 5 vindt, wordt willekeurig gekozen naar het aantal computers per tak (4 : 2); in werkelijkheid telt rekenkracht, niet het aantal computers.
- De kansen bij het wachten zijn exact de formule uit §11 van de whitepaper met q = 0,1. "Echt van hem" betekent hier: kans kleiner dan 1 op 100.

## Level 4 · De beloning — vereenvoudigingen
- Rekenmodel uit `incentiveComparison`: verwachte waarden, vaste beloning van 50 BTC (2009), 144 blokken per dag, geen fees of stroomkosten.
- "Lukt 13% van de keren" is de kans uit §11 met q = 0,3 en z = 6.
- Dat een geslaagde aanval het vertrouwen (en dus de waarde van je eigen munten) schaadt, zit niet in de som; dat staat in de whitepaper-modus §6.

## Level 5 · Licht reizen — vereenvoudigingen
- Het blok en de 8 betalingen zijn gesimuleerd; de merkle-boom en het bewijs werken exact als in Bitcoin (dubbele SHA-256, paarsgewijs).
- 250 bytes per betaling is indicatief. "Code in blok 201" is de merkle root; dat die in een header met proof-of-work zit, blijft in dit level impliciet.

## Level 6 · Munten en privacy — vereenvoudigingen
- Hele getallen in plaats van satoshis en geen fee, om het rekenen simpel te houden.
- Adressen zijn verzonnen korte codes. Alleen de vuistregel "samen uitgegeven = één eigenaar" komt aan bod.

## Inkorting hoofdstuk 01 en hoofdstuk 02 als Satoshi (12 november 2026, avond)
Feedback: hoofdstuk 1 voelde als een introductie en was te lang en te ingewikkeld; hoofdstuk 2 moet echt voelen alsof je Satoshi bent.

**Hoofdstuk 01 (hoofdroute):** opening → level 1 Het zegel → level 2 De keten → level 3 De race. Level 3 rondt hoofdstuk 01 af en opent hoofdstuk 02.
**Extra levels:** 4 De beloning, 5 Licht reizen, 6 Munten en privacy. Optioneel, bereikbaar vanaf het einde van level 3; level 6 eindigt bij hoofdstuk 02.
De lancering verhuist naar het begin van hoofdstuk 02. De whitepaper-modus (12 secties, incl. §12 Launch the network) blijft als verdieping.

**Hoofdstuk 02 · The Genesis Block** (`/chapter/02/play`; `/chapter/02` stuurt daarheen)
| Moment | Wat je doet | Historisch |
|---|---|---|
| 3 januari 2009 | Tik op de krantenkop; hij gaat in blok 0 | Coinbase-tekst "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks" (geverifieerd in de echte coinbase-transactie) |
| Minen | Tik op Zoek; de nonce telt op tot de echte 2.083.236.893, met echte hashes van de echte genesis-header | Header en hash geverifieerd in `firstBlocks.ts` |
| 50 BTC | Beloning met slot: kan nooit worden uitgegeven | Genesis-coinbase telt niet mee in de UTXO-set; of dat bewust was, is onbekend |
| 8 januari 2009 | Verstuur de aankondiging "Bitcoin v0.1 released" | Mail aan de cryptography-mailinglijst, 8 jan. 2009 19:27 UTC (in veel bronnen: 9 januari) |
| Hal Finney | Een tweede computer licht op; "Running bitcoin" | Hal Finney's tweet, januari 2009; hij minede op 11 januari blok 78 |
| 12 januari 2009 | Zegel zetten, tik op Hal: 10 BTC, 40 wisselgeld | Eerste transactie, in blok 170, betaald uit de beloning van blok 9 |

Bewuste vereenvoudigingen: het minen is versneld afgespeeld (de echte zoektocht is onbekend); de krant is een neutrale weergave van de kop, geen nagemaakte krant; data en volgorde zijn historisch, de handelingen zijn gespeeld.

Bronnen: [aankondiging v0.1 (Satoshi Nakamoto Institute)](https://satoshi.nakamotoinstitute.org/emails/cryptography/16/), [Bitcoin Wiki: 2009](https://en.bitcoin.it/wiki/2009), [Cointelegraph: transactie Satoshi → Hal](https://cointelegraph.com/news/today-in-bitcoin-history-13-year-anniversary-of-transaction-between-satoshi-and-hal-finney), [Decrypt: het genesis block](https://decrypt.co/56934/the-bitcoin-genesis-block-how-it-all-started).

## Hoofdstuk 02 als levenssimulatie (Sims-achtig) — 12 november 2026 (vervangen, zie tycoon)
Feedback: "nog erg abstract; meer als een game, Sims-achtig". Hoofdstuk 02 is nu een kleine levenssimulatie:
- **Kamer** van Satoshi, isometrisch (SVG, eigen tekenwerk): bureau met computer, bed, koffie, krant bij de deur, raam met dag en nacht.
- **Satoshi** loopt naar wat je aanklikt; per voorwerp een **actiemenu** met wat er nu kan, en waarom iets (nog) niet kan.
- **Tijd** loopt in UTC met pauze / normaal / snel / zeer snel; acties duren speltijd en tonen een voortgangsbalk.
- **Energie** daalt terwijl je wakker bent; koffie helpt, slapen herstelt. Uitgeput na de aankondiging = vanzelf in slaap.
- **Wensen** (één tegelijk) leiden door het verhaal; het doelvoorwerp licht op.
- **Bovenbalk:** computers in het netwerk, blokhoogte (groeit historisch van 1 op 9 jan naar 170 op 12 jan), je (vergrendelde) 50 BTC.

Verloop: krant lezen → genesis block minen (eindigt 3 jan 18:15, echte nonce en echte header-hashes) → programmeren (vijf dagen vliegen voorbij) → koffie → aankondiging (8 jan 19:27) → wachten/slapen → Hal Finney doet mee (11 jan) → vanaf 12 jan: Hal 10 BTC sturen → "Het netwerk leeft."
Spelregels staan los van de weergave in `src/game/sim/chapter2Sim.ts` (met unit tests op de historische tijdstippen). De vorige, korte versie is op 15 november verwijderd; `/chapter/02/verhaal` stuurt door naar de tycoon.

Vereenvoudigingen: wat Satoshi tussen de ijkpunten deed (lezen, koffie, slapen) is verzonnen spel; de ijkpunten zelf zijn historisch. Het tijdstip waarop Hal meedoet (11 jan 03:00 UTC) is een benadering.

## Hoofdstuk 02 als tycoon (Genesis Tycoon) — 12 november 2026
Feedback op de Sims-kamer: "helemaal niks" (ziet er slecht uit, saai, verkeerd soort spel, te veel tekst). Gekozen: **tycoon/management**, één doorlopend spel van 2009 tot nu; hoofdstukken worden tijdperken. Hoofdstuk 02 is het begin: 3 jan tot 5 okt 2009. De Sims-kamer is verwijderd.

- **Scherm:** netwerkkaart (jij oranje in het midden, anderen in ringen; boven 24 computers telt de kaart "+N"), strook met laatste blokken, statistieken (blokhoogte, BTC, dollars, rekenkracht, tijd per blok, difficulty, decentralisatiemeter), vier actiekaarten.
- **Acties:** Koop een CPU ($500, +2 MH/s) · Vertel erover (gratis, 1× per dag, kans op een nieuwkomer) · Geef 50 BTC weg (+1 computer, 1× per 3 dagen) · Zet je CPU's uit/aan.
- **Spanning:** wie te veel rekenkracht heeft, vindt alle blokken; anderen haken dan af. Overheersen = verliezen.
- **Echt gebeurd (pauzeert het spel):** Hal Finney (11 jan), "bijna alle blokken zijn van jou" (1 apr, alleen bij < 50% decentralisatie), eerste wisselkoers $1 = 1.309 BTC (5 okt, einde hoofdstuk).
- **Doel:** 10 computers én minstens de helft van de rekenkracht bij anderen.
- **Echte regels in de engine:** verwachte blokken = H·t/(D·2³²), difficulty-aanpassing per 2016 blokken met grens ×4/÷4 en minimum 1, winnaar gewogen naar rekenkracht, BTC in satoshis.
- **Vereenvoudiging (bewust):** de groei- en afhaakkansen van miners zijn spelregels, geen historische cijfers.

## Aha-momenten in de Genesis Tycoon — 13 november 2026
Vraag: "begrijpt een nieuweling nu het technische concept?" Antwoord: niet genoeg; de tycoon liet zien *wat* er gebeurt, niet *waarom*. Toegevoegd: vier momenten die het spel stilzetten en één begrip laten zien (bestand `src/pages/chapters/tycoonLessons.tsx`).

1. **Minen = gokken.** Bij "Mine het genesis block" ratelt de nonce en verandert de hash (echte dubbele SHA-256 van de echte genesis-header), tot de echte genesis-hash met 10 nullen verschijnt.
2. **Difficulty.** Bij de eerste aanpassing: gemeten bloktijd tegen 10 minuten, oude en nieuwe difficulty, "dat doet het netwerk zelf". Met de historische noot: in het echt was de eerste verhoging op 30 december 2009 (blok 32.256); in het spel komt hij eerder omdat je sneller groeit.
3. **Meer dan de helft = terugdraaien.** Zodra jij na Hal meer dan de helft van de rekenkracht hebt, krijg je een "Wat als"-keuze: draai de betaling aan Hal terug of niet. Terugdraaien lukt, maar de helft van de miners stopt en je bekendheid is weg. Niet doen: "Je kúnt het wel. Dat is het probleem." Duidelijk gelabeld als *Wat als*, geen historisch feit.
   De oude afhaakregel (miners stoppen omdat ze geen blokken vinden) is verwijderd: die leerde de verkeerde reden.
4. **Snelle check.** Drie vragen aan het eind (minen, difficulty, 51%), met uitleg bij elk antwoord; score staat op het eindscherm.

## Afronding sprint 2 (stap 6) — 15 november 2026
- **Opgeruimd:** de oude introductie (`/intro`) en de korte verhaalversie van 02 zijn verwijderd; beide adressen sturen door. Ook weg: `BlockchainAnimation` (alleen gebruikt door de oude intro) en `Stars` (sterren zitten niet meer in de levels).
- **Beweging:** de Genesis Tycoon heeft nu dezelfde knop "Beweging aan/uit" als de levels (FO §1.7).
- **Doorlooptest:** één test speelt als nieuwe speler van de opening via level 1–3 naar het begin van hoofdstuk 02, alleen via knoppen in het spel, op desktop en op een telefoon (390 px).

## Cypherpunk-stijl — 15 november 2026
Vraag: "de uitstraling meer cypherpunk-achtig". Gekozen: **amber terminal**, door de hele app.
- **Kleur:** één fosforfamilie op warm zwart. Helder fosfor (#ffd9a3) voor tekst, Bitcoin-oranje (#f7931a) voor acties en accenten, rood alleen voor fout/gebroken. Contrast gemeten: tekst 14:1, secundair 7,6:1, labels 5:1, oranje 8,2:1.
- **Letter:** alles JetBrains Mono; Inter is eruit.
- **Monitor:** scanlines, vignet, langzame rolbalk en lichte flikkering; die laatste twee staan uit bij "minder beweging".
- **Terminal:** speelveld als venster met titelbalk en shellprompt; opdrachten met `> ` en knipperende cursor; zinnen worden getypt.
- **Cypherpunks:** het titelscherm is een PGP-ondertekend bericht met de echte genesis-hash als handtekening, en het citaat "Cypherpunks write code." (Eric Hughes, *A Cypherpunk's Manifesto*, 1993).
- **Prestatie:** 60 fps zonder lange taken op opening, Control Room en tycoon. Level 2 rekent het minen nu vooruit, zodat de klik op "Maak het moeilijker" nooit blokkeert.
