# edugame

# Převádění

Jednoduchá webová výuková aplikace pro procvičování a pochopení převodů mezi číselnými soustavami — **dvojkovou (BIN)**, **osmičkovou (OCT)**, **desítkovou (DEC)** a **šestnáctkovou (HEX)**.

Běží čistě v prohlížeči bez jakýchkoli externích závislostí nebo nutnosti instalace.

## Hlavní funkce

- **8 postupných lekcí** — od 4bitových převodů `BIN → DEC` přes seskupování bitů (`BIN ↔ OCT`, `BIN ↔ HEX`) až po přímé převody `OCT ↔ HEX` a závěrečný mix všech soustav. Postup a odemčené lekce se ukládají do `localStorage`.
- **Volné procvičování** — tři úrovně (*Začátečník*, *Pokročilý*, *Mistr*) a možnost vybrat si vlastní kombinace převodů bez časového tlaku, skóre či ztráty životů.
- **Slovní postup u každé úlohy** — přímo pod zadáním je srozumitelný návod krok za krokem, jak daný typ převodu spočítat (s možností sbalit si ho a zkoušet z hlavy).
- **Nápověda k číslu & vysvětlení výsledku** — tlačítko **Nápověda k číslu** (nebo klávesa `H`) ukáže rozklad pro konkrétní zadané číslo; po ověření odpovědi se vždy zobrazí postup výpočtu i případný přehled chyb na konci kola.
- **Dynamická virtuální klávesnice** — nabízí pouze znaky platné pro cílovou soustavu (např. `0–1` pro BIN, `0–7` pro OCT, `0–9` a `A–F` pro HEX).
- **Laboratoř & Tahák** — interaktivní 8bitový registr (`128` až `1`), živá obousměrná konverze mezi všemi čtyřmi soustavami, vizualizace seskupování po 3 bitech (OCT) a 4 bitech (HEX) a přehledová tabulka `0–15`.

## Přehled lekcí

| # | Lekce | Zaměření | Počet úloh |
|---|-------|----------|------------|
| 1 | První bity | `BIN → DEC` (1–15) | 8 |
| 2 | Zpátky do bináru | `DEC → BIN` (1–31) | 8 |
| 3 | Osmičkový trik | `BIN ↔ OCT` (4–63) | 8 |
| 4 | Šestnáctkový svět | `BIN ↔ HEX` (8–255) | 8 |
| 5 | Desítková vs. Hexa | `DEC ↔ HEX` (10–255) | 8 |
| 6 | Osm a deset | `DEC ↔ OCT` (8–127) | 8 |
| 7 | Křížová palba | `OCT ↔ HEX` (12–255) | 8 |
| 8 | Mistr bajtů | Mix všech soustav (16–255) | 10 |

## Spuštění

### Přímo v prohlížeči
1. Naklonuj nebo stáhni repozitář.
2. Otevři soubor `index.html` v libovolném moderním prohlížeči.

### Přes lokální HTTP server (volitelné)
```bash
python -m http.server 8000
```
Poté otevři `http://localhost:8000` v prohlížeči.

## Struktura projektu

```text
.
├── index.html   # Struktura aplikace (Lekce, Procvičování, Laboratoř & Tahák)
├── styles.css   # Minimalistický tmavý vzhled (černá, 50% šedá, bílá)
├── logic.js     # Logika převodů, generování úloh, slovní postupy, nápovědy a validace
├── app.js       # Uživatelské rozhraní, stav aplikace a ukládání do localStorage
└── README.md    # Dokumentace projektu
```

## Použité technologie

- **HTML5**
- **CSS3** (responzivní grid/flexbox layout bez externích frameworků)
- **Vanilla JavaScript (ES6)** (klasické skripty kompatibilní i s otevřením přes `file://`)
