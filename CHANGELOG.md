# Changelog

Formát podľa [Keep a Changelog](https://keepachangelog.com/sk/1.1.0/), verzie podľa [SemVer](https://semver.org/).

## [Unreleased]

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
