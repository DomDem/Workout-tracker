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
  Práca vo vetvách `feature/*` / `fix/*` z `develop`, PR do `develop`. Verzia + `CHANGELOG.md` sa zvyšujú priamo vo feature PR. Release = PR `develop` → `main` (merge commit).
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
- Zálohy: `src/db/snapshots.ts` – automatické kópie v samostatnej DB (`snapshotBeforeUpgrade` musí bežať
  pred prvým otvorením hlavnej DB, pozri `src/main.tsx`). Pri novej `version()` netreba nič meniť,
  kópia pred migráciou sa urobí sama.
- Framework7 dialógy a action sheety renderujú HTML – text z dát/súboru escapovať (`escapeHtml` v `src/lib/dialogs.ts`).
- Nepotvrdené (predvyplnené) série sú iba UI stav v `localStorage` (`src/hooks/useDrafts.ts`), nie sú súčasťou dát ani exportu.

## UI

- iOS 26 Liquid Glass štýl preberáme z Framework7 (`--f7-glass-*` premenné, `ToolbarPane` v tab bare).
  Vlastné štýly v `src/styles/app.css`, trieda `.glass` pre sklenené prvky.
- Haptika: iOS nemá Vibration API – `<Haptic />` (neviditeľný natívny switch pod prstom) vložiť do
  dôležitých tlačidiel (rodič musí mať `position: relative`). Programové `click()` haptiku nespustí.
