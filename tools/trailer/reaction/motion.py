"""Pose the new actor. All transformations are in 3D before projection."""
import numpy as np
from scipy.spatial.transform import Rotation


def unit(v):
    return v / np.linalg.norm(v)


def ramp(a, b, value):
    u = np.clip((value-a)/(b-a), 0, 1)
    return u*u*(3-2*u)


def aim(u, v):
    cross = np.cross(unit(u), unit(v))
    if np.linalg.norm(cross)<1e-9:
        return np.eye(3)
    angle = np.arctan2(np.linalg.norm(cross), np.dot(unit(u), unit(v)))
    return Rotation.from_rotvec(unit(cross) * angle).as_matrix()


def face_poses(a, xyz, part):
    # Each fitted accessory shares the same jaw pivot and lid positions.
    origin = np.array([0, .810, .047])
    base = xyz - origin
    x,y,z = base.T.copy()
    d = abs(x)
    brow = np.exp(-((d-.026)/.028)**2-((y-.018)/.013)**2)
    close = np.exp(-((d-.034)/.018)**4-((y+.002)/.014)**2)
    jaw = a.j['jaw']-origin
    open_delta = (base-jaw) @ Rotation.from_rotvec([.216,0,0]).as_matrix().T + jaw - base
    expression = np.zeros_like(base)
    rounded = np.zeros_like(base)
    blink = np.zeros_like(base)
    if part == 'face':
        # The neck sinks into the custom striped collar. The ear, forehead,
        # lips and jaw belong to a single sheet all the way around the head.
        # Keep the entire neck, including both sternomastoid tendons.
        # Fade to a hidden stump only below the cloth line. Real-time
        # skinning anchors this end to the shirt, independently of the jaw.
        # Meet the neck binding in its own plane rather than drawing the
        # clavicles towards the face. The back of the head stays round.
        phi = np.arctan2(x,z+.025)
        h = -.151-.017*np.cos(phi)-.007*np.maximum(0,np.cos(phi))**4
        into = ramp(h+.024,h-.003,y)
        radius = 1-.58*ramp(h-.002,h-.057,y)
        base[:,0] += (.068*np.sin(phi)*radius-x)*into
        base[:,2] += (.058*np.cos(phi)*radius-.025-z)*into
        # Compress the unseen hair under the crown of the fitted ball cap.
        base[:,1] -= .007*ramp(.053,.109,y)
        w = a.weights
        def both(id):
            return w[id+'.L']+w[id+'.R']
        lower = np.minimum(1, w['jaw']*1.22 + 1.37*w['oris01'] + both('oris07')*.58)
        upper = w['oris05'] + .75*both('oris03')
        open_delta *= lower[:,None]
        open_delta[:,1] += .0042*upper - .0021*lower
        open_delta[:,2] += .0014*upper
        open_delta[:,0] += x*.105 * np.maximum(upper,lower)
        # A tiny offset closes the neutral lip gap. Retract the corners
        # while speaking, then pucker slightly for the rounded vowels.
        base[:,1] += .0014*(lower-upper)
        lip = np.exp(-((y+.072)/.021)**2-(x/.031)**4)*ramp(.074,.096,z)
        rounded[:,0] = -.24*x*lip
        rounded[:,2] = .006*lip
        expression[:,1] -= .003*np.exp(-((d-.023)/.012)**2-((y+.074)/.016)**2)*ramp(.072,.09,z)
        expression[:,2] += .0015*upper
        lid_top = both('orbicularis03')
        lid_bottom = both('orbicularis04')
        base[:,1] += .0016*lid_top-.0015*lid_bottom
        blink[:,1] += -.0097*lid_top+.0055*lid_bottom
        blink[:,2] += .00098*lid_top+.0014*lid_bottom
        expression[:,1] += -.0005*lid_top+.0011*lid_bottom
        expression[:,1] += .0026*np.exp(-((d-.044)/.024)**2-((y+.021)/.010)**2)*ramp(.060,.084,z)
        expression[:,2] += .0014*close
        # Eye bags, slight asymmetry, older cheek and nasal contours.
        crease = np.exp(-((d-.034)/.020)**4-((y+.013)/.005)**2)*ramp(.05,.089,z)
        base[:,2] += .0013*crease
        base[:,1] += .00065*close*np.sign(x)
        base[:,0] += np.sign(x)*.0027*np.exp(-((y+.041)/.012)**2-((d-.012)/.012)**2)*ramp(.084,.11,z)
        base[:,0] += np.sign(x)*.0039*ramp(.025,.065,d)*np.exp(-((y+.067)/.042)**2)
    elif part == 'teeth':
        # The fitted gum strip is component 0. The next sixteen closed
        # islands are the lower teeth, followed by the upper row. Moving
        # by vertex height would stretch the incisors across the opening.
        assert len(xyz)==1852+32*63
        ids=np.arange(len(xyz))
        below=np.where(ids<1852,y<-.071,ids<1852+16*63)
        open_delta *= below[:,None]
        base[:,1] -= .0033
        base[:,2] += .0018
    elif part == 'brows':
        open_delta[:] = 0
        base[:,2] += .00083
        base[:,1] += (y-.016)*.15+.0015
    if part in ('face','brows'):
        frown = (1-ramp(.012,.047,d)) * ramp(.063,.091,z)
        move = np.ones_like(x) if part=='brows' else np.maximum(brow,.49*brow**.4) * ramp(.045,.08,z)
        expression[:,1] += (-.0003-.0034*frown) * move
        expression[:,0] -= .0042*np.sign(x)*move*frown*ramp(.002,.012,d)
        expression[:,2] += .002*move
    else:
        return [base, base+open_delta]
    # An asymmetrical brow lift on "kid" and "here". Use the same field
    # on the brow's fitted fibres so they follow the underlying forehead.
    lift = np.zeros_like(base)
    upper = ramp(.063,.085,z)*ramp(.003,.019,y)*(1-ramp(.027,.051,y))
    lift[:,1] = (.0057*np.exp(-((x-.029)/.026)**2)+.0023*np.exp(-((x+.024)/.026)**2))*upper
    lift[:,2] = np.abs(lift[:,1])*.11
    if part == 'brows':
        return [base,base+expression,base+lift]
    # E and I spread the lip corners, while the cheek and the edge of a
    # nostril rise under the nearer eye. Keep the teeth rigid behind them.
    spread = np.zeros_like(base)
    corner = np.exp(-((d-.021)/.014)**2-((y+.072)/.015)**2)*ramp(.061,.094,z)
    spread[:,0] = .0048*np.sign(x)*corner
    spread[:,1] = .0017*corner+.0013*lip
    spread[:,2] = -.0024*corner
    cheek = np.exp(-((x-.031)/.019)**2-((y+.042)/.029)**2)*ramp(.060,.077,z)
    lift[:,1] += .0037*cheek+.0017*corner
    lift[:,2] += .0013*cheek
    return [base,base+open_delta,base+expression,base+blink,base+rounded,base+lift,base+spread]


def hand_space(a):
    # +Z points out of the back of the LEFT hand, +X towards the thumb.
    wrist = a.j['wrist.L']
    y = unit(a.j['finger3-1.L']-wrist)
    z = unit(np.cross(a.j['finger2-1.L']-a.j['finger5-1.L'],y))
    basis = np.stack((unit(np.cross(y,z)), y,z),axis=1)
    local = lambda v: (v-wrist) @ basis
    return local


def arm_pose(a, unroll):
    """Aim each phalanx at its anatomical joint and ease the middle finger
    through its arc. Phalanges flex in sequence. The other digits stay curled.
    """
    local = hand_space(a)
    v = local(a.v)
    m = a.weights
    rest = np.copy(v)
    # Bind the elbow at the origin and the wrist exactly on +Y. Keep
    # +X in the hinge plane, towards the upper arm in the rest pose.
    elbow = local(a.j['lowerarm01.L'])
    shoulder = local(a.j['upperarm01.L'])
    up = unit(-elbow)
    back = unit(np.cross(shoulder-elbow,up))
    align = np.stack([np.cross(up,back), up, back])
    fixed = (v-elbow)@align.T - [0,np.linalg.norm(elbow),0]
    rest += (fixed-v)*ramp(.003,-.055,v[:,1,None])
    out = np.zeros_like(rest)
    mass = np.zeros(len(v))
    for finger in range(1,6):
        start = 'finger%d-1.L' % finger
        pos = local(a.j[start])
        if finger == 1:
            bends = [0,0,0]
            # The thumb pad rests across the bent index. Roll it out a
            # little while the long finger travels through the palm.
            free = np.sin(np.pi*unroll)**2
            thumb = [(.018,.02,-.018),(-.00325+.008*free,.025,-.029),
                     (-.028,.005,-.003-.006*free)]
        else:
            bends = {2:[61,151,207],3:[73,160,209],4:[72,158,209],5:[78,167,215]}[finger]
            side = {2:[-.065,-.06,.038],3:[-.04,-.06,.034],4:[-.028,.04,.093],5:[.02,.11,.15]}[finger]
            if finger == 3:
                bends = [(1-u)*a0+u*a1 for u,a0,a1 in zip(
                    [ramp(0,.75,unroll),ramp(.12,.91,unroll),ramp(.26,1,unroll)],
                    bends,[2,-5,3])]
        for k in range(3):
            bone = 'finger%d-%d.L' % (finger,k+1)
            q = local(a.j[bone])
            delta = local(a.end[bone])-q
            theta = np.deg2rad(bends[k])
            direction = unit(thumb[k] if finger==1 else [side[k],np.cos(theta),-np.sin(theta)])
            # Preserve the local roll through the PIP and DIP even when the
            # direction passes 180 degrees. Re-aiming with a shortest arc
            # alone twists the last knuckle inside out.
            if finger==1:
                rot = aim(delta,direction)
            else:
                hinge = Rotation.from_rotvec([-theta,0,0]).as_matrix()
                u = np.array([0.,1.,0.])
                rot = aim(hinge@u,direction) @ hinge @ aim(delta,u)
            weight = m[bone]
            idx = weight>0
            out[idx] += ((v[idx]-q) @ rot.T + pos)*weight[idx,None]
            mass += weight
            pos = pos+direction*np.linalg.norm(delta)
    out += rest*(1-mass[:,None])
    # The live performance supplies the actual elbow bend and wrist roll.
    # Tuck the hidden end into the sleeve along the measured bone axis.
    out[:,1] += np.linalg.norm(elbow)
    axis = align@unit(shoulder-elbow)
    height = out@axis
    # Soft compression where the ribbing bears on the upper arm.
    tuck = .075*ramp(.053,.086,height)+.65*ramp(.112,.158,height)
    tuck *= ramp(.026,-.007,out[:,1])
    out += (height[:,None]*axis-out)*tuck[:,None]
    return out
