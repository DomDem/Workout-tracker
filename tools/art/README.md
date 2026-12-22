# Obrázky cvikov (pixel art)

Ilustrácie cvikov 256×256 s priehľadným pozadím. Postava je modelovaná z hladkých tvarov
(SDF), vykreslená izometricky (3/4 pohľad) a prevedená do pixel artu (obmedzené palety,
stupňované tieňovanie, selektívny obrys, svetlo na okrajoch pre tmavý režim).

```bash
pip install numpy pillow
python3 tools/art/render_all.py            # všetky scény -> public/exercises/<icon>.png + thumbs/<icon>.png
python3 tools/art/render_all.py dip -v     # jedna scéna + výpis kontroly prekrývania
```

- `sdfart.py` – tvary, postava (`Pose`, `add_athlete`), vesta, vykresľovanie, kontrola prekrývania.
- `scenes/<cvik>.py` – náčinie, póza a pravidlá kontroly pre jeden cvik; `ICON` = kľúč obrázka cviku.
- Kontrola prekrývania: dvojice častí, ktoré sa nesmú dotknúť (napr. hlava × hrazda, vesta × ruky),
  sa navzorkujú; prekrytie zastaví build. Kontakty, ktoré sú správne (ruka na hrazde, chodidlo
  na lavičke), majú povolený malý prienik.
- Náhľad 112×112 (`public/exercises/thumbs/`) je vykreslený natívne a orezaný na postavu (pre malé ikony).
- Pred kreslením pózy si over techniku cviku v návode/fotke (smer lakťov, náklon tela, poloha hlavy).
- Proporcie: končatiny s plným objemom, boky užšie ako ramená – žiadne „paličky“ ani veľký zadok.
- Náhľady na svetlom a tmavom pozadí sa ukladajú do `tools/art/out/` (nie sú v gite).

Nový cvik: skopíruj scénu, zmeň náčinie a pózu (kĺby), pridaj pravidlá do `checks`
a meno scény do `SCENES` v `render_all.py` a kľúč do `src/art/exerciseImages.ts`.
