# Tréningový zápisník

[![CI](https://github.com/DomDem/Workout-tracker/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/DomDem/Workout-tracker/actions/workflows/ci.yml)
[![Deploy](https://github.com/DomDem/Workout-tracker/actions/workflows/deploy.yml/badge.svg)](https://github.com/DomDem/Workout-tracker/actions/workflows/deploy.yml)

Osobná, maximálne jednoduchá appka na zapisovanie silových tréningov a sledovanie
progressive overload. Beží ako PWA na iPhone, vyzerá ako natívna iOS appka, funguje offline
a všetky dáta zostávajú v telefóne.

**Appka:** https://domdem.github.io/Workout-tracker/

Čo appka robí a čo nerobí, je záväzne popísané v [SPEC.md](SPEC.md).

## Inštalácia na iPhone

1. Otvor odkaz vyššie v **Safari**.
2. **Zdieľať** → **Pridať na plochu** → **Pridať**.
3. Spúšťaj appku z ikony na ploche (otvorí sa na celú obrazovku a funguje bez signálu).

Nové verzie sa stiahnu automaticky pri ďalšom otvorení appky. Číslo verzie je dole v
Nastaveniach (⚙️ vľavo hore na obrazovke Tréning).

> Dáta sú uložené iba v telefóne (IndexedDB). Zálohu spravíš cez **Nastavenia → Exportovať dáta**
> (otvorí sa iOS ponuka Zdieľať – ulož do Súborov / iCloudu). Obnova cez **Importovať dáta**.

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) + TypeScript
- [Framework7](https://framework7.io) – iOS komponenty a vzhľad
- [Dexie](https://dexie.org) – IndexedDB
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app) – service worker, manifest, ikony
- Hosting: GitHub Pages (GitHub Actions)

## Vývoj

Požiadavky: Node.js 22 (pozri `.nvmrc`).

```bash
npm install
npm run dev        # vývojový server
npm run check      # typecheck + lint + kontrola formátu
npm test           # unit testy (Vitest)
npm run build      # produkčný build do dist/
npm run preview    # náhľad buildu
```

Postup práce (vetvy, PR, nasadenie) je v [docs/WORKFLOW.md](docs/WORKFLOW.md).

## Štruktúra

```
├── .github/          CI, nasadenie, šablóny PR a issues, Dependabot
├── docs/             dokumentácia k postupu práce
├── public/           statické súbory (zdrojová ikona appky)
├── src/
│   ├── art/          pixel-art obrázky vzorov a cvikov
│   ├── components/   karty cvikov, výber cviku, editor tréningu, haptika
│   ├── db/           dátový model, IndexedDB (Dexie), tréningy, rekordy, export/import
│   ├── hooks/        nepotvrdené série, stav editora
│   ├── lib/          formátovanie, dátumy, dialógy
│   ├── pages/        Tréning, Progres, História, Nastavenia
│   ├── styles/       globálne CSS úpravy
│   ├── App.tsx       tab bar a navigácia
│   └── main.tsx      vstupný bod
├── SPEC.md           špecifikácia (zdroj pravdy)
└── CLAUDE.md         pravidlá pre Claude Code
```

## Obrázky

Ikona appky a obrázky pohybových vzorov a cvikov sú 16×16 pixel art kreslený pre túto
appku (`src/art/`, licencia MIT ako zvyšok projektu).

## Licencia

[MIT](LICENSE)
