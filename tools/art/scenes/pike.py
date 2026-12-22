"""Pike kľuky – inverted V; shoulders over the hands, elbows bending back toward the feet,
head travelling forward of the hands (tripod), as coached by most guides."""
from sdfart import A, Pose, Scene, add_athlete, add_mat, norm

ICON = 'pike-pushup'
FLOOR = 0.012


def build() -> Scene:
    sc = Scene('pike', azimuth=-58, elevation=12, shadow=((0.0, 0.2), (0.42, 0.8)))
    add_mat(sc, 0.2, 0.82)
    up = norm(A(0, -0.48, -0.41))          # pelvis -> neck: down and forward
    pelvis = A(0, 0.18, 0.86)
    neck = pelvis + up * 0.63
    hands = {'l': A(-0.24, -0.25, FLOOR + 0.016), 'r': A(0.24, -0.25, FLOOR + 0.016)}
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, 0.41, -0.48), vest=False, hand_style='flat',
        hand_dir={'l': A(0, -1, 0), 'r': A(0, -1, 0)},
        head_center=neck + up * 0.15 + A(0, -0.02, 0),
        head_forward=A(0, -0.35, -1), head_up=up,
        # elbows bend BACK toward the feet (+y), only slightly out
        elbow={'l': A(-0.25, -0.10, 0.27), 'r': A(0.25, -0.10, 0.27)},
        hand=hands,
        knee={'l': A(-0.09, 0.47, 0.48), 'r': A(0.09, 0.47, 0.48)},
        ankle={'l': A(-0.1, 0.76, 0.1), 'r': A(0.1, 0.76, 0.1)},
        foot_forward={'l': A(0, -0.35, -0.94), 'r': A(0, -0.35, -0.94)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.36, 0.36) for y in (-0.62, 1.02) for z in (0.0, 1.0)]
    body = ['head', 'wave', 'hair', 'nose', 'jaw', 'chin', 'torso', 'pelvis', 'thigh', 'shin', 'calf',
            'upperarm', 'forearm', 'biceps', 'delt', 'short']
    sc.checks = ([(p, 'mat', 0.0) for p in body]
                 + [('hand', 'mat', 0.012), ('shoe', 'mat', 0.012), ('sole', 'mat', 0.012)]
                 + [('head', 'forearm', 0.0), ('head', 'upperarm', 0.0), ('wave', 'upperarm', 0.0),
                    ('wave', 'forearm', 0.0), ('head', 'hand', 0.0)])
    return sc
