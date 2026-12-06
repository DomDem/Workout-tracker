# Changelog

Formát podľa [Keep a Changelog](https://keepachangelog.com/sk/1.1.0/), verzie podľa [SemVer](https://semver.org/).

## [Unreleased]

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
