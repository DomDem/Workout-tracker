"""Sissy drepy – heels up, knees far forward, straight line from knees to head, arms forward."""
from sdfart import A, Pose, Scene, add_athlete, norm

ICON = 'sissy-squat'


def build() -> Scene:
    sc = Scene('sissy', azimuth=-78, elevation=8, shadow=((0.0, 0.0), (0.3, 0.55)))
    knee_l, knee_r = A(-0.1, -0.33, 0.38), A(0.1, -0.33, 0.38)
    hip_mid = A(0, 0.05, 0.72)
    up = norm(hip_mid - (knee_l + knee_r) / 2)
    pelvis = hip_mid + up * 0.05
    fwd = norm(A(0, -up[2], up[1]))
    sh = pelvis + up * 0.575
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=fwd, vest=False,
        head_center=pelvis + up * 0.63 + up * 0.16 + fwd * 0.05, head_forward=norm(A(0, -1, 0.1)), head_up=norm(up + A(0, -0.5, 0)),
        elbow={k: sh + A(-0.03 if k == 'l' else 0.03, -0.28, -0.06) for k in 'lr'},
        hand={k: sh + A(-0.05 if k == 'l' else 0.05, -0.56, -0.08) for k in 'lr'},
        knee={'l': knee_l, 'r': knee_r},
        ankle={'l': A(-0.1, -0.05, 0.11), 'r': A(0.1, -0.05, 0.11)},
        foot_forward={'l': A(0, -0.55, -0.83), 'r': A(0, -0.55, -0.83)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.3, 0.3) for y in (-0.75, 0.75) for z in (0.0, 1.45)]
    sc.checks = [('forearm', 'thigh', 0.0), ('hand', 'thigh', 0.0), ('hand', 'shin', 0.0), ('forearm', 'shin', 0.0),
                 ('hand', 'head', 0.0), ('forearm', 'head', 0.0)]
    return sc
