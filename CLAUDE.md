# CLAUDE.md

Riaď sa [SPEC.md](SPEC.md). Nepridávaj funkcie, ktoré v ňom nie sú.
Sekcia „Čo appka NEBUDE mať“ je záväzná.

## Projekt

- PWA pre iPhone (standalone z plochy), hostovaná na GitHub Pages pod `/Workout-tracker/`
  (`base` vo `vite.config.ts`).
- Vite + React + TypeScript, UI cez Framework7 (iOS téma, `darkMode: 'auto'`), dáta v IndexedDB cez Dexie.
- Framework7 sa importuje po komponentoch (`framework7/lite` + `framework7/components/*`
  vrátane ich CSS) v `src/main.tsx`. Nový komponent (sheet, swipeout, dialog, actions…) treba
  zaregistrovať tam, inak nebude fungovať.
- UI texty sú po slovensky. Kód, názvy v kóde a commit správy po anglicky.

## Postup práce

- Vetvy: `main` = produkcia (každý push sa nasadí), `develop` = integrácia.
  Práca vo vetvách `feature/*` / `fix/*` z `develop`, PR do `develop`. Release = vetva `release/x.y.z` z `develop` (zvýšenie verzie) → PR do `main` → spätný PR `main` → `develop`.
  Detaily v [docs/WORKFLOW.md](docs/WORKFLOW.md).
- Nikdy nepushuj priamo do `main`.
- Pred commitom: `npm run check`, `npm test` a `npm run build` musia prejsť.
- UI zmeny over screenshotom v rozmere iPhonu (Playwright `devices['iPhone 15']`), light aj dark.
- Commit správy: [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `chore:`, `docs:`…).
- Aktualizuj `CHANGELOG.md` (sekcia Unreleased).

## Dáta

- Dátový model je v SPEC.md, v kóde `src/db/types.ts`. Databáza: `src/db/db.ts`.
- Akákoľvek zmena schémy = nová `version()` v Dexie s migráciou (existujúce verzie sa nemenia);
  dáta v telefóne sa nesmú stratiť.
- Export/import (`src/db/backup.ts`) musí vždy pokrývať celý model. Pri zmene modelu: zvýšiť
  `BACKUP_VERSION`, vedieť načítať aj staršie zálohy, doplniť validáciu a testy.
- Import validuje celý súbor ešte pred zápisom a nahrádza dáta v jednej transakcii.
- Framework7 dialógy renderujú HTML – text pochádzajúci z dát/súboru treba escapovať.
