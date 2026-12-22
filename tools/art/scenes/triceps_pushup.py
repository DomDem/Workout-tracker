"""JM press / tricepsové kľuky so záťažovou vestou – narrow hands, elbows tight along the body."""
from sdfart import A, Scene, add_athlete, add_mat
from scenes.pushups import plank_pose

ICON = 'jm-press'
FLOOR = 0.012


def build() -> Scene:
    sc = Scene('triceps_pushup', azimuth=-55, elevation=14, shadow=((0.0, 0.4), (0.38, 0.85)))
    add_mat(sc, 0.4, 0.85, half_w=0.32)
    hands = {'l': A(-0.19, -0.16, FLOOR + 0.016), 'r': A(0.19, -0.16, FLOOR + 0.016)}
    elbows = {'l': A(-0.26, 0.07, 0.3), 'r': A(0.26, 0.07, 0.3)}
    pose = plank_pose(0.25, 0.3, hands, elbows, vest=True, ankle_z=0.12)
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.36, 0.36) for y in (-0.5, 1.25) for z in (0.0, 0.6)]
    body = ['torso', 'pelvis', 'thigh', 'shin', 'vest', 'band', 'head', 'wave', 'molle', 'upperarm', 'forearm', 'short']
    sc.checks = ([(p, 'mat', 0.0) for p in body] + [('hand', 'mat', 0.012), ('shoe', 'mat', 0.012), ('sole', 'mat', 0.012)]
                 + [(v, a, 0.0) for v in ('vest', 'molle', 'band') for a in ('upperarm', 'forearm', 'hand')])
    return sc
