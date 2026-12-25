// A lighting plan for this map. Keep municipal survey positions when
// possible, adjust others to playable curb lines, then light the gaps.
// Sockets, arm lengths, wire runs, span heights and styles outside the
// Cambridge survey are visual estimates. No live infrastructure feed.
import {writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {nearby} from '../../nearby.js'
import {beaconHill,clamp} from '../../roads.js'
import {readInventory} from '../../streets/inventory.js'
import {standard,socket} from '../../streets/standards.js'
import {fixtureMap} from './fixtureMap.js'

const {cos,sin,hypot,atan2,PI,min,max,abs,floor,round}=Math
const {g,root,inv,details,cam,at,xy,snap,pose,safe,reserve,read,array,surface}=await fixtureMap({priorLights:false})
const furniture=readInventory(array(gunzipSync(read('fittings.bin'))))
for(const p of furniture)reserve(p.x,p.z,p.halfWidth+.082,p.halfLength+.082,p.yaw)
for(const p of [[-3380,-2056.1],[-3395.6,-2066.5],[-2417.234,-1326.273]]){
 reserve(...p,.703)
}
const out=[],grid=nearby([],24),wood=nearby([],24)
const free=(index,x,z,r)=>index.within(x,z,r).next().done
const shaftRows=cam('StreetLights').filter(o=>o.geometry&&o.properties.NumLamps!==0).map(o=>{
 const [x,z]=xy(o.geometry.coordinates)
 return {x,z,...o.properties}
})
const camLamps=nearby(shaftRows,10)
const nearest=(x,z)=>g.nearest(x,z,s=>!s.tube&&!s.bridge&&!s.road.b&&!s.road.u&&s.road.t!=='service')
function armsClear(x,z,a,item){
 for(const bulb of item.lamps){
  const p=socket(bulb,x,z,a,0)
  if(g.solids.contains(p.x,p.z)||g.solids.contains((p.x+x)*.5,(p.z+z)*.5))return false
 }
 return true
}
function add(type,x,z,source,keep=5.494,reach=3.671,near=1.869,axis){
 if(!g.inBounds(x,z))return
 const e=snap(x,z,reach),p=nearest(x,z)
 if(!e&&(!p||p.d>p.s.w+13.6)&&source>1)return
 const survey=source===1||source===2
 const h=standard[type]
 if(!h)throw Error(type)
 const mind=h.r+.112
 const choose=angle=>{
  if(axis!=null&&Math.cos(axis-angle)>.491)return axis
  return angle
 }
 const test=(X,Z,yaw)=>{
  const put=pose(X,Z,yaw,mind,mind)
  const {x:u,z:v,yaw:a}=put
  if(!free(grid,u,v,keep)||!safe(put,g.cambridge(u,v))||!armsClear(u,v,a,h))return
  // A curb cut takes precedence over a support. Keep the raised platform
  // when the render road runs several metres off the source centerline.
  if(g.onRoad(u,v,.078)&&(source>1||!g.cambridge(u,v)||![2,3].includes(surface(u,v))))return
  if(p?.s.road.parkway||g.submerged?.(u,v))return
  const row={x:u,z:v,a,item:h,i:out.length,source}
  out.push(row)
  reserve(u,v,.441)
  grid.add(row)
  if(h.timber)wood.add(row)
  return row
 }
 const yaw=e?atan2(e.q.dz,-e.q.dx):p?atan2(p.x-x,p.z-z):0
 if(survey&&(!e||e.v>mind+.061)){
  const q=test(x,z,choose(yaw))
  if(q)return q
 }
 if(!e)return
 const {q,s}=e
 const shifts=[0,.39,-.39,.813,-.813,1.271,-1.271,1.753,-1.753,2.368,-2.368,3.111,-3.111,4.81,-4.81,6.423,-6.423]
 for(const shift of shifts){
  if(abs(shift)>near)break
  const k=s+shift
  if(k<-.04||k>q.L+.04)continue
  for(const off of [.55,.767,.971,.42,1.243]){
   if(q.w>0&&off+mind>q.w+.09)continue
   const [u,v]=at(q,clamp(k,0,q.L),off)
   const placed=test(u,v,choose(yaw))
   if(placed)return placed
  }
 }
}

function style({x,z,Description:d,NumLamps:n,StreetName:street}){
 const two=n>1,central=hypot(x+2386.5,z+1287.8)
 const memorial=['MEMORIAL','ALEWIFE BROOK','CAMBRIDGE PARKWAY','FRESH POND'].includes(street)
 if(d==='1907'||memorial)return two?'boulevard':'pendant'
 if(d==='Cobrahead')return two?'median':'cobra'
 if(d==='Acorn')return two?'double':'acorn'
 if(d==='Ornamental Gas')return 'gas'
 if(d==='Ornamental Tear Drop')return 'hook'
 if(d==='Shoebox')return two?'boxes':'box'
 if(d==='Central Sq High Bay')return 'black'
 if(d==='Ornamental Central Sq')return central<66?'black':'disk'
 if(d==='Selux'&&central<469)return two?'selux':'black'
 if(d==='Selux'||d==='Bega')return 'disk'
 return g.parks.contains(x,z)?'gardens':two?'double':'acorn'
}
function crossing(x,z){
 const d=nearest(x,z)
 return d?atan2(d.x-x,d.z-z):0
}
// Retain both streets of the Prospect turn. Brick platforms have moved
// at several intersections since the lamp surveys were taken.
const guides=[
 ['double',-1104.613,758.215],['double',-1117.908,763.149],['double',-1090.849,753.211],
 ['black',-2394.807,-1304.706],['black',-2413.701,-1325.12],
 ['gas',468.81,-617.756]
]
for(const [k,x,z] of guides)add(k,x,z,4,6.74,4.846,3.713,crossing(x,z))
// Many legacy cobraheads share a timber support and a power line.
for(const [x,z] of [...details.poles,...inv.utility]){
 if(!free(wood,x,z,3.233))continue
 let fixture,best=1.53
 for(const l of camLamps.within(x,z,best)){
  if(l.mounted||style(l)!=='cobra')continue
  const d=hypot(l.x-x,l.z-z)
  if(d<best){fixture=l;best=d}
 }
 const result=add(fixture?'pole':'timber',x,z,1,2.671,2.863,1.335,crossing(x,z))
 if(result&&fixture)fixture.mounted=true
}
for(const p of shaftRows){
 if(p.mounted||!g.inBounds(p.x,p.z))continue
 const k=style(p)
 let merged=false
 if(k==='cobra'){
  for(const match of wood.within(p.x,p.z,2.883)){
   if(match.item.name!=='timber'||!armsClear(match.x,match.z,match.a,standard.pole))continue
   match.item=standard.pole;merged=true;break
  }
 }
 if(!merged)add(k,p.x,p.z,1,2.261,3.778,2.165,crossing(p.x,p.z))
}


function choose(x,z,s){
 const {road,w}=s
 const {n,t}=road
 if(g.cambridge(x,z)){
  if(/Memorial Drive|Alewife Brook|Cambridge Parkway|North Point Boulevard|John F\. Kennedy/.test(n))return 'pendant'
  if(hypot(x+3559,z+2162)<194||hypot(x+3730,z+2230)<194)return 'acorn'
  if(hypot(x+2367,z+1280)<296)return n==='Massachusetts Avenue'?'black':'selux'
  if(/Vassar Street/.test(n))return 'hook'
  if(hypot(x+976,z+942)<350&&n!=='Broadway')return 'box'
  if(g.parks.contains(x,z))return 'gardens'
  return 'cobra'
 }
 if(g.city(x,z)==='Somerville'){
  if(hypot(x+3939,z+4696)<195||hypot(x+1982,z+2918)<127)return 'acorn'
  if(n==='Broadway')return floor(x*.065)%2===0?'pendant':'acorn'
  return t==='residential'?'pole':'cobra'
 }
 if(n==='Boylston Street'&&x>-1229&&x<547)return 'double'
 if(n==='Charles Street'&&x>100&&x<694&&z< -140)return floor(z/33)%3===0?'acorn':'torch'
 if(n==='Beacon Street'&&x> -1601&&x<706)return 'pendant'
 if(n==='Huntington Avenue'&&x>-993)return 'pearls'
 if(beaconHill(x,z))return 'gas'
 if(/Commonwealth Avenue|Massachusetts Avenue|Huntington Avenue/.test(n))return 'pendant'
 if(n==='Newbury Street'||n==='Marlborough Street'||n==='Newbury Street Extension')return 'acorn'
 if(/Seaport Boulevard|Dry Dock Avenue|Summer Street|Northern Avenue|Congress Street/.test(n)&&x>1640)return 'selux'
 if(x>2310&&z<-883&&x<5393&&z>-3374)return t==='residential'?'pole':'street'
 if(x>1168&&z< -608&&x<2126&&z> -1568&&t!=='trunk')return 'torch'
 if(x> -1294&&x<529&&z> -609&&z<926||x>397&&x<1691&&z> -1408&&z<679){
  if(w>6.2)return 'pendant'
  if(g.parks.contains(x,z))return 'gardens'
  return 'acorn'
 }
 if(g.parks.contains(x,z))return 'gardens'
 if(t==='residential'&&(x>1505&&z>1738||x< -2957||z>2232))return 'pole'
 return w>7.6?'avenue':'street'
}
for(const [x,z]of inv.lamp){
 if(!free(grid,x,z,6.424))continue
 const h=nearest(x,z)
 if(!h)continue
 let k=choose(x,z,h.s)
 if(h.d>h.s.w+6)k=g.parks.contains(x,z)?'gardens':'acorn'
 if(k==='pole')k='street'
 add(k,x,z,2,5.321,4.797,1.768)
}
// Fill only uncovered stretches. Avoid a mirror-image pair at every
// cross street by staggering the two curbs on neighborhood routes.
const spacing={gas:18.3,acorn:17.8,double:21.21,pearls:19.221,torch:17.61,
 pendant:31.22,selux:26.788,black:24.44,street:31.92,pole:31.08}
const posts=[...out]
for(const o of posts)if(o.item.name==='timber'){
 const h=nearest(o.x,o.z)
 if(h&&h.d<h.s.w+3.6&&armsClear(o.x,o.z,o.a,standard.pole)&&
     ![...grid.within(o.x,o.z,21.394)].some(p=>p!==o&&p.item.lamps.length))o.item=standard.pole
}
function haveLight(x,z,d){
 for(const p of grid.within(x,z,d))if(p.item.lamps.length)return true
 return false
}
const roads=g.segments.filter(s=>!s.bridge&&!s.tube&&!s.road.u&&!s.road.parkway&&!s.road.b&&
 s.road.n&&s.road.t!=='service'&&s.w>=1.65&&!/alley|tunnel/i.test(s.road.n))
const priorities={primary:0,trunk:1,secondary:2,tertiary:3,residential:4}
roads.sort((a,b)=>(priorities[a.road.t]??5)-(priorities[b.road.t]??5))
for(const s of roads){
 const {a,b,w,len,dx,dz,offset,road}=s
 const midX=a.x+len*dx*.5,midZ=a.z+len*dz*.5
 if(!g.inBounds(midX,midZ)||g.water.contains(midX,midZ))continue
 const cam=g.cambridge(midX,midZ),main=choose(midX,midZ,s)
 const freeway=road.t.includes('motorway')
 if(freeway&&/ramp|link/i.test(road.t))continue
 const pitch=freeway?48.667:spacing[main]??32.333
 const stagger=w<6.85&&road.n!=='Boylston Street'&&main!=='double'
 const two=!stagger||main==='acorn'||main==='gas'||main==='torch'
 for(let side of [-1,1]){
  const gap=two?pitch:1.713*pitch
  const phase=side===1&&stagger?.731:.249
  for(let t=phase*gap-offset%gap;t<len;t+=gap){
   if(t<a.cut+.79||t>len-b.cut-.79)continue
   const x=a.x+dx*t-(w+.52)*side*dz,z=a.z+dz*t+(w+.52)*side*dx
   if(cam&&haveLight(x,z,26.962))continue
   const spacing=two?.664*pitch:.731*pitch
   if(haveLight(x,z,spacing))continue
   add(main,x,z,3,spacing*.788,cam?4.741:3.013,3.111,atan2(side*dz,-side*dx))
  }
 }
}


// The crossarm can turn slightly from pole to pole. Intersect the
// swept corridor with every wall, including very short building corners
// that might fall between samples. Allow a little travel in the wind.
function blocked(p,q){
 const W=1.207,dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz)
 const l=min(p.x,q.x)-W,t=min(p.z,q.z)-W,r=max(p.x,q.x)+W,b=max(p.z,q.z)+W
 const inRun=([x,z])=>[((x-p.x)*dx+(z-p.z)*dz)/len,((x-p.x)*dz-(z-p.z)*dx)/len]
 const cross=(a,h,u,H,w,v)=>{
  if(h>H)return cross(u,H,a,h,w,v)
  if(h>w||H<w)return false
  if(H===h)return max(a,u)>=-v&&min(a,u)<=v
  return abs(a+(u-a)*(w-h)/(H-h))<=v
 }
 const polys=new Set()
 for(let i=floor(l/32);i<=floor(r/32);i++)for(let j=floor(t/32);j<=floor(b/32);j++){
  for(const s of g.solids.at(32*i,32*j)){
   if(s.l>r||s.r<l||s.t>b||s.b<t)continue
   polys.add(s)
  }
 }
 for(const s of polys){
  const poly=s.p.map(inRun)
  let [a,h]=poly.at(-1)
  for(const [u,H]of poly){
   if((abs(H)<=W&&u>=0&&u<=len)||cross(a-len/2,h,u-len/2,H,W,len/2)||
       cross(a-len/2,h,u-len/2,H,-W,len/2)||cross(h,a,H,u,0,W)||cross(h,a,H,u,len,W))return true
   a=u;h=H
  }
 }
 return false
}

// Link supports along their own street. Gaps and changes of alignment
// break a run. Test the outer cables as well as the central messenger.
const spans=[],linked=new Set()
for(const p of out){
 if(!p.item.timber)continue
 if((Math.imul(round(p.x*100),83531)+Math.imul(round(p.z*100),311711))%7===0){
  p.item=p.item.name==='pole'?standard.transformerLamp:standard.transformer
 }
 for(const sign of [-1,1]){
  const ux=cos(p.a)*sign,uz=-sin(p.a)*sign
  let best,d=58.813
  for(const q of wood.within(p.x,p.z,d)){
   const x=q.x-p.x,z=q.z-p.z
   const f=x*ux+z*uz,e=abs(x*uz-z*ux)
   if(f<6.314||e>min(f*.306,6.415)||f+e>d||cos(q.a-p.a)<.844)continue
   const cross=blocked(p,q)
   if(!cross){d=f+e;best=q}
  }
  if(!best)continue
  const id=p.i*2+(sign>0?1:0),other=best.i*2+(sign>0?0:1)
  if(linked.has(id)||linked.has(other))continue
  linked.add(id);linked.add(other)
  spans.push([p.i,best.i])
 }
}
const buf=Buffer.alloc(8+out.length*12+spans.length*8)
buf.writeUInt32LE(out.length);buf.writeUInt32LE(spans.length,4)
let k=8
const stats={},sources={}
for(const p of out){
 buf.writeInt32LE(round(p.x*100),k)
 buf.writeInt32LE(round(p.z*100),k+4)
 buf.writeInt16LE(round(p.a*1e4),k+8)
 buf[k+10]=p.item.id;buf[k+11]=p.source;k+=12
 stats[p.item.name]=(stats[p.item.name]||0)+1
 sources[p.source]=(sources[p.source]||0)+1
}
for(const [a,b]of spans){
 buf.writeUInt32LE(a,k);buf.writeUInt32LE(b,k+4);k+=8
}
const bytes=gzipSync(buf,{level:9})
writeFileSync(new URL('lighting.bin',root),bytes)
writeFileSync(resolve(process.argv[2],'illumination.json'),JSON.stringify(out.map(p=>[p.x,p.z,p.a,p.item.name,p.source])))
console.log(out.length,'supports,',spans.length,'overhead spans,',bytes.length,'bytes',sources,stats)
