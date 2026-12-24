# Tréningový zápisník – špecifikácia

Osobná appka na zapisovanie silových tréningov a sledovanie progressive overload. Jeden používateľ (ja), jeden telefón (iPhone), bez účtov a bez servera. Začala ako čisto minimalistická; rastie postupne o to, čo sa pri skutočných tréningoch ukáže ako naozaj užitočné.

## Cieľ

- Poskladať si tréningy vopred (cviky, série, opakovania) a spustiť ich jedným ťuknutím.
- Rýchlo zapísať tréning: séria (váha × opakovania) → ✓ → ďalšia séria.
- Pri každom cviku vidieť, čo som dal minule, aby som vedel pridať.
- Vidieť maximálne hodnoty pri každom cviku (progres).
- Mať istotu, že na fullbody tréningu pokryjem všetky pohybové vzory, nech cvičím kdekoľvek (fitko, vonku hrazda + vesta, home gym).
- Realisticky 3 tréningy týždenne, fullbody.

## Princípy

1. **Minimalistický základ, rastie podľa používania.** Nová funkcia pribudne, keď sa pri tréningoch ukáže ako užitočná a rozhodnem o nej ja – vtedy sa najprv zapíše sem do SPEC. Musí slúžiť tréningu, zapisovaniu alebo progresu a nesmie spomaliť zapísanie série.
2. **Tréningy sa skladajú raz, spúšťajú sa jedným ťuknutím.** Uložené tréningy vznikajú na obrazovke Tréning (tlačidlo +), po tréningu alebo z histórie. Cviky sa vytvárajú priamo pri výbere cviku.
3. **Zapísanie série = 2–3 ťuky.** Hodnoty sú predvyplnené z minula.
4. **Vizuálna identita „Železo, čierne“** – vážna, minimalistická appka na tvrdý tréning: čistá čierna, text namiesto obrázkov, jedna tichá farba, na obrazovke iba to, čo práve treba. Čo má plochu, dá sa stlačiť (pozri sekciu Dizajn).
5. **Appka nič nenavrhuje.** Iba zapisuje a ukazuje minulé hodnoty.

## Čo appka NEBUDE mať

Zoznam platí, kým ho výslovne nezmením; zmenený bod sa odtiaľto presunie medzi funkcie.

- Dashboard, súhrnné štatistiky (objem, počet tréningov, série za týždeň…)
- Tréningové programy na týždne dopredu, periodizáciu (uložené tréningy sú len šablóny)
- Grafy (progres = maximálne hodnoty a história cviku)
- Rozcvičkové série, RPE/RIR, tempo
- Odpočítavanie pauzy (časovač s nastavením, zvukom alebo upozornením) – pauzu ukazujú iba jednoduché **stopky po sérii**
- Návrhy (ďalšia váha, ktorý vzor robiť, deload…)
- Miesto tréningu ako nastavenie (miesto vyplýva z výberu cviku)
- Účty, synchronizáciu, server, notifikácie

---

## Pohybové vzory (pevný zoznam)

Každý cvik patrí do práve jedného vzoru. Vzory slúžia ako checklist počas tréningu.

| # | Vzor | Príklady cvikov |
|---|------|-----------------|
| 1 | Horizontálny tlak | bench, kliky, dipy |
| 2 | Vertikálny tlak | OHP, pike push-up |
| 3 | Horizontálny ťah | veslovanie, ring rows |
| 4 | Vertikálny ťah | zhyby, lat pulldown |
| 5 | Nohy – koleno | drep, výpady, bulharský drep |
| 6 | Nohy – bedrá | mŕtvy ťah, RDL, hip thrust |
| 7 | Ramená – upažovanie | upažovanie s jednoručkami / kladkou |
| 8 | Biceps | bicepsový zdvih, chin-up curl |
| 9 | Triceps | francúzsky tlak, extenzie na kladke |

Vzor je **odškrtnutý**, keď je v aktuálnom tréningu zapísaná aspoň 1 séria cviku z tohto vzoru.

Každý vzor má v appke plný názov (bez obrázkov).
Mriežka vzorov sa zobrazuje iba pri **vytváraní nového tréningu** a v **prázdnom tréningu**;
pri úprave uloženého tréningu a v tréningu spustenom z uloženého sa nezobrazuje (sú tam už iba vybrané cviky).

---

## Predvolené cviky

Appka pri prvom spustení pridá tieto cviky. Ak už cvik s rovnakým názvom existuje, preskočí ho; zmazaný predvolený cvik sa už nevráti. Cviky pridané vo verzii 0.5.0 s anglickým názvom sa premenujú na slovenský (iba ak ich používateľ nepremenoval).

| Cvik | Vzor |
|------|------|
| Dipy, Deficitné kľuky, Bench press, Rozpažovanie na kladke zdola nahor | Horizontálny tlak |
| Pike kľuky | Vertikálny tlak |
| Príťahy na kruhoch, úzky úchop, Veslovanie na kladke | Horizontálny ťah |
| Zhyby, Sťahovanie hornej kladky | Vertikálny ťah |
| Výpady v chôdzi, Výpady na mieste (split squat), Bulharské drepy, Sissy drepy, Predkopávanie na stroji | Nohy – koleno |
| Zakopávanie na stroji | Nohy – bedrá |
| Bočné zdvihy na kruhoch → upright rows, Upažovanie s jednoručkami | Ramená – upažovanie |
| Pelican curl, Bicepsový zdvih na kruhoch, Zhyby podhmatom – horná polovica, Bayesian curl | Biceps |
| Skull crusher na kruhoch, JM press, Bench dip, Tricepsové sťahovanie kladky | Triceps |

Cvik so záťažou a bez nej je **ten istý cvik** (záťaž sa zapisuje ako pridaná váha), aby sa progres sledoval spolu.

## Predvolené tréningy

Appka pridá tri uložené tréningy (ak tréning s takým názvom ešte neexistuje; Tréning C od 0.11.0 aj do telefónu, kde už A a B sú). Ak už existuje vlastný cvik s rovnakým názvom, tréning použije ten:

**Tréning A:** Výpady v chôdzi 2 × 30–40 krokov (so záťažou, do zlyhania, pauza 3–4 min) · Dipy 2 × 6–8 (so záťažou, dorovnanie) · Zhyby 2 × 6–8 · Pike kľuky 2 × 6–10 · Príťahy na kruhoch, úzky úchop 2 × 10–12 (výdrž hore) · Bočné zdvihy na kruhoch → upright rows 2 × do zlyhania · **superséria** Pelican curl + Bicepsový zdvih na kruhoch 2× · **superséria** Skull crusher na kruhoch + JM press 2×.

**Tréning B:** Bulharské drepy 2 × 8–12 na nohu · Sissy drepy 2 × 8–15 · Zhyby 2 × 6–8 (so záťažou) · Dipy 2 × 6–8 · Pike kľuky 2 × 6–10 · Deficitné kľuky 2 × 6–8 (so záťažou) · Bočné zdvihy na kruhoch → upright rows 2 × do zlyhania · **superséria** Bicepsový zdvih na kruhoch + Zhyby podhmatom – horná polovica 2× · **superséria** JM press (so záťažou) + Bench dip 2×.

**Tréning C (fitko):** Predkopávanie na stroji · Zakopávanie na stroji · Bench press · Sťahovanie hornej kladky (1 ruka) · Rozpažovanie na kladke zdola nahor (1 ruka) · Veslovanie na kladke · Upažovanie s jednoručkami · Tricepsové sťahovanie kladky · Bayesian curl (1 ruka) – každý 2 série, váhy a opakovania z minula. Cviky jednou rukou majú od 0.12.0 nastavené „Jednou rukou“.

---

## Dátový model

```
Exercise
  id
  name            // "Zhyby", "Bench press"
  patternId       // 1–9
  icon?           // kľúč predvoleného cviku (spája ho s predvolenými tréningmi; nezobrazuje sa)
  unilateral?     // true = cvik jednou rukou (štítok „1 ruka“), opakovania sa píšu na ruku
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

WorkoutPhoto      // fotka z tréningu (najviac jedna na tréning), samostatná tabuľka
  workoutId
  type            // "image/jpeg"
  data            // obrázok zmenšený na max. 1280 px
  createdAt

Template          // "uložený tréning"
  id
  name            // "Fitko A", "Hrazda + vesta"
  items: {
    exerciseId
    sets: { weight?, reps?, repsMax? }[]   // plánované série; reps–repsMax = rozsah („6–8“)
    note?                                  // technika („dorovnanie“, „do zlyhania“)
    supersetId?                            // cviky s rovnakým id = superséria
  }[]
  order?          // poradie na obrazovke Tréning, keď si ho používateľ upravil (podržať → potiahnuť)
  createdAt
```

- Plánovaná séria môže mať prázdnu váhu aj opakovania; pri spustení sa doplnia z minula.
- Rozsah opakovaní je cieľ: pri spustení sa opakovania predvyplnia z minula a rozsah sa ukáže ako nápoveda.
- `WorkoutEntry.supersetId` – superséria sa prenesie do tréningu.

- Jednotky: kg, desatinné čísla povolené (napr. 2,5 / 1,25).
- Všetko sa ukladá lokálne v zariadení (IndexedDB).

---

## Obrazovky

Navigácia: spodný sklenený tab bar s troma tabmi: **Tréning**, **Progres**, **História**. Medzi tabmi sa dá aj
**prejsť swipom** doľava / doprava (iba na prvej obrazovke tabu, nie počas tréningu, v paneloch ani od ľavého okraja,
kde je swipe späť).
(Workflow inšpirovaný appkou Hevy: rutiny → cviky → série → spustiť.)

### 1. Tréning (úvodná obrazovka)

**Bez rozpracovaného tréningu:**
- Navbar: ⚙️ vľavo (Nastavenia), **+** vpravo (nový tréning).
- **Moje tréningy:** kompaktné karty uložených tréningov (naposledy použité navrchu):
  názov, jeden riadok „10 cvikov · pred 3 dňami“ a **▶** vpravo (spustenie jedným ťuknutím) – ▶ je okrúhle sklenené
  tlačidlo jemne zafarbené oceľovou modrou, s väčším ▶, akoby svietilo zvnútra (svetlo kométy vychádza z neho). Karta nemá okraj ani podklad: názov je zarovnaný s nadpisom obrazovky a od ▶
  sa pod názov ťahá **mäkký modrý glow ako kométa** (najjasnejší pri ▶, bez tvrdých hrán).
- **Podržanie karty** (~0,4 s) ju zdvihne a potiahnutím sa mení **poradie tréningov**. Keď si poradie raz upravím,
  drží sa (už nie podľa posledného použitia); nový tréning pribudne navrch.
- Ťuk na kartu (mimo ▶) → **detail uloženého tréningu**: kompaktná **očíslovaná tabuľka** plánu (# · cvik s opakovaniami,
  váhou a technikou · počet sérií číslom), superséria ako jedna očíslovaná skupina so štítkom „Superséria A / B…“,
  oddelená medzerou a jemným glow zľava (dve supersérie za sebou sú zreteľne dve skupiny), ukazovateľ vzorov,
  dole **Spustiť tréning**, menu ⋯: Upraviť / Duplikovať / Zmazať.
- **Pripomienka zálohy** (jemná karta), keď tréningy nie sú v žiadnom exportovanom súbore – pozri Zálohy.
- Prázdny stav: „Zatiaľ žiadne uložené tréningy“ + **Vytvoriť tréning**.
- Tlačidlo „Prázdny tréning“ nie je – tréning sa spúšťa z uloženého tréningu.

**Editor tréningu** (modal zdola, Zrušiť / Uložiť):
- **Nový tréning na pár ťuknutí** (ako Hevy / Strong): **+** otvorí najprv **výber cvikov** (viacnásobný výber,
  zoskupené podľa vzoru, vyhľadávanie) → ťuknúť cviky → **Pridať cviky (n)** → výber sa zavrie a až potom sa otvorí
  editor s cvikmi a sériami z minula (dve obrazovky sa neprekrývajú) → **Uložiť**. Názov sa predvyplní („Tréning D“ – prvé voľné písmeno), ťuk na pole ho označí na prepísanie.
- Názov tréningu.
- Pod názvom iba informácia **Vzory n/9 · počet cvikov** (bez samostatného výberu pre každý vzor).
- Karty cvikov: „Minule: …“, série `kg × opakovania` (opakovania môžu byť rozsah „6–8“), **+ Séria** (skopíruje poslednú), pole **Technika**, swipe na sérii → Zmazať, menu ⋯: Posunúť vyššie / nižšie, **Superséria s ďalším cvikom / Zrušiť superséria**, Vymeniť cvik, Odobrať.
- **+ Pridať cviky** → výber cviku s viacnásobným výberom.
- Nový cvik dostane toľko sérií a opakovaní ako minule (alebo 3 prázdne). Prázdna váha = pri spustení sa použije váha z minula.

**S rozpracovaným tréningom** (pokračuje sa aj po zatvorení appky) – **jeden cvik naraz, bez scrollovania** (ako Hevy):
- **Jeden horný riadok**: **menu ⋯ tréningu** (Pridať cviky / Zrušiť tréning); karta cviku v tréningu vlastné ⋯ nemá; **progress bar** – tlačidlo s tenkým segmentovým pruhom (jeden segment na cvik, vyplnený podľa potvrdených sérií) a „2 / 5“. **Ťuk na progress bar = zoznam cvikov** (panel zdola): hotové cviky odškrtnuté modrou, rozrobené s modrým krúžkom, čakajúce s číslom, aktuálny s modrým okrajom, vpravo série „1/2“; ťuk na cvik = prejsť naň. Tlačidlo **✎ Upraviť** (→ **Hotovo**) zapne úpravy: ťuk na cvik = Poznámka / Vymeniť cvik / Odobrať z tréningu (pri supersérii pre oba cviky), **potiahnutie za ≡ = zmena poradia** (superséria sa presúva celá), **swipe doľava → Odobrať**. Hore **nie je Dokončiť** – tréning sa dokončí tlačidlom na poslednom cviku, odísť bez uloženia = **Zrušiť tréning** v menu ⋯. Bez nadpisu a času; trvanie ukáže obrazovka „Dobrá práca!“.
- **Swipe** doľava / doprava = ďalší / predošlý cvik (nie na riadku série – tam swipe ukáže Zmazať).
- **Stopky po sérii**: po ťuknutí na ✓ sa **pod názvom cviku, tesne nad sériami** ukáže riadok **„Pauza 1:42“** (veľké číslice) – čas od poslednej potvrdenej série v tréningu (bežia ďalej aj po prechode na ďalší cvik). Každá ďalšia potvrdená séria ich vynuluje. Bez nastavovania, zvuku a upozornení; pri supersérii menšie nad kartami. Sú to iba údaje na obrazovke, neukladajú sa.
- Pri tréningu bez šablóny malý ukazovateľ **Vzory n/9**.
- Počas tréningu je **tab bar skrytý** (tréning má celú obrazovku, ako v Hevy); vráti sa po Dokončiť / Zrušiť.
- **Superséria** = jedna stránka s oboma cvikmi (štítok „A1 · Superséria“), jeden segment v progress bare.
- Pri cviku z uloženého tréningu riadok **„Plán 2 × 6–8 · dorovnanie“**.
- Poradie na karte: **názov veľkým písmom** navrchu (žiadny obrázok), pod ním „Minule“, „Plán“ a poznámka, ak je, potom **pauza**, potom série.
- **Série sú na každom cviku na rovnakom mieste:** názov sa zmenší tak, aby sa zmestil najviac na 2 riadky bez delenia slov,
  pod ním je pevný priestor na „Minule“ (1 riadok) a plán / poznámku (najviac 2 riadky), potom vyhradené miesto pre pauzu.
  Prechod medzi cvikmi ani potvrdenie série nič neposunie.
- Cvik jednou rukou má pri názve štítok **„1 RUKA“** (aj v zozname cvikov, zhrnutí, Histórii, detaile plánu a na obrázku na zdieľanie); opakovania sa píšu na jednu ruku.
- Na obrazovke je **karta jedného cviku**, dole **‹** a **Ďalší cvik ›** (na poslednom cviku **Dokončiť tréning**). Tlačidlo sa zvýrazní, keď sú všetky série cviku potvrdené. Zobrazený cvik si appka pamätá.
- Prázdny tréning bez cvikov začína **mriežkou vzorov** + **Pridať cviky**.
- Karta cviku:
  - názov, riadok **„Minule 20 kg × 8, 8, 7 · 3. 12.“** (alebo „Prvýkrát“)
  - série `váha | opakovania | ✓`, predvyplnené: z uloženého tréningu, prázdne hodnoty z minula (séria N ← séria N, inak posledná; prvýkrát riadok nad); hodnota prevzatá z minula je **sivá**, kým ju neprepíšem alebo sériu nepotvrdím
  - ťuk na ✓ = séria potvrdená a zapísaná; nepotvrdené série sa neukladajú
  - **čo sa čaká, je jasné:** ✓ najbližšej nepotvrdenej série má modrý okraj; **hotová séria** má celý riadok
    jemne modrý, hodnoty tučné a ✓ plné modré
  - ťuk na číslo = numerická klávesnica (pole sa celé označí), **Enter / ˅ = ďalšie pole** (váha → opakovania → ďalšia séria);
    swipe na sérii → Zmazať
  - **+ Séria** (akcie cviku sú v zozname cvikov › Upraviť)
- **+ Pridať cviky**, **Zrušiť tréning** (s potvrdením).
- **Dokončiť** → potvrdenie → **obrazovka „Dobrá práca!“** (zhrnutie): hore **Pridať fotku** (odfotiť alebo vybrať
  z galérie); fotka potom vyplní hornú polovicu cez celú šírku a dole plynulo prejde do pozadia, kde začína text (ťuk → **prehliadač fotky**, pozri nižšie). Pod ňou veľký nadpis,
  názov a dátum, **čas od – do** („17:02 – 18:14“), trvanie, počet cvikov a sérií, **nové rekordy** (prekonaná
  najvyššia váha / najviac opakovaní oproti predošlým tréningom) a **cviky so sériami**. Tlačidlá **Zdieľať** a **Hotovo**;
  pri tréningu bez šablóny aj **Uložiť ako tréning**.
- **Prehliadač fotky** (ťuk na fotku v zhrnutí aj v detaile tréningu): iba fotka na čiernom pozadí cez celú obrazovku,
  ✕ vpravo hore a pod ňou možnosti **Uložiť** (share sheet → Uložiť obrázok do Fotiek) / **Nová fotka** / **Odstrániť**
  (s potvrdením).
- **Zdieľať** → **náhľad príspevku** (obrázok, ako bude vyzerať) s tlačidlami **Zavrieť** a **Zdieľať** (iOS share sheet:
  Uložiť obrázok, Instagram, správy…). V náhľade sa dá **upraviť orezanie** fotky (4:3 do 9:16): posunúť prstom,
  priblížiť dvoma prstami, dvojťuk = pôvodné. Prepínač **Farebne / Gritty Č/B** (čiernobiela s tvrdým kontrastom,
  zrnom a tmavými rohmi). Orezanie a filter platia iba pre zdieľaný obrázok, neukladajú sa, uložená fotka sa nemení. Obrázok na výšku 9:16 (ako story): **fotka cez celý obrázok**, dole plynulo stmavne,
  a na nej iba **názov tréningu, deň a dátum, čas od – do a trvanie** (ako Strava / Hevy: málo textu na fotke).
  Bez fotky čierny s jemným oceľovým nádychom zdola. Obrázok sa pripraví vopred (po každej úprave hneď znova),
  aby sa share sheet otvoril hneď.
- Ak posledná záloha mimo telefónu je staršia ako 3 dni (alebo ešte nebola), zhrnutie ponúkne kartu **„Záloha mimo telefónu“
  s tlačidlom Zálohovať** (jeden ťuk → share sheet → Uložiť do Súborov / iCloud), po uložení „✓ Zálohované“.
- Úpravy počas tréningu **nemenia** uložený tréning.

### 2. Výber cviku (sheet)

- Plávajúci panel zo skla (Liquid Glass), začína pod stavovým riadkom.
- Vyhľadávacie pole hore (bez ohľadu na diakritiku).
- Cviky zoskupené podľa vzoru (alebo filtrované na jeden vzor), naposledy použité navrchu.
- **Viacnásobný výber** pri pridávaní (ťuk = označiť, tlačidlo **Pridať cviky (n)**); pri výmene jeden cvik.
- Ak cvik neexistuje: **„Vytvoriť ‚<text>‘“** → vybrať vzor (ak nie je daný) → hotovo.
- Swipe na cviku → **Upraviť** (Premenovať / Zmeniť vzor / **Jednou rukou** zapnúť či vypnúť) / Zmazať (zmazať sa dá iba cvik bez histórie).

### 3. Progres

- Cviky s aspoň jednou dokončenou sériou, s vyhľadávaním. Pri cviku jeho **najvyššia váha**
  („80 kg × 5“, pri vlastnej váhe „VV × 15“); keď ju prekonal posledný tréning, je modrá s **▲**.
- Hore **Posledný tréning** (deň) – cviky z posledného dokončeného tréningu v jeho poradí, rozbalené.
- Pod ním **Všetky cviky**: každý vzor ako **zbalený riadok** (názov verzálkami, počet cvikov, šípka) – celý prehľad sa
  zmestí na jednu obrazovku, nič sa neposúva do strán. Ťuk skupinu plynulo rozbalí / zbalí (aj Posledný tréning);
  otvorená skupina má pod názvom jemný glow. Pri vyhľadávaní sú všetky zhody rozbalené.
- Ťuk → **detail cviku:** rekordy **Najvyššia váha** a **Najviac opakovaní** (s dátumom)
  a **história cviku** (dátum + série z každého tréningu, najnovšie hore).
- Počíta sa iba z dokončených tréningov. Žiadne grafy.

### 4. História

- Hore **kalendár mesiaca** (Po–Ne) s bodkou pod každým dňom s tréningom, šípky na predošlý/ďalší mesiac,
  počet tréningov v mesiaci. Ťuk na deň s tréningom → zoznam sa zúži na ten deň („Zobraziť všetky“).
- Zoznam dokončených tréningov, najnovšie hore, zoskupené podľa mesiaca.
- Riadok: názov uloženého tréningu (alebo „Tréning“), dátum („So 6. 12.“), počet sérií a trvanie, zoznam cvikov;
  pri tréningu s fotkou jej malý náhľad vľavo. Ak som sa v niektorých cvikoch zlepšil, modro **„▲ 2 zlepšenia“**.
- **Zlepšenie** = oproti poslednému predošlému tréningu s tým istým cvikom je najťažšia séria ťažšia (▲ +2,5 kg),
  alebo pri rovnakej váhe s viac opakovaniami (▲ +2 opak.). Počíta sa z dát, nikde sa neukladá.
- Ťuk → **detail tréningu:** hore fotka (ak je) cez celú šírku, prechádza do pozadia pod nadpisom (ťuk → prehliadač fotky), čas od – do a trvanie,
  cviky, série, poznámky; pri zlepšenom cviku modrý štítok **„▲ +2,5 kg“**. Menu ⋯:
  - **Zdieľať obrázok** (rovnaký obrázok ako v zhrnutí)
  - **Upraviť** (zmena váh/opakovaní, pridanie/zmazanie série alebo cviku, poznámky)
  - **Pridať fotku** (keď tréning fotku nemá)
  - **Uložiť ako tréning**
  - **Zmazať tréning** (s potvrdením)

### 5. Nastavenia (⚙️ na obrazovke Tréning, nie tab)

- **Vzhľad:** Automaticky / Svetlý / Tmavý.
- **Záloha – stav bezpečnosti dát** (karta s tromi riadkami, ✓ alebo výstraha):
  - **Uložené v telefóne** – či je úložisko trvalé (inak rada pridať appku na plochu),
  - **Automatická kópia v telefóne** – kedy bola posledná,
  - **Záloha mimo telefónu** – kedy bol posledný export (výstraha po 7 dňoch alebo keď ešte nebol).
- **Zálohovať do súboru** (veľké tlačidlo) → JSON súbor cez iOS share sheet.
- **Importovať dáta** → výber JSON súboru → potvrdenie, že nahradí aktuálne dáta.
- **Automatické zálohy v telefóne:** zoznam kópií (dátum, dôvod, počet tréningov), ťuk → obnoviť.

### Zálohy

Aktualizácia appky dáta **nemaže** (sú v IndexedDB, mení sa iba kód). Dáta môže zmazať: odstránenie appky z plochy,
vymazanie dát Safari, chyba pri migrácii dát. Preto:

1. **Automatické kópie v telefóne** (samostatná databáza, posledných 10): denne, pri každej novej verzii appky,
   **pred migráciou dát** (skopíruje dáta ešte pred tým, ako ich nová verzia zmení), pred importom a pred obnovením.
   Denné kópie a kópie pri novej verzii sú **bez fotiek** (inak by zaplnili telefón); obnovenie z kópie bez fotiek
   fotky tréningov ponechá.
2. **Záloha mimo telefónu** = exportovaný súbor (Súbory / iCloud), **vrátane fotiek**. Jediná, ktorá prežije odstránenie appky.
   Appka jemne pripomenie export: ak ešte nikdy nebol, týždeň po prvom tréningu; inak 14 dní po poslednom exporte,
   ak pribudli tréningy. Pripomienka sa dá odložiť (3 dni). Po tréningu ponúkne zhrnutie zálohu jedným ťukom
   (keď je posledná staršia ako 3 dni). Automaticky mimo telefónu zapisovať nevie – iOS to webovej appke bez ťuknutia nedovolí
   a appka nemá účty ani server.

---

## Logika „Minule“

- Pre cvik X sa hľadá **posledný dokončený tréning, ktorý obsahuje cvik X** (aktuálny tréning sa nepočíta).
- Zobrazí sa váha × opakovania všetkých sérií a dátum.
- Ak sa váha medzi sériami líšila: „20 × 8, 22,5 × 6, 22,5 × 5“; ak bola rovnaká: „20 kg × 8, 8, 7“.
- Pri cvikoch s vlastnou váhou a váhou 0 zobraziť „VV × 10, 9, 8“ (vlastná váha).
- Progres sa sleduje **iba per cvik**, nie per vzor (zhyby vonku a lat pulldown vo fitku sú dva rôzne cviky).

---

## Dizajn – identita „Železo, čierne“

Vážna, minimalistická appka na tvrdý tréning. Na obrazovke je iba to, čo práve treba: cvik, minule, séria.

**Pravidlá**
1. **Sklo iba na vybraných ovládacích prvkoch.** **iOS 26 Liquid Glass** (priesvitná matná plocha so svetlým okrajom, **bez vonkajšieho tieňa** – tiene by sa orezávali o pozadie) majú: tlačidlá v navbare, tlačidlá, polia čakajúce na hodnotu, ✓, ▶ na kartách tréningov, vyhľadávanie, prepínač, menu a panely. **Všetko ostatné je bez obdĺžnika** – zoznamy (História, Nastavenia, zoznam cvikov), plán tréningu, kalendár, stav záloh: iba text a tenké oddeľovače. Tlačidlá sú kapsuly, vnorené prvky majú rohy sústredné s rodičom.
2. **Čierna je ticho.** Tmavý režim je čisto čierny (OLED), svetlý čisto biely. **Vrch obrazovky je jednofarebný** ako stavový riadok iPhonu nad ním (žiadny prechod ani skok), **spodok tiež** (bez prechodu za tab barom). Žiadne podklady pod textom, žiadne čiary navyše.
8. **Area glow namiesto rámov.** Čo treba zvýrazniť alebo oddeliť (karta tréningu, hotová séria, aktuálny cvik v zozname, superséria, skupina v Progrese), dostane **mäkký, široký glow oceľovej modrej** – bez okraja a bez tvrdých hrán, aby appka nebola monotónna a ostala minimalistická.
3. **Iba to podstatné.** Jedna informácia na riadok. Čo netreba počas série, je v menu ⋯ alebo v detaile. Žiadne kresby cvikov, obrázky vzorov ani ilustrácie.
4. **Jedna tichá farba.** Vyblednutá oceľová modrá iba na hlavnú akciu, potvrdenú sériu a aktívny tab. Červená iba na deštruktívne akcie.
   **Farba hovorí, čo ovládač robí (ako v iOS):** potvrdenie (Uložiť, Hotovo, Spustiť) = plné modré tlačidlo; **späť a zrušiť** (šípka späť, Zrušiť, zatvoriť ✕, predošlý cvik) = modrý text na ploche; deštruktívne (Zmazať, Odobrať, Zrušiť tréning) = červený text; ostatné akcie = biely/čierny text na ploche. V menu je zrušenie vždy tučné v samostatnej skupine dole.
5. **Tab bar** je plávajúce tmavšie sklo (počas tréningu skrytý). Hlavná akcia je sklo zafarbené oceľovou modrou. Nad fotkou je sklo tlačidiel v navbare tmavšie, aby neprevzalo jej farbu. **Panely zdola plávajú** (odsadené od okrajov, zaoblené všetky rohy), takže je vidno, kde končia.
7. **Fotka** prechádza do pozadia dlhým plynulým prechodom hore aj dole (nikde ostrá hrana).
6. **Hotová séria je zvýraznená** – jemný modrý glow šíriaci sa od plného modrého ✓ (žiadny box); čakajúca séria má polia zo skla a ✓ najbližšej s modrým okrajom. **Ďalší cvik** sa rozsvieti na modro, až keď sú všetky série hotové.

**Farby**

| Token | Tmavý (predvolený) | Svetlý | Použitie |
|---|---|---|---|
| Pozadie | `#000000` | `#FFFFFF` | stránka (vrch jednofarebný) |
| Sklo | biela 8 % + rozmazanie, svetlý okraj | sivomodrá 10 % + rozmazanie, svetlý okraj | vybrané ovládacie prvky |
| Okraj | biela 13 % | čierna 10 % | prázdne segmenty, oddeľovače |
| Text | `#F2F2F0` | `#0A0A0A` | text |
| Popisy | `#8A8A88` | `#6B6B67` | sekundárny text |
| Akcia | `#8FA6BF` Oceľ | `#3F5A75` Oceľ | hlavné tlačidlo, potvrdená séria, aktívny tab |

**Písmo** (pribalené v appke kvôli offline režimu)
- **Barlow Condensed 800, verzálky** – nadpisy obrazoviek, názvy tréningov a cvikov, stopky.
- **JetBrains Mono** – čísla: váhy, opakovania, čas, „2 / 8“ (rovnaká šírka cifier, stĺpce sa zarovnajú).
- **Barlow** – bežný text a tlačidlá (normálne písmená, bez rozostupov).

**iOS konvencie**
- Large titles v navbare, ktoré sa pri scrollovaní zmenšia; inset zoznamy (ako v Nastaveniach); podpora **light aj dark mode**.
- Plávajúci sklenený tab bar **tesne nad ovládacím pruhom** (home indicator), nie vyššie.
- Bottom sheety pre výbery (plávajúce), swipe akcie na riadkoch, potvrdzovacie dialógy ako action sheet (sklenené).
- Rešpektovať safe areas (notch, home indicator).
- Obsah sa **nikdy nescrolluje ani neposúva do strán** – okno drží na šírku displeja.
- Numerická klávesnica pre váhu (`inputmode="decimal"`) a opakovania (`inputmode="numeric"`).
- Veľké ťukacie plochy (min. 44 pt). Appka sa bude používať spotenými rukami medzi sériami.
- **Prepínanie tabov** s animáciou zboka nabok (v smere ťuknutého tabu).
- **Nič neposkakuje:** miesto pre pauzu je pod názvom cviku vyhradené vopred, potvrdenie série nič neposunie.
- Žiadne zbytočné animácie; prechody ako v iOS (push zprava, sheet zdola). Animácie sú **plynulé, bez preblikávania** (potvrdenie série zafarbí tlačidlo ✓, prechod medzi cvikmi krátky posun v smere pohybu).
- Haptická odozva pri dôležitých ťuknutiach (✓ série, pridanie, spustenie).
- Ikony čiarové, hranaté (2 px); žiadne emoji.
- Všetko na ťukanie počas tréningu je v dolnej polovici, plochy aspoň 56 px.
- **Ikona appky** a úvodná obrazovka (splash) v rovnakom štýle, light aj dark.
- Keď je k dispozícii nová verzia, appka ukáže lištu **Je dostupná nová verzia → Aktualizovať**.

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
4. **Krok 3 (0.4.0):** redesign podľa Hevy – uložené tréningy s editorom, 3 taby (Tréning, Progres, História), História (zoznam, detail, úpravy), Progres (maximá a história cviku).
5. **Krok 4 (0.5.0):** tréning po jednom cviku s progress barom, pixel-art obrázky cvikov a ikona appky, predvolené cviky, splash, lišta novej verzie. Testovanie v iPhone.
6. **0.6.0:** Tréning A a B, supersérie, rozsahy opakovaní a technika, plynulé animácie.
7. **0.7.0:** zálohy (automatické kópie + pripomienka exportu), obrazovka „Dobrá práca!“, kalendár v Histórii,
   kompaktné karty a detail tréningu, vzhľad (tmavomodrý/čierny, jemná modrá), animácie tabov.
8. **0.8.0:** veľké pixel-art kresby všetkých predvolených cvikov, veľký obrázok v tréningu, náhľady v zoznamoch.
9. **0.9.0:** vizuálna identita „Železo“ – preč všetky obrázky, nové písmo a farby, menej informácií na obrazovkách, sklo iba na ovládaní, tab bar nižšie.
10. **0.10.0:** identita „Železo, čierne“ – čistá čierna (OLED), plocha = tlačidlo, sklo iba na tab bare, jeden horný riadok v tréningu, stopky po sérii, zhrnutie tréningu s fotkou.
11. **0.11.0:** Tréning C (fitko), fotka cez celú šírku s prechodom do pozadia.
12. **0.12.0:** po prvom používaní – stav záloh a záloha jedným ťukom po tréningu, uloženie fotky, obrázok na zdieľanie (9:16),
    štítok „1 ruka“, pauza pod názvom cviku, očíslovaný plán tréningu, poradie tréningov podržaním, zlepšenia v Histórii,
    Liquid Glass na všetkom ovládaní (OLED čierna ostáva).
13. **0.13.0:** upratanie Liquid Glass (sklo iba na vybraných prvkoch, bez tieňov, jednofarebný vrch), pevné rozloženie
    tréningu a zvýraznená hotová séria, náhľad pred zdieľaním a jednoduchší obrázok, plávajúce panely, nový tréning na pár ťuknutí,
    bez „Prázdneho tréningu“.
14. **0.14.0:** area glow namiesto rámov (karty tréningov ako kométa, hotová séria, supersérie, Progres), ▶ ako sklenené
    tlačidlo, prehliadač fotky, orezanie a gritty Č/B filter pri zdieľaní, swipe medzi tabmi, rad vzorov v Progrese,
    výber cvikov zo skla pod stavovým riadkom, nový tréning bez prekrývania obrazoviek.
15. **0.15.0:** ▶ zafarbené a svietiace (patrí ku kométe), Progres: Posledný tréning hore a zbalené vzory namiesto radu
    vzorov.
16. Po každom kroku: vyskúšať v telefóne, zapísať si, čo otravuje, opraviť. Až potom ďalší krok.

## Rozhodnuté body

- ~~Appka začína úplne prázdna~~ → appka obsahuje **predvolené cviky** (pozri vyššie) (zmenené 21. 12. 2026).
- Rozpracovaný tréning sa **automaticky neukončuje**; pri ďalšom otvorení sa dá dokončiť alebo zrušiť (rozhodnuté 6. 12. 2026).
- Tréningy sa skladajú vopred na obrazovke Tréning ako v appke Hevy; pribudol tab **Progres** s maximálnymi hodnotami pri cvikoch (rozhodnuté 19. 12. 2026).
- ~~Pixel-art obrázky cvikov a vzorov, Liquid Glass všade, jemná modrá~~ → **identita „Železo“**: bez obrázkov, Barlow Condensed, oceľová modrá, sklo iba na plávajúcom ovládaní; z obrazoviek vypadol počet sérií počas tréningu, rad cvikov na karte tréningu a voľba tmavomodrého režimu; Poznámka je v menu ⋯ (rozhodnuté 23. 12. 2026).
- Identita **„Železo, čierne“**: čistá čierna pre OLED, plocha = tlačidlo, sklo iba na tab bare, mono písmo na čísla zostáva; v tréningu jeden horný riadok bez času; ~~Timer na pauzy~~ → **stopky po sérii** bez nastavovania (rozhodnuté 23. 12. 2026).
