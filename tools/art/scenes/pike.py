"""Pike kľuky – inverted V on a mat, head lowered between the hands."""
from sdfart import A, Pose, Scene, WORLD, add_athlete, norm, sd_box_local

ICON = 'pike-pushup'
MAT_T = 0.012


def build() -> Scene:
    sc = Scene('pike', azimuth=-58, elevation=12, shadow=((0.0, 0.18), (0.42, 0.75)))
    sc.add('mat', lambda p: sd_box_local(WORLD.local(p) - A(0, 0.18, MAT_T / 2), A(0.34, 0.78, MAT_T / 2), 0.004),
           'mat', 'rack')
    floor = MAT_T
    # hips high, arms and legs straight-ish; head lowered toward the floor between the hands
    up = norm(A(0, -0.55, -0.83))          # pelvis -> neck points down and forward
    pelvis = A(0, 0.30, 0.86)
    neck = pelvis + up * 0.63
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, 0.83, -0.55), vest=False, hand_style='flat',
        head_center=neck + norm(A(0, -0.35, -0.94)) * 0.13,
        head_forward=A(0, 0.25, -1), head_up=A(0, -0.94, -0.3),
        elbow={'l': A(-0.27, -0.2, 0.3), 'r': A(0.27, -0.2, 0.3)},
        hand={'l': A(-0.25, -0.30, floor + 0.016), 'r': A(0.25, -0.30, floor + 0.016)},
        knee={'l': A(-0.09, 0.53, 0.48), 'r': A(0.09, 0.53, 0.48)},
        ankle={'l': A(-0.1, 0.76, 0.1), 'r': A(0.1, 0.76, 0.1)},
        foot_forward={'l': A(0, -0.35, -0.94), 'r': A(0, -0.35, -0.94)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.36, 0.36) for y in (-0.62, 0.98) for z in (0.0, 1.0)]
    sc.checks = ([(p, 'mat', 0.0) for p in ['head', 'wave', 'hair', 'nose', 'jaw', 'chin', 'torso', 'pelvis', 'thigh',
                                           'shin', 'calf', 'upperarm', 'forearm', 'biceps', 'delt', 'knee' if False else 'short']]
                 + [('hand', 'mat', 0.012), ('shoe', 'mat', 0.012), ('sole', 'mat', 0.012)]
                 + [('head', 'forearm', 0.0), ('head', 'upperarm', 0.0), ('wave', 'upperarm', 0.0), ('wave', 'forearm', 0.0)])
    return sc
