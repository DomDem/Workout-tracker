"""Render every exercise scene to public/exercises/<icon>.png (256x256, transparent).

    python3 tools/art/render_all.py            # all scenes
    python3 tools/art/render_all.py pullup     # one scene
Fails (exit 1) if any scene's clipping check fails.
"""
import importlib
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from sdfart import render  # noqa: E402

SCENES = ['pullup', 'chinup', 'dip', 'bench_dip', 'pike', 'deficit', 'triceps_pushup', 'ring_row', 'ring_curl',
          'pelican', 'ring_skull', 'ring_lateral', 'bulgarian', 'lunge', 'split_squat', 'sissy']
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'exercises'
PREVIEW = pathlib.Path(__file__).parent / 'out'


def main(names):
    OUT.mkdir(parents=True, exist_ok=True)
    PREVIEW.mkdir(exist_ok=True)
    ok = True
    for name in names:
        mod = importlib.import_module(f'scenes.{name}')
        sc = mod.build()
        print(f'{name}:')
        if not sc.check_clipping(verbose='-v' in sys.argv):
            ok = False
            print(f'  clipping check FAILED – not rendered')
            continue
        img = render(sc)
        img.save(OUT / f'{mod.ICON}.png', optimize=True)
        # 2x previews on light and dark backgrounds for review
        from PIL import Image
        for theme, bg in (('light', (242, 242, 247, 255)), ('dark', (9, 12, 18, 255))):
            c = Image.new('RGBA', img.size, bg)
            c.alpha_composite(img)
            c.resize((512, 512), Image.NEAREST).save(PREVIEW / f'{name}-{theme}.png')
        print(f'  -> public/exercises/{mod.ICON}.png')
    return ok


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    sys.exit(0 if main(args or SCENES) else 1)
