"""Zhyby podhmatom – horná polovica: narrow underhand grip, elbows in front, chin over the bar."""
from sdfart import A, Pose, Scene, add_athlete, add_rack

ICON = 'pinned-chinup'
BAR_Z = 2.22


def build() -> Scene:
    sc = Scene('chinup', shadow=((0.0, 0.05), (0.6, 0.38)))
    add_rack(sc)
    Y = 0.13
    pose = Pose(
        pelvis=A(0, Y + 0.01, 1.52), torso_up=A(0, -0.02, 0.63), torso_forward=A(0, -1, 0), vest=False,
        head_center=A(0, Y - 0.07, 2.372), head_forward=A(0, -1, 0.05), head_up=A(0, 0, 1),
        elbow={'l': A(-0.2, -0.12, 1.95), 'r': A(0.2, -0.12, 1.95)},
        hand={'l': A(-0.13, 0, BAR_Z + 0.012), 'r': A(0.13, 0, BAR_Z + 0.012)},
        knee={'l': A(-0.105, Y - 0.11, 1.08), 'r': A(0.105, Y - 0.11, 1.08)},
        ankle={'l': A(-0.095, Y - 0.02, 0.69), 'r': A(0.095, Y - 0.02, 0.69)},
        foot_forward={'l': A(0, -0.96, -0.29), 'r': A(0, -0.96, -0.29)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.52, 0.52) for y in (-0.30, 0.40) for z in (0.0, 2.52)]
    face = ['head', 'jaw', 'chin', 'nose', 'hair', 'wave', 'neck', 'iris', 'brow', 'mouth', 'lowerlip']
    sc.checks = ([(p, 'bar', 0.0) for p in face + ['torso', 'pecs', 'delt', 'upperarm', 'biceps']]
                 + [('hand', 'bar', 0.03), ('forearm', 'head', 0.0), ('forearm', 'jaw', 0.0), ('hand', 'head', 0.0),
                    ('forearm', 'pecs', 0.0), ('upperarm', 'pecs', 0.0)])
    return sc
