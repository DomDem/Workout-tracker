"""Bulharské drepy so záťažovou vestou – bottom position, rear foot on a bench."""
from sdfart import A, Pose, Scene, WORLD, add_athlete, norm, sd_box_local

ICON = 'bulgarian-split-squat'
BENCH_Z = 0.40
BY, BH = 0.80, 0.25   # bench centre y and half length (front edge just behind the rear ankle)


def build() -> Scene:
    sc = Scene('bulgarian', azimuth=-48, elevation=8, shadow=((0.0, 0.2), (0.4, 0.7)))
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    box = lambda c, h, r=0.006: (lambda p: sd_box_local(WORLD.local(p) - A(*c), A(*h), r))  # noqa: E731
    # padded bench behind the athlete
    eq('benchpad', box((0, BY, BENCH_Z - 0.03), (0.15, BH, 0.03), 0.02), 'pad')
    eq('benchframe', box((0, BY, BENCH_Z - 0.075), (0.13, BH - 0.02, 0.015)), 'frame')
    for yy in (BY - BH + 0.06, BY + BH - 0.06):
        eq(f'benchleg{yy}', box((0, yy, (BENCH_Z - 0.09) / 2), (0.11, 0.02, (BENCH_Z - 0.09) / 2)), 'frame')
        eq(f'benchfoot{yy}', box((0, yy, 0.012), (0.15, 0.035, 0.012)), 'frame')
    # bottom of the split squat: front thigh ~parallel, shin vertical; rear knee low,
    # rear foot laces-down on the bench; upright torso, arms hanging
    pelvis = A(0, 0.06, 0.66)
    up = norm(A(0, -0.1, 1.0))
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, -0.1),
        head_center=pelvis + up * 0.63 + A(0, -0.06, 0.17),
        head_forward=A(0, -1, -0.05), head_up=A(0, 0, 1),
        elbow={'l': A(-0.24, 0.06, 0.97), 'r': A(0.24, 0.06, 0.97)},
        hand={'l': A(-0.25, 0.02, 0.72), 'r': A(0.25, 0.02, 0.72)},
        knee={'l': A(-0.1, 0.22, 0.16), 'r': A(0.11, -0.36, 0.52)},
        ankle={'l': A(-0.1, 0.52, BENCH_Z + 0.058), 'r': A(0.11, -0.38, 0.085)},
        foot_forward={'l': A(0, 1, 0.02), 'r': A(0, -1, -0.05)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.3, 0.3) for y in (-0.6, 1.05) for z in (0.0, 1.55)]
    legs = ['thigh', 'shin', 'calf', 'short', 'sock']
    sc.checks = ([(p, 'bench', 0.0) for p in legs + ['torso', 'pelvis', 'hand', 'forearm', 'vest', 'band']]
                 + [('shoel', 'benchpad', 0.012), ('solel', 'benchpad', 0.012)]
                 + [('hand', 'thigh', 0.0), ('hand', 'short', 0.0), ('forearm', 'short', 0.0), ('forearm', 'thigh', 0.0),
                    ('hand', 'vest', 0.0), ('forearm', 'vest', 0.0), ('forearm', 'band', 0.0), ('hand', 'band', 0.0),
                    ('shinl', 'thighr', 0.0), ('shinl', 'shinr', 0.0)])
    return sc
