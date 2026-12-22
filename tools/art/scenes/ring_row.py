"""Príťahy na kruhoch, úzky úchop – top of the row: feet forward, straight body, chest to the rings."""
from sdfart import A, Scene, add_athlete, add_ring, add_ring_rig
from scenes.ring_common import FWD, UP, lean_back_pose

ICON = 'ring-row'


def build() -> Scene:
    sc = Scene('ring_row', azimuth=-72, elevation=10, shadow=((0.0, -0.35), (0.35, 0.85)))
    pelvis = A(0, -0.42, 0.70)
    chest = pelvis + UP * 0.45
    hands = {'l': chest + FWD * 0.13 + A(-0.15, 0, 0), 'r': chest + FWD * 0.13 + A(0.15, 0, 0)}
    add_ring_rig(sc, -1.35, 0.75, [hands['l'][1]])
    for k, h in hands.items():
        add_ring(sc, 'r' + k, h, A(h[0], h[1], 2.255))
    sh = pelvis + UP * 0.575
    elbows = {k: sh - FWD * 0.12 - UP * 0.2 + A(-0.07 if k == 'l' else 0.07, 0, 0) for k in 'lr'}
    add_athlete(sc, lean_back_pose(elbows, hands))
    sc.bounds = [A(x, y, z) for x in (-0.35, 0.35) for y in (-1.4, 0.8) for z in (0.0, 2.34)]
    sc.checks = ([('hand', 'rlring', 0.03), ('hand', 'rrring', 0.03)]
                 + [(p, s, 0.0) for p in ('head', 'wave', 'nose', 'torso', 'pecs', 'upperarm', 'delt')
                    for s in ('rlstrap', 'rrstrap', 'rlring', 'rrring')]
                 + [(p, 'post', 0.0) for p in ('thigh', 'shin', 'shoe', 'head', 'wave')])
    return sc
