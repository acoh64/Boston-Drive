// Align public survey points and contextual fixtures with playable pavement.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {pavement} from '../traffic/pavement.js'
import {installSections} from '../../traffic/sections.js'
import {curbPlan} from '../../traffic/stops.js'
import {busNetwork} from '../../traffic/transit.js'
import {nearby} from '../../nearby.js'
import {clamp} from '../../roads.js'
import {contact} from '../../impact.js'
import {parseRim,unpack} from '../../streets/rim.js'
import {mass,shelters,reserveStation} from '../../streets/headhouses.js'
import {atCentralPortal} from '../../centralStation.js'
const {cos,sin,hypot,atan2,abs,round}=Math
const root=new URL('../../dist/',import.meta.url)
const read=k=>readFileSync(new URL(k,root))
const array=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
const records=(name,src=process.argv[2])=>JSON.parse(readFileSync(resolve(src,name)))
export async function fixtureMap({priorLights=true,priorTrees=true}={}){
 const {g,data}=await world(),inv=records('fixtures.json')
 const details=JSON.parse(gunzipSync(read('details.bin')))
 const cam=(file)=>records(file+'.geojson',process.argv[3]).features
 installSections(g,array(read('sections.bin')))
 g.transit=busNetwork(g,JSON.parse(read('bus.json')))
 curbPlan(g)
 reserveStation(g,details)
 const {surface}=pavement()
 const tiles=parseRim(array(gunzipSync(read('curbs.bin'))))
 const ledges=nearby([],21),zones=nearby([],8)
 function reserve(x,z,halfWidth,halfLength=halfWidth,yaw=0){
  zones.add({x,z,yaw,halfWidth,halfLength})
 }
 const at=(q,d=0,v=0)=>[q.x+q.dx*d-q.dz*v,q.z+q.dz*d+q.dx*v]
 for(const tile of tiles.values()){
  const {edges,footpaths}=unpack(tile)
  for(const q of edges){
   if(q.L<.445||q.type!==16&&q.w<.86)continue
   const n=Math.ceil(q.L/6.9)
   for(let j=0;j<n;j++){
    const [x,z]=at(q,(j+.5)*q.L/n)
    ledges.add({x,z,q})
   }
  }
  for(const p of footpaths){
   const [x,z]=at(p,0,.751)
   reserve(x,z,.926,.771,atan2(-p.dz,p.dx))
  }
 }
 for(const row of g.corners.nodes){
  for(const [x,z,,k] of row[5])reserve(x*.01,z*.01,k===2?.39:.289)
 }
 for(const [q,r] of [[details.lamps,.28],[details.period,.28],[details.trees,.353],[details.poles,.312],[details.subway,2.11]]){
  if(!priorTrees&&q===details.trees)continue
  if(priorLights||q===details.trees||q===details.subway)for(const [x,z] of q)reserve(x,z,r)
 }
 for(const [,u,v,,len] of shelters){
  const c=cos(mass[2]),s=sin(mass[2])
  reserve(mass[0]+u*c-v*s,mass[1]+u*s+v*c,len+.32,1.48,-mass[2])
 }
 const xy=([lon,lat])=>[(lon+71.075)*82290,(42.354-lat)*111150]
 function pointList(k){
  return records(k).features.filter(i=>i.geometry).map(f=>[...xy(f.geometry.coordinates),f.properties])
 }
 function uv(q,x,z){
  const u=x-q.x,v=z-q.z
  return [u*q.dx+v*q.dz,v*q.dx-u*q.dz]
 }
 function snap(x,z,maxD=4){
  let best=Infinity,point
  const cam=g.cambridge(x,z)
  for(const {q}of ledges.within(x,z,maxD+3.6)){
   if((q.type===16)!==cam)continue
   const [u,v]=uv(q,x,z),s=clamp(u,0,q.L)
   const d=hypot((u-s)*1.46,v-.508)
   if(d>=best||d>maxD)continue
   best=d
   point={q,s,v,d}
  }
  return point
 }
 function pose(x,z,a,w,l){
  // Test the positions the game reads, including rounding at the kerb.
  const yaw=round(atan2(sin(a),cos(a))*1e4)*.0001
  return {x:round(x*100)*.01,z:round(z*100)*.01,yaw,halfWidth:w,halfLength:l}
 }
 function safe(p,cam){
  const {x,z,yaw,halfWidth:w,halfLength:d}=p
  if(!g.inBounds(x,z)||g.clearFixture?.(x,z)||atCentralPortal(x,z))return false
  for(const q of zones.within(x,z,15))if(contact(p,q))return false
  const c=cos(yaw),s=sin(yaw),h=g.height(x,z)
  const check=(X,Z)=>{
   if(g.solids.contains(X,Z)||g.water.contains(X,Z)||g.beaches?.contains(X,Z))return false
   if(g.onRoad(X,Z,cam?-.68:.021))return false
   if(cam){
    const k=surface(X,Z)
    if(k===1||k===5)return false
   }
   return abs(g.height(X,Z)-h)<.194
  }
  if(!check(x,z))return false
  for(const a of [-w,w])for(const b of [-d,d]){
   if(!check(x+c*a+s*b,z-s*a+c*b))return false
  }
  return true
 }
 return {g,data,root,inv,details,cam,at,xy,pointList,uv,snap,pose,safe,reserve,zones,ledges,surface,read,array,records}
}
