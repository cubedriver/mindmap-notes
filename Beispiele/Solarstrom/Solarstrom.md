---
mindmap-plugin: basic
tags: [mindmap, solarstrom, photovoltaik, lernen]
stand: 2025
---

Lern-Mindmap zum Thema Solarstrom (Photovoltaik). Zahlen beziehen sich auf Deutschland, Stand 2024/2025. Gesetzliche Werte wie Vergütungssätze ändern sich regelmäßig, vor einer Entscheidung immer die aktuellen Angaben der Bundesnetzagentur prüfen.

# ☀️ Solarstrom

Photovoltaik (PV) wandelt Sonnenlicht direkt und ohne bewegliche Teile in elektrischen Strom um. Das Wort setzt sich aus *phos* (griechisch: Licht) und *Volt* zusammen.

## ⚛️ Physikalische Grundlagen

Eine Solarzelle ist eine großflächige Halbleiter-Diode. Licht erzeugt darin freie Ladungsträger, ein eingebautes elektrisches Feld trennt sie.

### Wie aus Licht Strom wird

1. Ein **Photon** trifft auf das Silizium und gibt seine Energie an ein Elektron ab
2. Das Elektron springt über die Bandlücke ins Leitungsband, zurück bleibt ein **Loch**
3. Das elektrische Feld am p-n-Übergang **trennt** Elektron und Loch
4. Die Elektronen fließen über die Kontakte durch den äußeren Stromkreis: es fließt **Gleichstrom**

### Begriffe

- Innerer Photoeffekt :: Licht hebt Elektronen im Halbleiter vom Valenzband ins Leitungsband
	:: Grundlage jeder Solarzelle
	:: Unterschied zum äußeren Photoeffekt: das Elektron verlässt das Material nicht
- Silizium :: wichtigstes Halbleitermaterial der Photovoltaik
	:: zweithäufigstes Element der Erdkruste (rund 28 %)
	:: wird aus Quarzsand gewonnen
- Dotierung :: gezieltes Einbringen von Fremdatomen in den Halbleiter
	:: n-Dotierung mit Phosphor (5 Außenelektronen): Elektronenüberschuss
	:: p-Dotierung mit Bor (3 Außenelektronen): Elektronenmangel, also Löcher
- p-n-Übergang :: Grenzschicht zwischen p- und n-dotiertem Silizium
	:: dort entsteht eine Raumladungszone mit elektrischem Feld
	:: das Feld trennt die vom Licht erzeugten Ladungen
- Bandlücke :: Energieabstand zwischen Valenz- und Leitungsband
	:: bei Silizium 1,12 eV
	:: Photonen mit weniger Energie gehen ungenutzt hindurch
	:: Energie über der Bandlücke geht als Wärme verloren
	→ begrenzt: Shockley-Queisser-Grenze
- Leerlaufspannung :: Spannung einer Zelle ohne angeschlossenen Verbraucher
	:: bei Silizium etwa 0,6–0,7 V je Zelle
	:: deshalb werden viele Zellen in Reihe geschaltet
- I-U-Kennlinie :: zeigt Strom und Spannung einer Zelle bei bestimmter Einstrahlung
	:: Kurzschlussstrom: Strom bei 0 V
	:: Leerlaufspannung: Spannung bei 0 A
	:: dazwischen liegt der Punkt maximaler Leistung (MPP)
- Shockley-Queisser-Grenze :: theoretischer Höchstwirkungsgrad einer Solarzelle mit einem p-n-Übergang
	:: rund 33 % bei optimaler Bandlücke (ca. 1,34 eV), berechnet 1961
	:: für Silizium liegt die praktische Grenze bei etwa 29 %
- Solarkonstante :: rund 1.361 W/m² Sonneneinstrahlung außerhalb der Erdatmosphäre
	:: am Boden bei klarem Himmel etwa 1.000 W/m²
- ![[Solarzelle-Aufbau.svg|230]]

### 📜 Geschichte

- **1839**: Edmond Becquerel entdeckt den photovoltaischen Effekt
- **1905**: Albert Einstein erklärt den Photoeffekt mit Lichtquanten (Nobelpreis 1921)
- **1954**: Bell Labs bauen die erste Silizium-Solarzelle, Wirkungsgrad etwa 6 %
- **1958**: Vanguard 1 ist der erste Satellit mit Solarzellen
- **2000**: Das Erneuerbare-Energien-Gesetz (EEG) führt in Deutschland die feste Einspeisevergütung ein
- **2024**: Weltweit sind mehr als 2 Terawatt PV-Leistung installiert

## 🔲 Zelltechnologien

Heute dominieren Module aus monokristallinem Silizium. Neue Zellkonzepte holen vor allem durch bessere Passivierung der Oberflächen mehr Leistung heraus.

- Monokristallin :: Zellen aus einem einzigen Siliziumkristall
	:: Herstellung im Czochralski-Verfahren
	:: schwarz, Modulwirkungsgrad heute etwa 20–23 %
	:: Marktanteil weit über 90 %
- Polykristallin :: Zellen aus vielen Kristallen, bläulich schimmernd
	:: günstiger, aber nur etwa 15–18 % Wirkungsgrad
	:: wird kaum noch produziert
- Dünnschicht :: hauchdünne Halbleiterschichten auf Glas oder Folie
	:: Cadmiumtellurid (CdTe), CIGS oder amorphes Silizium
	:: weniger Material, geringerer Wirkungsgrad, gut bei Wärme
- Zellkonzepte
	- PERC :: Passivated Emitter and Rear Cell
		:: passivierte Rückseite reflektiert ungenutztes Licht zurück in die Zelle
		:: war bis etwa 2023 der Standard
	- TOPCon :: Tunnel Oxide Passivated Contact
		:: hauchdünne Oxidschicht am Rückkontakt senkt Verluste
		:: seit 2024 die meistverkaufte Technik
	- Heterojunction (HJT) :: kristallines Silizium mit dünnen amorphen Siliziumschichten
		:: sehr hoher Wirkungsgrad, kleiner Temperaturkoeffizient
	- Rückkontaktzellen (IBC) :: alle Kontakte auf der Rückseite, Vorderseite ohne Schatten
	- Perowskit-Silizium-Tandem :: Perowskit-Zelle über einer Siliziumzelle
		:: nutzt blaues und rotes Licht getrennt
		:: Laborrekorde knapp unter 35 %
		:: Haltbarkeit ist noch die größte Hürde
		→ überwindet: Shockley-Queisser-Grenze
- Modulbauformen
	- Halbzellen :: Zellen werden halbiert, das senkt Strom und Leitungsverluste
	- Bifazial :: Modul nimmt auch auf der Rückseite Licht auf
		:: bringt je nach Untergrund etwa 5–15 % Mehrertrag
		:: Albedo: Rückstrahlvermögen des Bodens, Schnee und helle Flächen sind ideal
	- Glas-Glas-Modul :: Zellen zwischen zwei Glasscheiben
		:: robuster und langlebiger als Glas-Folie

## 🏠 Anlage & Komponenten

- Solarmodul
	- Watt peak (Wp) :: Nennleistung eines Moduls unter Standard-Testbedingungen
		:: typisches Dachmodul heute: 400–450 Wp
	- STC :: Standard Test Conditions
		:: 1.000 W/m² Einstrahlung
		:: 25 °C Zelltemperatur
		:: Luftmasse AM 1,5 (Spektrum bei schräg stehender Sonne)
	- Bypass-Dioden :: überbrücken verschattete Zellgruppen, meist drei pro Modul
		:: verhindern Hotspots, also gefährlich heiße Zellen
		→ begrenzen Verluste durch: Verschattung
- Wechselrichter :: wandelt den Gleichstrom (DC) der Module in netzkonformen Wechselstrom (AC, 230 V, 50 Hz)
	:: Wirkungsgrad heute etwa 96–98 %
	:: Lebensdauer meist 10–15 Jahre, also kürzer als die der Module
	- String-Wechselrichter :: ein Gerät für eine oder mehrere Reihen (Strings) von Modulen
	- Modulwechselrichter :: kleiner Wechselrichter direkt am Modul (Mikrowechselrichter)
		:: jedes Modul arbeitet unabhängig, gut bei Teilverschattung
	- Hybridwechselrichter :: verwaltet Module und Batteriespeicher in einem Gerät
	- MPP-Tracking :: Regelung, die laufend den Punkt maximaler Leistung sucht
		:: MPP = Maximum Power Point
		→ sucht auf der: I-U-Kennlinie
- 🔋 Batteriespeicher :: speichert Solarstrom vom Mittag für Abend und Nacht
	:: heute meist Lithium-Eisenphosphat (LFP): ohne Kobalt, sicher, über 6.000 Ladezyklen
	:: Speicherwirkungsgrad etwa 90 %
	:: Faustregel: etwa 1 kWh Kapazität je kWp Anlagenleistung
	→ erhöht: Autarkiegrad
- Zweirichtungszähler :: misst getrennt den Strom aus dem Netz und den eingespeisten Strom
	- Smart Meter :: intelligentes Messsystem mit Kommunikationsmodul
		:: Pflicht ab 7 kW Anlagenleistung
- Balkonkraftwerk :: Steckersolargerät für Balkon, Terrasse oder Garten
	:: seit Mai 2024: bis 800 W Wechselrichterleistung und 2.000 Wp Modulleistung
	:: Anmeldung nur noch im Marktstammdatenregister
	:: ein alter Ferraris-Zähler darf vorübergehend rückwärts laufen
	:: Mieter und Wohnungseigentümer haben seit Oktober 2024 einen Anspruch auf Zustimmung

## 📐 Planung & Ertrag

Der Ertrag hängt vor allem von Ausrichtung, Neigung, Verschattung und Temperatur ab. In Deutschland erzeugt jedes Kilowatt peak im Jahr grob 1.000 kWh.

- Ausrichtung :: Süden bringt den höchsten Jahresertrag #Standort
	:: Ost-West-Dächer erreichen etwa 80–90 % davon
	:: dafür verteilt sich der Strom gleichmäßiger über den Tag, gut für den Eigenverbrauch
- Neigung :: optimal sind in Deutschland etwa 30–35° #Standort
	:: Flachdach: Aufständerung, oft flach in Ost-West-Richtung
- Verschattung :: schon ein kleiner Schatten kann einen ganzen String bremsen #Standort
	:: Schornsteine, Gauben, Bäume und Nachbargebäude im Jahresverlauf prüfen
- Spezifischer Ertrag :: Jahresertrag je kWp installierter Leistung
	:: in Deutschland etwa 900–1.100 kWh/kWp, im Süden mehr
	:: Einheit: kWh/kWp pro Jahr
- Flächenbedarf :: etwa 5 m² Dachfläche je kWp
- Temperaturkoeffizient :: Leistungsverlust je Grad über 25 °C Zelltemperatur
	:: etwa −0,3 bis −0,4 % pro Kelvin
	:: kühle, sonnige Frühlingstage bringen deshalb Spitzenleistungen
	→ erklärt: Hitzeverlust
- Performance Ratio :: Verhältnis von tatsächlichem zu theoretisch möglichem Ertrag
	:: gute Anlagen erreichen 80–90 %
- Degradation :: langsamer Leistungsverlust der Module über die Jahre
	:: etwa 0,5 % pro Jahr
	:: Hersteller garantieren meist 80–90 % Leistung nach 25–30 Jahren
- Jahresverlauf
	Rund 70 % des Jahresertrags entstehen von April bis September. Im Dezember liefert eine Anlage nur einen Bruchteil der Juni-Erzeugung.
	- Sommer: lange Tage, hoher Sonnenstand
	- Winter: kurze Tage, flache Sonne, Schnee auf den Modulen
- Planungs-Checkliste
	- [x] Dach prüfen: Zustand, Statik, Restlebensdauer
	- [x] Jahresverbrauch aus den Stromrechnungen ermitteln
	- [ ] Ertrag mit einem Solarrechner abschätzen
	- [ ] Mindestens drei Angebote vergleichen
	- [ ] Anlage beim Netzbetreiber anmelden
	- [ ] Nach Inbetriebnahme im Marktstammdatenregister eintragen

## 💶 Wirtschaftlichkeit

Eine PV-Anlage rechnet sich heute vor allem über den **Eigenverbrauch**: Jede selbst genutzte Kilowattstunde ersetzt teuren Netzstrom.

- Strompreis Haushalt :: rund 35–40 ct/kWh (2025)
	→ viel höher als: Einspeisevergütung
- Einspeisevergütung :: Geld für jede ins Netz eingespeiste Kilowattstunde, garantiert für 20 Jahre
	:: knapp 8 ct/kWh bei Überschusseinspeisung, Anlagen bis 10 kWp (2025)
	:: höherer Satz bei Volleinspeisung
	:: sinkt für neue Anlagen alle sechs Monate um 1 %
- Eigenverbrauchsquote :: Anteil des erzeugten Solarstroms, den der Haushalt selbst nutzt #Verwechslungsgefahr
	:: ohne Speicher meist 25–35 %
	:: Formel: selbst genutzter Solarstrom ÷ erzeugter Solarstrom
- Autarkiegrad :: Anteil des eigenen Stromverbrauchs, der mit Solarstrom gedeckt wird #Verwechslungsgefahr
	:: ohne Speicher etwa 25–35 %, mit Speicher etwa 50–70 %
	:: Formel: selbst genutzter Solarstrom ÷ gesamter Stromverbrauch
	:: 100 % sind wegen des Winters praktisch nicht erreichbar
- Eigenverbrauch steigern
	- Wärmepumpe und Elektroauto tagsüber betreiben
	- Geräte per Zeitschaltung oder Energiemanager starten
	- Dynamischer Stromtarif :: Preis folgt stündlich der Strombörse
		:: Pflichtangebot aller Stromversorger seit 2025
- Investitionskosten :: Dachanlage etwa 1.300–1.800 €/kWp inklusive Montage (2025)
	:: Speicher zusätzlich etwa 500–900 € je kWh
- Stromgestehungskosten :: Kosten je erzeugter Kilowattstunde über die gesamte Lebensdauer
	:: kleine Dachanlagen grob 6–14 ct/kWh
	:: große Freiflächenanlagen etwa 4–7 ct/kWh
	:: englisch: Levelized Cost of Electricity (LCOE)
- Steuern
	- Nullsteuersatz :: seit 2023 keine Umsatzsteuer auf Kauf und Montage
		:: gilt für Anlagen bis 30 kWp auf oder an Wohngebäuden
	- Einkommensteuer :: Erträge aus Anlagen bis 30 kWp sind steuerfrei
		:: § 3 Nr. 72 EStG
- Amortisation :: Zeit, bis die Ersparnisse die Investition eingespielt haben
	:: bei Dachanlagen typischerweise 10–15 Jahre
	:: Lebensdauer der Module: 25–30 Jahre und mehr

## 🌍 Energiewende & Umwelt

- Deutschland
	- Installierte Leistung :: knapp 100 Gigawatt Ende 2024
	- Anteil am Strommix :: rund 14 % der öffentlichen Nettostromerzeugung 2024
	- Ausbauziel :: 215 GW bis 2030 laut EEG
		:: ab 2026 sollen jährlich 22 GW dazukommen
- Weltweit
	- Mehr als 2 TW installiert (2024)
	- China fertigt über 80 % der Module und Vorprodukte
- Klimabilanz
	- CO₂-Fußabdruck :: rund 30–60 g CO₂-Äquivalent je kWh über den Lebenszyklus
		:: zum Vergleich: Braunkohle über 1.000 g je kWh
	- Energetische Amortisation :: Zeit, bis eine Anlage die Energie ihrer Herstellung erzeugt hat
		:: in Deutschland etwa 1–2 Jahre
	- Recycling :: Glas, Aluminium, Kupfer und Silizium lassen sich zu über 90 % zurückgewinnen
		:: Rücknahme über das Elektro- und Elektronikgerätegesetz (ElektroG)
- Stromnetz
	- Mittagsspitze :: an sonnigen Tagen speisen alle Anlagen gleichzeitig ein
		:: Folge: Netzengpässe und negative Strompreise
		:: 2024 gab es in Deutschland über 450 Stunden mit negativen Preisen
		:: die Verbrauchskurve ohne Solarstrom ähnelt einer Ente: Duck Curve
	- Solarspitzengesetz :: seit Februar 2025 in Kraft
		:: neue Anlagen erhalten bei negativen Börsenpreisen keine Vergütung
		:: ohne Smart Meter dürfen neue Anlagen höchstens 60 % ihrer Leistung einspeisen
		→ Antwort auf: Mittagsspitze
- Neue Einsatzorte
	- Agri-PV :: Solarmodule über Äckern oder Obstplantagen, die Fläche wird doppelt genutzt
	- Floating-PV :: schwimmende Anlagen auf Baggerseen
	- Fassaden-PV :: Module als Teil der Gebäudehülle

## 🔧 Betrieb & Sicherheit

- Anmeldung :: beim Netzbetreiber vor dem Anschluss
	:: im Marktstammdatenregister innerhalb eines Monats nach Inbetriebnahme
	:: [Marktstammdatenregister](https://www.marktstammdatenregister.de)
- Monitoring :: App oder Portal des Wechselrichters zeigt Erzeugung und Verbrauch
	:: ein plötzlich niedriger Ertrag deutet auf Defekt oder Verschattung hin
- Wartung :: Sichtprüfung alle paar Jahre, Elektroprüfung nach DGUV V3 empfohlen
	:: Reinigung ist bei geneigten Dächern selten nötig, der Regen reicht
- Versicherung :: Photovoltaikversicherung oder Einschluss in die Wohngebäudeversicherung
- Brandschutz :: auf der DC-Seite liegen bis zu 1.000 V an, solange Licht auf die Module fällt
	:: die Feuerwehr kann trotzdem löschen, mit Mindestabständen nach DIN VDE 0132
	:: ein DC-Freischalter oder Feuerwehrschalter erleichtert den Einsatz

## 💭 Mythen & Fakten

- ~~Bei Wolken gibt es keinen Strom~~ :: Auch diffuses Licht erzeugt Strom, etwa 10–30 % der Leistung bei voller Sonne
- ~~Die Herstellung kostet mehr Energie, als die Anlage je erzeugt~~ :: Die energetische Amortisation dauert in Deutschland nur etwa 1–2 Jahre
- ~~Module müssen ständig gereinigt werden~~ :: Bei Dachneigungen ab etwa 15° reinigt der Regen die Module
- ~~In Deutschland scheint zu wenig Sonne~~ :: Rund 1.000 kWh je kWp und Jahr reichen für einen wirtschaftlichen Betrieb
- ~~Hitze ist ideal für Solarmodule~~ :: Wärme senkt den Wirkungsgrad, Licht bringt den Ertrag

## 🔗 Quellen

- [Fraunhofer ISE: Aktuelle Fakten zur Photovoltaik](https://www.ise.fraunhofer.de/de/veroeffentlichungen/studien/aktuelle-fakten-zur-photovoltaik-in-deutschland.html)
- [Energy-Charts: Stromerzeugung in Deutschland](https://www.energy-charts.info)
- [Bundesnetzagentur: EEG-Förderung](https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/ErneuerbareEnergien/EEG_Foerderung/start.html)

# 🧮 Formeln & Rechenbeispiele
→ gehört zu: ☀️ Solarstrom

Ein Beispielhaushalt: 10-kWp-Anlage auf einem Süddach, 4.500 kWh Jahresverbrauch, ohne Speicher.

## Formeln

- Leistung :: `P = U · I`
	:: Leistung in Watt = Spannung in Volt × Strom in Ampere
- Wirkungsgrad :: `η = P_max ÷ (E · A)`
	:: E = Einstrahlung in W/m², A = Fläche in m²
- Füllfaktor :: `FF = (U_MPP · I_MPP) ÷ (U_OC · I_SC)`
	:: Maß für die Güte einer Zelle, typisch 0,75–0,85
- Jahresertrag :: `E_Jahr = P_peak × spezifischer Ertrag`

## Rechenbeispiele

- Wirkungsgrad eines Moduls
	1. Modul: 430 Wp, Fläche 1,95 m²
	2. Unter STC fallen 1.000 W/m² × 1,95 m² = 1.950 W Licht ein
	3. η = 430 W ÷ 1.950 W ≈ **22 %**
- Jahresertrag
	1. 10 kWp × 950 kWh/kWp = **9.500 kWh pro Jahr**
	2. Das ist gut doppelt so viel, wie der Haushalt verbraucht
- Ersparnis pro Jahr
	1. Eigenverbrauch 30 %: 2.850 kWh × 0,37 € ≈ 1.054 €
	2. Einspeisung 70 %: 6.650 kWh × 0,079 € ≈ 525 €
	3. Zusammen ≈ **1.580 € pro Jahr**
- Amortisation
	1. Investition: 10 kWp × 1.500 €/kWp = 15.000 €
	2. 15.000 € ÷ 1.580 €/Jahr ≈ **9,5 Jahre**
	3. Ohne Betriebskosten, Wechselrichtertausch und Degradation gerechnet
- Modulanzahl und Fläche
	1. 10.000 Wp ÷ 430 Wp ≈ 23,3, also **24 Module**
	2. 24 × 1,95 m² ≈ **47 m²** Dachfläche
- Hitzeverlust
	1. Zelltemperatur an einem Sommertag: 65 °C
	2. (65 − 25) K × 0,35 %/K = **14 % weniger Leistung**

%% mindmap:settings
```json
{
  "theme": "classic",
  "branchBorders": true,
  "palette": [
    "#F08C00",
    "#1971C2",
    "#E8590C",
    "#7048E8",
    "#2B8A3E",
    "#C2255C",
    "#0B7285",
    "#5C940D",
    "#868E96"
  ],
  "paletteName": "Sonnenenergie",
  "opacity": 92,
  "nodes": {
    "☀️ Solarstrom": {
      "fs": "xl",
      "bg": "#FFE066",
      "col": "#F08C00"
    },
    "☀️ Solarstrom / ⚛️ Physikalische Grundlagen / 📜 Geschichte": {
      "c": 1
    },
    "☀️ Solarstrom / ⚛️ Physikalische Grundlagen / Begriffe / Shockley-Queisser-Grenze": {
      "bg": "#E5DBFF"
    },
    "☀️ Solarstrom / 🔲 Zelltechnologien": {
      "sub": 1
    },
    "☀️ Solarstrom / 🔲 Zelltechnologien / Zellkonzepte / Perowskit-Silizium-Tandem": {
      "bg": "#7048E8",
      "a": 25,
      "fs": "l"
    },
    "☀️ Solarstrom / 🏠 Anlage & Komponenten / Solarmodul / STC": {
      "bg": "#FFF3BF"
    },
    "☀️ Solarstrom / 📐 Planung & Ertrag / Spezifischer Ertrag": {
      "bg": "#FFF3BF",
      "fs": "l"
    },
    "☀️ Solarstrom / 💶 Wirtschaftlichkeit / Strompreis Haushalt": {
      "tc": "#C92A2A"
    },
    "☀️ Solarstrom / 🌍 Energiewende & Umwelt": {
      "col": "#2B8A3E"
    },
    "☀️ Solarstrom / 🔧 Betrieb & Sicherheit / Brandschutz": {
      "tc": "#C92A2A",
      "bg": "#FFE3E3"
    },
    "☀️ Solarstrom / 💭 Mythen & Fakten": {
      "col": "#868E96"
    },
    "☀️ Solarstrom / 🔗 Quellen": {
      "fs": "s"
    },
    "🧮 Formeln & Rechenbeispiele": {
      "fs": "l",
      "px": 0,
      "py": 1500
    },
    "☀️ Solarstrom / 📐 Planung & Ertrag": {
      "x": 0,
      "y": 40
    }
  },
  "texts": [
    {
      "text": "# 🎯 Lernziele\nNach dieser Mindmap kannst du …\n\n- [ ] erklären, wie eine Solarzelle Strom erzeugt\n- [ ] Zelltechnologien unterscheiden\n- [ ] die Komponenten einer Anlage benennen\n- [ ] Ertrag und Wirtschaftlichkeit überschlagen\n- [ ] Eigenverbrauchsquote und Autarkiegrad auseinanderhalten",
      "x": -560,
      "y": -1320,
      "w": 320
    },
    {
      "text": "**Merksatz**\n1 kWp ≈ 1.000 kWh pro Jahr\nin Deutschland",
      "x": -170,
      "y": -1300,
      "w": 260,
      "st": "outline",
      "col": "#F08C00",
      "al": "center",
      "fs": "l"
    },
    {
      "text": "Zahlen: Stand 2024/2025\nQuellen siehe Zweig 🔗",
      "x": -170,
      "y": -1160,
      "w": 260,
      "st": "plain",
      "tc": "#868E96",
      "al": "right",
      "fs": "s"
    },
    {
      "text": "**Merkhilfe**\nQuote ↔ **Erzeugung**\nAutarkie ↔ **Verbrauch**",
      "x": -376,
      "y": -20,
      "w": 230,
      "col": "#E8590C",
      "g": [
        "Verwechslungsgefahr"
      ],
      "at": "☀️ Solarstrom / 💶 Wirtschaftlichkeit / Eigenverbrauchsquote"
    },
    {
      "text": "📌 Seit Mai 2024: **800 W** Wechselrichter, **2.000 Wp** Module",
      "x": 280,
      "y": -60,
      "w": 200,
      "col": "#1971C2",
      "bg": "#D0EBFF",
      "at": "☀️ Solarstrom / 🏠 Anlage & Komponenten / Balkonkraftwerk"
    },
    {
      "text": "**Trend**\nPERC → TOPCon → HJT/IBC → Tandem\n\nJede Generation verringert Verluste an Oberfläche und Kontakten.",
      "x": -330,
      "y": -270,
      "w": 260,
      "st": "outline",
      "col": "#7048E8",
      "sc": "☀️ Solarstrom / 🔲 Zelltechnologien"
    }
  ],
  "groups": [
    {
      "tag": "Verwechslungsgefahr",
      "title": "Verwechslungsgefahr ⚠️",
      "col": "#E8590C",
      "bg": "#FFE8CC",
      "a": 45
    },
    {
      "tag": "Standort",
      "title": "Optimaler Standort 🧭",
      "col": "#1971C2",
      "bg": "#D0EBFF",
      "a": 35
    }
  ]
}
```
%%
