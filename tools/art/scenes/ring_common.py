"""Inverted lean under the rings: feet forward (-y), body hanging back (+y), chest up."""
from sdfart import A, Pose, norm

UP = norm(A(0, 0.62, 0.70))       # pelvis -> neck
FWD = A(0, -0.749, 0.663)         # chest direction (up toward the rings)


def lean_back_pose(elbows, hands, head_tilt=A(0, -0.3, 1.0)):
    pelvis = A(0, -0.42, 0.70)
    return Pose(
        pelvis=pelvis, torso_up=UP, torso_forward=FWD, vest=False,
        head_center=pelvis + UP * 0.78 + FWD * 0.02, head_forward=norm(head_tilt), head_up=UP,
        elbow=elbows, hand=hands,
        knee={'l': A(-0.1, -0.72, 0.38), 'r': A(0.1, -0.72, 0.38)},
        ankle={'l': A(-0.1, -1.0, 0.08), 'r': A(0.1, -1.0, 0.08)},
        foot_forward={'l': A(0, -0.25, 0.97), 'r': A(0, -0.25, 0.97)},
    )
