"""Fit one adult hand to the Highlander rim and export a subdivision cage.

The source and MakeHuman CC0 credits are listed in ../reaction/README.md.
Only cockpit/hands/cage.json is loaded by the game. All lengths in mm.
"""
from pathlib import Path
from io import BytesIO
import argparse
import json
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "reaction"))
from actor import Actor
from bake import encode
from motion import hand_space, unit, ramp


# The thumb opposes the index on the inside wall. Each row tracks one
# chain of three joints from the knuckle through to the end of a digit.
# The 33 mm leather is centred on X=Z=0 before wrapping to the rim.
JOINTS = np.asarray([
    [[24, 8, 60], [8, 18, 44], [-14, 31, 32], [-22, 44, 5]],
    [[33, 31, 14], [23, 31, -18], [-3, 31, -29], [-24, 32, -10]],
    [[35, 10.7, 10], [17, 11, -26], [-10, 11, -28], [-29, 10, -6]],
    [[34, -10.6, 11], [18, -11, -24], [-8, -11, -27], [-27, -11, -7]],
    [[29, -30.5, 16], [22, -31, -12], [4, -31, -25], [-16, -31, -17]]
], dtype=float)


def material(actor, faces, index, count):
    path = 'skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png'
    pixels = np.asarray(Image.open(BytesIO(actor.pack.read(path))).convert("RGB"))
    uv = np.rint(actor.uv[faces[:, :, 1]] * (pixels.shape[0]-1)).astype(int)
    rgb = np.zeros((count, 3))
    np.add.at(rgb, index, pixels[-uv[:, :, 1]-1, uv[:, :, 0]])
    rgb /= np.bincount(index.ravel())[:, None]
    return np.clip((rgb-[183., 132., 109.])*1.07+[216., 155., 123.], 41, 249)


def bone(source, end, target, tip, dorsal=None, normal=None):
    """3-point alignment with a reflection from the left-hand source.

    Keeping finger roll separate from curl prevents a flip at the DIP as
    the nail passes under the wheel. The target Y axis follows the rim.
    """
    d, e = end-source, tip-target
    y, Y = unit(d), unit(e)
    if dorsal is None:
        dorsal = np.cross([1., 0., 0.], y)
        normal = np.cross(Y, [0., 1., 0.])
    x, X = unit(np.cross(y, dorsal)), unit(np.cross(normal, Y))
    z, Z = np.cross(x, y), np.cross(Y, X)
    mat = np.stack([x, y, z], axis=1) @ np.stack(
        [X*.973, Y*np.linalg.norm(e)/np.linalg.norm(d), Z*1.029])
    assert np.linalg.det(mat) < 0
    return lambda p: (p-source) @ mat + target


def palm(p):
    x, y, z = p.T
    # Align the skin under the existing watch band. Blend into a shallow
    # metacarpal arch, slightly pronated over the outside of the wheel.
    start = np.array([35., -28., 78.])
    front = unit(np.asarray([.126, -.513, .848]))
    outward = unit(np.array([1., 0., 0.])-front*front[0])
    along = np.cross(front, outward)
    cuff = np.column_stack([x+.08*y, y, z]) @ np.stack([along*1.08, -front, outward*1.04])
    hand = np.column_stack([
        .07*y + z*.98 - .0028*x**2,
        .921*x+.353*y+.16*z,
        .302*x-.69*y+.08*z
    ])
    return start+cuff+(hand-cuff)*ramp(5., 69., y)[:, None]


def fit(actor):
    local = hand_space(actor)
    raw = local(actor.v)*1000
    polygons = np.asarray(actor.faces)
    q = raw[polygons[:, :, 0]].mean(axis=1)
    keep = (q[:, 1]>-39) & (abs(q[:, 0])<118) & (abs(q[:, 2])<113)
    faces = polygons[keep]
    ids, index = np.unique(faces[:, :, 0], return_inverse=True)
    index = index.reshape((-1, 4))
    p = raw[ids]
    out = palm(p)
    palm_shape = out.copy()
    weights = np.zeros((len(ids), 5))
    for j in range(5):
        for k in range(3):
            name = f'finger{j+1}-{k+1}.L'
            a = local(actor.j[name])*1000
            b = local(actor.end[name])*1000
            c, d = JOINTS[j,k:k+2]
            if j == 0:
                # Nail normal on the thumb differs from the other digits.
                curve = bone(a, b, c, d, [.92, -.14, .34], [-.85, .58, .355])
            else:
                # Offset from rig axes to the centres of the finger pads.
                dz = [-6.7, -4.9, -2.8, .6]
                a[2] += dz[k]
                b[2] += dz[k+1]
                curve = bone(a, b, c, d)
            w = actor.weights[name][ids]
            weights[:,j] += w
            out += (curve(p)-palm_shape)*w[:,None]
    x,y,z = out.T
    # Shape the hypothenar pad behind the little finger and pull the
    # web toward the side of the rim in opposition to the index.
    heel = ramp(-11., -37., y)*ramp(19., 3., x)*ramp(12., 31., z)*ramp(74., 46., z)
    x += 13*heel
    y += 7*heel
    start = ramp(.0, .73, weights[:,0])
    x += 2.4*start*ramp(16., -16., x)
    web = ramp(17., 32., y) * ramp(52., 32., z) * ramp(-15., 6., z) * ramp(37., 18., x)
    z -= 5.7*web*ramp(9.,23.,z)
    x -= 5.4*web*ramp(5.,18.,x)
    # Thicken the thenar mound below the basal joint and sink
    # the thumb pad onto the leather at the forefinger.
    thenar = ramp(-17.,11.,y)*ramp(43.,20.,y)*ramp(25.,54.,z)*ramp(85.,51.,z)
    x -= 5.6*thenar*ramp(24.,9.,x)
    y -= 2.2*thenar
    thumb = ramp(6.,33.,y)*ramp(4.,18.,z)*ramp(55.,31.,z)*ramp(16.,-7.,x)
    x += 1.3*thumb
    y -= 1.3*thumb*ramp(-12.,4.,x)
    z -= 1.8*thumb*ramp(-15.,4.,x)
    y += .136*(y-33)*thumb
    y += 2.6*ramp(7., -13., x)*ramp(6., -12., z)*ramp(15., 27., y)
    # Close the spaces between adducted fingers. Round the transition
    # to the forearm and the edge below the outside knuckle.
    y *= 1-.112*ramp(20.,-5.,z)*(1-start)
    little = ramp(-18.,-46.,y)*ramp(3.,21.,z)*ramp(68.,33.,z)
    y += 11.5*little
    x += 6*little
    z += 4*little
    # Redistribute tension away from the long edges on the heel.
    w = ramp(-11.,-43.,y)*ramp(10.,19.,z)*ramp(75.,42.,z)
    edges = np.vstack([np.c_[index.ravel(), np.roll(index, k, axis=1).ravel()] for k in [-1,1]])
    ii, jj = edges.T
    counts = np.bincount(ii)[:,None]
    for _ in range(3):
        mean = np.zeros_like(out)
        np.add.at(mean, ii, out[jj])
        out += (mean/counts-out)*w[:,None]*.53
    radial = np.sqrt((172.3+x)**2-y*y)-172.3
    x += (radial-x)*ramp(79., 12., z)
    # Store physical colours at the same control points as the skin.
    rgb = material(actor, faces, index, len(p))
    # The reflection changes winding once. The left-hand copy is mirrored
    # by the three.js wrist transform at runtime.
    return dict(points=encode(np.rint(out*100), '<i2'),
                quads=encode(index[:,::-1], '<u2'),
                pigment=encode(rgb,'u1'), thumb=encode(np.rint(weights[:,0]*255),'u1'))


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('source')
    cli.add_argument('output',type=Path)
    args = cli.parse_args()
    data = fit(Actor(args.source))
    args.output.write_text(json.dumps(data,indent=1)+'\n')
