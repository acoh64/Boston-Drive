"""Fit a single connected short-sleeved shirt to a seated adult.

The helper mesh shares body vertex weights with the MakeHuman skeleton.
Fit to the clavicles, rotate the sleeve with the humerus, then drape it
against the weatherstrip. Both end poses have the same seam loops.
"""
from collections import Counter, defaultdict
import numpy as np
from actor import obj
from motion import aim, ramp, unit

# Driver's seat in metres, +X towards the passenger.
PIVOT = np.array([-.650, 1.050, -.130])
SEAM = .162
NECK = np.array([0, .659, .022])


def shoulder_lift(lean):
    return .081 + .006*lean


def seat(a, lean):
    """One shared set of joint centres for both cloth and skin.

    Move the chest with the pelvis still in the seat, shrug slightly and
    rotate the left shoulder over the open window. The loose part of the
    sleeve rests on the seal, with the point of the elbow just outside it.
    """
    collar = np.array([-.617-.054*lean,1.049-.001*lean,-.124-.047*lean])
    yaw = .208+.155*lean
    c,s = np.cos(yaw),np.sin(yaw)
    R = np.array([[-c,0,-s],[0,1,0],[s,0,-c]])
    def shoulder(side):
        extra = [0,shoulder_lift(lean),-.017] if side=='L' else [0,.048,-.029]
        return collar + R@(a.j['upperarm01.'+side]-NECK) + extra
    near,far = shoulder('L'),shoulder('R')
    # Rest on the underside of the upper arm. The elbow hangs just out
    # past the door skin, in front of the shoulder. Measure the humerus
    # from the actor to keep it the same length as he leans forward.
    humerus = np.linalg.norm(a.j['lowerarm01.L']-a.j['upperarm01.L'])
    elbow = near+humerus*unit([-.212,-.066-.018*lean,-.075-.028*lean])
    return dict(collar=collar.tolist(),yaw=yaw,near=near.tolist(),far=far.tolist(),
                elbow=elbow.tolist(),steer=[-.30,.85,-.34])


def loops(faces):
    edges = Counter(tuple(sorted((p,q))) for f in faces for p,q in zip(f, np.roll(f,-1)))
    out = defaultdict(set)
    for (p,q),n in edges.items():
        if n == 1:
            out[p].add(q)
            out[q].add(p)
    assert all(len(lst) == 2 for lst in out.values())
    while out:
        i = next(iter(out))
        seq = []
        while i is not None:
            seq.append(i)
            i = next((p for p in out.pop(i) if p in out), None)
        yield np.array(seq)


def cut(a):
    with (a.src/'base.obj').open() as f:
        _,_,t = obj(f, group='helper-tights')
    q = np.array(t)[:,:,0]
    p = a.v[q].mean(1)
    x,y,z = p.T
    arm = a.j['upperarm01.L']
    along = unit(a.j['lowerarm01.L']-arm)
    cuff = (np.column_stack((abs(x),y,z))-arm)@along
    use = ((abs(x)<.2)|(cuff<SEAM)) & (y>.255) & ((y+.415*(z-.026)<.672)|(abs(x)>.115))
    ids, f = np.unique(q[use], return_inverse=True)
    f = f.reshape(-1,4)
    v = a.v[ids].copy()
    # Smooth and shape the neck slot. Bedding the ring a few millimetres
    # inside the neckline stops the collar floating away with the head.
    boundaries = list(loops(f))
    neck, left, right, bottom = sorted(boundaries, key=lambda b:-v[b,1].mean())
    assert len(neck)==32 and len(left)==len(right)==12
    for _ in range(4):
        v[neck] = (.50*v[neck]+.25*np.roll(v[neck],1,axis=0)+.25*np.roll(v[neck],-1,axis=0))
    phi = np.arctan2(v[neck,0], v[neck,2]-.022)
    v[neck] = np.stack((.067*np.sin(phi),.659-.017*np.cos(phi)-.007*np.maximum(0,np.cos(phi))**4,
                        .022+.057*np.cos(phi)), axis=-1)
    # Smooth geodesic distance to the nearest open end for the ribbing.
    from scipy.sparse import csr_matrix
    from scipy.sparse.csgraph import dijkstra
    i,j = f.flatten(),np.roll(f,1,axis=1).flatten()
    ij = np.unique(np.stack([i,j],axis=-1),axis=0)
    g = csr_matrix((np.linalg.norm(v[ij[:,0]]-v[ij[:,1]],axis=1),ij.T),shape=(len(v),len(v)))
    dist = dijkstra(g,directed=False,indices=neck,min_only=True)
    assert np.isfinite(dist).all()
    return ids, f, v, dist


def pose(a, q, armweight, joints, lean):
    # A lift at the near shoulder and a slight twist towards the driver of
    # the Highlander. The seat, the hand on the wheel and the sill stay put.
    collar = joints['collar']
    yaw = joints['yaw']
    c,s = np.cos(yaw),np.sin(yaw)
    R = np.array([[-c,0,-s],[0,1,0],[s,0,-c]])
    x,y,z = q.T
    body = (q-NECK)@R.T+collar
    waist = ramp(.66,.205,y)
    body[:,0] += (.131+.105*lean)*waist
    body[:,2] += (.037+.074*lean)*waist
    shoulders = ramp(.064,.187,abs(x))*ramp(.24,.543,y)
    body[:,1] += np.where(x>0,shoulder_lift(lean),.048)*shoulders
    body[:,2] += np.where(x>0,-.017,-.029)*shoulders
    sleeve = np.zeros_like(q)
    length = np.zeros(len(q))
    for near,label,anchor,point in [(1,'L',joints['near'],joints['elbow']),
                                    (-1,'R',joints['far'],joints['steer'])]:
        side = near*x>0
        pivot = a.j['upperarm01.'+label]
        humerus = a.j['lowerarm01.'+label]-pivot
        along = unit(humerus)
        rest = q[side]-pivot
        delta = np.array(point)-anchor
        length[side] = rest@along
        # Pose the long axis first. Distribute twist equally to the two ends.
        axis = R@along
        rot = aim(axis,delta)@R
        sleeve[side] = anchor+rest@rot.T
        sleeve[side] += np.outer((np.linalg.norm(delta)/np.linalg.norm(humerus)-1)*length[side], unit(delta))
    blend = np.maximum(armweight, ramp(.206,.262,abs(x)))
    blend *= ramp(.065,.143,abs(x))
    cloth = body + (sleeve-body)*blend[:,None]
    # The window of the sedan is open above y=.986. Keep the underside
    # of the near sleeve supported by the door rather than slicing it away.
    sill = ramp(-.773,-.825,cloth[:,0]) * ramp(.747,.915,cloth[:,1])
    sill *= ramp(-.957,-.869,cloth[:,0])
    cloth[:,1] += .005*np.logaddexp(0,(.989-cloth[:,1])/.005)*sill
    inside = (1-ramp(.924,1.002,cloth[:,1]))*ramp(-.623,-.790,cloth[:,0])
    cloth[:,0] += .013*np.logaddexp(0,(-.782-cloth[:,0])/.013)*inside*(1-armweight)
    return cloth-PIVOT


def shirt(a, subdivide, encode):
    ids, f, q, neck = cut(a)
    weight = sum(a.weights[n][ids] for n in a.weights if n.startswith(('upperarm','lowerarm')))
    x,y,z = q.T
    # Physical ease across the chest and both sleeves. Let the knit
    # gather along the shoulder and taper as it reaches the ribbing.
    pos = q.copy()
    arm = a.j['upperarm01.L']
    along = unit(a.j['lowerarm01.L']-arm)
    offsets = np.column_stack((abs(x),y,z))-arm
    sleeve = offsets@along
    rad = offsets-np.outer(sleeve,along)
    rad /= np.maximum(.011,np.linalg.norm(rad,axis=1))[:,None]
    rad[:,0] *= np.sign(x)
    ax = np.arctan2(x,z-.02)
    bulk = ramp(0,.069,neck)*(.016+.01*ramp(.50,.32,y))
    pos += np.column_stack((np.sin(ax),np.zeros_like(x),np.cos(ax)))*(bulk*(1-weight))[:,None]
    pos += ((.014-.010*ramp(.086,.159,sleeve))*weight)[:,None]*rad
    # Interpolate the rest space too, keeping the embroidered details fixed
    # to the surface when he speaks. Two subdivisions round the clavicles.
    joints = [seat(a,u) for u in (0,1)]
    drape = [pose(a,pos,weight,j,u) for u,j in enumerate(joints)]
    data = np.column_stack((q,neck,weight,sleeve,*drape))
    for _ in range(2):
        data,f = subdivide(data,f)
    assert len(data)<65536
    # Folds radiate from the elbow seam, narrower at the binding. Small
    # vertical ripples follow the weight of the material over the chest.
    x,y,z,n,w,t = data[:,:6].T
    theta = np.arctan2(x,z-.019)
    phi = np.arctan2(z-.018,abs(x)+.89*y-.697)
    fold = (.0023*np.sin(21*theta+22*y)+.002*np.cos(31*theta-19*y)
            +.0013*np.sin(169*y+11*theta))*(1-w)
    fold += w*(.0019*np.sin(t*189+4*phi)+.0025*np.sin(phi*7+t*12)+.0017*np.cos(phi*11+t*27))
    fold *= ramp(.013,.045,n)*(.59+.35*ramp(.111,.158,t))
    fold += np.exp(-((n-.016)/.003)**2)*.0015
    edge = np.abs(t-.152)
    fold += .0025*np.exp(-(edge/.004)**2)*w
    for j in (6,9):
        xy = data[:,j:j+3]
        flat = xy[f]
        norms = np.cross(flat[:,2]-flat[:,0],flat[:,3]-flat[:,1])
        N = np.zeros_like(xy)
        np.add.at(N,f,norms[:,None])
        xy += N/np.maximum(1e-8,np.linalg.norm(N,axis=1))[:,None]*fold[:,None]
    # Fit the ribbed binding after draping the loose sleeve. The oval
    # section rotates with the biceps as the driver's elbow comes up.
    # Keep a few millimetres of clearance for the skin, even in a fold.
    cuff = (x>.22) & (t>.100)
    for j, seated in zip((6,9), joints):
        xy = data[cuff,j:j+3]
        axis = unit(np.subtract(seated['near'],seated['elbow']))
        across = unit(np.cross(axis,[0,1,0]))
        high = np.cross(across,axis)
        pos = xy+PIVOT-seated['elbow']
        radius = pos-np.outer(pos@axis,axis)
        width = np.linalg.norm(radius,axis=1)
        angle = np.arctan2(radius@across,radius@high)
        if j==6:
            fit = .048+.008*np.cos(angle-2.22)**2
        else:
            fit = .047+.009*np.cos(angle-.28)**2-.0012*np.cos(angle)-.001*np.sin(angle)
        fit += .0011*np.sin(angle*8+1.4)+.0009*np.cos(angle*13+1.2)
        tight = ramp(.102,.147,t[cuff])*(fit-width+.44*fold[cuff])/width
        data[cuff,j:j+3] = xy+radius*tight[:,None]
    data[:,1] -= .50
    data[:,4] *= .5
    assert abs(data).max()<.76
    return dict(f=encode(f,'<u2'),vertices=encode(np.rint(data*40000),'<i2'),
                pivot=PIVOT.tolist(),joints=joints)
