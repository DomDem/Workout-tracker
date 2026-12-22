"""Bicepsový zdvih na kruhoch – leaning back under the rings, elbows high, rings curled to the forehead."""
from sdfart import A, Scene, add_athlete, add_ring, add_ring_rig, norm
from scenes.ring_common import FWD, UP, lean_back_pose

ICON = 'ring-curl'


def build() -> Scene:
    sc = Scene('ring_curl', azimuth=-72, elevation=10, shadow=((0.0, -0.35), (0.35, 0.85)))
    pelvis = A(0, -0.42, 0.70)
    head = pelvis + UP * 0.78 + FWD * 0.02
    sh = pelvis + UP * 0.575
    # upper arms point up toward the anchors; forearms fold back so the hands reach the forehead
    elbows = {k: sh + norm(A(0, -0.55, 0.85)) * 0.29 + A(-0.04 if k == 'l' else 0.04, 0, 0) for k in 'lr'}
    hands = {k: head + FWD * 0.13 + UP * 0.06 + A(-0.13 if k == 'l' else 0.13, 0, 0) for k in 'lr'}
    anchor_y = hands['l'][1] - 0.35
    add_ring_rig(sc, -1.35, 0.75, [anchor_y])
    for k, h in hands.items():
        add_ring(sc, 'r' + k, h, A(h[0], anchor_y, 2.255))
    add_athlete(sc, lean_back_pose(elbows, hands, head_tilt=A(0, -0.4, 1.0)))
    sc.bounds = [A(x, y, z) for x in (-0.35, 0.35) for y in (-1.4, 0.8) for z in (0.0, 2.34)]
    sc.checks = ([('hand', 'rlring', 0.03), ('hand', 'rrring', 0.03)]
                 + [(p, s, 0.0) for p in ('head', 'wave', 'nose', 'torso', 'delt')
                    for s in ('rlstrap', 'rrstrap', 'rlring', 'rrring')]
                 + [('forearm', 'head', 0.0), ('hand', 'head', 0.0), ('hand', 'wave', 0.0), ('forearm', 'wave', 0.0)]
                 + [(p, 'post', 0.0) for p in ('thigh', 'shin', 'shoe', 'head', 'wave')])
    return sc
