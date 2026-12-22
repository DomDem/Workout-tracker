"""Shared checks used by several scenes."""

FACE_PARTS = ['head', 'jaw', 'chin', 'nose', 'hair', 'wave', 'neck', 'iris', 'brow', 'mouth', 'lowerlip']
ARM_PARTS = ['upperarm', 'biceps', 'forearm', 'hand', 'delt']
VEST_PARTS = ['vest', 'molle', 'patch', 'strap', 'band']


def vest_vs_arms():
    return [(v, a, 0.0) for v in ['vest', 'molle', 'band'] for a in ['upperarm', 'biceps', 'forearm', 'hand']] + [
        ('strap', 'neck', 0.0), ('strap', 'head', 0.0), ('strap', 'jaw', 0.0)]


def all_vs(prefixes, other, allowed=0.0):
    return [(p, other, allowed) for p in prefixes]
