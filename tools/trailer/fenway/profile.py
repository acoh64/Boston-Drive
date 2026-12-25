"""Fit the fictional player's profile under his ear guard.

Uses the local CC0 MakeHuman inputs documented in ../reaction/README.md.
The game and the trailer renderer do not need the source pack at runtime.
"""
import argparse
from io import BytesIO
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "reaction"))
from actor import Actor
from bake import encode
from motion import ramp


def build(src):
    player = Actor(src)
    xyz = player.v - [0., .810, .047]
    f = np.asarray(player.faces)
    y = xyz[f[:, :, 0], 1].mean(axis=1)
    f = f[(y > -.172) & (y < .049)]
    vs, index = np.unique(f[:, :, 0], return_inverse=True)
    index = index.reshape((-1, 4))
    p = xyz[vs] * [1.065, 1.046, 1.012]
    x, y, z = p.T.copy()

    # Pick up the actor's complexion at the base topology. This take
    # never gets close enough for a full resolution cinema skin texture.
    pack = 'skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png'
    texels = np.asarray(Image.open(BytesIO(player.pack.read(pack))).convert("RGB"))
    uv = np.rint(player.uv[f[:, :, 1]] * (texels.shape[0]-1)).astype(int)
    samples = texels[-uv[:, :, 1]-1, uv[:, :, 0]]
    rgb = np.zeros_like(p)
    np.add.at(rgb, index, samples)
    rgb /= np.bincount(index.ravel())[:, None]
    # A strong chin and a short dark beard, with sun under the brim
    # blocked from the temples and a little eye black on each cheek.
    jaw = ramp(-.03, -.092, y)
    p[:, 0] *= 1.+.105*jaw
    p[:, 2] += .004*jaw
    hair = ramp(-.005, -.036, z) * ramp(-.091, -.05, y)
    beard = ramp(-.049, -.076, y) * ramp(-.13, -.103, y)
    mouth = np.exp(-((y+.069)/.013)**2-(x/.031)**4) * ramp(.081, .10, z)
    beard *= (1.-mouth) * ramp(-.012, .041, z)
    patch = np.exp(-((np.abs(x)-.039)/.022)**4-((y+.022)/.007)**4)*ramp(.076,.091,z)
    rgb *= (.9-.401*beard-.62*patch-.141*ramp(-.022,.021,y))[:, None]
    rgb *= [.987, .948, .889]
    rgb = rgb*(1.-hair[:, None])+hair[:, None]*[47, 35, 29]
    return dict(position=encode(np.rint(1e5*p), '<i2'), color=encode(np.clip(rgb,0,255), 'u1'),
                faces=encode(index, '<u2'))


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('source')
    result = build(cli.parse_args().source)
    Path(__file__).with_name('profile.json').write_text(json.dumps(result, indent=1)+'\n')
