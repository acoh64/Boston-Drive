"""Read the CC0 MakeHuman system mesh, rig, deltas and fitted accessories.

Only the dressed upper body used in the cinema reverse angle is baked.
All lengths below are metres, Y up, +X stage left, front along +Z.
"""
from io import StringIO
import gzip
from pathlib import Path
from zipfile import ZipFile
import json
import numpy as np


def obj(lines, *, group=None):
    xyz, uv, faces = [], [], []
    enabled = group is None
    for line in lines:
        if line.startswith("v "):
            xyz.append(line.split()[1:4])
        elif line.startswith("vt "):
            uv.append(line.split()[1:3])
        elif line.startswith("g "):
            enabled = group is None or group in line.strip().split()[1:]
        elif line.startswith("f ") and enabled:
            f = [[int(v)-1 for v in p.split("/")[:2]] for p in line.split()[1:]]
            faces.append(f)
    return np.asarray(xyz, float), np.asarray(uv, float), faces


class Actor:
    def __init__(self, source):
        self.src = Path(source)
        self.pack = ZipFile(self.src / "system.zip")
        base = self.src / "base.obj"
        with base.open() as f:
            neutral, self.uv, self.faces = obj(f, group="body")
        self.groups = json.loads((self.src / "basemesh_vertex_groups.json").read_text())
        self.rig = json.loads((self.src / "rig.default.json").read_text())
        raw = json.loads((self.src / "weights.default.json").read_text())["weights"]
        self.weights = {}
        for name, entries in raw.items():
            w = np.zeros(len(neutral))
            if entries:
                ii, ww = np.array(entries).T
                w[ii.astype(int)] = ww
            self.weights[name] = w
        v = neutral.copy()
        # Build an adult with a full jaw and shoulders.
        def shape(name, amount):
            raw = gzip.decompress((self.src / (name + ".target.gz")).read_bytes())
            if not raw.strip():
                return
            target = np.loadtxt(raw.splitlines())
            v[target[:, 0].astype(int)] += amount * target[:, 1:]
        for era, alpha in [("young", .68), ("old", .32)]:
            shape("caucasian-male-" + era, alpha)
            for mass, beta in [("max", .31), ("average", .69)]:
                for build, gamma in [("max", .34), ("average", .66)]:
                    shape(f"universal-male-{era}-{build}muscle-{mass}weight", alpha*beta*gamma)
        self.v = v / 10
        self.j = {name: self.point(bone["head"]) for name,bone in self.rig.items()}
        self.end = {name: self.point(bone["tail"]) for name,bone in self.rig.items()}

    def point(self, d):
        if "cube_name" in d:
            return self.v[self.indices(d["cube_name"])].mean(0)
        if "vertex_index" in d:
            return self.v[d["vertex_index"]]
        return self.v[d["vertex_indices"]].mean(0)

    def indices(self, group):
        return np.concatenate([np.arange(a,b+1) for a,b in self.groups[group]])

    def accessory(self, name):
        path = name + "/" + name.split("/")[-1]
        scale = np.ones(3)
        rows = []
        reading = False
        for line in self.pack.read(path + ".mhclo").decode().splitlines():
            row = line.split()
            if not row or row[0].startswith("#"):
                continue
            if row[0].endswith("_scale"):
                axis = "xyz".index(row[0][0])
                a, b = self.v[int(row[1]),axis], self.v[int(row[2]),axis]
                scale[axis] = abs(a-b)/float(row[3])
            if row[0] == "verts":
                reading = True
            elif reading:
                if not row[0].isdigit():
                    break
                rows.append(row if len(row)>1 else [row[0]]*3+[1,0,0,0,0,0])
        mapping = np.array(rows, float)
        xyz = (self.v[mapping[:,:3].astype(int)] * mapping[:,3:6,None]).sum(1) + mapping[:,6:] * scale
        ref, uv, faces = obj(StringIO(self.pack.read(path+".obj").decode()))
        assert len(xyz) == len(ref), name
        return xyz, uv, faces
