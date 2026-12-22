"""Zhyby so záťažovou vestou – top position, chin over the bar."""
from sdfart import A, Pose, Scene, add_athlete, sd_box_local, sd_cone, WORLD
from scenes.common import ARM_PARTS, FACE_PARTS, VEST_PARTS, all_vs, vest_vs_arms

ICON = 'weighted-pullup'
BAR_Z, BAR_R, POST_X = 2.22, 0.017, 0.47


def build() -> Scene:
    sc = Scene('pullup', shadow=((0.0, 0.05), (0.6, 0.38)))
    rack = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    rack('bar', lambda p: sd_cone(p, A(-POST_X, 0, BAR_Z), A(POST_X, 0, BAR_Z), BAR_R, BAR_R), 'steel')
    for s in (-1, 1):
        rack(f'post{s}', lambda p, s=s: sd_box_local(WORLD.local(p) - A(s * POST_X, 0, 1.14), A(0.03, 0.03, 1.14), 0.005), 'frame')
        rack(f'foot{s}', lambda p, s=s: sd_box_local(WORLD.local(p) - A(s * POST_X, 0.05, 0.022), A(0.035, 0.32, 0.022), 0.005), 'frame')
        rack(f'cap{s}', lambda p, s=s: sd_box_local(WORLD.local(p) - A(s * POST_X, 0, 2.285), A(0.038, 0.038, 0.01), 0.004), 'rubber')
    Y = 0.13
    pose = Pose(
        pelvis=A(0, Y + 0.01, 1.52), torso_up=A(0, -0.02, 0.63), torso_forward=A(0, -1, 0),
        head_center=A(0, Y - 0.07, 2.372), head_forward=A(0, -1, 0), head_up=A(0, 0, 1),
        elbow={'l': A(-0.34, Y + 0.02, 1.90), 'r': A(0.34, Y + 0.02, 1.90)},
        hand={'l': A(-0.27, 0, BAR_Z + 0.012), 'r': A(0.27, 0, BAR_Z + 0.012)},
        knee={'l': A(-0.105, Y - 0.11, 1.08), 'r': A(0.105, Y - 0.11, 1.08)},
        ankle={'l': A(-0.095, Y - 0.02, 0.69), 'r': A(0.095, Y - 0.02, 0.69)},
        foot_forward={'l': A(0, -0.96, -0.29), 'r': A(0, -0.96, -0.29)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.52, 0.52) for y in (-0.30, 0.40) for z in (0.0, 2.52)]
    sc.checks = (all_vs(FACE_PARTS + VEST_PARTS + ['torso', 'pecs', 'delt'], 'bar')
                 + all_vs(ARM_PARTS, 'post') + all_vs(['head', 'wave'], 'post')
                 + vest_vs_arms() + [('hand', 'bar', 0.03)])
    return sc
