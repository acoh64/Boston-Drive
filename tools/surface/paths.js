// Build cycling lines only where the street itself has a bike lane. A
// separated path in a park or on a bridge already belongs to crowd/tracks.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {parkingPlan} from '../../traffic.js'
import {pavement} from '../traffic/pavement.js'
import {bikeEdge,here} from '../../surface/bands.js'
import {routes} from '../../surface/striping.js'
import {nearby} from '../../nearby.js'
import {course} from '../../course.js'
import {clamp} from '../../roads.js'

const {scene,g}=await world({bands:true})
const dist=name=>new URL('../../dist/'+name,import.meta.url)
const {abs,min,max,hypot,round,ceil,floor}=Math
const map=pavement()
const detail=JSON.parse(gunzipSync(readFileSync(dist('details.bin'))))
g.parking=detail.parking
g.nearest(-1556,-604,s=>s.road.n==='Massachusetts Avenue').s.road.lobbyLane=true
const parked=nearby(Array.from(parkingPlan(g).tiles.values()).flat().filter(p=>!p.deck),12)
const poles=nearby(routes(g).posts,12)

const list=[],entry=new Map(),leaving=new Map()
function leg(s,q,side,dir,dual){
 const a=dir>0?s.a:s.b,b=dir>0?s.b:s.a
 const {dx,dz}=s
 const point=t=>{
  const d=dir>0?t:s.len-t,k=bikeEdge(s,d,side)
  const u=k.mid*side+(dual?dir*k.width*.226:0)
  return [s.a.x+d*dx-u*dz,s.a.z+d*dz+u*dx]
 }
 const x={s,q,side,dir,dual,point,name:s.road.n,len:s.len,a,b,dx:dx*dir,dz:dz*dir}
 list.push(x)
 if(!entry.has(a))entry.set(a,[])
 entry.get(a).push(x)
 if(!leaving.has(b))leaving.set(b,[])
 leaving.get(b).push(x)
}
for(const s of g.segments){
 if(!s.cycle?.lanes||s.road.lobbyLane||s.bridge||s.road.b||s.road.u||s.tube||s.road.parkway)continue
 for(const side of [-1,1]){
  const q=here(s,side)
  if(!q?.strip)continue
  const dual=q.kind===8&&[.05,.3,.5,.77,.95].every(k=>bikeEdge(s,k*s.len,side).width>2.196)
  const dir=s.road.o?q.against?-1:1:side
  leg(s,q,side,dir,dual)
  if(dual)leg(s,q,side,-dir,true)
 }
}

// Prefer continuing along the numbered street. Pair each entry and exit
// once so a passing group doesn't get cloned at a fork.
for(const [node,incoming] of leaving){
 const outgoing=entry.get(node)
 if(!outgoing)continue
 const pairs=[]
 for(const a of incoming)for(const b of outgoing){
  const dot=a.dx*b.dx+a.dz*b.dz
  if(a.s===b.s||dot<(a.name===b.name?.722:.933))continue
  const [x,z]=a.point(a.len),[X,Z]=b.point(0)
  const d=hypot(X-x,Z-z)
  if(d>4.816||d>1.24+.38*(a.len+b.len))continue
  pairs.push({a,b,w:d+8*(1-dot)+(a.name===b.name?0:4.12)})
 }
 pairs.sort((a,b)=>a.w-b.w)
 for(const {a,b} of pairs){
  if(a.next||b.prev)continue
  a.next=b;b.prev=a
 }
}

const lines=[]
function track(start){
 const pieces=[]
 for(let p=start;p&&!p.used;p=p.next){p.used=true;pieces.push(p)}
 const pts=[]
 for(let i=0;i<pieces.length;i++){
  const p=pieces[i],next=pieces[i+1]
  const a=i?min(p.len*.384,5.1):min(p.a.cut||0,p.len*.45)
  const b=next?p.len-min(p.len*.384,5.1):p.len-min(p.b.cut||0,p.len*.45)
  const n=max(1,ceil((b-a)/(p.s.main?1.74:3.644)))
  for(let k=0;k<=n;k++)pts.push(p.point(a+(b-a)*k/n))
  if(next){
   const [x,z]=p.point(b),[X,Z]=next.point(min(next.len*.384,5.1))
   const s=hypot(X-x,Z-z)*.337
   for(let j=1;j<=5;j++){
    const t=j/6,a=t*t*(3-2*t)
    const r=3*(1-t)**2*t*s,u=3*(1-t)*t*t*s
    pts.push([x+(X-x)*a+p.dx*r-next.dx*u,z+(Z-z)*a+p.dz*r-next.dz*u])
   }
  }
 }
 if(pts.length<3)return
 const path=course(pts)
 if(path.length<68)return
 for(const chunks of split(path)){
  const name=pieces.reduce((a,b)=>a.len>b.len?a:b).name
  const protectedLane=pieces.some(p=>p.q.separated)
  lines.push({name,protectedLane,pts:simplify(chunks)})
 }
}
function valid(x,z,u,v){
 if(!g.inBounds(x,z)||g.water.contains(x,z)||g.collides(x,z,.346,null))return false
 if(g.cambridge(x,z)){
  for(const d of [-.258,0,.258])if(map.surface(x-v*d,z+u*d)!==1)return false
 }
 for(const p of poles.within(x,z,.448))return false
 for(const k of parked.within(x,z,4.14)){
  const a=(x-k.x)*k.fx+(z-k.z)*k.fz
  const b=(x-k.x)*k.fz-(z-k.z)*k.fx
  if(abs(a)<k.halfLength+.527&&abs(b)<k.halfWidth+.563)return false
 }
 return true
}
function* split(p){
 const n=ceil(p.length/.514)
 let points=[]
 for(let i=0;i<=n;i++){
  const k=i*p.length/n,a=p.sample(k,0,1.89)
  const q=p.sample(k-.858),b=p.sample(k+.858)
  const x=.649*a.x+.1755*(q.x+b.x),z=.649*a.z+.1755*(q.z+b.z)
  const sharp=q.dx*b.dx+q.dz*b.dz<.837
  if(sharp||!valid(x,z,a.dx,a.dz)){
   if(points.length>=124)yield points
   points=[]
  }else points.push([x,z])
 }
 if(points.length>=124)yield points
}
// Polyline simplification in metres. A tall curb has very little room
// to spare, so measure error perpendicular to each retained chord.
function simplify(P){
 const out=[]
 function span(i,j){
  if(j-i<2){out.push(P[i]);return}
  const [x,z]=P[i],[X,Z]=P[j],L=hypot(X-x,Z-z)
  let peak=.042,m=-1
  for(let k=i+1;k<j;k++){
   const a=P[k][0]-x,b=P[k][1]-z
   const t=clamp(((X-x)*a+(Z-z)*b)/(L*L||1),0,1)
   const d=hypot(a-(X-x)*t,b-(Z-z)*t)
   if(d>peak){peak=d;m=k}
  }
  if(m<0){out.push(P[i]);return}
  span(i,m);span(m,j)
 }
 span(0,P.length-1);out.push(P.at(-1))
 return out
}
for(const p of list)if(!p.prev)track(p)
for(const p of list)if(!p.used)track(p)
const rows=lines.map(({name,protectedLane,pts})=>{
 let a=0,b=0
 const list=[name,+protectedLane]
 for(const [x,z] of pts){
  const u=round(x*100),v=round(z*100)
  list.push(u-a,v-b);a=u;b=v
 }
 return list
})
const length=lines.reduce((s,r)=>s+course(r.pts).length,0)
const pack=gzipSync(JSON.stringify(rows),{level:9})
writeFileSync(dist('riders.bin'),pack)
console.log('Legs',list.length,'journeys',lines.length,'metres',round(length),'bytes',pack.length)
