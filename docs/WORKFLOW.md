# Postup práce

## Vetvy

| Vetva                            | Účel                                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `main`                           | Produkcia. Každý push sa automaticky nasadí na GitHub Pages. Priamo sa do nej nepushuje. |
| `develop`                        | Integrácia. Sem sa zlučujú hotové zmeny, CI musí prejsť.                                 |
| `feature/<nazov>`, `fix/<nazov>` | Práca na jednej veci, vychádza z `develop`.                                              |

```
feature/… ──PR (zmeny + verzia + changelog)──▶ develop ──PR──▶ main ──▶ GitHub Pages ──▶ iPhone
```

## Jeden krok zo SPEC.md

1. Z `develop` sa vytvorí vetva `feature/…`.
2. Zmeny + `npm run check` + `npm test` + `npm run build` + screenshoty v rozmere iPhonu (light/dark).
3. V tej istej vetve sa zvýši verzia v `package.json` a v `CHANGELOG.md` sa doplní nová verzia.
4. PR do `develop`. CI skontroluje typy, lint, formát, testy a build. Merge.
5. Release: PR `develop` → `main` (merge commit, nie squash). Merge → nasadenie (~1 min).
6. Vyskúšať v telefóne na reálnom tréningu.
7. Čo otravuje → issue → oprava → až potom ďalší krok.

Do `main` sa zlučuje vždy iba `develop`, takže `develop` obsahuje všetko, čo je v `main`, a
spätné zlučovanie nie je potrebné.

## Verzie

[SemVer](https://semver.org) v `package.json`, kým nie je appka hotová podľa SPEC.md, ide sa `0.x`.
Verzia a commit sa zobrazujú dole v Nastaveniach, takže v telefóne vidno, ktorá verzia beží.

## Nasadenie

- Workflow `.github/workflows/deploy.yml` sa spustí pri pushi do `main` (alebo ručne cez Actions → Run workflow).
- Jednorazové nastavenie repa: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- Service worker má `autoUpdate`: nová verzia sa v telefóne načíta pri ďalšom otvorení appky
  (niekedy treba appku zavrieť a otvoriť dvakrát).

## Ikony

Zdrojová ikona je `public/icon.svg`. PNG ikony (apple-touch-icon, manifest, favicon) sa
generujú automaticky pri builde (`pwa-assets.config.ts`).

## Odporúčané nastavenia repa na GitHube

- **Branch protection** pre `main` a `develop`: vyžadovať PR a zelené CI.
- **Default branch:** `develop` (PR sa potom predvolene otvárajú do `develop`).
- Settings → General: povoliť „Automatically delete head branches“.
