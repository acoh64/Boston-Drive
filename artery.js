import {course} from './course.js'
import {clamp} from './roads.js'
import {arteryLines as O} from './arteryLines.js'

const {min,hypot}=Math
export const halfRoad=7.93,halfSlip=2.68,forkCenter=halfRoad+halfSlip
function ease(k){
 const t=clamp(k,0,1)
 return t*t*(3-2*t)
}
function xy(p){return [p.x,p.z]}
function rounded(line,r=14){
 const base=course(line),p=[]
 const n=Math.ceil(base.length/6)
 for(let j=0;j<=n;j++){
  const d=j*base.length/n
  const m=base.sample(d),a=base.sample(d-r),b=base.sample(d+r)
  const t=.24*ease(min(d,base.length-d)/21)
  p.push([m.x+(a.x+b.x-2*m.x)*t,m.z+(a.z+b.z-2*m.z)*t])
 }
 p[0]=line[0];p[n]=line.at(-1)
 return p
}

// Preserve the road IDs used by other landmarks. Pull the model portal
// back where an overlying intersection would otherwise cut the roof.
export function centralArtery(data){
 const roads=data.roads
 function splice(i,d,entry=false){
  const r=roads[i],t=course(r.p),s=entry?t.length-d:d
  const a=xy(t.sample(s))
  r.p=entry?[...t.points.filter(p=>p.d<s-.2).map(xy),a]:[a,...t.points.filter(p=>p.d>s+.2).map(xy)]
  return a
 }
 function add(p,section,n,w,link){
  const r={p,artery:section,subway:true,o:1,t:'motorway',n,w}
  if(link)r.connect=link
  roads.push(r)
  return r
 }
 const nb=add(rounded([splice(12809,11,true),...O.north.slice(0,-1),roads[9918].p[0]]),'north','O’Neill Tunnel · I-93 N',halfRoad*2)
 const sb=add(rounded([roads[9923].p.at(-1),...O.south.slice(1,-1),splice(10904,9)]),'south','O’Neill Tunnel · I-93 S',halfRoad*2)
 function exit(r,section,station,title,after){
  const t=course(r.p),d=t.points.find(k=>k.d>=station).d
  const at=(s,x)=>xy(t.sample(d+s,x,9))
  const a=at(0,forkCenter)
  const ramp=rounded([a,at(13,forkCenter+.39),...after(at,d,t)],9)
  // The outer lane is the graph edge from the open throat through the
  // painted chevrons. Its first real segment is at the concrete divider.
  const node=t.points.find(k=>k.d>=d-96)
  return add(ramp,section,title,halfSlip*2,{parent:r,d,at:xy(node)})
 }
 exit(nb,'n17',1324,'Exit 17 · Government Center',at=>[at(52,12.22),at(86,14.52),...O.n17.slice(1,-1),roads[11948].p[0]])
 exit(nb,'n18',2162,'Exit 18 · Storrow Drive',at=>[at(34,12.7),...O.n18.slice(3,-1),O.n18.at(-1),splice(9483,17)])
 exit(sb,'s17',305,'Exit 17 · Government Center',at=>[at(54,15.42),...O.s17.slice(1),splice(11840,7)])
 exit(sb,'s16B',1284,'Exit 16B · Purchase Street',at=>[
  ...[12.62,17,22,26,28,28,28,25,22,19,17,17].map((x,i)=>at((i+1)*35,x)),O.s16B.at(-1),splice(12334,13)
 ])
 exit(sb,'s16A',1519,'Exit 16A · Mass Pike',at=>[
  at(54,12.68),at(94,13.62),at(156,13.34),at(280,12.844),at(374,12.84),
  at(444,13.26),...O.s16A.slice(15),[1212,579],[1204.8,595.2],splice(10398,84)
 ])
}

export function planArtery(g){
 const net=g.artery={}
 for(const t of g.tubes){
  const id=t.road.artery
  if(!id)continue
  net[id]=t
  t.name=t.road.n
  t.id=id
  t.exits=[]
  t.track=course(t.road.p)
  const link=t.road.connect
  const L=t.length
  t.w=t.road.w/2
  if(link){
   const m=t.main=net[link.parent.artery]
   t.fork=link.d
   t.nose=m.track.sample(link.d,0,9)
   t.level=d=>{
    const y=m.level(link.d+d)
    // Lift the Government Center slip over the southbound main line.
    const rise=id==='s17'?10:id==='n18'?6:3
    return y+(rise+m.level(link.d)-y)*ease((d-15)/(L-39))
   }
   m.exits.push(t)
  }else{
   t.level=d=>-86-13*Math.sin(Math.PI*clamp(d/L,0,1))**2
  }
  t.edge=d=>{
   for(const ramp of t.exits){
    const delta=ramp.fork-d
    if(delta>=-.001&&delta<193)return halfRoad+2*halfSlip*ease((193-delta)/116)
   }
   return t.w
  }
  t.fits=(h,x,z,margin)=>{
   if(!h)return false
   const d=h.s.offset+h.t
   if(margin<0)for(const ramp of t.exits){
    if(d<ramp.fork-11||d>ramp.fork+3)continue
    const {x:a,z:b,dx,dz}=ramp.nose
    const along=(x-a)*dx+(z-b)*dz
    if(along>margin-7.1&&along<1&&Math.abs((z-b)*dx-(x-a)*dz-halfRoad)<.2-margin)return false
   }
   if(h.d<t.w+margin)return true
   const side=(z-h.z)*h.s.dx-(x-h.x)*h.s.dz
   if(!t.main){
    if(side<t.w+margin)return false
    for(const ramp of t.exits){
     if(Math.abs(ramp.fork-d)>199)continue
     const a=ramp.nose
     const beyond=(x-a.x)*a.dx+(z-a.z)*a.dz
     const lateral=(z-a.z)*a.dx-(x-a.x)*a.dz
     if(beyond<=0&&h.d<t.edge(min(ramp.fork,d))+margin&&
      (beyond<margin||hypot(beyond,lateral-halfRoad)>-margin))return true
     if(beyond>=0&&beyond<12&&lateral>halfRoad)return g.underground(x,z,ramp)?.d<halfSlip+margin
    }
   }else if(d<8){
    const a=t.nose
    const beyond=(x-a.x)*a.dx+(z-a.z)*a.dz
    if(beyond<0&&beyond>-11){
     const l=(z-a.z)*a.dx-(x-a.x)*a.dz
     return l<halfRoad+halfSlip*2+margin&&l>halfRoad-margin
    }
   }
   return false
  }
 }
}

// At a fork both mouths are open across the full carriageway. Switch
// corridors only on crossing the divider plane, even when reversing.
export function split(t,x,z){
 const forks=t.main?[t]:t.exits
 for(const r of forks){
  const a=r.nose,X=x-a.x,Z=z-a.z
  if(Math.abs(X)>24||Math.abs(Z)>24)continue
  const along=X*a.dx+Z*a.dz,side=Z*a.dx-X*a.dz
  if(side>halfRoad&&side<halfRoad+halfSlip*2+.38){
   if(!t.main&&along>.01)return r
   if(t.main&&along<-.01)return t.main
  }
 }
}
