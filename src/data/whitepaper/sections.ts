import type { LearningLevel } from '@/store/settingsStore'

/**
 * De twaalf secties van de whitepaper (bitcoin.org/bitcoin.pdf).
 * Per sectie: één kort citaat (< 15 woorden, letterlijk), uitleg op drie
 * niveaus en de opdracht. Uitleg is eigen formulering; waar de huidige
 * Bitcoin afwijkt van de paper staat dat in Deep Dive.
 */
export interface WhitepaperSection {
  n: number
  title: string
  /** Eén regel: waar gaat dit over */
  summary: string
  quote: string
  levels: Record<LearningLevel, string[]>
  /** Wat de speler moet doen om de sectie af te ronden */
  assignment: string
}

export const WHITEPAPER_PDF = 'https://bitcoin.org/bitcoin.pdf'

export const SECTIONS: WhitepaperSection[] = [
  {
    n: 1,
    title: 'Introduction',
    summary: 'Online betalen leunt op tussenpersonen die je moet vertrouwen.',
    quote: 'based on cryptographic proof instead of trust',
    levels: {
      beginner: [
        'Online betalen gaat bijna altijd via een bank of betaalbedrijf. Die kan een betaling terugdraaien als er ruzie ontstaat. Handig, maar daardoor moet elke verkoper rekening houden met fraude, vraagt hij meer gegevens van klanten en betaalt hij hogere kosten.',
        'Satoshi stelt iets anders voor: betalingen die rusten op wiskundig bewijs in plaats van op vertrouwen.',
      ],
      intermediate: [
        'Omdat financiële instellingen geschillen moeten bemiddelen, zijn volledig onomkeerbare betalingen niet mogelijk. Bemiddeling kost geld, maakt kleine betalingen onrendabel en vergroot de behoefte aan vertrouwen.',
        'De whitepaper stelt een peer-to-peer-systeem voor waarin cryptografisch bewijs dat vertrouwen vervangt, en lost double spending op met een gedistribueerde tijdstempelserver.',
      ],
      'deep-dive': [
        'De kernclaim staat al in de inleiding: het systeem is veilig zolang eerlijke nodes samen meer rekenkracht hebben dan een samenwerkende groep aanvallers.',
        'Onomkeerbaarheid beschermt de verkoper. Voor kopers noemt de paper standaard escrow-constructies als aanvulling: bescherming wordt een keuze bovenop het systeem, geen eigenschap van het systeem zelf.',
      ],
    },
    assignment: 'Bepaal bij drie betalingen wie het risico draagt als het misgaat.',
  },
  {
    n: 2,
    title: 'Transactions',
    summary: 'Een munt is een keten van digitale handtekeningen.',
    quote: 'We define an electronic coin as a chain of digital signatures.',
    levels: {
      beginner: [
        'Wie bitcoin overdraagt, zet er een digitale handtekening onder. Die bewijst dat jij de eigenaar bent, zonder dat je je geheime sleutel laat zien. De ontvanger kan de hele keten van handtekeningen controleren.',
        'Maar één probleem blijft: hoe weet de ontvanger dat je hetzelfde geld niet al aan iemand anders gaf?',
      ],
      intermediate: [
        'Een eigenaar draagt een munt over door de vorige transactie en de publieke sleutel van de volgende eigenaar digitaal te ondertekenen.',
        'In het huidige Bitcoin heet dit het UTXO-model: je geeft ongebruikte outputs uit als inputs en maakt nieuwe outputs, waaronder wisselgeld voor jezelf.',
      ],
      'deep-dive': [
        'De paper concludeert dat je de afwezigheid van een eerdere uitgave alleen kunt bevestigen door alle transacties te kennen. Transacties moeten dus publiek worden aangekondigd, en deelnemers moeten het eens worden over één volgorde.',
        'Bitcoin ondertekent met ECDSA op de curve secp256k1, sinds Taproot (2021) ook met Schnorr-handtekeningen. De demo hiernaast gebruikt echte secp256k1-handtekeningen.',
      ],
    },
    assignment: 'Stuur 0,3 BTC uit een UTXO van 1 BTC, met correct wisselgeld en een geldige handtekening. Probeer daarna hetzelfde geld nog een keer uit te geven.',
  },
  {
    n: 3,
    title: 'Timestamp Server',
    summary: 'Een keten van hashes bewijst wat er wanneer bestond.',
    quote: 'The timestamp proves that the data must have existed at the time',
    levels: {
      beginner: [
        'Stel je voor dat je van een stapel documenten een vingerafdruk maakt en die publiceert. Elke nieuwe vingerafdruk neemt de vorige mee.',
        'Verander je later iets in een oud document, dan klopt geen enkele vingerafdruk daarna meer. Zo ontstaat een geschiedenis die je niet stilletjes kunt aanpassen.',
      ],
      intermediate: [
        'De tijdstempelserver hasht een blok met items en publiceert die hash breed, bijvoorbeeld in een krant. Elke tijdstempel neemt de vorige op in zijn hash.',
        'Zo ontstaat een keten waarin elke nieuwe tijdstempel alle eerdere versterkt.',
      ],
      'deep-dive': [
        'In Bitcoin is dit de keten van block headers: elke header bevat de 32-byte hash van de vorige header plus een tijdstempel.',
        'Het idee bouwt voort op eerder werk over digitale tijdstempels van Haber en Stornetta, dat de paper ook als bron noemt.',
      ],
    },
    assignment: 'Wijzig een oud item in de keten en ontdek welke schakels breken.',
  },
  {
    n: 4,
    title: 'Proof-of-Work',
    summary: 'Rekenwerk maakt het herschrijven van de geschiedenis duur.',
    quote: 'Proof-of-work is essentially one-CPU-one-vote.',
    levels: {
      beginner: [
        'Om een blok toe te voegen moet een computer een raadsel oplossen dat alleen lukt door heel vaak te proberen.',
        'Wie later een oud blok wil vervalsen, moet dat werk opnieuw doen, voor dat blok én alle blokken erna. En hij moet sneller zijn dan iedereen die intussen eerlijk doorbouwt.',
      ],
      intermediate: [
        'Een getal in het blok, de nonce, wordt verhoogd tot de hash van het blok met genoeg nul-bits begint. Dat werk is moeilijk te leveren maar heel eenvoudig te controleren.',
        'Beslissingen volgen de keten met het meeste werk: één CPU, één stem, in plaats van één IP-adres, één stem, wat eenvoudig te vervalsen zou zijn.',
      ],
      'deep-dive': [
        'De moeilijkheid wordt bijgesteld zodat er gemiddeld een vast aantal blokken per uur bijkomt. In Bitcoin gebeurt dat elke 2016 blokken, met een doel van 10 minuten per blok.',
        'Bitcoin vergelijkt de dubbele SHA-256 van de header met een 256-bit target. "Langste keten" betekent in de praktijk: de keten met het meeste opgetelde werk.',
      ],
    },
    assignment: 'Vind zelf een geldige hash. Herschrijf daarna een eerder blok en bekijk wat dat kost.',
  },
  {
    n: 5,
    title: 'Network',
    summary: 'Zes stappen houden iedereen op één lijn.',
    quote: 'Nodes always consider the longest chain to be the correct one',
    levels: {
      beginner: [
        'Nieuwe betalingen worden naar alle deelnemers gestuurd. Elke miner verzamelt ze in een blok en zoekt een geldige oplossing.',
        'Wie die vindt, stuurt het blok rond; de anderen controleren het en bouwen erop verder. Vinden twee miners tegelijk een blok, dan wint de tak waarop het eerst verder wordt gebouwd.',
      ],
      intermediate: [
        'De paper beschrijft zes stappen: (1) nieuwe transacties gaan naar alle nodes; (2) elke node verzamelt ze in een blok; (3) elke node zoekt proof-of-work voor dat blok; (4) wie het vindt, stuurt het blok naar alle nodes; (5) nodes accepteren het alleen als alle transacties geldig en nog niet uitgegeven zijn; (6) acceptatie blijkt doordat nodes aan het volgende blok werken, met de hash van dit blok als vorige hash.',
      ],
      'deep-dive': [
        'Berichten hoeven niet iedereen te bereiken. Een transactie komt in een blok zodra ze genoeg nodes bereikt; een node die een blok mist, vraagt het op zodra hij het volgende ontvangt.',
        'Splitsingen lossen zichzelf op: zodra één tak langer wordt, stappen de nodes op de andere tak over.',
      ],
    },
    assignment: 'Twee miners vinden tegelijk een blok. Volg welke tak de nodes kiezen en wat er met het andere blok gebeurt.',
  },
  {
    n: 6,
    title: 'Incentive',
    summary: 'Eerlijk meedoen loont meer dan valsspelen.',
    quote: 'he ought to find it more profitable to play by the rules',
    levels: {
      beginner: [
        'Wie een blok vindt, krijgt nieuwe bitcoins als beloning. Zo komen munten in omloop zonder dat iemand ze uitdeelt. Later komen daar transactiekosten bij.',
        'Wie veel rekenkracht heeft, verdient meer aan eerlijk meedoen dan aan het ondermijnen van het systeem dat zijn eigen munten waardevol maakt.',
      ],
      intermediate: [
        'De eerste transactie in een blok, de coinbase, maakt nieuwe munten voor wie het blok maakte. De paper vergelijkt dit met goudzoekers die middelen inzetten om goud in omloop te brengen; hier zijn dat rekentijd en elektriciteit.',
        'Zodra een vooraf bepaalde hoeveelheid munten in omloop is, kan de beloning volledig uit transactiekosten bestaan.',
      ],
      'deep-dive': [
        'In Bitcoin is de subsidy 50 BTC per blok, gehalveerd na elke 210.000 blokken; de transactiekosten zijn het verschil tussen de som van de inputs en de som van de outputs.',
        'De paper stelt dat een aanvaller met meer rekenkracht dan alle eerlijke nodes samen moet kiezen: mensen bestelen door betalingen terug te draaien, of de munten verdienen. Het tweede zou hem meer opleveren.',
      ],
    },
    assignment: 'Bereken voor een miner met 30% van de rekenkracht wat meer oplevert: eerlijk minen of een aanval.',
  },
  {
    n: 7,
    title: 'Reclaiming Disk Space',
    summary: 'Oude transacties kunnen weg; het bewijs blijft.',
    quote: "with only the root included in the block's hash",
    levels: {
      beginner: [
        'Als een munt al vele blokken diep zit, hoeven oude transacties niet meer bewaard te worden.',
        'Dankzij een slimme boomstructuur blijft er een kleine vingerafdruk over waarmee alles nog steeds te controleren is.',
      ],
      intermediate: [
        'Transacties worden gehasht in een merkle-boom; alleen de wortel (root) zit in de block header. Oude takken kunnen worden gesnoeid zonder dat de hash van het blok verandert.',
        'Een header zonder transacties is ongeveer 80 bytes. Bij één blok per 10 minuten is dat ongeveer 4,2 MB per jaar.',
      ],
      'deep-dive': [
        'Bitcoin hasht elk paar met dubbele SHA-256; bij een oneven aantal wordt de laatste hash herhaald. Dat detail leverde een bekende kwetsbaarheid op (CVE-2012-2459), die Bitcoin Core opvangt.',
        'Bitcoin Core heeft het snoeien per merkle-tak nooit zo gebouwd. De huidige "pruned" modus verwijdert oude blokbestanden in hun geheel.',
      ],
    },
    assignment: 'Snoei een blok tot alleen jouw transactie overblijft en controleer dat de root gelijk blijft.',
  },
  {
    n: 8,
    title: 'Simplified Payment Verification',
    summary: 'Betalingen controleren zonder de hele keten.',
    quote: 'It is possible to verify payments without running a full network node.',
    levels: {
      beginner: [
        'Je hoeft niet alles te downloaden om te controleren of jouw betaling erin zit.',
        'Je bewaart alleen de koppen van de blokken en vraagt een kort bewijs op dat jouw transactie in een blok zit.',
      ],
      intermediate: [
        'Een SPV-client houdt alleen de block headers bij van de keten met het meeste werk, en vraagt een merkle-tak op die de transactie aan een blok koppelt. Hoe meer blokken erop volgen, hoe zekerder.',
        'Dit is kwetsbaar zolang een aanvaller het netwerk kan overmeesteren. De paper stelt voor dat volledige nodes waarschuwingen sturen bij ongeldige blokken.',
      ],
      'deep-dive': [
        'Een merkle-bewijs voor één van n transacties telt ⌈log₂ n⌉ hashes: 12 hashes voor 4.000 transacties.',
        'SPV controleert zelf niet of transacties geldig zijn; het vertrouwt erop dat de meerderheid van de rekenkracht eerlijk is. Moderne lichte wallets gebruiken onder meer compacte blokfilters (BIP 157/158).',
      ],
    },
    assignment: 'Controleer met alleen block headers en een merkle-bewijs een echte en een valse betaling.',
  },
  {
    n: 9,
    title: 'Combining and Splitting Value',
    summary: 'Meerdere inputs en outputs in één transactie.',
    quote: 'To allow value to be split and combined, transactions contain multiple inputs and outputs.',
    levels: {
      beginner: [
        'Munten hoeven niet per stuk overgedragen te worden. Je kunt meerdere kleine bedragen samenvoegen tot één betaling.',
        'Wat overblijft krijg je terug als wisselgeld.',
      ],
      intermediate: [
        'Een transactie heeft meestal één grote input of meerdere kleinere, en hooguit twee outputs: de betaling en het wisselgeld.',
        'Elke output kan later weer als input dienen.',
      ],
      'deep-dive': [
        'Transacties kunnen van vele eerdere afhankelijk zijn ("fan-out"). Volgens de paper is dat geen probleem, omdat je nooit een volledige losse kopie van iemands transactiegeschiedenis nodig hebt.',
        'In het UTXO-model is de fee impliciet: wat de inputs meer waard zijn dan de outputs, gaat naar de miner.',
      ],
    },
    assignment: 'Betaal 1,7 BTC met UTXO’s van 0,5, 0,8 en 0,6 BTC.',
  },
  {
    n: 10,
    title: 'Privacy',
    summary: 'Transacties openbaar, eigenaren anoniem.',
    quote: 'by keeping public keys anonymous',
    levels: {
      beginner: [
        'Bij een bank is privacy geregeld door informatie geheim te houden. In Bitcoin is elke transactie openbaar, maar er staan geen namen bij, alleen codes.',
        'Je ziet dát er iemand betaalt, maar niet wie.',
      ],
      intermediate: [
        'Een extra beschermlaag: gebruik voor elke transactie een nieuw sleutelpaar, zodat transacties niet aan dezelfde eigenaar te koppelen zijn.',
        'Volledig lukt dat niet. Een transactie met meerdere inputs verraadt dat die inputs waarschijnlijk van dezelfde eigenaar zijn.',
      ],
      'deep-dive': [
        'Dit patroon heet "common input ownership" en is de basis van veel chain-analyse. Technieken als CoinJoin en het nooit hergebruiken van adressen proberen dat te doorbreken.',
        'Privacy op netwerkniveau, zoals IP-adressen, valt buiten de whitepaper.',
      ],
    },
    assignment: 'Wijs aan welke adressen aan dezelfde eigenaar te koppelen zijn.',
  },
  {
    n: 11,
    title: 'Calculations',
    summary: 'Hoe snel wordt een aanval onhaalbaar?',
    quote: 'the probability drops exponentially',
    levels: {
      beginner: [
        'Stel dat iemand stiekem een andere keten bouwt om een betaling ongedaan te maken.',
        'Hoe meer blokken er na jouw betaling komen, hoe kleiner de kans dat hij de eerlijke keten nog inhaalt. Die kans daalt razendsnel.',
      ],
      intermediate: [
        'De race tussen de eerlijke keten en een aanvaller lijkt op een gokker die achterstaat. Zolang de aanvaller minder rekenkracht heeft (q < p), daalt zijn kans om z blokken in te halen exponentieel.',
        'De ontvanger wacht z bevestigingen af. Daarna is de kans op een geslaagde aanval uit te rekenen.',
      ],
      'deep-dive': [
        'P = 1 − Σₖ₌₀ᶻ (λᵏ·e⁻λ / k!) · (1 − (q/p)ᶻ⁻ᵏ), met λ = z·q/p. Bij q = 0,1 en z = 5 is P ongeveer 0,09%.',
        'Ook een geslaagde aanval maakt geen geld uit het niets en kan geen munten afpakken die nooit van de aanvaller waren. Hij kan alleen proberen een eigen recente betaling terug te draaien.',
      ],
    },
    assignment: 'Hoeveel bevestigingen zijn nodig als een aanvaller 30% van de rekenkracht heeft, voor een kans onder 0,1%?',
  },
  {
    n: 12,
    title: 'Conclusion',
    summary: 'Een systeem dat werkt zonder vertrouwen.',
    quote: 'We have proposed a system for electronic transactions without relying on trust.',
    levels: {
      beginner: [
        'Satoshi vat het samen: geld dat werkt met handtekeningen en een openbaar logboek dat door rekenwerk beschermd wordt.',
        'Iedereen kan meedoen of vertrekken, en de regels worden afgedwongen door wie meedoet.',
      ],
      intermediate: [
        'Nodes werken met weinig coördinatie samen en hoeven niet geïdentificeerd te worden. Ze kunnen op elk moment vertrekken en terugkomen; bij terugkeer accepteren ze de keten met het meeste werk.',
        'Ze stemmen met hun rekenkracht: door op een blok verder te bouwen, of door het te weigeren.',
      ],
      'deep-dive': [
        'Regels en incentives worden via ditzelfde consensusmechanisme afgedwongen.',
        'Opvallend is wat de paper níet vastlegt. Het maximum van 21 miljoen, het script-systeem, de exacte difficulty-formule en de latere blokgroottelimiet komen uit de software, niet uit de whitepaper.',
      ],
    },
    assignment: 'Neem het besluit van Satoshi: lanceer het netwerk.',
  },
]

export const sectionByNumber = (n: number) => SECTIONS.find((s) => s.n === n)
