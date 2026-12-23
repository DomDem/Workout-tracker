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

## Lokálny vývoj (VS Code + náhľad iPhonu)

Jednorazovo: nainštalovať [Node.js 22+](https://nodejs.org), [Git](https://git-scm.com) a
[VS Code](https://code.visualstudio.com), naklonovať repo a otvoriť priečinok vo VS Code
(ponúkne odporúčané rozšírenia vrátane **Claude Code**). Potom v termináli `npm install`.

**Windows:**

- Node.js: `winget install OpenJS.NodeJS.LTS`, potom **zavrieť a znova otvoriť VS Code** (inak terminál `npm` nenájde).
- Repo nedávať do priečinka OneDrive (synchronizácia `node_modules` je pomalá a zamyká súbory),
  napr. `C:\dev\Workout-tracker`.
- Ak PowerShell hlási _running scripts is disabled_: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- Windows PowerShell 5 nepozná `&&` – príkazy spúšťať po jednom.

Každý deň:

1. `npm run iphone` (alebo VS Code: _Terminal → Run Task… → Náhľad iPhone_) – spustí appku
   a otvorí **náhľad v rámčeku iPhonu 17**, svetlý aj tmavý vedľa seba. Zmeny kódu sa prejavia hneď.
   Náhľad sa dá otvoriť aj vo VS Code vedľa kódu: _Simple Browser: Show_ →
   `http://localhost:5173/Workout-tracker/preview.html`.
2. **Na skutočnom iPhone:** `npm run iphone` vypíše aj adresu `Network: http://192.168.…:5173/Workout-tracker/`
   – otvor ju v Safari v iPhone pripojenom na rovnakú Wi-Fi. Toto je najpresnejší náhľad
   (skutočný Safari/WebKit, Liquid Glass, haptika, klávesnica).
3. Na Macu sa dá použiť aj Xcode → Simulator → iPhone 17 → Safari → `http://localhost:5173/Workout-tracker/`.
4. Zmeny sa **commitujú lokálne priebežne**. Push a PR až keď je zmena ucelená a odsúhlasená
   v náhľade (pred pushom úloha _Kontrola pred pushom_).

Náhľad v prehliadači na počítači je Chromium, nie Safari – rozloženie a rozmery sedia
(402 × 874 bodov, výrez a spodný pruh), ale jemné detaily vykreslenia (sklo, písmo) over v iPhone.

## Jeden krok zo SPEC.md

1. Z `develop` sa vytvorí vetva `feature/…`.
2. Zmeny lokálne s náhľadom iPhonu, priebežné lokálne commity; pred pushom `npm run check` + `npm test` + `npm run build`.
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
