"""Pelican curl – rings behind, body leaning forward, straight arms reaching back."""
from sdfart import A, Pose, Scene, add_athlete, add_ring, add_ring_rig, norm

ICON = 'pelican-curl'


def build() -> Scene:
    sc = Scene('pelican', azimuth=-72, elevation=10, shadow=((0.0, 0.2), (0.35, 0.8)))
    add_ring_rig(sc, -0.75, 1.1, [0.62])
    up = norm(A(0, -0.36, 1.0))
    pelvis = A(0, 0.04, 0.95)
    sh = pelvis + up * 0.575
    hands = {'l': A(-0.22, 0.36, 1.1), 'r': A(0.22, 0.36, 1.1)}
    for k, h in hands.items():
        add_ring(sc, 'r' + k, h, A(h[0], 0.62, 2.255))
    elbows = {k: (sh + A(-0.2 if k == 'l' else 0.2, 0, 0) + hands[k]) / 2 + A(0, 0.03, 0.0) for k in 'lr'}
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, -0.36), vest=False,
        head_center=pelvis + up * 0.63 + A(0, -0.07, 0.16), head_forward=A(0, -1, -0.1), head_up=A(0, -0.25, 1),
        elbow=elbows, hand=hands,
        knee={'l': A(-0.1, 0.22, 0.5), 'r': A(0.1, 0.22, 0.5)},
        ankle={'l': A(-0.11, 0.36, 0.09), 'r': A(0.11, 0.36, 0.09)},
        foot_forward={'l': A(0, -1, -0.05), 'r': A(0, -1, -0.05)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.35, 0.35) for y in (-0.8, 1.15) for z in (0.0, 2.34)]
    sc.checks = ([('hand', 'rlring', 0.03), ('hand', 'rrring', 0.03)]
                 + [(p, s, 0.0) for p in ('torso', 'pelvis', 'thigh', 'short', 'upperarm', 'delt')
                    for s in ('rlstrap', 'rrstrap', 'rlring', 'rrring')]
                 + [('forearm', 'short', 0.0), ('forearm', 'pelvis', 0.0), ('hand', 'short', 0.0)])
    return sc
