"""Bench dip – hands on the bench behind, legs straight, elbows pointing back."""
from sdfart import A, Pose, Scene, add_athlete, add_bench, norm

ICON = 'bench-dip'
TOP = 0.44


def build() -> Scene:
    sc = Scene('bench_dip', azimuth=-42, elevation=10, shadow=((0.0, 0.05), (0.45, 0.75)))
    add_bench(sc, cy=0.62, half_len=0.15, top_z=TOP, half_w=0.36)
    up = norm(A(0, 0.06, 1.0))
    pelvis = A(0, 0.3, 0.36)
    pose = Pose(
        pelvis=pelvis, torso_up=up, torso_forward=A(0, -1, 0.06), vest=False, hand_style='flat',
        hand_dir={'l': A(0, -1, 0), 'r': A(0, -1, 0)},
        head_center=pelvis + up * 0.63 + A(0, -0.06, 0.17),
        head_forward=A(0, -1, 0), head_up=A(0, 0, 1),
        elbow={'l': A(-0.24, 0.62, 0.76), 'r': A(0.24, 0.62, 0.76)},
        hand={'l': A(-0.2, 0.52, TOP + 0.016), 'r': A(0.2, 0.52, TOP + 0.016)},
        knee={'l': A(-0.1, -0.12, 0.2), 'r': A(0.1, -0.12, 0.2)},
        ankle={'l': A(-0.11, -0.55, 0.08), 'r': A(0.11, -0.55, 0.08)},
        foot_forward={'l': A(0, -0.3, 0.95), 'r': A(0, -0.3, 0.95)},
    )
    add_athlete(sc, pose)
    sc.bounds = [A(x, y, z) for x in (-0.4, 0.4) for y in (-0.75, 0.8) for z in (0.0, 1.25)]
    body = ['torso', 'pelvis', 'thigh', 'shin', 'calf', 'short', 'upperarm', 'forearm', 'head', 'wave']
    sc.checks = ([(p, 'bench', 0.0) for p in body] + [('hand', 'benchpad', 0.012)]
                 + [('shoe', 'bench', 0.0), ('forearm', 'torso', 0.0)])
    return sc
