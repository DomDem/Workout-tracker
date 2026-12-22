"""Shared plank pose for push-up variations (body facing the floor, head toward -y)."""
from sdfart import A, Pose, norm


def plank_pose(shoulder_z, hip_z, hands, elbows, vest, hand_style='flat', ankle_y=1.0, ankle_z=0.12):
    """Straight plank from the toes (y = ankle_y) to the shoulders (y ~ -0.18)."""
    neck = A(0, -0.24, shoulder_z + 0.01)
    pelvis = A(0, 0.39, hip_z)
    up = norm(neck - pelvis)
    pelvis = neck - up * 0.63
    down = A(0, 0, -1)
    fwd = norm(down - (down @ up) * up)
    hip_mid = pelvis + up * -0.05
    ankle = {'l': A(-0.1, ankle_y, ankle_z), 'r': A(0.1, ankle_y, ankle_z)}
    knee = {k: (hip_mid + A(-0.09 if k == 'l' else 0.09, 0, 0) + ankle[k]) / 2 + A(0, 0, 0.012) for k in 'lr'}
    return Pose(
        pelvis=pelvis, torso_up=up, torso_forward=fwd, vest=vest, hand_style=hand_style,
        hand_dir={'l': A(0, -1, 0), 'r': A(0, -1, 0)},
        head_center=neck + up * 0.15 + fwd * 0.02,
        head_forward=norm(A(0, -0.45, -1)), head_up=up,
        elbow=elbows, hand=hands, knee=knee, ankle=ankle,
        foot_forward={'l': A(0, -0.45, -0.9), 'r': A(0, -0.45, -0.9)},
    )
