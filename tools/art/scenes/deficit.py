"""Deficitné kľuky so záťažovou vestou – hands on parallettes, chest below the hands."""
from sdfart import A, Scene, add_athlete, add_parallettes
from scenes.pushups import plank_pose

ICON = 'deficit-pushup'
PH = 0.15


def build() -> Scene:
    sc = Scene('deficit', azimuth=-55, elevation=14, shadow=((0.0, 0.4), (0.38, 0.85)))
    add_parallettes(sc, (-0.28, 0.28), -0.2, height=PH)
    hands = {'l': A(-0.28, -0.2, PH + 0.012), 'r': A(0.28, -0.2, PH + 0.012)}
    elbows = {'l': A(-0.36, 0.02, 0.36), 'r': A(0.36, 0.02, 0.36)}
    pose = plank_pose(0.25, 0.3, hands, elbows, vest=True, hand_style='grip')
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.4, 0.4) for y in (-0.6, 1.2) for z in (0.0, 0.7)]
    body = ['torso', 'pelvis', 'thigh', 'shin', 'vest', 'band', 'head', 'wave', 'molle', 'upperarm', 'short']
    sc.checks = ([(p, 'pbar', 0.0) for p in body] + [(p, 'pleg', 0.0) for p in body + ['forearm']]
                 + [('hand', 'pbar', 0.03)]
                 + [(v, a, 0.0) for v in ('vest', 'molle', 'band') for a in ('upperarm', 'forearm', 'hand')])
    return sc
