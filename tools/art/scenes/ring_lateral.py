"""Bočné zdvihy na kruhoch → upright rows – arms raised to the sides at shoulder height."""
from sdfart import A, Pose, Scene, add_athlete, add_rack, add_ring, norm

ICON = 'ring-lateral-raise'


def build() -> Scene:
    sc = Scene('ring_lateral', azimuth=-28, elevation=8, shadow=((0.0, 0.0), (0.8, 0.45)))
    add_rack(sc, post_x=0.9, y=-0.45)
    up = norm(A(0, 0.2, 1.0))
    pelvis = A(0, 0.05, 0.96)
    sh = pelvis + up * 0.575
    hands = {'l': A(-0.68, -0.08, 1.5), 'r': A(0.68, -0.08, 1.5)}
    for k, h in hands.items():
        add_ring(sc, 'r' + k, h, A(-0.42 if k == 'l' else 0.42, -0.45, 2.22), ring_axis=A(0, 1, 0))
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, 0.2), vest=False,
        head_center=pelvis + up * 0.63 + A(0, -0.06, 0.17), head_forward=A(0, -1, 0.05), head_up=A(0, 0.1, 1),
        elbow={'l': A(-0.44, 0.0, 1.5), 'r': A(0.44, 0.0, 1.5)},
        hand=hands,
        knee={'l': A(-0.11, -0.08, 0.52), 'r': A(0.11, -0.08, 0.52)},
        ankle={'l': A(-0.12, -0.15, 0.09), 'r': A(0.12, -0.15, 0.09)},
        foot_forward={'l': A(0, -1, -0.05), 'r': A(0, -1, -0.05)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.95, 0.95) for y in (-0.6, 0.4) for z in (0.0, 2.32)]
    sc.checks = ([('hand', 'rlring', 0.03), ('hand', 'rrring', 0.03)]
                 + [(p, s, 0.0) for p in ('head', 'wave', 'torso', 'upperarm', 'delt', 'forearm')
                    for s in ('rlstrap', 'rrstrap')]
                 + [(p, 'post', 0.0) for p in ('hand', 'forearm', 'upperarm')])
    return sc
