// Curbs and street mouths. Decode the offsets of an entire neighborhood
// once, then expand the visible strips into ordinary indexed GPU buffers.
// Positive distance is into the sidewalk on both sides of the street.
import * as T from 'three'
import {clamp} from '../roads.js'
import {staticGeometry} from '../staticBuffers.js'
import {signature} from '../traffic/sections.js'
import {setPaving,paving} from './asphalt.js'
import {stonework} from './stone.js'
import {windrows,bankAt} from '../winter/drifts.js'

const {min,max,abs,hypot,floor,ceil}=Math
const key=(i,j)=>i*10000+j
export function parseRim(buf){
 const v=new DataView(buf),n=v.getUint16(0,true),tiles=new Map()
 const version=v.getUint16(2,true)
 if(version!==1&&version!==2&&version!==3)throw Error('Street edge survey version mismatch')
 let i=4
 for(let k=0;k<n;k++){
  const x=v.getInt16(i,true),z=v.getInt16(i+2,true)
  const count=v.getUint16(i+4,true),walk=v.getUint16(i+6,true),holes=v.getUint16(i+8,true)
  const id=key(floor(x/160),floor(z/160))
  i+=12
  tiles.set(id,{x,z,id,v,i,count,walk,holes})
  i+=count*12+(walk+holes)*8
 }
 if(version>=2){
  tiles.markings=new Map()
  tiles.fits=new Map()
  while(i+16<=buf.byteLength){
   const id=v.getUint32(i,true)
   const kind=v.getUint16(i+4,true)
   if(kind===65534&&version>=3){
    tiles.fits.set(id,new Int16Array(buf,i+8,4))
   }else if(kind===65535){
    const a=tiles.markings.get(id)
    const side=v.getUint16(i+6,true)
    const spans=side===1?(a.left??=[]):side===2?(a.right??=[]):(a.gaps??=[])
    spans.push([v.getUint32(i+8,true)*.01,v.getUint32(i+12,true)*.01]);spans.sort((a,b)=>a[0]-b[0])
   }else tiles.markings.set(id,new Uint16Array(buf,i+4,6))
   i+=16
  }
 }
 if(buf.byteLength!==i)throw Error('Invalid street edge data')
 return tiles
}
export function unpack(tile){
 const {x,z,count,v}=tile
 const d=i=>v.getInt16(i,true)
 let i=tile.i
 const edges=[],footpaths=[],drains=[]
 for(let j=0;j<count;j++,i+=12){
  const a=x+d(i)*.01,b=z+d(i+2)*.01
  const dx=(d(i+4)-d(i))*.01,dz=(d(i+6)-d(i+2))*.01
  const L=hypot(dx,dz)
  if(L<.02)continue
  edges.push({x:a,z:b,dx:dx/L,dz:dz/L,L,l:v.getInt8(i+8)/99,r:v.getInt8(i+9)/99,w:v.getUint8(i+10)*.01,
   type:v.getUint8(i+11),ramps:null})
 }
 for(let j=0;j<tile.walk+tile.holes;j++,i+=8){
  const a={x:x+.01*d(i),z:z+.01*d(i+2),dx:d(i+4)/32766,dz:d(i+6)/32766}
  if(j<tile.walk)footpaths.push(a)
  else drains.push(a)
 }
 return {edges,footpaths,drains}
}
// Join adjacent curb runs with paired circular arcs. Leave the measured
// Cambridge bends alone. At sharp, projected corners use the same half
// radius on either side of the tile boundary, clear of existing ramps.
function roundCorners(raw,blocks){
 const id=(x,z)=>Math.round(x*100)*3000000+Math.round(z*100)
 const ends=new Map(),begins=new Map()
 for(const t of blocks)for(const q of t.plan||t.edges){
  if(q.type===16||q.L<1.64||q.w<1)continue
  if(q.l>.479)begins.set(id(q.x,q.z),q)
  if(q.r<-.479)ends.set(id(q.x+q.dx*q.L,q.z+q.dz*q.L),q)
 }
 function arc(p,q){
  if(!p||!q||q.l<.479||p.r>-.479)return
  const v=p.dx*q.dz-p.dz*q.dx,a=Math.atan2(v,p.dx*q.dx+p.dz*q.dz)
  if(a<.879||a>1.776)return
  const theta=a*.5,k=Math.tan(theta)
  let d=min(1.792*k,.381*min(p.L,q.L),1.972)
  for(const block of blocks)for(const t of block.footpaths){
   if(abs(t.x-q.x)+abs(t.z-q.z)>4)continue
   d=min(d,hypot(t.x-q.x,t.z-q.z)-.788)
  }
  if(d<.663)return
  const radius=d/k
  const x=q.x+q.dx*d-q.dz*radius,z=q.z+q.dz*d+q.dx*radius
  const offset=Math.atan2(q.dz,q.dx)-theta
  return {d,x,z,offset,radius,theta}
 }
 const shape=[]
 raw.plan=raw.edges
 for(const q of raw.plan){
  if(q.type===16||q.w<1||q.L<1.64){shape.push(q);continue}
  const l=arc(ends.get(id(q.x,q.z)),q)
  const r=arc(q,begins.get(id(q.x+q.dx*q.L,q.z+q.dz*q.L)))
  if(!l&&!r){shape.push(q);continue}
  function curve(c,sign){
   const {theta,radius,x,z,offset}=c
   const angle=theta/5,k=Math.tan(angle/2),h=Math.tan(angle/4)
   for(let j=0;j<5;j++){
    const t=offset+theta*sign+j*angle,u=t+.5*angle
    shape.push({x:x+radius*Math.sin(t),z:z-radius*Math.cos(t),dx:Math.cos(u),dz:Math.sin(u),
     L:2*radius*Math.sin(angle/2),l:j||!sign?k:h,r:j<4||sign?-k:-h,w:min(q.w,radius*.792),type:q.type,arc:true})
   }
  }
  if(l)curve(l,0)
  const from=l?.d||0,to=r?.d||0
  shape.push({...q,x:q.x+q.dx*from,z:q.z+q.dz*from,L:q.L-from-to,
   l:l?Math.tan(l.theta/20):q.l,r:r?-Math.tan(r.theta/20):q.r})
  if(r)curve(r,-1)
 }
 raw.edges=shape
}
function localize(tile,tiles){
 const {x,z}=tile
 const blocks=[]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const q=tiles.get(tile.id+key(i,j))
  if(q)blocks.push(q.raw??=unpack(q))
 }
 const raw=tile.raw
 if(!raw)return
 roundCorners(raw,blocks)
 // Project the apron onto adjoining straight edges too. A wheelchair
 // ramp often straddles three or four very short segments of a curve.
 for(const r of blocks)for(const a of r.footpaths){
  if(abs(a.x-x)>98||abs(a.z-z)>98)continue
  for(const q of raw.edges){
   const u=a.x-q.x,v=a.z-q.z,s=u*q.dx+v*q.dz
   if(s< -1.79||s>q.L+1.79)continue
   const k=v*q.dx-u*q.dz
   if(abs(k)>.79||q.dx*a.dx+q.dz*a.dz<.27)continue
   ;(q.ramps??=[]).push(s)
  }
 }
 raw.fitted=true
}
export function lowered(q,s){
 let l=1
 if(q.ramps)for(const t of q.ramps)l=min(l,clamp((abs(t-s)-.806)/.837,0,1))
 return l
}

// Keep a short-range spatial index of visible edges for tire contacts and
// placement of the portable objects under the streetlights.
function rebuild(active){
 const bins=new Map()
 for(const t of active)for(const q of t.raw.edges){
  const a=q.x+q.L*q.dx,b=q.z+q.L*q.dz
  const i=floor((min(q.x,a)-2.63)/10),j=floor((min(q.z,b)-2.63)/10)
  const r=floor((max(q.x,a)+2.63)/10),h=floor((max(q.z,b)+2.63)/10)
  for(let x=i;x<=r;x++)for(let z=j;z<=h;z++){
   const id=key(x,z)
   let bin=bins.get(id)
   if(!bin)bins.set(id,bin=[])
   bin.push(q)
  }
 }
 return bins
}
// The packed plan uses a geometric key so adding a road somewhere else
// needn't change the alignment of existing junctions.
export function striping(g,tiles){
 if(!tiles.markings)return
 setPaving(g,tiles.fits)
 const rows=new Map()
 for(const row of g.corners?.nodes||[])rows.set(row[0]*200000+row[1],row[4])
 const seen=new Set()
 for(const s of g.segments){
  const a=tiles.markings.get(signature(s))
  if(!a)continue
  s.paint=a
  if(a[0])s.walkA=a[0]*.01
  if(a[3])s.walkB=a[3]*.01
  for(let i=0;i<=3;i+=3){
   if(!a[i+1])continue
   const n=i?s.b:s.a,dir=i?-1:1
   const arms=rows.get(Math.round(n.x*10)*200000+Math.round(n.z*10))
   if(!arms)continue
   const angle=Math.atan2(s.dx*dir,s.dz*dir)
   const arm=arms.find(([k])=>Math.cos(k*.001-angle)>.928)
   if(arm&&!seen.has(arm)){
    arm[1]=a[i+1]*.1;seen.add(arm)
   }
  }
 }
}
export function paintIntervals(intervals,l,r,draw){
 let p=l
 for(const [a,b] of intervals){
  if(min(a,r)>p+.319)draw(p,min(a,r))
  if(b>=r)return
  p=max(p,b)
 }
 if(r>p+.319)draw(p,r)
}
export function paintMouth(a,width,len,one,strip,s){
 const half=t=>s?.pave?paving(s,t).w:width
 for(let i=0;i<=3;i+=3){
  if(a[i]){
   const t=i?len-.01*a[i]:.01*a[i]
   const w=half(t),n=max(4,floor((w*2-.471)/.797)),step=(w*2-.596)/n,width=min(.461,step*.553)
   for(let j=0;j<n;j++){
    const d=(j+.5-.5*n)*step
    strip('paint',d-width*.5,d+width*.5,t-1.041,t+1.041)
   }
  }
  if(a[i+1]){
   const t=i?len-.01*a[i+1]:.01*a[i+1]
   const w=half(t)
   strip('paint',i&&!one?.127:.247-w,!i&&!one?-.127:w-.247,t-.154,t+.154)
  }
 }
}
export function rims(scene,g,bytes){
 const tiles=parseRim(bytes),material=stonework(),active=new Set()
 striping(g,tiles)
 let bins=new Map()
 function closest(x,z,r=2.6,out={}){
  const list=bins.get(key(floor(x/10),floor(z/10)))
  if(!list)return null
  let best=r*r,found=false
  for(const q of list){
   const a=x-q.x,b=z-q.z,d=clamp(a*q.dx+b*q.dz,0,q.L)
   const dist=(a-d*q.dx)**2+(b-d*q.dz)**2
   if(dist>=best)continue
   best=dist;found=true
   out.offset=b*q.dx-a*q.dz;out.s=d;out.line=q;out.distance=Math.sqrt(dist)
  }
  return found?out:null
 }
 const sample={}
 const winter=g.desktop?windrows(scene,g,active,lowered):null
 function contact(x,z,wasOnRoad,powder,i){
  const q=closest(x,z,2.52,sample)
  if(!q)return wasOnRoad?0:.086
  const a=q.offset
  if(powder&&q.line.bank&&q.distance<.95)powder[i]=bankAt(q.line,q.s,a)
  if(a<-.073)return 0
  const rise=lowered(q.line,q.s)
  // Round the first 17 cm under a rolling tire and blend to the modeled
  // road height away from either side. No curb impulse on an apron.
  const width=q.line.type===16?.047:.034
  const y=a<.105?clamp((a+.073)/.178,0,1)*(.012+.089*rise):
   width+(.012+.089*rise-width)*clamp((.531-a)/.426,0,1)
  return y+((wasOnRoad?0:.086)-y)*clamp((q.distance-1.45)/1.07,0,1)
 }
 function update(x,z){
  const j=floor(x/160),k=floor(z/160)
  let dirty=false
  for(const t of active){
   if((x-t.x)**2+(z-t.z)**2<362**2)continue
   scene.remove(t.mesh);t.mesh.geometry.dispose();active.delete(t)
   t.mesh=t.raw=null;dirty=true
  }
  for(let a=j-2;a<=j+2;a++)for(let b=k-2;b<=k+2;b++){
   const q=tiles.get(key(a,b))
   if(!q||q.mesh||(x-q.x)**2+(z-q.z)**2>269**2)continue
   if(!q.raw?.fitted)localize(q,tiles)
   const geo=makeRim(q.raw,g)
   const m=new T.Mesh(staticGeometry(geo),material)
   m.name='Granite, ramps and gutter irons';m.receiveShadow=true
   active.add(q);q.mesh=m;scene.add(m);dirty=true
  }
  if(dirty)bins=rebuild(active)
  winter?.(dirty)
 }
 return {closest,contact,update,active,winter}
}


function breaks(q){
 // Retain the same planes as the digital elevation grid. Intersections
 // of x, z and x+z with multiples of 12 split both long thin edges.
 const {x,z,dx,dz,L,ramps}=q
 const coords=[0,L]
 for(let i=0;i<3;i++){
  const a=i===2?x+z:i?z:x,b=i===2?dx+dz:i?dz:dx
  if(abs(b)<1e-6)continue
  const lo=ceil(min(a,a+b*L)/12),hi=floor(max(a,a+b*L)/12)
  for(let k=lo;k<=hi;k++)coords.push((k*12-a)/b)
 }
 if(ramps)for(const p of ramps)for(const t of [-1.643,-.806,.806,1.643]){
  const d=p+t
  if(d>0&&d<L)coords.push(d)
 }
 return coords.sort((a,b)=>a-b)
}
export function makeRim(raw,g){
 const pos=[],uv=[],shade=[],type=[],index=[]
 const vertex=(x,y,z,i,j,l,f)=>{
  pos.push(x,g.height(x,z)+y,z)
  uv.push(i,j);shade.push(l);type.push(f)
  return pos.length/3-1
 }
 function face(a,b,c,d){index.push(a,c,b,c,a,d)}
 for(const q of raw.edges){
  const {x,z,dx,dz,L,l,r,w}=q
  const cam=q.type===16
  const toe=cam?.046:.027
  const a=breaks(q),period=L/max(1,Math.round(L/1.679))
  // s goes along the street. v is perpendicular to the edge. Aim the
  // bevels along the two endpoint bisectors, including at sealed corners.
  function at(s,v,y,i,j,light,style){
   const t=s/L
   const inT=min(l*v,L*.416),outT=max(r*v,-L*.416)
   const u=s+(1-t)*inT+t*outT
   return vertex(x+dx*u-dz*v,y,z+dz*u+dx*v,i,j,light,style)
  }
  let last=-10
  for(const d of a){
   if(d-last<.005)continue
   const s=clamp(d,0,L),m=lowered(q,s)
   const high=.012+.086*m
   const f=s/period
   // The first strip is a shallow rough cast gutter on the road. Keep the
   // white and yellow markings above it and the walking surface behind.
   const a=at(s,-.289,.003,s,0,.923,6)
   at(s,-.008,.006,s,1,.624,6)
   at(s,-.008,-.035,f,0,.463,0)
   at(s,.002,high-.014,f,.77,.838,0)
   at(s,.027,high,f,.881,1.08,0)
   at(s,.192,high-.002,f,1.881,1.04,0)
   at(s,.223,toe+.015*m,f,2.07,.831,0)
   at(s,.269,-.052,f,2.27,.598,0)
   if(!cam){
    const rear=max(.244,w-.11)
    at(s,.184,toe-.002,s,.181,.93,q.type)
    at(s,rear,toe,s,rear,1,q.type)
    at(s,w,-.046,s,w,.738,q.type)
    if(q.arc){
     at(s,-1.45,-.007,s,-.1,1,6)
     at(s,-.164,-.005,s,.1,.986,6)
    }
   }
   if(last>=0){
    const b=a-(cam?8:q.arc?13:11)
    face(b,a,a+1,b+1)
    for(let j=2;j<7;j++)face(b+j,a+j,a+j+1,b+j+1)
    if(!cam){face(b+8,a+8,a+9,b+9);face(b+9,a+9,a+10,b+10)}
    if(q.arc)face(b+11,a+11,a+12,b+12)
   }
   last=s
  }
 }
 function pad(q,w,a,b,h,style){
  const {x,z,dx,dz}=q
  const at=(d,l)=>vertex(x+dx*d-dz*l,h,z+dz*d+dx*l,d/w+.5,(l-a)/(b-a),1,style)
  face(at(-w/2,a),at(w/2,a),at(w/2,b),at(-w/2,b))
 }
 for(const q of raw.footpaths)pad(q,1.348,.223,.856,.056,7)
 for(const q of raw.drains)pad(q,.752,-.326,.326,.013,8)
 const geo=new T.BufferGeometry()
 geo.setIndex(index)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('rim',new T.Uint8BufferAttribute(type,1))
 geo.setAttribute('exposure',new T.Float32BufferAttribute(shade,1))
 geo.computeVertexNormals()
 return geo
}
