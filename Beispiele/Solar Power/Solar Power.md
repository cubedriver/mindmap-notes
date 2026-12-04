---
mindmap-plugin: basic
tags: [mindmap, solar-power, photovoltaics, learning]
as-of: 2025
---

Learning mind map on solar power (photovoltaics). Figures refer to Germany, as of 2024/2025. Statutory values such as feed-in tariffs change regularly, so always check the current figures from the Bundesnetzagentur (Federal Network Agency) before making a decision.

# ☀️ Solar Power

Photovoltaics (PV) converts sunlight directly into electricity, with no moving parts. The word combines *phos* (Greek for light) and *volt*.

## ⚛️ Physics Basics

A solar cell is a large-area semiconductor diode. Light creates free charge carriers in it, and a built-in electric field separates them.

### How light becomes electricity

1. A **photon** hits the silicon and passes its energy to an electron
2. The electron jumps across the band gap into the conduction band, leaving a **hole** behind
3. The electric field at the p-n junction **separates** the electron and the hole
4. The electrons flow through the contacts and the external circuit: **direct current** flows

### Key terms

- Internal photoelectric effect :: light lifts electrons in the semiconductor from the valence band into the conduction band
	:: basis of every solar cell
	:: unlike the external photoelectric effect, the electron does not leave the material
- Silicon :: the most important semiconductor material in photovoltaics
	:: second most abundant element in the Earth's crust (about 28 %)
	:: made from quartz sand
- Doping :: deliberately adding foreign atoms to the semiconductor
	:: n-type doping with phosphorus (5 outer electrons): surplus of electrons
	:: p-type doping with boron (3 outer electrons): lack of electrons, i.e. holes
- p-n junction :: boundary layer between p-doped and n-doped silicon
	:: a depletion zone with an electric field forms there
	:: the field separates the charges created by light
- Band gap :: energy gap between the valence band and the conduction band
	:: 1.12 eV for silicon
	:: photons with less energy pass through unused
	:: energy above the band gap is lost as heat
	→ limits: Shockley–Queisser limit
- Open-circuit voltage :: voltage of a cell with no load connected
	:: about 0.6–0.7 V per silicon cell
	:: that is why many cells are connected in series
- I-V curve :: shows the current and voltage of a cell at a given irradiance
	:: short-circuit current: current at 0 V
	:: open-circuit voltage: voltage at 0 A
	:: in between lies the point of maximum power (MPP)
- Shockley–Queisser limit :: theoretical maximum efficiency of a solar cell with a single p-n junction
	:: about 33 % at the optimal band gap (approx. 1.34 eV), calculated in 1961
	:: the practical limit for silicon is about 29 %
- Solar constant :: about 1,361 W/m² of solar irradiance outside the Earth's atmosphere
	:: about 1,000 W/m² at ground level under a clear sky
- ![[Solar-Cell-Structure.svg|230]]

### 📜 History

- **1839**: Edmond Becquerel discovers the photovoltaic effect
- **1905**: Albert Einstein explains the photoelectric effect with light quanta (Nobel Prize 1921)
- **1954**: Bell Labs build the first silicon solar cell, efficiency about 6 %
- **1958**: Vanguard 1 is the first satellite powered by solar cells
- **2000**: Germany's Renewable Energy Sources Act (EEG) introduces a fixed feed-in tariff
- **2024**: More than 2 terawatts of PV capacity are installed worldwide

## 🔲 Cell Technologies

Modules made of monocrystalline silicon dominate today. New cell concepts gain power mainly through better passivation of the surfaces.

- Monocrystalline :: cells made from a single silicon crystal
	:: produced with the Czochralski process
	:: black, module efficiency today about 20–23 %
	:: market share well above 90 %
- Polycrystalline :: cells made of many crystals, with a bluish shimmer
	:: cheaper, but only about 15–18 % efficiency
	:: hardly produced any more
- Thin film :: very thin semiconductor layers on glass or foil
	:: cadmium telluride (CdTe), CIGS or amorphous silicon
	:: less material, lower efficiency, copes well with heat
- Cell concepts
	- PERC :: Passivated Emitter and Rear Cell
		:: the passivated rear side reflects unused light back into the cell
		:: was the standard until about 2023
	- TOPCon :: Tunnel Oxide Passivated Contact
		:: a very thin oxide layer at the rear contact reduces losses
		:: the best-selling technology since 2024
	- Heterojunction (HJT) :: crystalline silicon with thin amorphous silicon layers
		:: very high efficiency, low temperature coefficient
	- Back-contact cells (IBC) :: all contacts on the rear, no shading on the front
	- Perovskite-silicon tandem :: a perovskite cell on top of a silicon cell
		:: uses blue and red light separately
		:: lab records just under 35 %
		:: durability is still the biggest hurdle
		→ overcomes: Shockley–Queisser limit
- Module designs
	- Half-cut cells :: cells are cut in half, which lowers current and resistive losses
	- Bifacial :: the module also collects light on its rear side
		:: yields about 5–15 % more, depending on the ground
		:: albedo: reflectivity of the ground; snow and bright surfaces are ideal
	- Glass-glass module :: cells between two panes of glass
		:: more robust and durable than glass-foil modules

## 🏠 System & Components

- Solar module
	- Watt peak (Wp) :: rated power of a module under standard test conditions
		:: typical rooftop module today: 400–450 Wp
	- STC :: Standard Test Conditions
		:: 1,000 W/m² irradiance
		:: 25 °C cell temperature
		:: air mass AM 1.5 (spectrum with the sun at an angle)
	- Bypass diodes :: bridge shaded groups of cells, usually three per module
		:: prevent hotspots, i.e. dangerously hot cells
		→ limit losses from: Shading
- Inverter :: converts the modules' direct current (DC) into grid-compliant alternating current (AC, 230 V, 50 Hz)
	:: efficiency today about 96–98 %
	:: usually lasts 10–15 years, so less than the modules
	- String inverter :: one device for one or more rows (strings) of modules
	- Microinverter :: small inverter directly on the module
		:: each module works independently, good for partial shading
	- Hybrid inverter :: manages modules and battery storage in one device
	- MPP tracking :: control that constantly searches for the point of maximum power
		:: MPP = Maximum Power Point
		→ searches along the: I-V curve
- 🔋 Battery storage :: stores midday solar power for the evening and night
	:: today mostly lithium iron phosphate (LFP): no cobalt, safe, more than 6,000 charge cycles
	:: round-trip efficiency about 90 %
	:: rule of thumb: about 1 kWh of capacity per kWp of system power
	→ increases: Self-sufficiency
- Bidirectional meter :: measures grid consumption and grid feed-in separately
	- Smart meter :: intelligent metering system with a communication module
		:: mandatory from 7 kW of system power
- Balcony power plant :: plug-in solar device for a balcony, terrace or garden
	:: since May 2024: up to 800 W inverter power and 2,000 Wp of module power
	:: only needs to be registered in the Marktstammdatenregister (market master data register)
	:: an old Ferraris meter may temporarily run backwards
	:: since October 2024, tenants and apartment owners have a right to approval

## 📐 Planning & Yield

The yield depends mainly on orientation, tilt, shading and temperature. In Germany each kilowatt peak produces roughly 1,000 kWh per year.

- Orientation :: facing south gives the highest annual yield #Site
	:: east-west roofs reach about 80–90 % of that
	:: in return the power is spread more evenly over the day, good for self-consumption
- Tilt :: about 30–35° is optimal in Germany #Site
	:: flat roof: mounting frames, often low and facing east-west
- Shading :: even a small shadow can slow down a whole string #Site
	:: check chimneys, dormers, trees and neighbouring buildings over the year
- Specific yield :: annual yield per kWp of installed capacity
	:: about 900–1,100 kWh/kWp in Germany, more in the south
	:: unit: kWh/kWp per year
- Area required :: about 5 m² of roof area per kWp
- Temperature coefficient :: power loss per degree above 25 °C cell temperature
	:: about −0.3 to −0.4 % per kelvin
	:: cool, sunny spring days therefore bring peak output
	→ explains: Heat loss
- Performance ratio :: ratio of actual yield to theoretically possible yield
	:: good systems reach 80–90 %
- Degradation :: slow loss of module power over the years
	:: about 0.5 % per year
	:: manufacturers usually guarantee 80–90 % of the power after 25–30 years
- Seasons
	About 70 % of the annual yield is produced from April to September. In December a system delivers only a fraction of its June output.
	- Summer: long days, high sun
	- Winter: short days, low sun, snow on the modules
- Planning checklist
	- [x] Check the roof: condition, structural capacity, remaining lifetime
	- [x] Work out annual consumption from the electricity bills
	- [ ] Estimate the yield with a solar calculator
	- [ ] Compare at least three quotes
	- [ ] Register the system with the grid operator
	- [ ] Enter it in the Marktstammdatenregister after commissioning

## 💶 Economics

Today a PV system pays off mainly through **self-consumption**: every kilowatt-hour used on site replaces expensive grid power.

- Household electricity price :: about 35–40 ct/kWh (2025)
	→ much higher than: Feed-in tariff
- Feed-in tariff :: payment for every kilowatt-hour fed into the grid, guaranteed for 20 years
	:: just under 8 ct/kWh for surplus feed-in, systems up to 10 kWp (2025)
	:: higher rate for full feed-in
	:: falls by 1 % every six months for new systems
- Self-consumption rate :: share of the solar power produced that the household uses itself #Easily-confused
	:: usually 25–35 % without storage
	:: formula: solar power used on site ÷ solar power produced
- Self-sufficiency :: share of your own electricity consumption covered by solar power #Easily-confused
	:: about 25–35 % without storage, about 50–70 % with storage
	:: formula: solar power used on site ÷ total electricity consumption
	:: 100 % is practically out of reach because of winter
- Increasing self-consumption
	- Run the heat pump and electric car during the day
	- Start appliances with a timer or an energy manager
	- Dynamic electricity tariff :: price follows the power exchange hour by hour
		:: all suppliers have had to offer one since 2025
- Investment costs :: rooftop system about €1,300–1,800 per kWp including installation (2025)
	:: storage adds about €500–900 per kWh
- Levelized cost of electricity :: cost per kilowatt-hour produced over the whole lifetime
	:: small rooftop systems roughly 6–14 ct/kWh
	:: large ground-mounted systems about 4–7 ct/kWh
	:: abbreviation: LCOE
- Taxes
	- Zero VAT rate :: since 2023 no VAT on purchase and installation
		:: applies to systems up to 30 kWp on or next to residential buildings
	- Income tax :: income from systems up to 30 kWp is tax-free
		:: § 3 No. 72 of the German Income Tax Act (EStG)
- Payback period :: time until the savings have recovered the investment
	:: typically 10–15 years for rooftop systems
	:: module lifetime: 25–30 years and more

## 🌍 Energy Transition & Environment

- Germany
	- Installed capacity :: just under 100 gigawatts at the end of 2024
	- Share of the power mix :: about 14 % of public net electricity generation in 2024
	- Expansion target :: 215 GW by 2030 under the EEG
		:: 22 GW are to be added every year from 2026
- Worldwide
	- More than 2 TW installed (2024)
	- China makes more than 80 % of modules and their precursors
- Climate footprint
	- CO₂ footprint :: about 30–60 g of CO₂ equivalent per kWh over the life cycle
		:: for comparison: lignite more than 1,000 g per kWh
	- Energy payback time :: time until a system has produced the energy used to make it
		:: about 1–2 years in Germany
	- Recycling :: more than 90 % of the glass, aluminium, copper and silicon can be recovered
		:: take-back under the German Electrical and Electronic Equipment Act (ElektroG)
- Power grid
	- Midday peak :: on sunny days all systems feed in at the same time
		:: result: grid congestion and negative electricity prices
		:: in 2024 Germany had more than 450 hours of negative prices
		:: the demand curve minus solar power looks like a duck: the duck curve
	- Solar Peak Act :: in force since February 2025 (Solarspitzengesetz)
		:: new systems receive no payment while exchange prices are negative
		:: without a smart meter, new systems may feed in at most 60 % of their power
		→ response to: Midday peak
- New locations
	- Agrivoltaics :: solar modules above fields or orchards, the land is used twice
	- Floating PV :: floating systems on quarry lakes
	- Facade PV :: modules as part of the building envelope

## 🔧 Operation & Safety

- Registration :: with the grid operator before connection
	:: in the Marktstammdatenregister within one month of commissioning
	:: [Marktstammdatenregister](https://www.marktstammdatenregister.de)
- Monitoring :: the inverter's app or portal shows production and consumption
	:: a sudden drop in yield points to a fault or shading
- Maintenance :: visual inspection every few years, electrical test under DGUV V3 recommended
	:: cleaning is rarely needed on pitched roofs, rain is enough
- Insurance :: photovoltaic insurance or inclusion in the building insurance
- Fire safety :: up to 1,000 V are present on the DC side as long as light falls on the modules
	:: the fire brigade can still extinguish, keeping minimum distances under DIN VDE 0132
	:: a DC isolator or firefighter switch makes the job easier

## 💭 Myths & Facts

- ~~No power when it's cloudy~~ :: Diffuse light also produces power, about 10–30 % of full-sun output
- ~~Making the modules takes more energy than they ever produce~~ :: The energy payback time in Germany is only about 1–2 years
- ~~Modules need constant cleaning~~ :: On roofs tilted about 15° or more, rain cleans the modules
- ~~Germany doesn't get enough sun~~ :: About 1,000 kWh per kWp and year is enough to run a system profitably
- ~~Heat is ideal for solar modules~~ :: Heat lowers efficiency, light brings the yield

## 🔗 Sources

- [Fraunhofer ISE: Recent Facts about Photovoltaics in Germany](https://www.ise.fraunhofer.de/en/publications/studies/recent-facts-about-pv-in-germany.html)
- [Energy-Charts: Electricity generation in Germany](https://www.energy-charts.info/?l=en&c=DE)
- [Bundesnetzagentur: EEG funding (German)](https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/ErneuerbareEnergien/EEG_Foerderung/start.html)

# 🧮 Formulas & Worked Examples
→ belongs to: ☀️ Solar Power

An example household: 10 kWp system on a south-facing roof, 4,500 kWh annual consumption, no storage.

## Formulas

- Power :: `P = U · I`
	:: power in watts = voltage in volts × current in amperes
- Efficiency :: `η = P_max ÷ (E · A)`
	:: E = irradiance in W/m², A = area in m²
- Fill factor :: `FF = (U_MPP · I_MPP) ÷ (U_OC · I_SC)`
	:: measure of cell quality, typically 0.75–0.85
- Annual yield :: `E_year = P_peak × specific yield`

## Worked examples

- Efficiency of a module
	1. Module: 430 Wp, area 1.95 m²
	2. Under STC, 1,000 W/m² × 1.95 m² = 1,950 W of light falls on it
	3. η = 430 W ÷ 1,950 W ≈ **22 %**
- Yearly yield
	1. 10 kWp × 950 kWh/kWp = **9,500 kWh per year**
	2. That is more than twice what the household consumes
- Savings per year
	1. Self-consumption 30 %: 2,850 kWh × €0.37 ≈ €1,054
	2. Feed-in 70 %: 6,650 kWh × €0.079 ≈ €525
	3. Total ≈ **€1,580 per year**
- Payback
	1. Investment: 10 kWp × €1,500/kWp = €15,000
	2. €15,000 ÷ €1,580/year ≈ **9.5 years**
	3. Calculated without running costs, inverter replacement and degradation
- Number of modules and area
	1. 10,000 Wp ÷ 430 Wp ≈ 23.3, so **24 modules**
	2. 24 × 1.95 m² ≈ **47 m²** of roof area
- Heat loss
	1. Cell temperature on a summer day: 65 °C
	2. (65 − 25) K × 0.35 %/K = **14 % less power**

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
  "paletteName": "Solar Energy",
  "opacity": 92,
  "nodes": {
    "☀️ Solar Power": {
      "fs": "xl",
      "bg": "#FFE066",
      "col": "#F08C00"
    },
    "☀️ Solar Power / ⚛️ Physics Basics / 📜 History": {
      "c": 1
    },
    "☀️ Solar Power / ⚛️ Physics Basics / Key terms / Shockley–Queisser limit": {
      "bg": "#E5DBFF"
    },
    "☀️ Solar Power / 🔲 Cell Technologies": {
      "sub": 1
    },
    "☀️ Solar Power / 🔲 Cell Technologies / Cell concepts / Perovskite-silicon tandem": {
      "bg": "#7048E8",
      "a": 25,
      "fs": "l"
    },
    "☀️ Solar Power / 🏠 System & Components / Solar module / STC": {
      "bg": "#FFF3BF"
    },
    "☀️ Solar Power / 📐 Planning & Yield / Specific yield": {
      "bg": "#FFF3BF",
      "fs": "l"
    },
    "☀️ Solar Power / 💶 Economics / Household electricity price": {
      "tc": "#C92A2A"
    },
    "☀️ Solar Power / 🌍 Energy Transition & Environment": {
      "col": "#2B8A3E"
    },
    "☀️ Solar Power / 🔧 Operation & Safety / Fire safety": {
      "tc": "#C92A2A",
      "bg": "#FFE3E3"
    },
    "☀️ Solar Power / 💭 Myths & Facts": {
      "col": "#868E96"
    },
    "☀️ Solar Power / 🔗 Sources": {
      "fs": "s"
    },
    "🧮 Formulas & Worked Examples": {
      "fs": "l",
      "px": 0,
      "py": 1500
    },
    "☀️ Solar Power / 📐 Planning & Yield": {
      "x": 0,
      "y": 40
    }
  },
  "texts": [
    {
      "text": "# 🎯 Learning goals\nAfter this mind map you can …\n\n- [ ] explain how a solar cell produces electricity\n- [ ] tell the cell technologies apart\n- [ ] name the components of a system\n- [ ] estimate yield and economics\n- [ ] keep self-consumption rate and self-sufficiency apart",
      "x": -560,
      "y": -1320,
      "w": 320
    },
    {
      "text": "**Rule of thumb**\n1 kWp ≈ 1,000 kWh per year\nin Germany",
      "x": -170,
      "y": -1300,
      "w": 260,
      "st": "outline",
      "col": "#F08C00",
      "al": "center",
      "fs": "l"
    },
    {
      "text": "Figures: as of 2024/2025\nSources: see branch 🔗",
      "x": -170,
      "y": -1160,
      "w": 260,
      "st": "plain",
      "tc": "#868E96",
      "al": "right",
      "fs": "s"
    },
    {
      "text": "**Memory aid**\nRate ↔ **production**\nSufficiency ↔ **consumption**",
      "x": -386,
      "y": -20,
      "w": 240,
      "col": "#E8590C",
      "g": [
        "Easily-confused"
      ],
      "at": "☀️ Solar Power / 💶 Economics / Self-consumption rate"
    },
    {
      "text": "📌 Since May 2024: **800 W** inverter, **2,000 Wp** modules",
      "x": 280,
      "y": -60,
      "w": 200,
      "col": "#1971C2",
      "bg": "#D0EBFF",
      "at": "☀️ Solar Power / 🏠 System & Components / Balcony power plant"
    },
    {
      "text": "**Trend**\nPERC → TOPCon → HJT/IBC → tandem\n\nEach generation reduces losses at the surfaces and contacts.",
      "x": -330,
      "y": -270,
      "w": 260,
      "st": "outline",
      "col": "#7048E8",
      "sc": "☀️ Solar Power / 🔲 Cell Technologies"
    }
  ],
  "groups": [
    {
      "tag": "Easily-confused",
      "title": "Easily confused ⚠️",
      "col": "#E8590C",
      "bg": "#FFE8CC",
      "a": 45
    },
    {
      "tag": "Site",
      "title": "Optimal site 🧭",
      "col": "#1971C2",
      "bg": "#D0EBFF",
      "a": 35
    }
  ]
}
```
%%
