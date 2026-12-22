"""Dipy so záťažovou vestou – bottom position on parallel bars."""
import numpy as np

from sdfart import A, Pose, Scene, WORLD, add_athlete, norm, sd_box_local, sd_cone
from scenes.common import ARM_PARTS, VEST_PARTS, vest_vs_arms

ICON = 'weighted-dip'
BX, BZ, BR = 0.27, 1.10, 0.02          # bar x, height, radius
Y0, Y1 = -0.42, 0.52                   # bar length (front/back)


def build() -> Scene:
    sc = Scene('dip', shadow=((0.0, 0.05), (0.55, 0.6)))
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    box = lambda c, h, r=0.005: (lambda p: sd_box_local(WORLD.local(p) - A(*c), A(*h), r))  # noqa: E731
    for s in (-1, 1):
        eq(f'bar{s}', lambda p, s=s: sd_cone(p, A(s * BX, Y0, BZ), A(s * BX, Y1, BZ), BR, BR), 'steel')
        for yy in (Y0 + 0.08, Y1 - 0.08):
            eq(f'post{s}{yy:.2f}', box((s * BX, yy, (BZ - BR) / 2), (0.022, 0.022, (BZ - BR) / 2)), 'frame')
        eq(f'base{s}', box((s * BX, (Y0 + Y1) / 2, 0.02), (0.03, (Y1 - Y0) / 2, 0.02)), 'frame')
    eq('cross', box((0, Y1 - 0.08, 0.02), (BX, 0.025, 0.02)), 'frame')

    # bottom of the dip: hands on the bars, forearms vertical, elbows back,
    # shoulders a bit lower than the elbows, torso leaning forward, knees bent behind
    lean = norm(A(0, -0.32, 1.0))
    pelvis = A(0, 0.07, 1.02)
    pose = Pose(
        pelvis=pelvis, torso_up=lean, torso_forward=A(0, -1, -0.32),
        head_center=pelvis + lean * 0.63 + norm(A(0, -0.25, 1.0)) * 0.19 + A(0, -0.03, 0),
        head_forward=A(0, -1, -0.18), head_up=A(0, -0.18, 1),
        elbow={'l': A(-0.27, 0.2, 1.38), 'r': A(0.27, 0.2, 1.38)},
        hand={'l': A(-BX, 0.08, BZ + 0.035), 'r': A(BX, 0.08, BZ + 0.035)},
        knee={'l': A(-0.1, 0.0, 0.62), 'r': A(0.1, 0.0, 0.62)},
        ankle={'l': A(-0.085, 0.36, 0.48), 'r': A(0.085, 0.36, 0.48)},
        foot_forward={'l': A(0, 0.55, -0.83), 'r': A(0, 0.55, -0.83)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.35, 0.35) for y in (Y0, Y1) for z in (0.0, 1.95)]
    legs = ['thigh', 'shin', 'calf', 'shoe', 'sole', 'short', 'sock']
    sc.checks = ([(p, 'bar', 0.0) for p in legs + VEST_PARTS + ['torso', 'pelvis', 'upperarm', 'biceps', 'delt']]
                 + [(p, 'post', 0.0) for p in legs + ARM_PARTS]
                 + [(p, 'base', 0.0) for p in legs] + [(p, 'cross', 0.0) for p in legs]
                 + vest_vs_arms() + [('hand', 'bar', 0.03), ('forearm', 'bar', 0.0)])
    return sc
