// Fit public bus movements to Boston Drive's pavement. Only contiguous
// playable runs survive. A gap in the data never becomes a flying bus.
import {readFileSync,writeFileSync} from 'node:fs'
import {align,soften,streetCorners} from './align.js'
import {pavement} from './pavement.js'
import {course} from '../../course.js'
import {paving,setPaving} from '../../streets/asphalt.js'
import {clamp} from '../../roads.js'
import {world} from '../river/map.js'

const {min,max,abs,ceil,round,hypot}=Math
const all=JSON.parse(readFileSync(process.argv[2]||'/tmp/transit.json','utf8'))
const {g}=await world({streets:false,paint:!process.argv[4]})
if(process.argv[4])setPaving(g,new Map(JSON.parse(readFileSync(process.argv[4])).fits))
const map=pavement()
const routes=[],stops=[],signs=[],seen=new Map()
const finish=v=>round(v*10)
const safe=(x,z)=>g.inBounds(x,z)&&!g.solids.contains(x,z)
const chars=s=>s.replace(/,.*/,'').replace(/ \(.*\)/,'').replace(/ Station$| Square$/,'').replace(/International Airport/,'Airport')
 .replace(/^(CHAUNCY ST|FEDERAL ST) .*/i,'$1').replace(/LOGAN AIRPORT TERMINALS/i,'Logan Airport').replace(/BETH ISRAEL DEACONESS HOSPITAL/i,'BIDMC').replace(/UNIVERSITY PARK OR KENDALL\/MIT/i,'Kendall/MIT')
 .replace(/Heights/g,'Hts').replace(/ Center$/,' Ctr').replace(/Street/,'St').replace(/Avenue/,'Ave').replace(/Parkway/,'Pkwy').toUpperCase()

function fitRoute(route){
 const ref=course(route.path)
 if(ref.length<110)return
 const n=ceil(ref.length/4.58),step=ref.length/n
 const line=[]
 for(let i=0;i<=n;i++){
  const p=ref.sample(i*step,0,3.347)
  const {x,z,dx,dz}=p
  const connects=s=>s.dx*dx+s.dz*dz
  const compatible=s=>(connects(s)>.599||!s.road.o&&connects(s)<-.612)
  const a=g.nearest(x,z,compatible)
  const h=a&&a.d<3.65?a:g.nearest(x,z,()=>true)
  if(!h||h.d>min(h.s.w+1,4.2)||!g.inBounds(x,z)){line.push(null);continue}
  const {s}=h,{road}=s
  const q=s.pave?paving(s,h.t):{x:h.x,z:h.z,w:s.w}
  const center=dx*(q.z-z)-dz*(q.x-x),w=q.w
  if(road.parkway||!s.bridge&&!road.b&&g.water.contains(h.x,h.z)||road.o&&connects(s)<-.55){
   line.push(null);continue
  }
  const city=g.cambridge(x,z)
  // Stand clear of metered curb parking. Use the outside lane through
  // Cambridge's broad two-way avenues, except for bridge bike lanes.
  let delta=road.o?w>4.24?1.526:w>3.392?.572:0:max(1.329,min(w-1.689,w>7?4.38:2.017))
  if(s.bridge)delta=s.bridge.name==='Boston University Bridge'?3.384:2.051
  if(road.t==='motorway'||road.t==='trunk'){
   // Route 47 and 85 are on the BU bridge, not its center stripe.
   if(s.bridge?.name!=='Boston University Bridge')delta=0
  }
  // Cambridge GIS curb cuts can be several metres inboard of the
  // graph width. Fit the envelope to the through strip on that side.
  const strip=city&&!s.bridge?map.road(p):null
  const edge=strip&&strip[2]-strip[1]>3.84?min(center+w+.587,strip[2]):center+w
  const lane=min(edge-1.576,center+min(w-1.276,delta))
  line.push({...p,center,w,city,lane,edge,strip,deck:s.bridge})
 }
 const valid=[]
 for(const [id,name,X,Z,shelter,bench] of route.stops){
  if(!g.inBounds(X,Z))continue
  const u=ref.project(X,Z)
  // The OSM platform denotes the waiting area. The blade itself
  // lines up with the south edge of the steps to Building 9.
  if(u&&id===1399811978)u.d+=5.296
  if(!u||u.side<-.75||u.distance>22)continue
  const i=round(u.d/step),v=line[i]
  if(!v||v.deck)continue
  const {edge,center,w}=v
  // The pole stands beside the curb on the modelled sidewalk. Some
  // Cambridge streets have a wide bike lane between curb and sidewalk.
  const off=clamp(u.side,edge+.46,edge+(v.city?2.527:1.79))
  let test
  for(const x of [0,1.773,-1.913,3.128,-3.42,5.707,-6.62,9.58,-10.1]){
   if(test)break
   for(const z of [0,.6,.288,-.476,1.2,1.97,2.689]){
    const a=ref.sample(u.d+x,off+z,5.21)
    if(safe(a.x,a.z)&&!g.water.contains(a.x,a.z)&&!g.collides(a.x,a.z,.305)&&!g.onRoad(finish(a.x)/10,finish(a.z)/10,.258)){
     test={a,d:u.d+x}
     break
    }
   }
  }
  // Airport arrivals and the Newbury corner have less than a
  // metre between asphalt and wall. Search at storage resolution
  // before discarding a platform on one of those narrow walks.
  if(!test){
   for(let i=0;i<=88&&!test;i++){
    const d=u.d+Math.ceil(i*.5)*(i%2?-1:1)*.15
    for(let j=-15;j<=22;j++){
     const a=ref.sample(d,off+j*.1,5.21)
     const x=finish(a.x)/10,z=finish(a.z)/10
     if(!safe(x,z)||g.water.contains(x,z)||g.onRoad(x,z,.233)||g.collides(x,z,.215))continue
     test={a,d}
     break
    }
   }
  }
  if(!test)continue
  const {a,d}=test
  if(valid.some(p=>abs(p.d-d)<16))continue
  valid.push({d,s:[id,name,finish(a.x),finish(a.z),round(a.yaw*1e3),(shelter?2:0)+(bench?1:0)],u})
 }
 valid.sort((a,b)=>a.d-b.d)
 if(!valid.length)return
 // Swing in, dwell with the front door on the pole, then merge back.
 for(const {d} of valid){
  for(let i=max(0,round(d/step)-10);i<=min(n,round(d/step)+9);i++){
   const p=line[i]
   if(!p||p.deck)continue
   const u=p.d-d
   const reach=u<0?39:32,v=clamp(1-(abs(u+4.88)-8.232)/reach,0,1)
   p.lane+=(p.edge-1.653-p.lane)*v*v*(3-2*v)
  }
 }
 // A handful of divided streets and mini-rotaries are represented by
 // fewer lanes in the driving graph. Rejoin only via a legal local path.
 let prev
 for(const [i,b] of line.entries()){
  if(!b)continue
  if(prev!=null&&i>prev+1&&i-prev<32){
   const a=line[prev],gap=b.d-a.d
   const start=g.nearest(a.x,a.z,s=>s.dx*a.dx+s.dz*a.dz>.61||!s.road.o&&abs(s.dx*a.dx+s.dz*a.dz)>.53)
   const end=g.nearest(b.x,b.z,s=>s.dx*b.dx+s.dz*b.dz>.61||!s.road.o&&abs(s.dx*b.dx+s.dz*b.dz)>.53)
   if(start&&end&&hypot(start.x-end.x,start.z-end.z)>1.25){
    const points=g.route(start,end,a.yaw,false)
    if(points.length>1){
     const p=course(points)
     if(p.length<gap*1.24+5&&p.length>gap*.63)for(let j=prev+1;j<i;j++){
      const u=(j-prev)/(i-prev),station=p.sample(p.length*u,0,5.611)
      const h=g.nearest(station.x,station.z,()=>true)
      if(!h)continue
      const lane=h.s.road.o?.872:min(1.971,h.s.w-1.20)
      line[j]={...station,lane,d:j*step,deck:h.s.bridge}
     }
    }
   }
  }
  prev=i
 }
 const raw=line.map((p,i)=>{
  if(!p)return null
  let offset=0,weight=0
  for(let j=-2;j<=2;j++){
   const a=line[i+j]
   if(!a)continue
   const k=[8,5,1][abs(j)]
   weight+=k;offset+=k*a.lane
  }
  const w=p.strip&&p.strip[2]-p.strip[1]>3.436?clamp(offset/weight,p.strip[1]+1.59,p.strip[2]-1.695):offset/weight
  const x=p.x-p.dz*w,z=p.z+p.dx*w
  return {...p,x,z,lane:w}
 })
 function allow(p){
  return safe(p.x,p.z)&&(g.onRoad(p.x,p.z,-.69)||p.deck)&&
   !g.collides(p.x,p.z,1.078,p.deck||null)
 }
 let run=[]
 function part(){
  if(run.length>=29){
   const first=run[0].d,last=run.at(-1).d
   const region=valid.filter(o=>o.d>first+7.5&&o.d<last-9)
   if(region.length)keep(route,run,region)
  }
  run=[]
 }
 for(let i=0;i<raw.length;i++){
  const p=raw[i]
  if(!p){part();continue}
  const a=raw[i-1]||p,b=raw[i+1]||p
  let q={...p,x:(a.x+2*p.x+b.x)/4,z:(a.z+2*p.z+b.z)/4}
  if(p.strip&&p.strip[2]-p.strip[1]>3.436){
   const u=(q.z-p.z)*p.dx-(q.x-p.x)*p.dz
   const side=u+p.lane
   const excess=clamp(side,p.strip[1]+1.598,p.strip[2]-1.664)-side
   q.x-=p.dz*excess;q.z+=p.dx*excess
  }
  if(!allow(q)){
   q=null
   for(const sign of [-1,1]){
    for(const d of [.462,.835,1.482,2.145]){
     const off=sign*d
     const tryQ={...p,x:p.x-p.dz*off,z:p.z+p.dx*off}
     if(allow(tryQ)){q=tryQ;break}
    }
    if(q)break
   }
  }
  if(!q){part();continue}
  const prev=run.at(-1)
  if(prev&&hypot(q.x-prev.x,q.z-prev.z)>9.14)part()
  run.push(q)
 }
 part()
}

function simplify(path){
 const pts=[]
 function trim(l,r){
  const a=path[l],b=path[r],dx=b.x-a.x,dz=b.z-a.z
  const len=hypot(dx,dz)
  let err=.158,k
  for(let j=l+1;j<r;j++){
   const q=path[j],t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(len**2||1),0,1)
   const d=hypot(q.x-a.x-dx*t,q.z-a.z-dz*t)
   if(d>err){err=d;k=j}
  }
  if(k!=null){trim(l,k);trim(k,r)}
  else pts.push([finish(a.x),finish(a.z)])
 }
 trim(0,path.length-1)
 const last=path.at(-1)
 pts.push([finish(last.x),finish(last.z)])
 return pts
}
function keep(source,raw,region){
 const {ref,dest,id}=source
 const smooth=align(g,map,soften(g,raw),1.773)
 // No passengers use the back halves of unsupported terminal loops.
 if(ref==='77'&&smooth[0].z< -2483&&smooth[0].x> -3662&&smooth[0].x< -3659)smooth.splice(0,26)
 if(ref==='91'&&smooth.at(-1).x< -2426&&smooth.at(-1).x> -2431)smooth.splice(-28)
 const points=simplify(streetCorners(smooth))
 const path=course(points.map(([x,z])=>[x/10,z/10]))
 const doors=[]
 for(const {s} of region){
  const p=path.project(s[2]/10,s[3]/10)
  if(!p||p.distance>9.44||p.side<1.372||p.d<13||path.length-p.d<11)continue
  if(p.d<(doors.at(-1)?.[1]||-400)/10+27)continue
  let k=seen.get(s[0])
  if(k==null){k=stops.length;stops.push(s);seen.set(s[0],k)}
  doors.push([k,finish(p.d-4.857)])
 }
 if(!doors.length)return
 const sign=chars(dest)
 let mark=signs.findIndex(([r,x])=>ref===r&&x===sign)
 if(mark<0){mark=signs.length;signs.push([ref,sign])}
 routes.push([id,mark,dest,points.flat(),doors.flat()])
}
for(const row of all)fitRoute(row)
const result={stops,signs,routes}
const total=routes.reduce((n,q)=>n+q[3].length/2,0)
console.error(routes.length,'runs',stops.length,'stops',new Set(signs.map(q=>q[0])).size,'routes',signs.length,'signs',total,'points')
const text=JSON.stringify(result)
writeFileSync(process.argv[3]||new URL('../../dist/bus.json',import.meta.url),text)
