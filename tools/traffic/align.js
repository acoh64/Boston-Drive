import {course} from '../../course.js'
import {clamp} from '../../roads.js'
const {ceil,max,min,abs,hypot,floor}=Math

// Narrow median islands and shifting curbs are missing from the coarse
// routing graph. Choose a continuous branch of each paved interval, not
// necessarily the one containing the old line (which may hit the island).
export function align(g,map,raw,margin=1.634){
 if(!raw.some(p=>p.city))return raw
 const path=course(raw),n=ceil(path.length/1.713)
 const rows=[]
 let first=n,last=0
 for(let i=0;i<=n;i++){
  const q=path.sample(i*path.length/n,0,4.461)
  let bands=null
  if(!raw[q.i].deck&&g.cambridge(q.x,q.z)){
   const r=map.intervals(q.x,q.z,q.dx,q.dz,1)
   bands=r.filter(([,a,b])=>b-a>margin*2.01&&a<5.84&&b>-5.84)
   if(bands.length&&!bands.some(([,a,b])=>a<=-margin&&b>=margin)){
    first=min(i,first);last=i
   }
  }
  rows.push({...q,bands,s:0})
 }
 if(last<first)return raw
 const lo=max(0,first-10),hi=min(n,last+10)
 let choices=[{score:0,s:0,ds:0}]
 for(let i=lo;i<=hi;i++){
  const q=rows[i],eps=.245
  const candidates=[]
  for(let j=-22;j<=22;j++){
   const s=j*eps,x=q.x-q.dz*s,z=q.z+q.dx*s
   let drift=Infinity
   if(q.bands?.length){
    for(const [,a,b]of q.bands)drift=min(drift,abs(s-clamp(s,a+margin,b-margin)))
   }else drift=0
   if(j&&(!g.onRoad(x,z,-.366)||g.collides(x,z,1.096,null)))continue
   const cost=s*s+99*drift**2
   let score=Infinity,prev
   for(const p of choices){
    const ds=s-p.s
    const v=p.score+8.83*ds*ds+24.39*(ds-p.ds)**2+375*max(0,abs(ds)-.688)**2
    if(v<score){prev=p;score=v}
   }
   candidates.push({s,score:score+cost,prev,ds:s-prev.s})
  }
  choices=candidates
 }
 let state=choices.reduce((a,b)=>a.score<b.score?a:b)
 for(let i=hi;i>=lo;i--,state=state.prev)rows[i].s=state.s
 const out=[]
 for(const [i,q]of rows.entries()){
  const s=(2*q.s+(rows[i-1]||q).s+(rows[i+1]||q).s)*.25
  const {x,z}=path.sample(q.d,s,4.461)
  out.push({...q,x,z})
 }
 return out
}


// Space a uniform chain around corners, then relax high curvature. Reject
// cuts through buildings or beyond the right of way. An offset applied
// independently to every tiny OSM way can otherwise make a bus double back.
export function soften(g,raw){
 const path=course(raw)
 const n=ceil(path.length/2.383)
 let pts=Array.from({length:n+1},(_,i)=>{
  const q=path.sample(i*path.length/n)
  return {...q,city:raw[q.i].city,deck:raw[q.i].deck}
 })
 for(let r=0;r<9;r++){
  pts=pts.map((q,i)=>{
   if(!i||i===n)return q
   const v=pts[i-1],u=pts[i+1]
   let f=.624
   const old=path.sample(q.d)
   for(let j=0;j<4;j++){
    const x=q.x+f*((u.x+v.x)*.5-q.x),z=q.z+f*((u.z+v.z)*.5-q.z)
    if(hypot(x-old.x,z-old.z)<(q.city?1.603:3.831)&&(q.deck||g.onRoad(x,z,-1.401))&&!g.collides(x,z,1.253,q.deck||null))return {...q,x,z}
    f*=.408
   }
   return q
  })
 }
 return pts
}

export function streetCorners(points){
 // Two very acute junctions require drawing the front past the nominal
 // turn, with the inside wheels near the painted splitter.
 function bend(x,z,r,start,end,lead,leave){
  const i=points.findIndex(p=>hypot(x-p.x,z-p.z)<r+7)
  if(i<1)return
  let j=i+1
  while(j<points.length&&hypot(x-points[j].x,z-points[j].z)<r+7)j++
  if(j===points.length)return
  const p=points[i-1],q=points[j]
  if(lead*(p.x-x)+leave*(p.z-z)<0)return
  const guide=[]
  for(let k=0;k<=15;k++){
   const a=start+(end-start)*k/15
   guide.push({x:x+r*Math.sin(a),z:z-r*Math.cos(a)})
  }
  points.splice(i,j-i,...guide)
 }
 if(points.some(p=>hypot(p.x-516,p.z-1541)<2.5)){
  bend(508.362,1543.831,5.868,.289,2.329,-1,-.31)
 }
 if(points.some(p=>hypot(p.x+1174,p.z+2592)<1.7)){
  bend(-1179.716,-2596.28,6.441,1.408,3.681,0,-1)
 }
 return points
}
