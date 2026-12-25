"""Bake only the visible driver meshes and their fitted material samples.

Run python bake.py SOURCE actor.bd. Source contains the MakeHuman pack and
the mesh, shape data and skinning weights listed in this directory's README.
"""
import argparse, base64, gzip, json
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter
from actor import Actor
from motion import arm_pose, face_poses, hand_space, unit
from jersey import shirt

def encode(a, dtype):
    return base64.b64encode(np.ascontiguousarray(a, dtype=dtype).tobytes()).decode('ascii')


def subdivide(xyz, faces, sharp=False):
    """One Catmull-Clark step. Handle UV seams in a separate topology pass."""
    nv, nf = len(xyz), len(faces)
    pairs = np.stack((faces,np.roll(faces,-1,axis=1)),axis=2).reshape((-1,2))
    edges,inv,nadj = np.unique(np.sort(pairs,axis=1), axis=0, return_counts=True, return_inverse=True)
    inv = inv.reshape(nf,4)
    centers = xyz[faces].mean(axis=1)
    mids = xyz[edges].mean(axis=1)
    if not sharp:
        around_faces = np.zeros_like(xyz)
        around_edges = np.zeros_like(xyz)
        np.add.at(around_faces, faces, centers[:,None,:])
        np.add.at(around_edges, edges, mids[:,None,:])
        n = np.maximum(1,np.bincount(faces.ravel(),minlength=nv))[:,None]
        smooth = ((around_faces + 2*around_edges)/n+(n-3)*xyz)/n
        around = np.zeros_like(mids)
        np.add.at(around,inv,centers[:,None,:])
        seam = nadj!=2
        smooth[edges[seam]] = xyz[edges[seam]]
        mids[~seam] = mids[~seam]*.5+around[~seam]*.25
    else:
        smooth = xyz
    corners = np.stack([faces,inv+nv,np.broadcast_to((np.arange(nf)+nv+len(edges))[:,None],faces.shape),
                        np.roll(inv,1,axis=1)+nv],axis=2)
    return np.concatenate([smooth,mids,centers]),corners.reshape(-1,4)


def packet(poses, uv, faces, channels, smooth=True):
    # Merge every coordinate before computing normals, keep UV duplicates
    # for sampling only. One index is shared across all expression targets.
    f=np.array(faces)
    vs,idx=np.unique(f[:,:,0],return_inverse=True)
    ts,tidx=np.unique(f[:,:,1],return_inverse=True)
    xyz,uv=np.hstack(poses)[vs],uv[ts]
    idx,tidx=idx.reshape((-1,4)),tidx.reshape((-1,4))
    if smooth:
        xyz,idx=subdivide(xyz,idx)
        uv,tidx=subdivide(uv,tidx,sharp=True)
    if not np.isfinite(xyz).all() or abs(xyz).max()>.654:
        raise ValueError('Bad vertex in '+str(channels))
    assert max(len(uv),len(xyz))<65536
    quantized=np.rint((xyz[:,0:3])*50000)
    data=dict(p=encode(quantized,'<i2'),uv=encode(np.rint(uv.clip(0,1)*65535),'<u2'),
              f=encode(idx,'<u2'),t=encode(tidx,'<u2'),targets={})
    for i,label in enumerate(channels,1):
        delta=np.rint((xyz[:,3*i:3*i+3]-xyz[:,:3])*100000)
        assert abs(delta).max()<32768
        used=np.where(np.any(delta!=0,axis=1))[0]
        data['targets'][label]=[encode(used,'<u2'),encode(delta[used],'<i2')]
    return data,uv[tidx]


def texture(a, path, tiles, *, detail=1):
    # UV page. Include only texels on the visible geometry, with an
    # eight-pixel padding around the atlas islands for filtered lookup.
    im=Image.open(BytesIO(a.pack.read(path))).convert('RGBA')
    size=im.width//detail
    assert im.width==im.height
    if detail!=1:
        im=im.resize((size,size),Image.Resampling.LANCZOS)
    pix=np.asarray(im)
    cover=np.zeros((size,size),np.uint8)
    coords=(np.concatenate(tiles,axis=0)*size).astype(int)
    for (x,y),(u,v) in zip(coords.min(1),coords.max(1)):
        cover[max(0,size-1-v):size-y,max(0,x):u+1]=255
    valid=maximum_filter(cover,17)>0
    rgba=np.where(valid[:,:,None],pix,0)
    return {'size':size,'rgba':encode(rgba[::-1],'u1')}


def build(src):
    a=Actor(src)
    tables={}
    pages={}
    def mesh(part,poses,uv,faces,targets,material,smooth=True):
        data,tiles=packet(poses,uv,faces,targets,smooth)
        tables[part]=dict(data,material=material)
        pages.setdefault(material,[]).append(tiles)
    body=np.array(a.faces)
    head=a.v[body[:,:,0]].mean(1)
    face=(head[:,1]>.573)&(abs(head[:,0])<.141)
    mesh('face',face_poses(a,a.v,'face'),a.uv,body[face],['open','frown','blink','round','lift','spread'],'skin')
    arm=hand_space(a)(a.v)
    sleeve=arm[body[:,:,0]].mean(1)
    center=a.j['lowerarm01.L']
    shoulder=a.j['upperarm01.L']
    along=(a.v[body[:,:,0]].mean(1)-center)@(shoulder-center)/np.linalg.norm(shoulder-center)
    # Keep enough triceps inside the hem for the forward, foreshortened
    # pose. The camera can see an inch into the open end of the sleeve.
    show=(sleeve[:,1]>-.434)&(sleeve[:,0]<.206)&(sleeve[:,0]>-.072)&(abs(sleeve[:,2])<.095)&(along<.162)
    mesh('arm',[arm_pose(a,t) for t in (1,.0,.34,.67)],a.uv,body[show],['curl','bend','release'],'skin')
    for name,part,channels in [('teeth/teeth_base','teeth',['open']),('eyebrows/eyebrow002','brows',['frown','lift'])]:
        xyz,uv,faces=a.accessory(name)
        if part=='teeth':
            faces=[f for f in faces if f[0][0]>=1852]
        mesh(part,face_poses(a,xyz,part),uv,faces,channels,part)
    xyz,uv,faces=a.accessory('eyes/high-poly')
    for side in ['L','R']:
        e=a.j['eye.'+side]
        keep=[f for f in faces if xyz[f[0][0],0]*e[0]>0]
        mesh('eye'+side,[xyz-e],uv,keep,[],'eyes',False)
    materials={}
    for key,path,reduction in [
        ('skin','skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png',1),
        ('eyes','eyes/materials/grey_eye.png',2),
        ('brows','eyebrows/eyebrow002/eyebrow002.png',1),
        ('teeth','teeth/teeth_base/teeth.png',4)]:
        materials[key]=texture(a,path,pages[key],detail=reduction)
    wrist=a.j['wrist.L']-center
    joints=dict(bend=float(np.arcsin(unit(shoulder-center)@unit(wrist))),
                wrist=float(np.linalg.norm(wrist)))
    return dict(edition=3,meshes=tables,pages=materials,jersey=shirt(a,subdivide,encode),arm=joints)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('src',type=Path)
    cli.add_argument('out',type=Path)
    args=cli.parse_args()
    result=build(args.src)
    out=gzip.compress(json.dumps(result,separators=(',',':')).encode(),compresslevel=6,mtime=0)
    args.out.write_bytes(out)
    print('Actor surface',len(out),'bytes')
