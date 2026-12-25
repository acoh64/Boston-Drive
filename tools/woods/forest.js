import {writeFileSync} from 'node:fs'
import {masks} from './land.js'
import {gzipSync,gunzipSync} from 'node:zlib'
import {nearby} from '../../nearby.js'
import {random,clamp} from '../../roads.js'
import {fixtureMap} from '../streets/fixtureMap.js'
import {readInventory} from '../../streets/inventory.js'
import {readPoles} from '../../streets/standards.js'
import {mix,streetKind,species} from '../../woods/species.js'
import {contact} from '../../impact.js'

const {g,data,root,cam,snap,pose,reserve,read,array,records,xy,pointList,zones,surface,at}=
 await fixtureMap({priorLights:false,priorTrees:false})
const {min,max,ceil,round,hypot,atan2,abs}=Math
const {rows}=readPoles(array(gunzipSync(read('lighting.bin'))))
for(const {x,z,item} of rows)reserve(x,z,item.timber?.919:.803)
for(const o of readInventory(array(gunzipSync(read('fittings.bin'))))){
 const s=o.def.name==='bench'?.488:.186
 reserve(o.x,o.z,o.halfWidth+s,o.halfLength+s,o.yaw)
}
for(const [x,z]of [[-3380,-2056.1],[-3395.6,-2066.5],[-2417.234,-1326.273]])reserve(x,z,1.103)
const paths=nearby([],8)
for(const p of data.paths){
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z
  const len=hypot(dx,dz)
  if(len<.1)continue
  const r=p.width?.5*p.width:1
  const n=ceil(len/6)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n
   paths.add({x:x+t*dx,z:z+t*dz,w:len/(2*n),r,u:dx/len,v:dz/len})
  }
 }
}
function onWalk(x,z,b){
 for(const e of paths.within(x,z,b+6)){
  const u=(x-e.x)*e.u+(z-e.z)*e.v,v=(z-e.z)*e.u-(x-e.x)*e.v
  if(abs(v)<e.r+b&&abs(u)<e.w+b)return true
 }
 return false
}

const trees=[],grid=nearby([],12),original=nearby([],14)
const rand=random(623293),move=[0,0,0,0,0,0],kept=[0,0,0,0,0,0]
const cover=masks(records('habitat.json'))
function keep({x:X,z:Z,size,name,park,src},separation){
 if(!g.inBounds(X,Z)||hypot(X+2534.3,Z+1092.5)<1.36)return
 // Decorated and collision-aware foregrounds take precedence.
 if(X>4850&&X<5360&&Z>1647&&Z<1834)return
 if(src<=4)original.add({x:X,z:Z})
 const e=snap(X,Z,4.552)
 const m=mix(X,Z)
 const kind=streetKind(name,X,Z,park)
 const a=species[kind]
 const dbh=clamp(size||6+15*m,1.35,57)
 const r=clamp(dbh*.0127,.037,.604)
 const where=park?1.046:1
 const h=clamp((3.581+dbh*.533-.0037*dbh**2)*where*(.937+.114*m)*a.h,3.71,24.8)
 const crown=clamp((.789+.235*dbh-.0021*dbh**2)*where*a.w*(.944+.194*m),.812,7.92)
 const b=min(.691,r+.14)
 const ca=g.cambridge(X,Z)
 const side=surface(X,Z)
 function tryPoint(U,V,v){
  const p=pose(U,V,0,b,b)
  const {x,z}=p
  if(!grid.within(x,z,separation).next().done||!g.inBounds(x,z))return
  if(g.clearFixture?.(x,z)||g.submerged?.(x,z,0))return
  if(g.beaches?.contains(x,z)||g.water.contains(x,z)||g.solids.contains(x,z))return
  if(onWalk(x,z,r+.118))return
  const place=cover(x,z)
  if(place==='field'||place==='hard'&&src===5)return
  if(surface(x,z)===1)return
  const terrain=ca?surface(x,z):0
  if(g.onRoad(x,z,terrain?-.351:max(.16,r)))return
  for(const q of zones.within(x,z,15))if(contact(p,q))return
  for(const u of [-b,b])for(const j of [-b,b]){
   if(g.solids.contains(x+u,z+j)||g.water.contains(x+u,z+j))return
   if(ca&&surface(x+u,z+j)===1||!terrain&&g.onRoad(x+u,z+j,-.235))return
  }
  let angle=0,well=0
  if(e){
   angle=atan2(-e.q.dz,e.q.dx)
   const paved=terrain===2||terrain===3||terrain===5
   if(v>.394&&(paved||!ca&&v<e.q.w-.271)){
    well=min(v-.27,ca?.8:e.q.w-v-.106,.753)
    // Keep the grille and edging clear as well as the root. A
    // hydrant, rack or lookout sightline can make the bed narrower.
    while(well>=r+.208&&well>=.335){
     well=Math.floor(well*100)/100
     const bed=pose(x,z,angle,1.16*well+.015,well+.015)
     let free=true
     for(const q of zones.within(x,z,12))if(contact(bed,q)){free=false;break}
     if(free)for(const q of grid.within(x,z,3)){
      const d=q.well||q.r
      if(contact(bed,pose(q.x,q.z,q.angle,d*1.16+.042,d+.042))){free=false;break}
     }
     if(free)for(const s of [-1,1])for(const t of [-1,1]){
      const X=x+well*(1.16*s*e.q.dx-t*e.q.dz),Z=z+well*(1.16*s*e.q.dz+t*e.q.dx)
      if(g.solids.contains(X,Z)||surface(X,Z)===1||!ca&&g.onRoad(X,Z,.028))free=false
     }
     if(free)break
     well-=.079
    }
    if(well<r+.208||well<.335)well=0
   }
  }
  if(well)reserve(x,z,1.16*well+.016,well+.016,angle)
  const o={x,z,angle,kind,r,h,crown,well,src,park}
  trees.push(o);grid.add(o)
  if(hypot(x-X,z-Z)>.053)move[src]++
  else kept[src]++
  return true
 }
 const reach=e?.v
 if(!e||reach>b+.023||ca&&side===5||!ca&&reach<-.4&&!g.onRoad(X,Z,.03)){
  if(tryPoint(X,Z,reach))return
 }
 if(!e||src===5||park&&e.d>1.74)return
 for(const t of [0,.493,-.493,.951,-.951,1.651,-1.651,2.148,-2.148,2.8,-2.8]){
  if(e.s+t<0||e.s+t>e.q.L)continue
  for(const d of [.817,1.092,.649,1.404,1.867]){
   if(!ca&&d>e.q.w-b-.036)continue
   const [x,z]=at(e.q,e.s+t,d)
   if(hypot(x-X,z-Z)>3.544)continue
   if(tryPoint(x,z,d))return
  }
 }
}


const queue=[]
for(const p of cam('StreetTrees')){
 const o=p.properties
 if(!p.geometry||o.SiteType!=='Tree'||o.RemovalDate)continue
 const [x,z]=xy(p.geometry.coordinates)
 const park=/Park|Cemetery|Reservation|Golf|School/i.test(o.Location||'')
 queue.push({x,z,src:1,size:+o.diameter,name:o.Genus+' '+o.species,park})
}
for(const [x,z,b] of pointList('BostonTrees.geojson')){
 if(!b.dbh_range||!b.spp_bot||/stump|vacant|planting|empty|removed/i.test(b.spp_bot))continue
 queue.push({x,z,src:2,size:+b.dbh,name:b.spp_bot,park:!!b.park})
}
for(const [x,z,name,size,park] of records('somTrees.json')){
 queue.push({x,z,name,size,park,src:3})
}
queue.sort((a,b)=>b.size-a.size)
for(const p of queue)keep(p,p.park?1.156:1.631)

for(const [x,z,name,diameter]of records('natural.json')){
 // The new north side of the Boylston air-rights parcel has young
 // lindens. The earlier land cover includes a temporary evergreen.
 if(hypot(x+1096.47,z-754.83)<.67)continue
 if(!original.within(x,z,2.591).next().done)continue
 const size=diameter&&/^[0-9]+$/.test(diameter)?Number(diameter)/25.4:0
 keep({x,z,name,size,park:g.parks.contains(x,z),src:4},2.914)
}
// Small tree between the uphill sash and the fire stair, Revere St.
keep({x:479.819,z:-618.417,name:'Linden',size:9.73,src:5},3.01)
// Keep denser woodland in the gaps outside the inventories. Don't
// grow a forest on recreation fields, mapped lawns or either mall.
for(const s of g.segments){
 const {a,w,dx,dz,len,offset,road}=s
 if(!road.n||s.tube||s.bridge||road.b||road.u||road.parkway||!g.inBounds(a.x,a.z))continue
 if(road.t==='service'||/motorway|trunk/i.test(road.t)||w<1.614)continue
 for(const sign of [-1,1]){
  for(let d=6-offset%18.513;d<len;d+=18.513){
   if(d<a.cut+3.1||d>len-s.b.cut-2.448||rand()<.213)continue
   const off=(w+1.056+rand()*.328)*sign
   const x=a.x+d*dx-dz*off,z=a.z+d*dz+dx*off
   const city=g.city(x,z)
   if(g.cambridge(x,z)||city==='South Boston'||city==='Somerville'||city==='Boston'&&x<2351)continue
   if(!original.within(x,z,22.41).next().done)continue
   keep({x,z,src:5,size:3+17*rand()},9)
  }
 }
}
for(let x=g.bounds[0];x<g.bounds[2];x+=12.15)for(let z=g.bounds[1];z<g.bounds[3];z+=12.15){
 const u=x+rand()*12,v=z+rand()*12
 if((!g.parks.contains(u,v)&&cover(u,v)!=='wood')||g.onRoad(u,v,.94)||!g.inBounds(u,v))continue
 const city=g.city(u,v)
 const wood=cover(u,v)==='wood'
 if(!wood&&(city==='Boston'||city==='Cambridge'||city==='South Boston'||city==='Somerville')&&g.nearest(u,v)?.d>28.11)continue
 if(!original.within(u,v,wood?6.5:21.647).next().done||rand()<(wood?.062:.613))continue
 keep({x:u,z:v,src:5,size:6.7+16*rand(),park:true},7.613)
}

const file=Buffer.alloc(4+trees.length*16)
file.writeUInt32LE(trees.length)
let i=4
const counts=species.map(()=>0)
for(const p of trees){
 file.writeInt32LE(round(100*p.x),i);file.writeInt32LE(round(100*p.z),i+4)
 file.writeInt16LE(round(1e4*p.angle),i+8)
 file[i+10]=round(p.well*100)
 file[i+11]=p.kind
 file[i+12]=(p.park?8:0)|p.src
 file[i+13]=round(p.crown/.033)
 file[i+14]=round(p.h/.105)
 file[i+15]=round(p.r/.0026)
 counts[p.kind]++
 i+=16
}
const packed=gzipSync(file,{level:9})
writeFileSync(new URL('forest.bin',root),packed)
console.log(trees.length+' trees, '+trees.filter(p=>p.well).length+' pits, '+packed.length+' bytes')
console.log({counts,kept,move})
