"""Skull crusher na kruhoch – body leaning forward ~45°, rings in front, elbows tucked, forehead to the rings."""
from sdfart import A, Pose, Scene, add_athlete, add_ring, add_ring_rig, norm

ICON = 'ring-skullcrusher'


def build() -> Scene:
    sc = Scene('ring_skull', azimuth=-72, elevation=10, shadow=((0.0, 0.1), (0.35, 0.95)))
    up = norm(A(0, -0.68, 0.73))
    pelvis = A(0, 0.42, 0.68)
    fwd = A(0, -0.73, -0.68)
    head = pelvis + up * 0.79 + fwd * 0.03
    hands = {'l': head + A(-0.1, -0.2, -0.02), 'r': head + A(0.1, -0.2, -0.02)}
    anchor_y = hands['l'][1] - 0.25
    add_ring_rig(sc, -1.0, 1.25, [anchor_y])
    for k, h in hands.items():
        add_ring(sc, 'r' + k, h, A(h[0], anchor_y, 2.255))
    sh = pelvis + up * 0.575
    elbows = {k: sh + A(-0.12 if k == 'l' else 0.12, -0.26, -0.13) for k in 'lr'}
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=fwd, vest=False,
        head_center=head, head_forward=norm(A(0, -1, -0.35)), head_up=up,
        elbow=elbows, hand=hands,
        knee={'l': A(-0.1, 0.72, 0.37), 'r': A(0.1, 0.72, 0.37)},
        ankle={'l': A(-0.1, 1.0, 0.1), 'r': A(0.1, 1.0, 0.1)},
        foot_forward={'l': A(0, -0.45, -0.9), 'r': A(0, -0.45, -0.9)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.35, 0.35) for y in (-1.05, 1.3) for z in (0.0, 2.34)]
    sc.checks = ([('hand', 'rlring', 0.03), ('hand', 'rrring', 0.03)]
                 + [(p, s, 0.0) for p in ('head', 'wave', 'nose', 'torso', 'upperarm', 'delt', 'thigh')
                    for s in ('rlstrap', 'rrstrap', 'rlring', 'rrring')]
                 + [('forearm', 'head', 0.0), ('hand', 'head', 0.0), ('hand', 'wave', 0.0), ('forearm', 'wave', 0.0)]
                 + [(p, 'post', 0.0) for p in ('thigh', 'shin', 'shoe', 'head', 'wave')])
    return sc
