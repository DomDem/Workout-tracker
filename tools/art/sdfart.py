"""Exercise illustrations: an SDF-modelled athlete in any pose, rendered as pixel art.

Pipeline: shapes (signed distance functions) -> orthographic ray marching (3/4 view) ->
banded lighting with hand-picked colour ramps -> selective outline -> PNG with a
transparent background and a soft ground shadow.

Every scene also runs a clipping check: parts that must not touch (body vs. equipment,
gear vs. limbs) are sampled and any overlap fails the build.

Usage: see render_all.py. Requires numpy and Pillow.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable

import numpy as np
from PIL import Image, ImageDraw

A = lambda *v: np.array(v, dtype=float)  # noqa: E731


def norm(v):
    return v / np.linalg.norm(v)


# ---------------------------------------------------------------------------------------
# Signed distance primitives (p: (..., 3) array)

def sd_sphere(p, c, r):
    return np.linalg.norm(p - c, axis=-1) - r


def sd_ellipsoid_local(q, r):
    """Ellipsoid centred at the origin of local coordinates q."""
    k0 = np.linalg.norm(q / r, axis=-1)
    k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def sd_cone(p, a, b, ra, rb):
    """Tapered capsule from a (radius ra) to b (radius rb)."""
    ba = b - a
    t = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(p - (a + t[..., None] * ba), axis=-1) - (ra + (rb - ra) * t)


def sd_box_local(q, h, r=0.0):
    d = np.abs(q) - h
    return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(np.max(d, axis=-1), 0) - r


@dataclass
class Frame:
    """Orthonormal frame: x = right, y = forward, z = up."""

    origin: np.ndarray
    x: np.ndarray
    y: np.ndarray
    z: np.ndarray

    @staticmethod
    def make(origin, forward, up):
        up = norm(np.asarray(up, float))
        fwd = np.asarray(forward, float)
        fwd = norm(fwd - (fwd @ up) * up)
        right = norm(np.cross(up, fwd))
        return Frame(np.asarray(origin, float), right, fwd, up)

    def local(self, p):
        q = p - self.origin
        return np.stack([q @ self.x, q @ self.y, q @ self.z], -1)

    def world(self, lx, ly, lz):
        return self.origin + self.x * lx + self.y * ly + self.z * lz


def ellipsoid(frame: Frame, center_local, radii):
    c = np.asarray(center_local, float)
    r = np.asarray(radii, float)
    return lambda p: sd_ellipsoid_local(frame.local(p) - c, r)


def box(frame: Frame, center_local, half, rounding=0.0):
    c = np.asarray(center_local, float)
    h = np.asarray(half, float)
    return lambda p: sd_box_local(frame.local(p) - c, h, rounding)


def flat_cone(frame: Frame, a_local, b_local, ra, rb, flatten_y):
    """Tapered capsule in a frame, squashed along the frame's forward axis."""
    a = np.asarray(a_local, float)
    b = np.asarray(b_local, float)
    sc = np.array([1.0, flatten_y, 1.0])

    def f(p):
        q = frame.local(p) / sc
        return sd_cone(q, a / sc, b / sc, ra, rb) * sc.min()

    return f


WORLD = Frame(np.zeros(3), A(1, 0, 0), A(0, 1, 0), A(0, 0, 1))


# ---------------------------------------------------------------------------------------
# Scene


@dataclass
class Part:
    name: str
    fn: Callable
    material: str
    group: str  # 'body' parts blend softly; everything else is a hard union


@dataclass
class Scene:
    name: str
    parts: list[Part] = field(default_factory=list)
    # camera
    azimuth: float = -30.0
    elevation: float = 6.0
    # world-space points that must be inside the picture (equipment corners etc.)
    bounds: list[np.ndarray] = field(default_factory=list)
    # ground shadow: centre and radii on the floor (z = 0)
    shadow: tuple = ((0.0, 0.05), (0.7, 0.42))
    # clipping rules: (prefix_a, prefix_b, allowed_penetration_m)
    checks: list[tuple] = field(default_factory=list)

    def add(self, name, fn, material, group):
        self.parts.append(Part(name, fn, material, group))

    # -- evaluation -------------------------------------------------------------------
    def distances(self, p):
        return np.stack([pt.fn(p) for pt in self.parts], -1)

    def sdf(self, p):
        d = self.distances(p)
        body = [i for i, pt in enumerate(self.parts) if pt.group == 'body']
        other = [i for i, pt in enumerate(self.parts) if pt.group != 'body']
        k = 0.026
        res = d[..., body[0]]
        for j in body[1:]:
            b = d[..., j]
            h = np.clip(0.5 + 0.5 * (b - res) / k, 0, 1)
            res = b + (res - b) * h - k * h * (1 - h)
        if other:
            res = np.minimum(res, np.min(d[..., other], -1))
        return res

    # -- clipping ---------------------------------------------------------------------
    def check_clipping(self, samples=600_000, seed=1, verbose=True):
        lo = np.min(np.array(self.bounds), 0) - 0.1
        hi = np.max(np.array(self.bounds), 0) + 0.1
        pts = np.random.default_rng(seed).uniform(lo, hi, (samples, 3))
        d = self.distances(pts)
        names = [pt.name for pt in self.parts]
        ok = True
        for a, b, allowed in self.checks:
            ia = [i for i, n in enumerate(names) if n.startswith(a)]
            ib = [i for i, n in enumerate(names) if n.startswith(b)]
            if not ia or not ib:
                raise ValueError(f'{self.name}: no parts for check {a} / {b}')
            da = np.min(d[:, ia], -1)
            db = np.min(d[:, ib], -1)
            gap = float(np.min(np.maximum(da, db)))  # < 0 = penetration depth
            bad = gap < -allowed - 1e-4
            ok &= not bad
            if verbose or bad:
                tag = 'FAIL' if bad else 'ok  '
                print(f'  {tag} {a:11s} vs {b:11s} clearance {gap * 100:6.1f} cm'
                      + (f' (contact ≤ {allowed * 100:.1f} cm allowed)' if allowed else ''))
        return ok


# ---------------------------------------------------------------------------------------
# The athlete (proportions and look approved on the pull-up image)

HAIR_WAVES = [
    (-0.035, -0.035, 0.09, 0.034), (0.0, -0.04, 0.1, 0.036), (0.035, -0.03, 0.092, 0.033),
    (-0.045, 0.0, 0.095, 0.036), (0.0, 0.005, 0.105, 0.04), (0.045, 0.005, 0.095, 0.036),
    (-0.03, 0.055, 0.08, 0.035), (0.03, 0.055, 0.08, 0.035), (0.0, 0.085, 0.02, 0.045),
    (0.0, 0.07, -0.04, 0.038), (-0.03, 0.075, -0.075, 0.034), (0.03, 0.075, -0.075, 0.034),
    (0.0, 0.06, -0.105, 0.03), (-0.055, 0.045, -0.03, 0.03), (0.055, 0.045, -0.03, 0.03),
    (-0.068, 0.01, 0.03, 0.026), (0.068, 0.01, 0.03, 0.026),
]  # (x, back, up, r) in the head frame; 'back' is away from the face


@dataclass
class Pose:
    pelvis: np.ndarray          # centre of the pelvis
    torso_up: np.ndarray        # pelvis -> neck direction
    torso_forward: np.ndarray   # chest direction
    head_center: np.ndarray
    head_forward: np.ndarray    # where the face looks
    head_up: np.ndarray
    elbow: dict                 # 'l'/'r' -> point
    hand: dict
    knee: dict
    ankle: dict
    foot_forward: dict          # toe direction
    hand_style: str = 'grip'    # 'grip' (around a bar) or 'flat' (palm down)
    hand_dir: dict | None = None  # finger direction for flat hands
    vest: bool = True

    def torso_frame(self) -> Frame:
        return Frame.make(self.pelvis, self.torso_forward, self.torso_up)

    def shoulder(self, k) -> np.ndarray:
        s = -1 if k == 'l' else 1
        return self.torso_frame().world(s * 0.185, 0.0, 0.575)

    def hip(self, k) -> np.ndarray:
        s = -1 if k == 'l' else 1
        return self.torso_frame().world(s * 0.08, 0.0, -0.05)

    def neck_base(self) -> np.ndarray:
        return self.torso_frame().world(0, 0.0, 0.63)


def add_athlete(sc: Scene, pose: Pose):
    body = lambda n, f, m: sc.add(n, f, m, 'body')  # noqa: E731
    face = lambda n, f, m: sc.add(n, f, m, 'face')  # noqa: E731
    gear = lambda n, f, m: sc.add(n, f, m, 'gear')  # noqa: E731

    # --- head (offsets as (x, back, up): back is away from the face) ---
    hf = Frame.make(pose.head_center, pose.head_forward, pose.head_up)

    def H(x, back, up):
        return (x, -back, up)

    body('head', ellipsoid(hf, (0, 0, 0), (0.071, 0.088, 0.108)), 'skin')
    body('jaw', ellipsoid(hf, H(0, -0.022, -0.05), (0.056, 0.064, 0.056)), 'skin')
    body('chin', ellipsoid(hf, H(0, -0.066, -0.082), (0.026, 0.018, 0.018)), 'skin')
    body('hair', ellipsoid(hf, H(0, 0.022, 0.03), (0.079, 0.09, 0.08)), 'hair')
    for i, (x, back, up, r) in enumerate(HAIR_WAVES):
        c = hf.world(*H(x, back, up))
        body(f'wave{i}', lambda p, c=c, r=r: sd_sphere(p, c, r), 'hair')
    nose_a, nose_b = hf.world(*H(0, -0.085, 0.0)), hf.world(*H(0, -0.1, -0.025))
    body('nose', lambda p: sd_cone(p, nose_a, nose_b, 0.011, 0.01), 'skin')
    for s in (-1, 1):
        body(f'ear{s}', ellipsoid(hf, H(s * 0.075, 0.01, -0.005), (0.012, 0.02, 0.027)), 'skin')
        face(f'eyew{s}', ellipsoid(hf, H(s * 0.027, -0.078, 0.012), (0.015, 0.008, 0.008)), 'eyewhite')
        ic, pc = hf.world(*H(s * 0.025, -0.083, 0.012)), hf.world(*H(s * 0.025, -0.0895, 0.012))
        face(f'iris{s}', lambda p, c=ic: sd_sphere(p, c, 0.0078), 'iris')
        face(f'pupil{s}', lambda p, c=pc: sd_sphere(p, c, 0.0032), 'eye')
        b1, b2, b3 = (hf.world(*H(s * 0.044, -0.076, 0.031)), hf.world(*H(s * 0.028, -0.084, 0.037)),
                      hf.world(*H(s * 0.014, -0.087, 0.035)))
        face(f'brow{s}', lambda p, a=b1, b=b2: sd_cone(p, a, b, 0.0045, 0.0055), 'brow')
        face(f'browi{s}', lambda p, a=b2, b=b3: sd_cone(p, a, b, 0.0055, 0.005), 'brow')
    m1, m2 = hf.world(*H(-0.016, -0.083, -0.044)), hf.world(*H(0.016, -0.083, -0.044))
    face('mouth', lambda p: sd_cone(p, m1, m2, 0.0035, 0.0035), 'mouthline')
    face('lowerlip', ellipsoid(hf, H(0, -0.079, -0.051), (0.014, 0.007, 0.0055)), 'lip')

    # --- neck and torso ---
    tf = pose.torso_frame()
    nb = pose.neck_base()
    neck_top = hf.world(*H(0, 0.03, -0.065))
    body('neck', lambda p: sd_cone(p, nb, neck_top, 0.054, 0.047), 'skin')
    body('torso', flat_cone(tf, (0, 0, 0.08), (0, 0, 0.515), 0.148, 0.178, 0.68), 'shirt')
    body('pecs', flat_cone(tf, (-0.075, 0.01, 0.48), (0.075, 0.01, 0.48), 0.08, 0.08, 0.68), 'shirt')
    body('pelvis', ellipsoid(tf, (0, 0.006, 0.01), (0.122, 0.07, 0.08)), 'shorts')

    # --- arms ---
    for k in 'lr':
        sh, el, ha = pose.shoulder(k), pose.elbow[k], pose.hand[k]
        fd = norm(ha - el)
        body('delt' + k, lambda p, c=sh: sd_sphere(p, c, 0.066), 'shirt')
        body('upperarm' + k, lambda p, a=sh, b=el: sd_cone(p, a, b, 0.062, 0.05), 'shirt')
        body('biceps' + k, lambda p, a=sh + 0.35 * (el - sh), b=sh + 0.75 * (el - sh):
             sd_cone(p, a, b, 0.056, 0.05), 'shirt')
        body('forearm' + k, lambda p, a=el, b=ha - fd * 0.06: sd_cone(p, a, b, 0.052, 0.04), 'shirt')
        body('wrist' + k, lambda p, a=ha - fd * 0.065, b=ha - fd * 0.03: sd_cone(p, a, b, 0.026, 0.026), 'skin')
        if pose.hand_style == 'grip':
            body('hand' + k, ellipsoid(WORLD, ha + A(0, -0.006, -0.012), (0.036, 0.03, 0.04)), 'skin')
        else:  # flat on the floor, fingers pointing forward (away from the body)
            fdir = pose.hand_dir[k] if pose.hand_dir else fd * A(1, 1, 0) + A(0, -1e-3, 0)
            hf2 = Frame.make(ha, fdir, A(0, 0, 1))
            body('hand' + k, ellipsoid(hf2, (0, 0.03, 0.0), (0.04, 0.06, 0.016)), 'skin')

    # --- legs ---
    for k in 'lr':
        hp, kn, an, ff = pose.hip(k), pose.knee[k], pose.ankle[k], norm(pose.foot_forward[k])
        sd = norm(an - kn)
        post = norm(-(ff - (ff @ sd) * sd)) if abs(ff @ sd) < 0.98 else A(0, 1, 0)
        body('thigh' + k, lambda p, a=hp, b=kn: sd_cone(p, a, b, 0.076, 0.058), 'skin')
        body('short' + k, lambda p, a=hp, b=hp + 0.62 * (kn - hp): sd_cone(p, a, b, 0.08, 0.07), 'shorts')
        body('shin' + k, lambda p, a=kn, b=an: sd_cone(p, a, b, 0.056, 0.037), 'skin')
        body('calf' + k, lambda p, a=kn + 0.15 * (an - kn) + post * 0.016, b=kn + 0.6 * (an - kn) + post * 0.012:
             sd_cone(p, a, b, 0.058, 0.042), 'skin')
        body('sock' + k, lambda p, a=an - sd * 0.05, b=an: sd_cone(p, a, b, 0.039, 0.039), 'sock')
        heel, toe = an - ff * 0.035 + sd * 0.012, an + ff * 0.14 + sd * 0.03
        body('shoe' + k, lambda p, a=heel, b=toe: sd_cone(p, a, b, 0.042, 0.034), 'shoe')
        sh_a, sh_b = heel + sd * 0.03 - ff * 0.005, toe + sd * 0.02
        sc.add('sole' + k, lambda p, a=sh_a, b=sh_b: sd_cone(p, a, b, 0.03, 0.024), 'sole', 'trim')

    # --- weight vest: plate carrier with MOLLE webbing ---
    if pose.vest:
        fy, by = 0.128, -0.128
        gear('vest', box(tf, (0, fy, 0.36), (0.128, 0.022, 0.135), 0.018), 'vest')
        gear('vestback', box(tf, (0, by, 0.36), (0.128, 0.022, 0.135), 0.018), 'vest')
        for i in range(4):
            gear(f'molle{i}', box(tf, (0, fy + 0.043, 0.435 - i * 0.045), (0.112, 0.006, 0.010), 0.002), 'webbing')
        gear('patch', box(tf, (0, fy + 0.043, 0.48), (0.035, 0.004, 0.012), 0.002), 'patch')
        for s in (-1, 1):
            pts = [tf.world(s * 0.085, fy, 0.48), tf.world(s * 0.092, 0.05, 0.59),
                   tf.world(s * 0.092, -0.05, 0.59), tf.world(s * 0.085, by, 0.48)]
            for j in range(3):
                gear(f'strap{s}{j}', lambda p, a=pts[j], b=pts[j + 1]: sd_cone(p, a, b, 0.02, 0.02), 'vest')
        gear('band', flat_cone(tf, (0, 0, 0.265), (0, 0, 0.225), 0.168, 0.166, 0.82), 'vest')


# ---------------------------------------------------------------------------------------
# Rendering

RAMPS = {
    'skin': ['#7a3f2e', '#a85a3f', '#cf7f5a', '#e9a47c', '#f6c7a1'],
    'hair': ['#120d0a', '#21160f', '#332216', '#47301f', '#5c3f29'],
    'shirt': ['#0d0f19', '#171a26', '#232733', '#33363f', '#4a4a4f'],
    'shorts': ['#100f19', '#1b1a25', '#272631', '#36363d', '#4a4a4c'],
    'shoe': ['#7f8590', '#a7adb7', '#c9ced6', '#e4e7ec', '#fbfcfd'],
    'sole': ['#5e636c', '#80858e', '#a2a7af', '#c0c4ca', '#d9dce0'],
    'sock': ['#0b0c0e', '#141518', '#1d1f23', '#282b30', '#353940'],
    'steel': ['#3d4350', '#5f6676', '#8a93a5', '#b7bfcd', '#e3e8f0'],
    'frame': ['#15181f', '#222630', '#2f3441', '#3e4454', '#535a6d'],
    'rubber': ['#101114', '#1a1b20', '#24262c', '#2f3239', '#3b3e46'],
    'pad': ['#151820', '#20242e', '#2c313d', '#3a4050', '#4b5265'],
    'ringwood': ['#4a2a14', '#6d401f', '#93592c', '#b7773f', '#d39a5e'],
    'strap': ['#0c0d10', '#16181d', '#20232a', '#2c3038', '#3a3f49'],
    'mat': ['#141a24', '#1c2430', '#26303f', '#313c4e', '#3d4a5f'],
    'eye': ['#0e0907', '#1a110d', '#271a14', '#35241b', '#432f24'],
    'eyewhite': ['#a99c94', '#c8bcb4', '#e0d6cf', '#efe8e3', '#f8f4f1'],
    'iris': ['#123257', '#1d4f86', '#2c6fb5', '#4b92dc', '#7ab4f0'],
    'brow': ['#1e140e', '#2c1d14', '#3b281b', '#4b3424', '#5c412e'],
    'lip': ['#7e3f3a', '#9a5049', '#b5635a', '#c8766b', '#d68a7d'],
    'mouthline': ['#3e1a17', '#4f221e', '#5f2b26', '#6e342e', '#7c3d36'],
    'vest': ['#06060c', '#0d0e15', '#16181e', '#222428', '#323334'],
    'webbing': ['#121418', '#1c1f24', '#272b31', '#353a42', '#474d57'],
    'patch': ['#2a2d33', '#3c4048', '#50555f', '#666c77', '#7e8591'],
}


def _hex(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)])


RAMP_RGB = {k: np.array([_hex(c) for c in v]) for k, v in RAMPS.items()}


def camera(az_deg, el_deg):
    az, el = np.radians(az_deg), np.radians(el_deg)
    f = norm(A(-np.sin(az) * np.cos(el), np.cos(az) * np.cos(el), -np.sin(el)))
    right = norm(np.cross(f, A(0, 0, 1)))
    up = np.cross(right, f)
    return f, right, up


def march(sc: Scene, f, right, up, target, half, size, steps=240):
    u = (np.arange(size) + 0.5) / size * 2 - 1
    uu, vv = np.meshgrid(u, -u)
    orig = (target + uu[..., None] * half * right + vv[..., None] * half * up - f * 6.0).reshape(-1, 3)
    t = np.zeros(len(orig))
    hit = np.zeros(len(orig), bool)
    alive = np.ones(len(orig), bool)
    for _ in range(steps):
        idx = np.where(alive)[0]
        if len(idx) == 0:
            break
        d = sc.sdf(orig[idx] + f * t[idx, None])
        t[idx] += d * 0.9
        h = d < 0.0012
        hit[idx[h]] = True
        alive[idx[h]] = False
        alive[idx[t[idx] > 12]] = False
    return orig, t, hit


def render(sc: Scene, size=256, margin_px=8, fit_body=False):
    """fit_body=True frames only the athlete (thumbnails); equipment may be cropped."""
    f, right, up = camera(sc.azimuth, sc.elevation)
    # 1) coarse pass to find what is actually visible, 2) fit it into the square
    pts = np.array(sc.bounds)
    a, b = pts @ right, pts @ up
    half0 = max(a.max() - a.min(), b.max() - b.min()) * 0.75
    tgt0 = ((a.max() + a.min()) / 2) * right + ((b.max() + b.min()) / 2) * up
    n0 = 128
    orig, t, hit = march(sc, f, right, up, tgt0, half0, n0)
    hp = (orig + f * t[:, None])[hit]
    if fit_body:
        groups = np.array([sc.parts[i].group for i in np.argmin(sc.distances(hp), -1)])
        hp = hp[groups == 'body']
    ha, hb = hp @ right, hp @ up
    (cx, cy), (rx, ry) = sc.shadow
    if not fit_body:
        # include the shadow footprint so it is never clipped
        ring = np.array([[cx + rx * np.cos(q), cy + ry * np.sin(q), 0.0] for q in np.linspace(0, 2 * np.pi, 32)])
        ha = np.concatenate([ha, ring @ right])
        hb = np.concatenate([hb, ring @ up])
    m = margin_px / size
    half = max(ha.max() - ha.min(), hb.max() - hb.min()) / 2 / (1 - 2 * m)
    target = ((ha.max() + ha.min()) / 2) * right + ((hb.max() + hb.min()) / 2) * up

    orig, t, hit = march(sc, f, right, up, target, half, size)
    hi = np.where(hit)[0]
    ph = orig[hi] + f * t[hi, None]
    e = 0.002
    ex, ey, ez = A(e, 0, 0), A(0, e, 0), A(0, 0, e)
    n = np.stack([sc.sdf(ph + ex) - sc.sdf(ph - ex), sc.sdf(ph + ey) - sc.sdf(ph - ey),
                  sc.sdf(ph + ez) - sc.sdf(ph - ez)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    mats = np.array([sc.parts[i].material for i in np.argmin(sc.distances(ph), -1)])

    # lighting: key from upper-left-front, soft fill, rim light so dark clothes read on dark UI
    L = norm(A(-0.55, -0.45, 0.70))
    F = norm(A(0.7, -0.3, 0.2))
    rim_dir = norm(A(0.6, 0.35, 0.45))
    facing = np.clip(-(n @ f), 0, 1)
    inten = (0.28 + 0.72 * np.clip(n @ L, 0, 1) + 0.25 * np.clip(n @ F, 0, 1)
             + 0.9 * (1 - facing) ** 2.2 * np.clip(n @ rim_dir + 0.25, 0, 1))
    band = np.clip((inten * 4.2).astype(int), 0, 4)

    img = np.zeros((size * size, 4), np.uint8)
    mat_img = np.full(size * size, '', dtype=object)
    for k, ramp in RAMP_RGB.items():
        sel = mats == k
        img[hi[sel], :3] = ramp[band[sel]]
        img[hi[sel], 3] = 255
        mat_img[hi[sel]] = k
    unknown = set(mats) - set(RAMP_RGB)
    if unknown:
        raise ValueError(f'missing colour ramps: {unknown}')
    img = img.reshape(size, size, 4)
    mat_img = mat_img.reshape(size, size)
    hit2 = hit.reshape(size, size)
    depth = np.where(hit2, t.reshape(size, size), np.inf)

    # selective outline: silhouette -> darkest ramp colour, depth edges -> second darkest
    out = img.copy()
    pad_hit = np.pad(hit2, 1)
    pad_depth = np.pad(depth, 1, constant_values=np.inf)
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        nb_hit = pad_hit[1 + dy:1 + dy + size, 1 + dx:1 + dx + size]
        nb_depth = pad_depth[1 + dy:1 + dy + size, 1 + dx:1 + dx + size]
        edge = hit2 & ~nb_hit
        with np.errstate(invalid="ignore"):
            inner = hit2 & nb_hit & (nb_depth - depth > 0.06)
        for k, ramp in RAMP_RGB.items():
            sel = mat_img == k
            out[edge & sel, :3] = ramp[0]
            out[inner & sel & ~edge, :3] = ramp[1]

    # soft ground shadow, projected exactly like the scene
    def to_px(p):
        return (((p - target) @ right / half + 1) / 2 * size, (1 - (p - target) @ up / half) / 2 * size)

    sh = Image.new('L', (size, size), 0)
    dr = ImageDraw.Draw(sh)
    for s, alpha in ((1.0, 26), (0.78, 44), (0.55, 62)):
        dr.polygon([to_px(A(cx + rx * s * np.cos(q), cy + ry * s * np.sin(q), 0.0))
                    for q in np.linspace(0, 2 * np.pi, 48)], fill=alpha)
    base = np.zeros((size, size, 4), np.uint8)
    base[..., 3] = np.array(sh)
    result = Image.fromarray(base, 'RGBA')
    result.alpha_composite(Image.fromarray(out, 'RGBA'))
    return result


# ---------------------------------------------------------------------------------------
# Equipment helpers (shared look across scenes)

def _wbox(c, h, r=0.005):
    c, h = np.asarray(c, float), np.asarray(h, float)
    return lambda p: sd_box_local(p - c, h, r)


def sd_torus_local(q, R, r):
    """Torus in the local x-z plane (axis = local y)."""
    a = np.sqrt(q[..., 0] ** 2 + q[..., 2] ** 2) - R
    return np.sqrt(a ** 2 + q[..., 1] ** 2) - r


def add_rack(sc: Scene, post_x=0.47, bar_z=2.22, bar=True, y=0.0):
    """Free-standing rack: two posts with feet, caps and (optionally) a bar."""
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    if bar:
        eq('bar', lambda p: sd_cone(p, A(-post_x, y, bar_z), A(post_x, y, bar_z), 0.017, 0.017), 'steel')
    for s in (-1, 1):
        eq(f'post{s}', _wbox((s * post_x, y, 1.14), (0.03, 0.03, 1.14)), 'frame')
        eq(f'foot{s}', _wbox((s * post_x, y + 0.05, 0.022), (0.035, 0.32, 0.022)), 'frame')
        eq(f'cap{s}', _wbox((s * post_x, y, 2.285), (0.038, 0.038, 0.01), 0.004), 'rubber')


def add_ring(sc: Scene, name, hand, anchor, ring_axis=A(1, 0, 0)):
    """Gymnastic ring gripped at `hand`, strap up to `anchor` on the rack bar."""
    up = norm(anchor - hand)
    R, r = 0.09, 0.014
    frame = Frame.make(hand + up * (R - 0.004), ring_axis - (ring_axis @ up) * up + 1e-6, up)
    # ring plane contains `up` and the frame's right axis; axis = frame forward
    sc.add(name + 'ring', lambda p: sd_torus_local(frame.local(p)[..., [0, 1, 2]], R, r), 'ringwood', 'rack')
    top = frame.world(0, 0, R + 0.01)
    sc.add(name + 'strap', lambda p: sd_cone(p, top, anchor, 0.012, 0.012), 'strap', 'rack')
    sc.add(name + 'buckle', lambda p: sd_cone(p, top + up * 0.18, top + up * 0.22, 0.016, 0.016), 'steel', 'rack')


def add_bench(sc: Scene, cy, half_len, top_z, cx=0.0, half_w=0.15):
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    eq('benchpad', _wbox((cx, cy, top_z - 0.03), (half_w, half_len, 0.03), 0.02), 'pad')
    eq('benchframe', _wbox((cx, cy, top_z - 0.075), (half_w - 0.02, half_len - 0.02, 0.015)), 'frame')
    for yy in (cy - half_len + 0.06, cy + half_len - 0.06):
        eq(f'benchleg{yy:.2f}', _wbox((cx, yy, (top_z - 0.09) / 2), (half_w - 0.04, 0.02, (top_z - 0.09) / 2)), 'frame')
        eq(f'benchfoot{yy:.2f}', _wbox((cx, yy, 0.012), (half_w, 0.035, 0.012)), 'frame')


def add_mat(sc: Scene, cy, half_len, half_w=0.34, thick=0.012):
    sc.add('mat', _wbox((0, cy, thick / 2), (half_w, half_len, thick / 2), 0.004), 'mat', 'rack')


def add_parallettes(sc: Scene, xs, y, height=0.14, half_len=0.2):
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    for i, x in enumerate(xs):
        eq(f'pbar{i}', lambda p, x=x: sd_cone(p, A(x, y - half_len, height), A(x, y + half_len, height), 0.016, 0.016), 'steel')
        for s in (-1, 1):
            a, b = A(x, y + s * (half_len - 0.02), height), A(x, y + s * (half_len + 0.05), 0.012)
            eq(f'pleg{i}{s}', lambda p, a=a, b=b: sd_cone(p, a, b, 0.014, 0.014), 'frame')
            eq(f'pfoot{i}{s}', _wbox((x, y + s * (half_len + 0.05), 0.012), (0.03, 0.04, 0.012), 0.004), 'rubber')


def add_ring_rig(sc: Scene, y0, y1, anchors_y, z=2.3):
    """Ring rig with the beam along y (side views stay unobstructed): posts at y0 and y1,
    a short cross-piece at every anchor y for the two straps."""
    eq = lambda n, f, m: sc.add(n, f, m, 'rack')  # noqa: E731
    eq('beam', _wbox((0, (y0 + y1) / 2, z), (0.03, (y1 - y0) / 2, 0.03)), 'frame')
    for i, yy in enumerate((y0, y1)):
        eq(f'post{i}', _wbox((0, yy, z / 2), (0.03, 0.03, z / 2)), 'frame')
        eq(f'foot{i}', _wbox((0, yy, 0.022), (0.32, 0.035, 0.022)), 'frame')
    for i, ay in enumerate(anchors_y):
        eq(f'cross{i}', _wbox((0, ay, z - 0.045), (0.22, 0.02, 0.015)), 'frame')
