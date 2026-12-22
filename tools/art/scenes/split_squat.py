"""Výpady na mieste (split squat) – static split stance, hands on the hips."""
from sdfart import A, Pose, Scene, add_athlete, norm

ICON = 'split-squat'


def build() -> Scene:
    sc = Scene('split_squat', azimuth=-50, elevation=8, shadow=((0.0, 0.1), (0.32, 0.7)))
    pelvis = A(0, 0.05, 0.66)
    up = norm(A(0, -0.02, 1.0))
    sh = pelvis + up * 0.575
    hip_side = {k: pelvis + up * 0.07 + A(-0.17 if k == 'l' else 0.17, 0.0, 0) for k in 'lr'}
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, -0.02), vest=False,
        head_center=pelvis + up * 0.63 + A(0, -0.06, 0.17), head_forward=A(0, -1, 0), head_up=A(0, 0, 1),
        elbow={k: sh + A(-0.33 if k == 'l' else 0.33, 0.06, -0.24) for k in 'lr'},
        hand=hip_side,
        knee={'l': A(-0.1, 0.26, 0.15), 'r': A(0.11, -0.35, 0.52)},
        ankle={'l': A(-0.1, 0.62, 0.17), 'r': A(0.11, -0.37, 0.085)},
        foot_forward={'l': A(0, -0.4, -0.92), 'r': A(0, -1, -0.05)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.4, 0.4) for y in (-0.6, 0.85) for z in (0.0, 1.55)]
    sc.checks = [('forearm', 'torso', 0.0), ('hand', 'pelvis', 0.012),
                 ('shinl', 'thighr', 0.0), ('shinl', 'shinr', 0.0)]
    return sc
