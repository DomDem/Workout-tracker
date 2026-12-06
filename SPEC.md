# Tréningový zápisník – špecifikácia

Osobná, maximálne jednoduchá appka na zapisovanie silových tréningov a sledovanie progressive overload. Jeden používateľ (ja), jeden telefón (iPhone), bez účtov a bez servera.

## Cieľ

- Rýchlo zapísať tréning: cvik → séria (váha × opakovania) → ďalšia séria.
- Pri každom cviku vidieť, čo som dal minule, aby som vedel pridať.
- Mať istotu, že na fullbody tréningu pokryjem všetky pohybové vzory, nech cvičím kdekoľvek (fitko, vonku hrazda + vesta, home gym).
- Realisticky 3 tréningy týždenne, fullbody.

## Princípy

1. **Barebones.** Každá funkcia musí slúžiť zapisovaniu alebo progresu. Inak v appke nebude.
2. **Žiadne nastavovanie vopred.** Cviky aj uložené tréningy vznikajú počas cvičenia alebo z histórie.
3. **Zapísanie série = 2–3 ťuky.** Hodnoty sú predvyplnené z minula.
4. **Vzhľad natívnej iOS appky** (pozri sekciu Dizajn).
5. **Appka nič nenavrhuje.** Iba zapisuje a ukazuje minulé hodnoty.

## Čo appka NEBUDE mať

- Dashboard ani prehľad štatistík
- Tréningové plány, programy, periodizáciu
- Grafy
- Rozcvičkové série, RPE/RIR, tempo
- Timer na pauzy
- Návrhy (ďalšia váha, ktorý vzor robiť, deload…)
- Miesto tréningu ako nastavenie (miesto vyplýva z výberu cviku)
- Účty, synchronizáciu, server, notifikácie

---

## Pohybové vzory (pevný zoznam)

Každý cvik patrí do práve jedného vzoru. Vzory slúžia ako checklist počas tréningu.

| # | Vzor | Príklady cvikov |
|---|------|-----------------|
| 1 | Tlak horizontálny | bench, kliky, dipy |
| 2 | Tlak vertikálny | OHP, pike push-up |
| 3 | Ťah horizontálny | veslovanie, ring rows |
| 4 | Ťah vertikálny | zhyby, lat pulldown |
| 5 | Nohy – koleno | drep, výpady, bulharský drep |
| 6 | Nohy – bedrá | mŕtvy ťah, RDL, hip thrust |
| 7 | Ramená – upažovanie | upažovanie s jednoručkami / kladkou |
| 8 | Biceps | bicepsový zdvih, chin-up curl |
| 9 | Triceps | francúzsky tlak, extenzie na kladke |

Vzor je **odškrtnutý**, keď je v aktuálnom tréningu zapísaná aspoň 1 séria cviku z tohto vzoru.

---

## Dátový model

```
Exercise
  id
  name            // "Zhyby", "Bench press"
  patternId       // 1–9
  createdAt

Workout
  id
  date            // dátum a čas začiatku
  templateId?     // ak bol spustený z uloženého tréningu (len pre info)
  finishedAt?     // null = rozpracovaný tréning
  entries: WorkoutEntry[]   // v poradí, v akom boli pridané

WorkoutEntry
  exerciseId
  note?           // krátka poznámka (napr. kruhy, gumy, variant)
  sets: Set[]

Set
  weight          // kg; pri cvikoch s vlastnou váhou = PRIDANÁ váha (vesta), 0 = vlastná váha
  reps

Template          // "uložený tréning"
  id
  name            // "Fitko A", "Hrazda + vesta"
  items: { exerciseId, setCount }[]   // poradie cvikov + počet sérií
```

- Jednotky: kg, desatinné čísla povolené (napr. 2,5 / 1,25).
- Všetko sa ukladá lokálne v zariadení (IndexedDB).

---

## Obrazovky

Navigácia: spodný tab bar s dvoma tabmi, **Tréning** a **História**.

### 1. Tréning (úvodná obrazovka)

**Bez rozpracovaného tréningu:**
- Jedno veľké tlačidlo **Začať tréning**.
- Po ťuknutí sa otvorí bottom sheet:
  - **Prázdny tréning**
  - zoznam uložených tréningov (názov + počet cvikov)
  - swipe na uloženom tréningu → Premenovať / Zmazať

**S rozpracovaným tréningom** (pokračuje sa aj po zatvorení appky):

- **Checklist vzorov** hore: kompaktný riadok alebo mriežka 9 vzorov, odškrtnuté sú zvýraznené. Ťuknutie na vzor otvorí výber cviku filtrovaný na tento vzor.
- **Zoznam cvikov** dnešného tréningu (karty v poradí):
  - názov cviku
  - riadok **„Minule: 20 kg × 8, 8, 7 · 3. 12.“** (alebo „Prvýkrát“)
  - série ako riadky: `váha | opakovania | ✓`
    - nové riadky sú predvyplnené hodnotami z minula (séria č. N ← séria č. N z minula; ak minule bolo menej sérií, použije sa posledná)
    - ťuk na ✓ = séria potvrdená a zapísaná; predvyplnené, ale nepotvrdené série sa neukladajú
    - ťuk na číslo = úprava cez numerickú klávesnicu
    - swipe na sérii → Zmazať
  - tlačidlo **+ Séria**
  - malé políčko **Poznámka** (zbalené, kým sa nepoužije)
  - menu cviku: Vymeniť cvik / Odobrať z tréningu
- Tlačidlo **+ Cvik** → výber cviku.
- Tlačidlo **Dokončiť** (hore vpravo) → potvrdenie → ponuka **Uložiť ako tréning?** (názov) / Nie.
- Možnosť tréning **zrušiť** (s potvrdením).

**Spustenie z uloženého tréningu:** otvorí sa s cvikmi v uloženom poradí a s uloženým počtom sérií (predvyplnené z minula, nepotvrdené). Úpravy počas tréningu (výmena/pridanie/odobratie cviku) **nemenia** uložený tréning.

### 2. Výber cviku (sheet)

- Vyhľadávacie pole hore.
- Cviky zoskupené podľa vzoru (alebo filtrované na jeden vzor, ak som prišiel z checklistu).
- V rámci vzoru zoradené podľa **naposledy použité** navrchu.
- Ak cvik neexistuje: **„Vytvoriť ‚<text>‘“** → vybrať vzor (ak nie je daný) → hotovo. Žiadne ďalšie polia.
- Swipe / dlhé podržanie na cviku → Premenovať / Zmeniť vzor / Zmazať (zmazať sa dá iba cvik bez histórie).

### 3. História

- Zoznam dokončených tréningov, najnovšie hore, zoskupené podľa mesiaca.
- Riadok: dátum (napr. „Št 3. 12.“) + názov uloženého tréningu, ak bol použitý, inak skrátený zoznam cvikov.
- Ťuk → **detail tréningu:** cviky, série, poznámky.
- V detaile:
  - **Upraviť**: zmena váh/opakovaní, pridanie/zmazanie série alebo cviku, poznámky
  - **Uložiť ako tréning**
  - **Zmazať tréning** (s potvrdením)

### 4. Nastavenia (malá ikonka, nie tab)

- **Exportovať dáta** → JSON súbor cez iOS share sheet (uložiť do Súborov/iCloudu, poslať si).
- **Importovať dáta** → výber JSON súboru → potvrdenie, že nahradí aktuálne dáta.
- Nič iné.

---

## Logika „Minule“

- Pre cvik X sa hľadá **posledný dokončený tréning, ktorý obsahuje cvik X** (aktuálny tréning sa nepočíta).
- Zobrazí sa váha × opakovania všetkých sérií a dátum.
- Ak sa váha medzi sériami líšila: „20 × 8, 22,5 × 6, 22,5 × 5“; ak bola rovnaká: „20 kg × 8, 8, 7“.
- Pri cvikoch s vlastnou váhou a váhou 0 zobraziť „VV × 10, 9, 8“ (vlastná váha).
- Progres sa sleduje **iba per cvik**, nie per vzor (zhyby vonku a lat pulldown vo fitku sú dva rôzne cviky).

---

## Dizajn – natívny iOS vzhľad

- Systémový font (`-apple-system`, SF Pro), iOS typografická škála.
- Large titles v navigation bare, ktoré sa pri scrollovaní zmenšia.
- Inset grouped zoznamy (ako v appke Nastavenia), systémové farby iOS, podpora **light aj dark mode** podľa systému.
- Spodný tab bar s rozmazaným (blur) pozadím.
- Bottom sheety pre výbery, swipe akcie na riadkoch, iOS-style potvrdzovacie dialógy (action sheet).
- Rešpektovať safe areas (notch, home indicator).
- Numerická klávesnica pre váhu (`inputmode="decimal"`) a opakovania (`inputmode="numeric"`).
- Veľké ťukacie plochy (min. 44 pt). Appka sa bude používať spotenými rukami medzi sériami.
- Žiadne zbytočné animácie; prechody ako v iOS (push zprava, sheet zdola).

---

## Technické riešenie

- **PWA**, spustená z plochy iPhonu („Pridať na plochu“) v režime `standalone`.
- Statická appka, bez backendu.
- Návrh stacku (Claude Code môže navrhnúť alternatívu):
  - Vite + React + TypeScript (alebo Svelte, ak vyjde jednoduchšie)
  - IndexedDB cez Dexie
  - iOS komponenty: Konsta UI (Tailwind) alebo Framework7, prípadne vlastné CSS
  - Service worker pre offline režim (appka musí fungovať v gyme bez signálu)
- Manifest + ikony + `apple-mobile-web-app-*` meta tagy, splash/status bar farby.
- Hosting: GitHub Pages alebo Vercel (HTTPS je nutné).
- Dáta nikdy neopúšťajú telefón okrem manuálneho exportu.

---

## Workflow vývoja (Claude Code)

1. Založiť repo, tento súbor dať do koreňa ako `SPEC.md` a do `CLAUDE.md` napísať: *„Riaď sa SPEC.md. Nepridávaj funkcie, ktoré v ňom nie sú. Sekcia ‚Čo appka NEBUDE mať‘ je záväzná.“*
2. **Krok 1:** dátový model + úložisko + export/import (základ, ktorý sa nesmie pokaziť).
3. **Krok 2:** obrazovka Tréning + výber cviku + logika „Minule“. Hneď nasadiť a vyskúšať na jednom reálnom tréningu.
4. **Krok 3:** História (zoznam, detail, úpravy).
5. **Krok 4:** Uložené tréningy.
6. **Krok 5:** Doladenie iOS vzhľadu, PWA (ikona, offline), testovanie v iPhone.
7. Po každom kroku: vyskúšať v telefóne, zapísať si, čo otravuje, opraviť. Až potom ďalší krok.

## Rozhodnuté body

- Appka začína **úplne prázdna**, bez predvytvorených cvikov (rozhodnuté 6. 12. 2026).
- Rozpracovaný tréning sa **automaticky neukončuje**; pri ďalšom otvorení sa dá dokončiť alebo zrušiť (rozhodnuté 6. 12. 2026).
