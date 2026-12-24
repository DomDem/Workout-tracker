# Changelog

Formát podľa [Keep a Changelog](https://keepachangelog.com/sk/1.1.0/), verzie podľa [SemVer](https://semver.org/).

## [Unreleased]

## [0.15.0] – 2026-12-25

### Zmenené

- **▶ na karte tréningu** je jemne zafarbené oceľovou modrou s väčším ▶ a svieti zvnútra – svetlo kométy z neho
  vychádza.
- **Progres bez posúvania do neznáma:** hore Posledný tréning (cviky z posledného tréningu), pod ním všetky vzory ako
  zbalené riadky s počtom cvikov – celý prehľad je na jednej obrazovke, ťuk skupinu rozbalí. Rekord prekonaný
  posledným tréningom je modrý s ▲. Rad vzorov na posúvanie do strán je preč.

### Vývoj

- Upratanie repozitára: mŕtve CSS pravidlá, omylom commitnuté screenshoty, dokumentácia podľa smeru appky.
- Lokálny náhľad appky v rámčeku iPhonu 17 (svetlý + tmavý vedľa seba, živé obnovenie):
  `npm run iphone`; adresa pre skutočný iPhone na rovnakej Wi-Fi.
- VS Code: odporúčané rozšírenie Claude Code, úlohy „Náhľad iPhone“ a „Kontrola pred pushom“.
- Postup práce: lokálne commity, push až ucelenej zmeny.

## [0.14.0] – 2026-12-24

### Pridané

- **Prehliadač fotky:** ťuk na fotku v zhrnutí aj v detaile tréningu ukáže iba fotku cez celú obrazovku s možnosťami
  Uložiť / Nová fotka / Odstrániť.
- **Úprava obrázka na zdieľanie:** v náhľade sa fotka dá posunúť a priblížiť dvoma prstami (orezanie 4:3 do 9:16),
  dvojťuk vráti pôvodné; prepínač **Farebne / Gritty Č/B** (tvrdý kontrast, zrno, tmavé rohy).
- **Swipe medzi tabmi** Tréning ⇄ Progres ⇄ História (na prvej obrazovke tabu, nie počas tréningu).
- **Progres:** rad vzorov pod vyhľadávaním (Všetko + vzory s počtom) – ťuk ukáže iba jeden vzor.

### Zmenené

- **Area glow namiesto rámov:** karty tréningov nemajú okraj ani podklad – od ▶ sa pod názov ťahá mäkký glow ako
  kométa; ▶ je okrúhle sklenené tlačidlo ako ostatné. Názov je zarovnaný s nadpisom obrazovky.
- Hotová séria: jemný glow od ✓ namiesto zafarbeného riadku. Aktuálny cvik v zozname cvikov tiež glow.
- Plán tréningu: každá superséria je samostatná skupina so štítkom „Superséria A / B“, medzerou a jemným glow –
  dve supersérie za sebou sa už nezlejú do jednej.
- Progres: skupiny vzorov oddelené medzerou a výrazným názvom vzoru na glow.
- Výber cvikov je zo skla (Liquid Glass) a začína pod stavovým riadkom, ✕ je okrúhle tlačidlo.
- Zdola za tab barom už nie je farebný prechod.

### Opravené

- Nový tréning: výber cvikov a editor sa už neprekrývajú – najprv výber, po Pridať cviky sa otvorí editor.

## [0.13.0] – 2026-12-24

### Zmenené

- **Liquid Glass upratané:** sklo majú iba vybrané ovládacie prvky (tlačidlá, polia, ✓, karty tréningov, menu,
  panely); zoznamy, plán, kalendár a stav záloh sú bez obdĺžnika, iba s tenkými oddeľovačmi. Bez vonkajších
  tieňov, ktoré sa orezávali o pozadie.
- Vrch obrazovky je jednofarebný (ako stavový riadok iPhonu), svetlý režim čisto biely. Tab bar je tmavší, zdola
  ho podkladá jemný prechod.
- **Tréning:** série sú na každom cviku na rovnakom mieste – dlhý názov sa zmenší na najviac 2 riadky, riadky pod
  ním majú pevnú výšku. Hotová séria má celý riadok zvýraznený a plné ✓; ✓ najbližšej série má modrý okraj.
  Enter v poli preskočí na ďalšie pole.
- ▶ na karte tréningu je segment karty so sústrednými rohmi.
- Fotka prechádza do pozadia dlhším plynulým prechodom hore aj dole, aj pod navbarom v detaile.
- **Zdieľanie:** najprv náhľad príspevku, potom Zdieľať. Obrázok: fotka cez celú plochu, iba názov, dátum a čas.
- Panely zdola (zoznam cvikov, výber cvikov) plávajú odsadené od okrajov, so zaoblenými rohmi.
- **Nový tréning na pár ťuknutí:** + otvorí rovno výber cvikov, názov sa predvyplní („Tréning D“).

### Odstránené

- Tlačidlo „Prázdny tréning“.
- Výber cviku samostatne pre každý pohybový vzor v editore (ostáva ukazovateľ Vzory n/9).

## [0.12.0] – 2026-12-24

### Pridané

- **Bezpečnosť dát v Nastaveniach:** karta ukáže, či sa dáta ukladajú natrvalo, kedy bola posledná
  automatická kópia v telefóne a kedy posledná záloha mimo telefónu; veľké tlačidlo Zálohovať do súboru.
- **Záloha jedným ťukom po tréningu:** keď posledná záloha mimo telefónu je staršia ako 3 dni (alebo ešte
  nebola), zhrnutie ponúkne Zálohovať → share sheet → Uložiť do Súborov / iCloud.
- **Uložiť fotku:** ťuk na fotku tréningu → Uložiť fotku (share sheet → Uložiť obrázok).
- **Zdieľať tréning ako obrázok** (9:16, ako story): fotka s prechodom do čiernej, názov, dátum, čas, minúty /
  cviky / série, cviky so sériami, rekordy a zlepšenia. V zhrnutí tlačidlo Zdieľať, v Histórii v menu ⋯.
- **Cviky jednou rukou:** nastavenie Jednou rukou (zoznam cvikov → swipe → Upraviť) a štítok „1 RUKA“ pri
  názve. Cviky Tréningu C jednou rukou ho dostanú samy.
- **Poradie tréningov:** podrž kartu tréningu a potiahni ju na iné miesto.
- **Zlepšenia v Histórii:** „▲ 2 zlepšenia“ v zozname a „▲ +2,5 kg“ / „▲ +2 opak.“ pri cviku v detaile –
  oproti poslednému tréningu s tým istým cvikom.

### Zmenené

- **Liquid Glass na všetkom ovládaní:** tlačidlá, polia, karty tréningov, menu a panely sú z matného skla so
  svetlým okrajom, tlačidlá sú kapsuly. Písmo a OLED čierna ostávajú, navrchu stránky je iba jemný modrý nádych.
- Tréning: navrchu názov cviku, pod ním „Minule“, potom pauza veľkými číslicami tesne nad sériami.
  Miesto pre pauzu je vyhradené vopred, takže potvrdenie prvej série už nič neposunie.
- Detail uloženého tréningu: kompaktná očíslovaná tabuľka – cvik s opakovaniami a váhou, počet sérií číslom,
  superséria ako jedna skupina.
- Záloha (súbor) verzie 4: nesie aj „jednou rukou“ a poradie tréningov; staršie zálohy sa dajú načítať.

## [0.11.0] – 2026-12-23

### Pridané

- **Tréning C (fitko):** predkopávanie a zakopávanie na stroji, bench press, sťahovanie hornej
  kladky, rozpažovanie na kladke zdola nahor, veslovanie na kladke, upažovanie s jednoručkami,
  tricepsové sťahovanie kladky a Bayesian curl (2 série, hodnoty z minula). Appka ho raz pridá aj
  do telefónu, kde už sú A a B; vlastný cvik s rovnakým názvom (napr. Bench press) použije.

### Zmenené

- Fotka tréningu (zhrnutie aj detail v Histórii) ide cez celú šírku a dole plynulo prechádza do
  pozadia, kde začína nadpis – bez rámčeka.

## [0.10.0] – 2026-12-23

### Pridané

- **Stopky po sérii:** po potvrdení série sa v tréningu zobrazí veľké „Pauza 0:42“ – čas od
  poslednej potvrdenej série (beží aj po prechode na ďalší cvik). Ďalšia séria ich vynuluje.
  Bez nastavovania, zvuku a upozornení; pri supersérii menšie.
- **Zoznam cvikov:** ťuk na progress bar ukáže všetky cviky tréningu – hotové odškrtnuté,
  rozrobené a čakajúce odlíšené, aktuálny zvýraznený; ťuk na cvik naň prejde.
- **Úpravy cvikov v zozname (✎ Upraviť):** ťuk na cvik = Poznámka / Vymeniť / Odobrať,
  potiahnutím za ≡ sa mení poradie (superséria sa presúva celá), swipe doľava = Odobrať.
- **Swipe medzi cvikmi** doľava / doprava (riadky sérií ostávajú na swipe → Zmazať).
- **Fotka z tréningu:** po dokončení sa dá odfotiť (alebo vybrať z galérie); fotka vyplní hornú
  polovicu zhrnutia a v Histórii je náhľad v zozname aj veľká v detaile (dá sa pridať aj neskôr
  cez ⋯). Fotky sú v exportovanom súbore (formát zálohy v3, staršie zálohy sa načítajú); denné
  automatické kópie ich neobsahujú, aby nezaplnili telefón.
- **Zhrnutie tréningu:** obrazovka „Dobrá práca!“ ukazuje aj čas od – do a cviky so sériami;
  čas od – do aj v detaile tréningu v Histórii.

### Zmenené

- **Identita „Železo, čierne“:** tmavý režim je čisto čierny (OLED), svetlý biely. Všetko, na
  čo sa dá ťuknúť, má plochu s okrajom; informácie sú iba text. Jedna tichá oceľovo modrá
  farba pre hlavnú akciu a stav.
- Sklo (Liquid Glass) ostalo iba na spodnej lište; menu, dialógy a spodné panely sú plné.
- Tréning má namiesto hornej lišty jeden riadok: ⋯ a postup „2 / 8“ – bez nadpisu, času aj
  tlačidla Dokončiť (tréning sa dokončí na poslednom cviku, odchod bez uloženia je v ⋯).
- V tréningu má karta cviku vlastné ⋯ preč: akcie cviku sú v zozname cvikov (Upraviť), menu ⋯
  hore má už len Pridať cviky a Zrušiť tréning.
- Potvrdená séria stratí plochu a ostanú iba čísla; väčšie polia (56 px) pre ovládanie počas
  cvičenia.
- Tlačidlá s bežným písmom bez verzálok, mierne zaoblené rohy.
- Ikona appky a úvodná obrazovka na čiernom pozadí.
- Farba hovorí, čo ovládač robí: späť a zrušiť sú modrý text, potvrdenie (Uložiť, Hotovo) plné
  modré tlačidlo, mazanie červené; v menu je zrušenie vždy tučné v samostatnej skupine.
- Hodnoty predvyplnené z minula sú sivé; po prepísaní alebo potvrdení ✓ sa zmenia na plnú
  farbu – hneď vidno, čo je z minula a čo dnes.

### Opravené

- Neviditeľná vrstva haptiky tlačidla Dokončiť už neprekrýva celý horný riadok.

## [0.9.0] – 2026-12-23

### Zmenené

- **Nová vizuálna identita „Železo“:** tmavá grafitová a kriedová paleta s vyblednutou oceľovo
  modrou, nadpisy a názvy cvikov v Barlow Condensed (veľké písmená), čísla v JetBrains Mono;
  ploché karty s ostrými rohmi, sklo (Liquid Glass) iba na plávajúcich ovládačoch.
- Preč sú všetky obrázky (cviky, vzory, pohár, konfety) – appka stojí na názvoch cvikov.
- Menej textu naraz: karta tréningu ukazuje len počet cvikov a kedy naposledy; v tréningu
  tenký ukazovateľ postupu „2 / 8“ bez počtu sérií; poznámka k cviku sa presunula do ⋯.
- Spodná lišta je nižšie, tesne nad ovládačom domovskej obrazovky.
- Nová plochá ikona appky (činka na grafitovom pozadí) a farby úvodnej obrazovky.
- Vzhľad má už len Automaticky / Svetlý / Tmavý (tmavomodrý štýl skončil).

### Opravené

- Plávajúca lišta už nezachytáva ťuknutia nad sebou ani nestmieva spodok tlačidla
  „Spustiť tréning“.

## [0.8.0] – 2026-12-22

### Pridané

- **Kresby cvikov:** všetkých 16 predvolených cvikov má vlastný 256×256 pixel-art obrázok
  (postava so záťažovou vestou, kruhy, hrazda, lavička…), technika podľa návodov k cvikom.
- **Veľký obrázok cviku v tréningu** cez celú šírku nad sériami; prispôsobí sa, aby série
  ostali na obrazovke bez scrollovania. Pri supersérii náhľady v hlavičkách kariet.

### Zmenené

- Malé ikony cvikov (karty, výber cviku, Progres, História) používajú náhľady nových kresieb;
  vlastné cviky majú naďalej obrázok vzoru.

## [0.7.1] – 2026-12-22

### Zmenené

- Tmavomodrý režim je tmavší a menej sýty (takmer čierny s nádychom modrej), aby nerušil.
- Nová ikona appky: menšia a detailnejšia pixel-art činka (32×32, tieňovanie, úchop)
  na jednofarebnom modrom pozadí; ikony bez šumu (bezstratové PNG).

### Opravené

- Detail tréningu: tlačidlo „Spustiť tréning“ ostáva dole a neprekrýva cviky – obsah
  pod ním plynulo zmizne a posledný cvik sa dá odscrollovať nad tlačidlo.

## [0.7.0] – 2026-12-22

### Pridané

- **Zálohy:** automatické kópie dát v telefóne (denne, pri aktualizácii, pred migráciou dát,
  pred importom/obnovením; posledných 10) s obnovením v Nastaveniach; jemná pripomienka
  exportu zálohy do súboru; v Nastaveniach je vidieť, kedy bol posledný export.
- **Obrazovka „Dobrá práca!“** po dokončení tréningu: pixel-art pohár, konfety, súhrn
  a nové osobné rekordy.
- **Kalendár v Histórii** s bodkami pri dňoch s tréningom; ťuk na deň zúži zoznam.
- **Detail uloženého tréningu** po ťuknutí na kartu: celý plán a tlačidlo Spustiť.
- **Vzhľad** v Nastaveniach: Automaticky / Svetlý / Tmavý a tmavý režim Tmavomodrý / Čierny.
- Animácia zboka nabok pri prepínaní tabov.

### Zmenené

- Kompaktné karty tréningov: obrázky cvikov namiesto zoznamu názvov, jeden riadok
  metadát, okrúhle tlačidlo ▶.
- Jemnejšia modrá a mäkšie tlačidlá.

## [0.6.0] – 2026-12-21

### Pridané

- **Tréning A** a **Tréning B** ako uložené tréningy (podľa plánu).
- **Supersérie**: v editore ⋯ → „Superséria s ďalším cvikom“; počas tréningu je superséria
  jedna stránka s oboma cvikmi a jeden segment v progress bare.
- **Rozsahy opakovaní** („6–8“) a **technika** („dorovnanie“, „do zlyhania“) pri cvikoch
  uloženého tréningu; počas tréningu riadok „Plán: 2 × 6–8 · dorovnanie“.
- Cviky: Deficitné kľuky, Príťahy na kruhoch (úzky úchop), Sissy drepy,
  Bočné zdvihy na kruhoch → upright rows – s pixel-art obrázkami.

### Zmenené

- Predvolené cviky majú slovenské názvy (Dipy, Zhyby, Pike kľuky, Bulharské drepy…).
- Počas tréningu je tab bar skrytý – tréning má celú obrazovku.
- Plynulé animácie: potvrdenie série už nepreblikne, prechod medzi cvikmi sa posunie
  v smere pohybu, progress bar sa plní plynulo.

## [0.5.0] – 2026-12-21

### Pridané

- **Tréning po jednom cviku** (ako Hevy): bez scrollovania, dole ‹ / Ďalší cvik ›,
  hore progress bar s počtom sérií a segmentmi pre každý cvik (ťuk = prejsť na cvik).
- **Predvolené cviky**: Weighted dip, Weighted pull-up, Pike push-up, Pelican curl,
  Ring biceps curl, Pinned chin-up, Ring skull crusher, JM press, Bench dip, Walking lunges,
  Split squat, Bulgarian split squat.
- **Pixel-art obrázky cvikov** (karta cviku, výber cviku, editor, Progres, História).
  Vlastné cviky majú obrázok svojho vzoru.
- **Pixel-art ikona appky** a úvodné obrazovky pri spustení z plochy (light/dark).
- Lišta **„Je dostupná nová verzia“** s tlačidlom Aktualizovať.

### Zmenené

- Zrušiť tréning a Pridať cviky sú počas tréningu v menu ⋯ pri progress bare.
- Uplynutý čas tréningu v navbare.

## [0.4.1] – 2026-12-19

### Zmenené

- ⚙️ Nastavenia sú vľavo hore (predtým boli omylom v strede).
- Pohybové vzory majú plné názvy (napr. „Horizontálny ťah“) a pixel-art obrázok ku každému vzoru.
- Mriežka vzorov sa zobrazuje iba pri vytváraní nového tréningu a v prázdnom tréningu;
  pri úprave uloženého tréningu a v tréningu spustenom z neho sú len vybrané cviky.
- Silnejší iOS efekt pod navbarom, obsah pri scrollovaní neprekrýva nadpis.

### Opravené

- Obrazovky, sheety a modaly sa už nedajú posúvať do strán (aj pole s názvom tréningu
  bolo širšie ako displej).

## [0.4.0] – 2026-12-19

### Pridané

- **Uložené tréningy** na obrazovke Tréning: karty s názvom, cvikmi a tlačidlom **Spustiť**
  (jedno ťuknutie), menu Upraviť / Duplikovať / Zmazať, prázdny stav.
- **Editor tréningu** (+ v navbare): názov, pokrytie pohybových vzorov, cviky s plánovanými
  sériami (kg × opakovania), poradie cvikov, výmena a odobratie cviku.
- **Viacnásobný výber cvikov** pri pridávaní (Pridať cviky (n)).
- Tab **Progres**: najvyššia váha pri každom cviku, detail s rekordmi (najvyššia váha,
  najviac opakovaní) a históriou cviku.
- Tab **História**: tréningy podľa mesiacov, detail tréningu, úpravy, Uložiť ako tréning,
  zmazanie.
- Po tréningu bez šablóny ponuka **Uložiť ako tréning**.

### Zmenené

- Spodný tab bar má 3 taby: Tréning, Progres, História. Nastavenia sú pod ⚙️ vľavo hore.
- Dátový model: uložený tréning obsahuje plánované série (DB verzia 2, záloha verzia 2;
  staršie zálohy sa pri importe skonvertujú).
- SPEC.md prepísaný podľa nového workflow.

## [0.3.0] – 2026-12-06

### Pridané

- Obrazovka Tréning: začatie tréningu, checklist 9 pohybových vzorov (odškrtnutý po prvej
  potvrdenej sérii), karty cvikov so sériami `váha × opakovania ✓`, + Séria, poznámka,
  menu cviku (Vymeniť cvik / Odobrať z tréningu), Dokončiť a Zrušiť tréning s potvrdením.
- Riadok „Minule“ pri každom cviku (posledný dokončený tréning s týmto cvikom) a predvyplnenie
  nových sérií hodnotami z minula. Nepotvrdené série sa neukladajú, ale prežijú zatvorenie appky.
- Výber cviku (sheet): vyhľadávanie, zoskupenie podľa vzoru, naposledy použité navrchu,
  „Vytvoriť ‚…‘“ s výberom vzoru, swipe akcie Premenovať / Vzor / Zmazať (len cvik bez histórie).
- iOS 26 Liquid Glass vzhľad: plávajúci sklenený tab bar, sklenené tlačidlá a sheety.
- Haptická odozva pri ťuknutí (iOS cez natívny switch, Android cez Vibration API).


## [0.2.0] – 2026-12-06

### Pridané

- Dátový model (cviky, tréningy, série, uložené tréningy) a 9 pohybových vzorov.
- Lokálne úložisko v IndexedDB (Dexie) so žiadosťou o trvalé úložisko.
- Nastavenia (ozubené koliesko na obrazovke Tréning): export dát do JSON cez iOS ponuku Zdieľať
  a import zo zálohy s kontrolou súboru a potvrdením pred nahradením dát.
- Unit testy (Vitest) pre zálohu, obnovu a validáciu; testy bežia v CI.

### Zmenené

- Číslo verzie sa presunulo z obrazovky Tréning do Nastavení.

## [0.1.0] – 2026-12-06

### Pridané

- Kostra projektu: Vite + React + TypeScript + Framework7 (iOS téma), PWA s offline režimom.
- Tab bar Tréning / História, light aj dark mode podľa systému.
- CI (typecheck, lint, formát, build) a automatické nasadenie `main` na GitHub Pages.
