// Fit a survey point to real Cambridge paving or to the exposed curb
// of the driving network. Use the geometry of the object for clearances.
// Run after the junction, transit and curb fits.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {nearby} from '../../nearby.js'
import {clamp,random} from '../../roads.js'
import {mass} from '../../streets/headhouses.js'
import {catalogue} from '../../streets/inventory.js'
import {fixtureMap} from './fixtureMap.js'
const {cos,sin,hypot,atan2,PI,min,max,abs,floor,round}=Math
const {g,root,inv,details,cam,at,xy,pointList,uv,snap,pose,safe,reserve,records}=await fixtureMap()
const hardware=nearby([],10),out=[],rand=random(15167)
function install(p,def,paint,point,reason){
 const row={...p,def,paint,key:out.length,point,reason}
 reserve(p.x,p.z,p.halfWidth+.052,p.halfLength+.04,p.yaw)
 out.push(row);hardware.add(row)
 return row
}
function has(x,z,r,f){
 for(const a of hardware.within(x,z,r))if(f(a))return true
 return false
}
function place(type,paint,x,z,{a,atCurb=false,stay=false,reach=3.9,side=.493,slide=1.92,reason='survey',swivel=0}={}){
 if(!g.inBounds(x,z))return
 const def=catalogue[type]
 const point={x,z},cam=g.cambridge(x,z)
 const edge=snap(x,z,reach)
 const w=def.halfWidth+.066,d=def.halfLength+.06
 if(!edge&&atCurb)return
 const face=edge?atan2(edge.q.dz,-edge.q.dx)+swivel:(()=>{
  const hit=g.nearest(x,z)
  return hit?atan2(hit.x-x,hit.z-z)+swivel:0
 })()
 const yaw=a??face
 if(!atCurb&&(stay||!edge||edge.v>.34+d)){
  const p=pose(x,z,yaw,w,d)
  if(safe(p,cam))return install(p,def,paint,point,reason)
 }
 if(!edge||stay)return
 const {q,s}=edge,b=min(1.97,abs(cos(swivel))*d+abs(sin(swivel))*w+.159)
 const v=max(b,side)
 const offsets=[0,.278,-.278,.557,-.557,.891,-.891,1.34,-1.34,1.858,-1.858,2.461,-2.461,3.084,-3.084]
 for(const u of offsets){
  if(abs(u)>slide)break
  if(s+u<-.11||s+u>q.L+.11)continue
  for(const offset of [v,v+.22,v-.169,v+.496]){
   if(offset+1e-6<b||offset+d>(q.w||2.8)+.24)continue
   const [X,Z]=at(q,clamp(s+u,0,q.L),offset)
   const r=pose(X,Z,face,w,d)
   if(safe(r,cam))return install(r,def,paint,point,reason)
  }
 }
}

// Preserve the different castings and paint schemes used in neighboring
// cities. The bonnet code is an appearance cue only.
const colors=['SILVER','BLUE','GREEN','ORANGE','RED','BLACK']
for(const row of cam('Hydrants')){
 if(!row.geometry||row.properties.LIFECYCLESTATUS==='IS')continue
 const ink=(row.properties.HYDRANT_COLOR||'').trim().toUpperCase()
 const [x,z]=xy(row.geometry.coordinates)
 place('hydrant',max(0,colors.indexOf(ink)),x,z,{side:.605,atCurb:hypot(x+2360,z+1309)<1})
}
for(const [x,z] of pointList('somPosts.geojson')){
 if(!has(x,z,4.7,p=>p.def.name==='hydrant'))place('hydrant',6,x,z,{side:.598})
}
for(const [x,z] of pointList('bosPosts.geojson')){
 if(!g.inBounds(x,z)||has(x,z,4.77,p=>p.def.name==='hydrant'))continue
 place('hydrant',7,x,z,{side:.632})
}
for(const [x,z] of inv.hydrant){
 if(g.cambridge(x,z)||g.city(x,z)==='Somerville'||has(x,z,10.77,p=>p.def.name==='hydrant'))continue
 place('hydrant',7,x,z,{side:.59})
}
// Two black bike rings outside the 1001 Boylston lobby, red rings either
// side of the hydrant at the florist in Central Square.
for(const [x,z,paint] of [[-1108.5,759.24,0],[-1101,756.45,0],[-2359.325,-1311.812,1],[-2367.339,-1302.072,1]]){
 place('ring',paint,x,z,{atCurb:true,reason:'view',side:.672})
}
// The August 2026 view looks across from 10 Prospect. Align the pair
// of carts to the tree opening and the signs to the rings either side.
place('sign',6,-2358.817,-1312.429,{atCurb:true,side:.617,reason:'view'})
place('sign',1,-2366.39,-1303.226,{atCurb:true,side:.478,reason:'view',swivel:-2.703})
for(const [x,z,yaw] of [[-2362.764,-1307.632,-2.271],[-2363.383,-1306.88,-2.218]]){
 place('cart',0,x,z,{stay:true,a:yaw,reason:'view'})
}
const onFlorist=(x,z)=>{
 const u=x+2361.527,v=z+1310.256
 return abs(v*.772-u*.635)<12.133&&abs(u*.772+v*.635)<4.09
}
for(const [x,z] of inv.mail){
 // At the Berklee corner the box is just around the return on Mass Ave.
 const berklee=hypot(x+1020.3,z-745.3)<.8
 place('mail',0,berklee?-1033.39:x,berklee?748.9:z,{side:.771,slide:2.49,reason:berklee?'view':'survey'})
}
for(const [x,z] of inv.alarm)place('alarm',g.cambridge(x,z)?1:0,x,z,{side:.616})
for(const [x,z,f] of pointList('barrels.geojson')){
 const solar=f.TYPE==='BB',blue=f.OWNER==='RECYCLE'
 place(solar?(blue?'solar':'compactor'):(blue?'recycle':'barrel'),0,x,z,{side:.729})
}
const som=records('somerville.json')
for(const [x,z,t] of som.bins){
 const blue=t==='MR'||t==='BBR'
 place(t.startsWith('BB')?(blue?'solar':'compactor'):(blue?'recycle':'barrel'),1,x,z,{side:.739})
 if(t==='BBCOMBO')place('solar',1,x,z,{atCurb:true,side:.731})
}
for(const [key,r] of [['bins',false],['recycle',true]]){
 for(const [x,z] of inv[key]){
  if(has(x,z,g.cambridge(x,z)||g.city(x,z)==='Somerville'?5.8:1.56,p=>p.def.effect===(r?'cans':'cups')))continue
  const square=!g.parks.contains(x,z)&&rand()<.61
  place(square?r?'solar':'compactor':r?'recycle':'barrel',1,x,z,{side:.804})
 }
}
for(const [name,key] of [['box','news'],['tap','drink'],['case','cabinet'],['pump','pump']]){
 for(const [x,z]of inv[key])place(name,0,x,z,{side:.727})
}

// Metered spaces are surveyed as polygons in Cambridge and points in
// Boston. Only the actively metered game blocks receive parking heads.
// Keep the in-service retail curb free at Lyrik and on the central plaza.
const central=(x,z)=>{
 const dx=x-mass[0],dz=z-mass[1]
 const u=dx*cos(mass[2])+dz*sin(mass[2]),v=dz*cos(mass[2])-dx*sin(mass[2])
 return u> -102&&u<171&&abs(v)<17
}
for(const [x,z,twin] of som.meters){
  place(twin?'double':'meter',2,x,z,{side:.501,atCurb:true,reach:4.52})
}
const spaces=[]
const parking=cam('MeteredParkingSpaces')
if(parking.length!==details.parking.length)throw Error('Parking spaces do not match the Cambridge base survey')
for(const [i,[x,z]]of details.parking.entries()){
 const p=parking[i].properties
 if(p.Status!=='In Service'||central(x,z))continue
 spaces.push({x,z,cam:true})
}
for(const [x,z]of inv.meter){
 if(x> -1141&&x< -1055&&abs(z-(756.57-(x+1101)*.37))<5.3)continue
 spaces.push({x,z,cam:false})
}
const bays=nearby(spaces,11)
for(const p of spaces){
 if(p.done)continue
 const {x,z,cam}=p
 const q=snap(x,z,4.96)
 if(!q)continue
 const h=g.nearest(x,z)
 if(!h||h.s.road.b||h.s.road.u||h.s.road.parkway||/motorway|trunk/.test(h.s.road.t))continue
 const twin=[...bays.within(x,z,7.241)].find(b=>{
  if(p===b||b.done||b.cam!==cam)return false
  const [a]=uv(q.q,b.x,b.z)
  const d=abs(q.s-a)
  return d>5.23&&d<7.2&&abs((x-b.x)*q.q.dz-(z-b.z)*q.q.dx)<.716
 })
 const late={side:.514,atCurb:true,reach:4.96,slide:1.42}
 if(twin){
  const X=(x+twin.x)*.5,Z=(z+twin.z)*.5
  const pair=place('double',cam?1:0,X,Z,late)
  if(pair){p.done=twin.done=true;continue}
 }
 if(!has(x,z,2.26,p=>p.def.effect==='change'))p.done=!!place('meter',cam?1:0,x,z,late)
}


// Park furniture faces its path. Use the long direction of Cambridge
// benches and the closest path in the parks around the Charles.
function bench(x,z,a){
 const way=g.esplanade.path(x,z,10),h=way||g.nearest(x,z)
 let face=h?atan2(h.x-x,h.z-z):null
 if(a!=null){
  face=a+PI/2+(face!=null&&cos(face-a-PI/2)<0?PI:0)
 }
 if(has(x,z,1.56,p=>p.def.name==='bench'))return
 place('bench',rand()<.33?1:0,x,z,{a:face,side:1.12,stay:true})
}
for(const p of details.benches)bench(...p)
for(const [x,z] of inv.bench)if(!g.cambridge(x,z))bench(x,z)
const camRacks=cam('BikeRacks')
for(const [i,[x,z]]of details.racks.entries()){
 const attrs=camRacks[i].properties
 if(attrs.Status!=='Existing'||onFlorist(x,z)||has(x,z,.684,p=>p.def.effect==='bike'||p.def.name==='ring'||p.def.name==='rack'))continue
 const onBike=rand()<.376,ring=hypot(x+2360,z+1309)<55||central(x,z)||rand()<.204
 const paint=ring?1:rand()<.716?2:0
 const fitted=onBike&&place('cycle',paint,x,z,{side:.848,slide:.88})
 if(!fitted)place(ring?'ring':'rack',paint,x,z,{side:.663,slide:.89})
}
for(const [x,z]of inv.rack){
 if(g.cambridge(x,z)||has(x,z,1.122,p=>['ring','rack','cycle'].includes(p.def.name)))continue
 const paint=g.city(x,z)==='Somerville'?2:0
 if(rand()<.421&&place('cycle',paint,x,z,{side:.882}))continue
 place(rand()<.622?'ring':'rack',paint,x,z,{side:.697})
}

// Inferred curb rules and newspaper boxes are set dressing. The placement
// is based on the length and use of each curb, not the legal restrictions
// of any particular space. Each sign faces the driving direction.
const seed=random(582311)
const isMeter=p=>p.def.effect==='change'
const clutter=(x,z)=>has(x,z,27,p=>p.def.name==='sign')
for(const s of g.segments){
 const {a,b,w,len,dx,dz,road}=s
 if(s.bridge||road.b||road.u||road.damDrive||road.slip||road.parkway||/motorway|trunk|service|link|track/.test(road.t)||!road.n||w<2.63)continue
 const local=/residential|living/.test(road.t)
 const space=local?61:46
 for(const side of [-1,1]){
  for(let u=9.43+seed()*.52*space+a.cut;u<len-b.cut-7.02;u+=space+seed()*17){
   const x=a.x+dx*u-dz*side*(w+.491),z=a.z+dz*u+dx*side*(w+.491)
   if(clutter(x,z)||!g.inBounds(x,z)||g.parks.contains(x,z))continue
   const cam=g.cambridge(x,z),retail=has(x,z,11,isMeter)
   const town=g.city(x,z)
   if(local&&!retail&&seed()<.301)continue
   const yaw=road.o&&side<0?.36:-.36
   const paint=retail?0:local?(cam?3:town==='Somerville'?4:2):seed()<.49?1:seed()<.73?5:6
   const pole=place('sign',paint,x,z,{atCurb:true,swivel:yaw,side:.682,reach:2.378,reason:'context'})
   if(!pole||!retail||seed()>.097||has(x,z,86,p=>p.def.name==='box'))continue
   place('box',floor(seed()*3),x+dx*1.31,z+dz*1.31,{side:.76,reason:'context',atCurb:true})
  }
 }
}
function stats(items){
 const nums={}
 for(const a of items)nums[a.def.name]=(nums[a.def.name]||0)+1
 return nums
}
console.log('Fitted',out.length,stats(out))
const b=Buffer.alloc(4+out.length*12)
b.writeUInt32LE(1)
for(const [i,p] of out.entries()){
 const k=i*12+4
 b.writeInt32LE(round(p.x*100),k)
 b.writeInt32LE(round(p.z*100),k+4)
 b.writeInt16LE(round(atan2(sin(p.yaw),cos(p.yaw))*10000),k+8)
 b[k+10]=p.def.kind
 b[k+11]=p.paint
}
const bytes=gzipSync(b,{level:9})
writeFileSync(resolve(process.argv[2],'fitted.json'),JSON.stringify(out.map(p=>[p.x,p.z,p.yaw,p.def.name,p.paint,p.reason,p.point.x,p.point.z])))
writeFileSync(new URL('fittings.bin',root),bytes)
console.log(bytes.length,'bytes')
