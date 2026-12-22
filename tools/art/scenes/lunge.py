"""Výpady v chôdzi so záťažovou vestou – mid-stride, back knee near the floor, arms swinging."""
from sdfart import A, Pose, Scene, add_athlete, norm

ICON = 'walking-lunges'


def build() -> Scene:
    sc = Scene('lunge', azimuth=-55, elevation=8, shadow=((0.0, 0.1), (0.32, 0.72)))
    pelvis = A(0, 0.05, 0.64)
    up = norm(A(0, -0.04, 1.0))
    sh = pelvis + up * 0.575
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, -0.04), vest=True,
        head_center=pelvis + up * 0.63 + A(0, -0.06, 0.17), head_forward=A(0, -1, 0), head_up=A(0, 0, 1),
        # arms swing opposite to the legs: right leg forward -> left arm forward
        elbow={'l': sh + A(-0.24, -0.16, -0.24), 'r': sh + A(0.24, 0.17, -0.22)},
        hand={'l': sh + A(-0.22, -0.34, -0.42), 'r': sh + A(0.22, 0.24, -0.47)},
        knee={'l': A(-0.1, 0.27, 0.13), 'r': A(0.11, -0.36, 0.5)},
        ankle={'l': A(-0.1, 0.64, 0.16), 'r': A(0.11, -0.38, 0.085)},
        foot_forward={'l': A(0, -0.4, -0.92), 'r': A(0, -1, -0.05)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.3, 0.3) for y in (-0.6, 0.85) for z in (0.0, 1.55)]
    sc.checks = [('hand', 'thigh', 0.0), ('hand', 'short', 0.0), ('forearm', 'short', 0.0), ('forearm', 'thigh', 0.0),
                 ('hand', 'vest', 0.0), ('forearm', 'vest', 0.0), ('forearm', 'band', 0.0), ('hand', 'band', 0.0),
                 ('upperarm', 'vest', 0.0), ('shinl', 'thighr', 0.0), ('shinl', 'shinr', 0.0)]
    return sc
