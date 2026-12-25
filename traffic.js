import {buildNow} from './construction.js'
import {section} from './traffic/sections.js'
import {pickupTraffic} from './traffic/pickups.js'
import {loadingBays} from './surface/main.js'
import {parkOffset} from './surface/bands.js'
import {paving} from './streets/asphalt.js'
import {team} from './traffic/team.js'
import {dispatch} from './traffic/dispatch.js'
import {giveWay,passPlayer} from './traffic/priority.js'
import {turnout,lateral,narrowPass,approach,streetLoad,streamOffset,lobbyOffset,rushQueue,freeStart} from './traffic/rush.js'
import {contact} from './contact.js'
import {pavementGrip} from './dynamics/surface.js'
import {contact as overlaps,hitVehicle,brakeLoose,looseWall} from './impact.js'
import {nightMix} from './nightState.js'
import {vehicleLights} from './vehicleLights.js'
import {drivers} from './driverLines.js'
import {stance} from './relief.js'
import * as T from 'three'

const limit=50,maxParked=44,maxDetached=20,capacity=limit+maxParked+maxDetached
import {autoPool} from './traffic/pools.js'
import {buildCar} from './traffic/factory.js'
import {styles,size} from './traffic/spec.js'
import {roadMaterials} from './traffic/finish.js'
import {motorists} from './traffic/drivers.js'

const palette=[0x364758,0xeeeae4,0xa7b4bb,0x7f2937,0x324d6a,0x283135,0xd2d1cc,0x264942,0x4c5862,0xa1a4a8,0x5c6872,0xe6e1d6,0xc2ad99,0xe6ebf1,0x791e26,0x646f49,0x244358,0x9e4f2e,0x30353c,0xdbdadd,0x175750,0xeff0ef,0x92a9ba,0x161a25]
const {abs,min,max,sqrt,hypot,atan2,PI}=Math
const sat=x=>min(1,max(0,x))

// Static versions used by the parking challenge and emergency crews.
export function vehicle(kind){
 return buildCar(kind,false,false).body
}
const cellKey=(x,z)=>Math.floor(x/40)*10000+Math.floor(z/40)
const regularRoad=s=>s.road.n&&!s.road.b&&['residential','tertiary','secondary','primary'].includes(s.road.t)
const busRoad=s=>['primary','secondary'].includes(s.road.t)&&s.road.n&&s.w>=4.57
const carType=p=>p<.34?0:p<.62?1:p<.722?2:p<.926?3:4
const carPaint=(k,r)=>new T.Color(k===2&&r()<.7?0xe9eaeb:palette[Math.floor(r()*palette.length)])
export function parkingPlan(graph){
 let seed=2919773
 const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const tiles=new Map(),allocation=new Map(),metered=new Set(),starts=graph.starts||[]
 const marked=[]
 function reserve(s,d,side,pin){
  const {w,dx,dz,a,b,len,road}=s,one=road.o
  if(/Terminal B|Airport Road|I-90|parkway|expressway|highway|\bbridge\b|tunnel|^Route |Storrow|Memorial Drive|Soldiers Field|Massachusetts Turnpike/i.test(road.n))return
  if(!regularRoad(s)||w<(one?3.34:3.92)||d<max(3.3,a.cut+6.3)||len-d<max(3.3,b.cut+6.3))return
  if(one&&side<0&&road.n==='Causeway Street')return // protected centre cycle track
  const width=s.pave?min(s.pave.w,s.pave.W):w
  if(s.pave&&width<(one?2.636:3.772))return
  const both=width>=(one?4.48:5.33)
  const mask=allocation.get(s.road)||0,bit=side<0?1:2
  if(!both&&mask&&mask!==bit)return
  // Fit real meter centroids to the rendered carriageway only where
  // centerlines and the municipal pavement polygons differ at the curb.
  let offset=w-1.04,heading=atan2(-dx,-dz)
  if(pin){
   if(abs(Math.cos(heading-pin[2]))<.958||abs(pin[3]-offset)>1.52)return
   offset=max(max(2.69,offset-(w>=5.25?.44:.18)),min(offset+.26,pin[3]))
   const diff=pin[2]-heading
   heading+=max(-.044,min(.044,Math.atan(Math.tan(diff))))
  }else heading+=(rand()-.5)*.031
  if(s.pave){
   const q=paving(s,d)
   offset=q.w+side*q.off-1.104
   heading=atan2(-dx,-dz)-Math.atan(s.pave.k+side*s.pave.m)+(heading-atan2(-dx,-dz))*.37
  }
  if(!one&&side<0)heading+=PI
  const x=a.x+d*dx-dz*side*offset,z=a.z+d*dz+dx*side*offset
  if(starts.some(([X,Z])=>(x-X)**2+(z-Z)**2<28**2))return
  // Width above includes the parked vehicle. Additional exclusion around
  // crossing segments covers unsplit intersections as well as junctions.
  if(graph.onRoad(x,z,3.65,s))return
  for(const f of [-2.44,0,2.44]){
   const X=x+dx*f,Z=z+dz*f
   if(graph.water.contains(X,Z)||graph.collides(X,Z,.84)||graph.solids.contains(X,Z))return
  }
  const key=cellKey(x,z)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const list=tiles.get(key+10000*i+j)
   if(list)for(const o of list){
    if((x-o.x)**2+(z-o.z)**2<5.91**2)return
   }
  }
  if(!tiles.has(key))tiles.set(key,[])
  const kind=width<3.98?(rand()<.55?3:0):carType(rand())
  tiles.get(key).push({x,z,kind,...size[kind],parked:true,yaw:heading,fx:-Math.sin(heading),fz:-Math.cos(heading),rgb:carPaint(kind,rand)})
  if(s.cycle?.lanes||s.mappedKerb)marked.push([tiles.get(key).at(-1),key,s,d,side,offset])
  allocation.set(s.road,mask|bit)
 }
 for(const [x,z,angle] of graph.parking||[]){
  const h=graph.nearest(x,z)
  if(!h||!regularRoad(h.s)||!Number.isFinite(angle)||h.d<2.25)continue
  metered.add(h.s)
  if(rand()<.76)reserve(h.s,h.t,(z-h.z)*h.s.dx-(x-h.x)*h.s.dz>0?1:-1,[x,z,angle,h.d])
 }
 for(const s of graph.segments){
  if(!regularRoad(s)||s.len<10||metered.has(s))continue
  const local=s.road.t==='residential',cambridge=graph.cambridge?.((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2)
  if(cambridge&&!local&&s.road.t!=='tertiary')continue
  const pitch=6.48+rand()*.64,density=local?.54:s.road.t==='primary'?.22:.37
  for(const side of [-1,1]){
   if(side>0&&s.w<5.35)continue
   // Curb parking is less common on the inner edges of divided main streets.
   if(side<0&&s.road.o&&s.road.t==='primary')continue
   for(let t=s.a.cut+5.15+rand()*pitch;t<s.len-s.b.cut-4;t+=pitch){
    if(rand()<density)reserve(s,t,side)
   }
  }
 }
 // Reconcile later bike treatments after sampling the meter layer.
 // This keeps unaffected streets, car types and colors stable.
 for(const [car,key,s,t,side,offset] of marked){
  const corrected=parkOffset(s,t,side,offset,car)
  const row=tiles.get(key)
  row.splice(row.indexOf(car),1)
  if(corrected<0)continue
  const {dx,dz}=s
  const dir=s.road.o?1:side
  let conflict=false
  for(const delta of [-car.halfLength,0,car.halfLength]){
   const d=t+delta
   const q=section(s,side,side>0?d:s.len-d)
   const through=streamOffset(s,dir,dir>0?d:s.len-d,{allocation},dir===side?1:0)*side*dir
   if(q.curbR-corrected-car.halfWidth<.098||corrected-through-car.halfWidth<1.383){
    conflict=true;break
   }
  }
  if(conflict)continue
  const x=car.x-(corrected-offset)*side*dz,z=car.z+(corrected-offset)*side*dx
  if(starts.some(([X,Z])=>(x-X)**2+(z-Z)**2<28**2)||graph.onRoad(x,z,3.55,s))continue
  if([-2.53,0,2.53].some(d=>graph.collides(x+dx*d,z+dz*d,.96)))continue
  const target=cellKey(x,z)
  let busy=false
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
   if(tiles.get(target+i*10000+j)?.some(c=>(x-c.x)**2+(z-c.z)**2<5.59**2))busy=true
  if(busy)continue
  if(!tiles.has(target))tiles.set(target,[])
  car.x=x;car.z=z
  car.yaw=atan2(-dx,-dz)+(!s.road.o&&side<0?PI:0)
  car.fx=-Math.sin(car.yaw);car.fz=-Math.cos(car.yaw)
  tiles.get(target).push(car)
 }
 // Hand-laid parking bays. Reject any that meet surveyed obstructions.
 // Process these last so a new forecourt never reshuffles existing curbs.
 for(const {x,z,kind,yaw,paint}of graph.offStreet||[]){
  const c={x,z,kind,yaw,...size[kind],fx:-Math.sin(yaw),fz:-Math.cos(yaw),parked:true,lot:true}
  const d=c.halfLength-c.halfWidth
  if([-d,0,d].some(t=>graph.collides(x+c.fx*t,z+c.fz*t,c.halfWidth+.06)))continue
  if([-1,1].some(i=>[-1,1].some(j=>graph.onRoad(
   x+c.fx*c.halfLength*i-c.fz*c.halfWidth*j,z+c.fz*c.halfLength*i+c.fx*c.halfWidth*j,.3))))continue
  const key=cellKey(x,z)
  let blocked=false
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const list=tiles.get(key+10000*i+j)
   if(list?.some(o=>overlaps(o,c)))blocked=true
  }
  if(blocked)continue
  if(!tiles.has(key))tiles.set(key,[])
  c.rgb=carPaint(kind,rand)
  if(paint!=null)c.rgb.setHex(paint)
  tiles.get(key).push(c)
 }
 // Drop-offs occupy the outside lane on the upper road. The lower
 // level follows the same curb in plan but has its own collision plane.
 if(graph.departures){
  const deck=graph.departures
  for(const [i,door] of deck.doors.entries()){
   if(i%7===5)continue
   for(const d of i%3?[9.6]:[-10,10]){
    const q=deck.path.sample(door.d+d,3.742,4),kind=[1,2,0,3,0][i%5]
    const key=cellKey(q.x,q.z)
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key).push({...q,...size[kind],fx:q.dx,fz:q.dz,kind,parked:true,deck,blinker:i*.146,rgb:carPaint(kind,rand)})
   }
  }
 }
 if(graph.onMain)loadingBays((x,z,yaw,kind,paint)=>{
  const key=cellKey(x,z)
  if(starts.some(([a,b])=>(x-a)**2+(z-b)**2<28**2))return
  if(!tiles.has(key))tiles.set(key,[])
  tiles.get(key).push({x,z,kind,yaw,fx:-Math.sin(yaw),fz:-Math.cos(yaw),parked:true,...size[kind],rgb:new T.Color(palette[paint])})
 })
 // Lanes run through the available pavement between parked vehicles.
 function lane(s,sign,d=s.len*.5){
  if(s.bridge?.trafficOffset)return s.bridge.trafficOffset(s,sign,d,null)
  if(s.road.lobbyLane)return lobbyOffset(sign)
  if(!s.bridge&&(s.mappedKerb||s.pave||s.cycle?.lanes))return streamOffset(s,sign,d,{allocation},0)
  if(s.road.parkway)return s.road.parkway.lanes===3?3.673:1.977
  if(s.bridge?.trench)return s.w>4.4?1.732:0
  if(s.bridge)return s.road.o?0:s.bridge.name==='Boston University Bridge'?(sign>0?3.272:3.556):2.097
  const mask=allocation.get(s.road)
  // Keep the through lane stable between consecutive blocks on wide
  // one-way boulevards, whether or not every curb has a parked car.
  if(s.road.o&&s.road.t==='primary'&&s.w>=5.25&&!(mask&1))return -min(1.94,s.w*.4)
  if(!mask)return s.road.o?(s.w>=3.45?s.w*.47:0):s.w*(s.w>6.25?.692:.48)
  if(s.road.o)return mask===3?0:mask===2?-min(1.94,s.w*.4):min(1.97,s.w*.47)
  if(mask&(sign>0?2:1))return max(.48,min(s.w-3.53,.5*(s.w-2.45)))
  return min(2.5,s.w*.54)
 }
 function nearby(x,z,out){
  out.length=0
  const key=cellKey(x,z)
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const list=tiles.get(key+10000*i+j)
   if(list)for(const p of list){
    const d=(x-p.x)**2+(z-p.z)**2
    if(d<115**2){p.dist=d;out.push(p)}
   }
  }
  out.sort((a,b)=>a.dist-b.dist)
 }
 return {lane,nearby,tiles,allocation}
}
function speed(s){
 return ({motorway:17,trunk:13,primary:10,secondary:9,tertiary:8})[s.road.t]||6.75
}
// Trace legal, mostly straight movements. Round intersections by cutting corners
// twice, keeping the length of each cut local to the intersection.
function trace(s,sign,start,rand,parking,bus,graph,lane){
 if(s.tube){
  const {track,length}=s.tube,d0=s.offset+start,side=s.tube.main?0:s.tube.id?(Math.floor(rand()*4)-1.5)*3.61:rand()>.5?1.93:-1.93
  const len=min(620,length-d0-8),path=[]
  const rush=graph.job?.express===s.tube,phase=rush?rand()*6:0
  for(let j=0;j<=Math.ceil(len/4);j++){
   const d=min(len,j*4),{x,z}=track.sample(d0+d,side,3.5)
   // Knots of slow traffic near the gradient changes. Leave gaps
   // between the two queues so a well timed lane change pays off.
   const wave=Math.sin((d0+d)*.0094+phase)
   path.push({x,z,d,v:rush?(side<0?16.4:13.7)+wave*5.2:side<0?22:17})
  }
  return {len,path}
 }
 const offset=(s,k,d)=>lane==null?parking.lane(s,k,d):streamOffset(s,k,d,parking,lane)
 let raw=[],len=0,last
 for(let i=0;i<110&&len<475;i++){
  const a=sign>0?s.a:s.b,b=sign>0?s.b:s.a,X=sign*s.dx,Z=sign*s.dz
  const d=i?0:start,pad=min(5.2,(s.len-d)*.34)
  const way=s.road.parkway
  const wb=way?.dir<0&&graph.parkway
  const station=(way?.d||0)+s.offset
  function mark(t,v=1){
   const l=offset(s,sign,t),u=wb?wb.weave(station+t,l):l
   raw.push({x:a.x+X*t-Z*u,z:a.z+Z*t+X*u,v:v*speed(s),deck:s.bridge})
  }
  mark(d+(!i?0:pad))
  if(wb&&station<2470&&station+s.len>2324){
   for(const at of [2328,2341,2363,2379,2394,2412,2434,2448,2465]){
    if(at-station>d+pad&&at-station<s.len-pad)mark(at-station,.613)
   }
  }
  let next=null,dir=1,best=-Infinity,turn=0
  for(const e of b.edges){
   if(e.tube||e===s||graph.dispatch?.offLimits?.(e)||e.road.t==='service'||(e.a!==b&&e.road.o))continue
   const k=e.a===b?1:-1,cos=k*(X*e.dx+Z*e.dz)
   if(cos<-.46||bus&&(!busRoad(e)||cos<.772))continue
   const match=e.road.n===s.road.n&&!!s.road.n
   const score=cos*(bus?1.66:lane!=null?.887:.56)+(match?(lane!=null?.625:.31):0)+rand()*1.15
   if(score>best){best=score;next=e;dir=k;turn=1-cos}
  }
  const corner=turn>.16
  if(lane!=null&&s.profile&&!wb||s.bridge?.trafficOffset&&s.len>21&&s.len<113){
   const end=!next?s.len:corner&&s.len-d>16?s.len-12:s.len-pad
   for(let t=d+(i?pad:0)+8.87;t<end-4;t+=8.87)mark(t)
  }
  if(!next){mark(s.len,.31);break}
  if(corner&&s.len-d>16)mark(s.len-12,.76)
  mark(s.len-pad,corner?.55:1)
  const x2=dir*next.dx,z2=dir*next.dz,l=offset(s,sign,s.len),l2=offset(next,dir,0)
  // Blend the incoming and outgoing lane offsets, including sharp right turns.
  const left=wb?wb.weave(station+s.len,l):l
  const right=wb&&next.road.parkway?.dir<0?wb.weave(station+s.len,l2):l2
  let x=b.x-(Z*left+z2*right)*.5,z=b.z+(X*left+x2*right)*.5
  if(s.bridge?.ramp&&s.road.o&&next.bridge===s.bridge&&!next.road.o){
   // The Storrow ramp meets the routing centreline. Place the corner
   // target on the actual northbound lane before rounding the turn.
   const side=X*z2-Z*x2
   if(side>.4){
    const p=(left*(X*x2+Z*z2)-right)/side
    x=b.x-Z*left+X*p;z=b.z+X*left+Z*p
   }
  }
  raw.push({x,z,deck:s.bridge||next.bridge,v:corner?4.7:min(speed(s),speed(next))})
  len+=s.len-d;s=next;sign=dir
 }
 for(let j=0;j<2;j++){
  const cut=[raw[0]]
  for(let i=1;i<raw.length;i++){
   const a=raw[i-1],b=raw[i],r=min(.25,2.9/(hypot(a.x-b.x,a.z-b.z)||1))
   for(const t of [r,1-r])cut.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,deck:t<.5?a.deck:b.deck,v:a.v+(b.v-a.v)*t})
  }
  cut.push(raw[raw.length-1]);raw=cut
 }
 const path=[]
 len=0
 for(const p of raw){
  if(last){
   const d=hypot(p.x-last.x,p.z-last.z)
   if(d<.12)continue
   len+=d
  }
  p.d=len;path.push(p);last=p
 }
 return {path,len}
}
function at(c,d,point){
 const path=c.path
 let i=c.i
 while(i>0&&d<path[i].d)i--
 while(i<path.length-2&&path[i+1].d<d)i++
 const a=path[i],b=path[i+1],k=sat((d-a.d)/(b.d-a.d))
 point.x=a.x+(b.x-a.x)*k;point.z=a.z+(b.z-a.z)*k
 point.v=a.v+(b.v-a.v)*k;point.deck=k<.5?a.deck:b.deck
}

export function addTraffic(...args){return buildNow(trafficSteps(...args))}
export function* trafficSteps(scene,graph){
 let seed=78231
 const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const cars=[],tiles=new Map(),parking=parkingPlan(graph),parked=[]
 yield .16
 const net=graph.transit
 net?.clearCurb(parking.tiles)
 const pickups=graph.desktop?graph.pickups=pickupTraffic(graph,parking,carPaint):null
 const incidents=graph.desktop?graph.dispatch=dispatch(graph,parking):null
 const crew=graph.desktop?team(scene,graph):null
 yield .23
 const active=[],detached=[],hidden=new Set()
 const key=(x,z)=>x*10000+z
 // Short seed sections keep spawn probabilities proportional to road length.
 for(const s of graph.segments.concat((graph.tubes||[]).flatMap(t=>t.list))){
  if(s.road.t==='service'||s.len<3)continue
  const n=Math.ceil(s.len/(graph.desktop?11.4:20))
  for(let i=0;i<n;i++){
   const d=s.len*(i+.5)/n,x=s.a.x+s.dx*d,z=s.a.z+s.dz*d
   const id=key(Math.floor(x/65),Math.floor(z/65))
   if(!tiles.has(id))tiles.set(id,[])
   tiles.get(id).push({s,x,z,d})
  }
 }
 function pool(g,material,name){
  const mesh=new T.InstancedMesh(g,material,capacity)
  mesh.frustumCulled=false;mesh.name=name;mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh);return mesh
 }
 yield .3
 const paints=roadMaterials(net?.signs,graph),pools=[]
 for(const {kind} of styles){
  pools.push([false,true].map(close=>autoPool(scene,kind,close,capacity,paints)))
  yield .3+.55*pools.length/styles.length
 }
 const driversPool=motorists(scene,limit+maxDetached)
 const shade=pool(new T.PlaneGeometry(3.25,6.61).rotateX(-PI/2).translate(0,.012,0),contact(),'Traffic shadows')
 const lighting=vehicleLights(scene,graph,limit+maxDetached)
 const transform=new T.Object3D(),here={},ahead={},trail={}
 let interval=0,tick=0,px,pz,time=0,hornUntil=0
 function rush(x,z,limit,initial){
  const bx=Math.floor(x/65),bz=Math.floor(z/65),near=[]
  for(let i=bx-3;i<=bx+3;i++)for(let j=bz-3;j<=bz+3;j++){
   const list=tiles.get(key(i,j))
   if(list)near.push(...list)
  }
  const options=rushQueue(graph,x,z,near,initial,rand)
  const peak=graph.rushHour
  let tried=0
  for(const {s,d,sign,lane} of options){
   if(s.tube&&s.offset+d>=s.tube.length-62)continue
   const fx=s.dx*sign,fz=s.dz*sign
   if(!s.tube){
    const a=sign>0?s.a:s.b,u=streamOffset(s,sign,d,parking,lane)
    const p={x:a.x+fx*d-fz*u,z:a.z+fz*d+fx*u,deck:s.bridge}
    if(!freeStart(cars,p,fx,fz,peak))continue
   }
   if(++tried>limit*5+14)break
   const route=trace(s,sign,d,rand,parking,false,graph,lane)
   if(route.len<54)continue
   const p=route.path[0]
   if(pickups?.occupied(p)||graph.commuting?.occupied(p,4.13)||!freeStart(cars,p,fx,fz,peak)||graph.dispatch?.closed?.(p.x,p.z,6))continue
   if(!s.tube&&!s.bridge&&graph.collides(p.x,p.z,.987))continue
   if(graph.player&&hypot(p.x-graph.player.x,p.z-graph.player.z)<12)continue
   const kind=carType(rand()),rgb=carPaint(kind,rand)
   const rush=rand(),pace=.867+rand()*.27+rush*.121
   const red=s.tube?Infinity:graph.signalSpeed?.(p.x,p.z,fx,fz,size[kind].halfLength)??Infinity
   cars.push({...route,...size[kind],kind,rgb,fx,fz,x:p.x,z:p.z,deck:p.deck,i:0,d:0,age:initial?.798:0,name:s.road.n,lane,
    pace,speed:min(red,p.v*pace*(initial?.63+.33*rand()-.264*peak:.87)),wait:0,blocked:0,alpha:0,
    patience:1-rush,react:0,nextBeep:0})
   if(!--limit)break
  }
 }
 function spawn(x,z){
  const local=graph.nearest(x,z)?.s?.road,bx=Math.floor(x/65),bz=Math.floor(z/65)
  const race=graph.raceTraffic
  const options=[],wantsBus=!net&&!graph.under&&!cars.some(c=>c.bus)&&rand()<.23
  for(let i=bx-3;i<=bx+3;i++)for(let j=bz-3;j<=bz+3;j++){
   for(const o of tiles.get(key(i,j))||[]){
    if((o.s.tube||null)!==(graph.under||null))continue
    const dist=hypot(o.x-x,o.z-z)
    if(dist<(tick<2?28:72)||dist>151)continue
    if(o.s.road.n==='Science Park'||o.s.road.slip||graph.parkway?.stopped(o.x,o.z,5)||graph.reserved?.(o.x,o.z)||cars.some(c=>(c.x-o.x)**2+(c.z-o.z)**2<(race?14:23)**2))continue
    const same=local&&(local===o.s.road||local.n&&local.n===o.s.road.n)
    const along=cars.filter(c=>c.name===o.s.road.n).length
    const onRoute=race?.(o.x,o.z)
    const rank=(onRoute&&along<10?2.55:0)+(wantsBus&&busRoad(o.s)?.78:0)+(same&&along<2?1.7:1)+(o.s.w>4?.22:0)-(onRoute?.11:.32)*along+rand()-dist*.003
    options.push({...o,rank})
   }
  }
  options.sort((a,b)=>b.rank-a.rank)
  for(const {s,d,x:X,z:Z} of options.slice(0,15)){
   const sign=s.road.o?1:((x-X)*s.dx+(z-Z)*s.dz>0?1:-1)*(rand()<.68?1:-1)
   const bus=!!(wantsBus&&busRoad(s))
   const route=trace(s,sign,sign>0?d:s.len-d,rand,parking,bus,graph)
   if(route.len<(bus?105:54))continue
   const kind=bus?5:carType(rand())
   const rgb=carPaint(kind,rand)
   const p=route.path[0]
   if(graph.reserved?.(p.x,p.z)||graph.commuting?.occupied(p,bus?8.26:4.13))continue
   cars.push({...route,...size[kind],bus,kind,rgb,x:p.x,z:p.z,deck:p.deck,i:0,d:0,age:0,name:s.road.n,
    pace:bus?.84:.91+rand()*.28,speed:p.v,wait:0,blocked:0,alpha:0})
   return true
  }
  return false
 }
 function forEachVisible(fn){
  for(const c of active)if(!c.detached)fn(c)
  for(const c of detached)fn(c)
 }
 function floorAt(c){
  if(c===graph.player||graph.under)return graph.driveHeight||graph.height
  return c.deck?.height||graph.height
 }
 // A footbridge computes height from its current route and station.
 // Call height on its deck, including on a turn or a stair landing.
 function differentLevels(deck,c){
  const {x,z,deck:other}=c
  if((!deck&&!other)||deck===other)return false
  const a=deck?.height?.(x,z)??graph.height(x,z)
  const b=other?.height?.(x,z)??graph.height(x,z)
  return abs(a-b)>2.2
 }
 function separate(a,b){
  if(a===b)return false
  if(a===graph.player&&graph.aboard&&!graph.aboard.land)return true
  return differentLevels(a===graph.player?graph.over:a?.deck,b)
 }
 function position(c,player=false){
  const pose=stance(floorAt(c),c.x,c.z,c.yaw,player?c.truck?.wheelbase||2.715:styles[c.kind].z1-styles[c.kind].z0,player?c.truck?.track:undefined)
  transform.position.set(c.x,pose.y+(player?0:.005),c.z)
  transform.rotation.set(pose.pitch+(c.pitch||0),c.yaw,pose.bank+(c.roll||0),'YXZ')
  transform.scale.setScalar(1);transform.updateMatrix()
  return transform.matrix
 }
 function draw(c){
  const {alpha}=c
  position(c)
  const d=(c.x-px)**2+(c.z-pz)**2
  const radius=c.bus?65:c.parked?26:45
  const close=c.windowUntil>time||d<(radius+(c.close?4:0))**2
  c.close=close
  const elapsed=time-c.lastHonk
  const flash=elapsed<.13||elapsed>.22&&elapsed<.41
  pools[c.kind][Number(close)].draw(c,transform.matrix,time,flash)
  if(close)driversPool.draw(c,transform.matrix,time,graph.player)
  lighting.traffic(c,transform.matrix,flash)
  const k=sqrt(alpha)
  transform.scale.set(c.bus||c.kind>6?1.33*k:k,k,c.bus?2.36*k:c.kind>6?k*c.halfLength/2.4:k)
  transform.updateMatrix();shade.setMatrixAt(shade.count++,transform.matrix)
 }
 // A hard hit can pop the nearest wheel cover off the other car. All
 // airborne and rolling covers share a single draw call, bounded in count.
 const pieces=[]
 const disc=new T.CylinderGeometry(.205,.205,.034,18).toNonIndexed()
 const colors=[]
 for(let i=0;i<disc.attributes.position.count;i+=3){
  const value=i<108?.46:(i/3)%2?.86:.19
  for(let j=0;j<3;j++)colors.push(value*.9,value*.95,value)
 }
 disc.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const caps=pool(disc,new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.48}),'Loose hubcaps')
 function eject(c){
  const side=c.hitX<0?-1:1,d=c.hitZ>0?-1:1
  const x=c.x+1.04*(c.fx*d*c.halfLength*.61-c.fz*side*c.halfWidth)
  const z=c.z+1.04*(c.fz*d*c.halfLength*.61+c.fx*side*c.halfWidth)
  const impulse=side*(2.2+c.damage*3)
  if(pieces.length===12)pieces.shift()
  pieces.push({x,z,deck:c.deck,y:floorAt(c)(x,z)+.36,vx:c.vx*.47-c.fz*impulse,
   vz:c.vz*.47+c.fx*impulse,vy:1.8+c.damage*2.1,spin:0,t:0})
 }
 function scatter(dt){
  caps.count=0
  for(let i=pieces.length-1;i>=0;i--){
   const a=pieces[i]
   a.t+=dt
   if(a.t>5){pieces.splice(i,1);continue}
   const tilt=1.48*sat((2.5-a.t)*1.25)+.16*Math.sin(a.t*14)*sat(3-a.t)
   const X=a.x+dt*a.vx,Z=a.z+dt*a.vz
   if(graph.collides(X,Z,.18)){a.vx*=-.27;a.vz*=-.27}
   else{a.x=X;a.z=Z}
   const floor=floorAt(a)(a.x,a.z)+.025+.205*abs(Math.sin(tilt))
   a.vy-=9.81*dt;a.y+=a.vy*dt
   if(a.y<floor){
    a.y=floor;a.vy=max(0,-.48*a.vy-.18)
    const slow=Math.exp(-dt*(a.t>2?6:1.36))
    a.vx*=slow;a.vz*=slow
   }
   a.spin+=dt*hypot(a.vx,a.vz)/.205
   transform.position.set(a.x,a.y,a.z)
   transform.rotation.set(0,atan2(a.vx,a.vz)+PI,tilt,'YZX')
   transform.rotateY(a.spin);transform.scale.setScalar(sat((5-a.t)*2))
   transform.updateMatrix();caps.setMatrixAt(caps.count++,transform.matrix)
  }
  caps.visible=caps.count>0;caps.instanceMatrix.needsUpdate=true
 }
 // Assign a voice when a driver first speaks, not according to their
 // cruising speed. Each new group of six speakers draws the full cast.
 const cast=[]
 let lastVoice=-1
 function castDriver(){
  if(!cast.length)cast.push(...drivers.keys())
  const pool=cast.length>1?cast.filter(i=>i!==lastVoice):cast
  const id=pool[Math.floor(Math.random()*pool.length)]
  cast.splice(cast.indexOf(id),1)
  return lastVoice=id
 }
 function rage(c,reason,nearMiss=false){
  if(c.beacon||c.zone!=null||c.parked&&!c.pickup||c.nextRage>time&&(reason!=='crash'||c.lastReason==='crash'))return
  c.lastReason=reason;c.lastHonk=time
  if(!nearMiss)graph.manners?.quarrel(reason)
  const heat=graph.temper||0
  c.nextRage=time+4.5+rand()*2.5-heat*1.65
  c.temper=sat((c.temper||0)+.3+.26*heat)
  if(graph.onRage?.({x:c.x,z:c.z,reason,driver:c,castDriver,temper:c.temper})){
   c.spokeAt=time;c.windowUntil=time+(c.shoutFor||3.1)
   graph.speaker=c
  }
 }

 // Keep the player on the car's original controller. A struck AI car or
 // parked car leaves its lane/parking slot and becomes a free rigid body.
 function dislodge(c){
  const speed=c.speed||0
  c.detached=true
  const body={...c,source:c,rollAt:c.d||0,alpha:1,vx:speed*c.fx,vz:speed*c.fz,spin:0,braking:!c.parked}
  if(body.beacon){body.beacon=false;body.red=body.blue=0}
  detached.push(body)
  return body
 }
 function dent(c,h){
  if(h.speed<1)return
  const dx=h.x-c.x,dz=h.z-c.z,X=-c.fz*dx+c.fx*dz,Z=-c.fx*dx-c.fz*dz
  const strength=sat((h.speed-2.8)/(c.bus?33:19))
  // Retain a second separate crease. Brushing the first site again
  // must not heal a hard hit to the opposite corner.
  const distinct=c.damage&&hypot(c.hitX-X,c.hitZ-Z)>.96
  if(strength>(distinct?c.scar||0:c.damage||0)+.086)graph.fragments?.panel(c,h,X,Z,strength)
  if(distinct&&strength>(c.scar||0)){
   const promote=strength>c.damage
   c.scar=promote?c.damage:strength
   c.scarX=promote?c.hitX:max(-c.halfWidth,min(c.halfWidth,X))
   c.scarZ=promote?c.hitZ:max(-c.halfLength,min(c.halfLength,Z))
  }
  if(strength>(c.damage||0)){
   c.hitX=max(-c.halfWidth,min(c.halfWidth,X))
   c.hitZ=max(-c.halfLength,min(c.halfLength,Z))
   const pop=!c.bus&&!(c.damage>.58)&&strength>.58
   c.damage=strength
   if(pop){
    eject(c)
    c.missing=(c.hitX<0?-1:1)*(c.hitZ<0?1:2)
   }
  }
  c.pitch=.035*Z*strength;c.roll=-.125*X*strength
 }
 function touch(p,c,chain){
  if(c===net?.riding||c===net?.want||c.detached&&!c.source||!overlaps(p,c)||separate(p,c)||graph.reserved?.(c.x,c.z))return
  const fixed=!c.source&&detached.length>=maxDetached
  const body=c.source||fixed?c:dislodge(c)
  const h=hitVehicle(p,body,graph,body.parked?'parked':'car',fixed,chain)
  if(chain)dent(p,h)
  if(!fixed)dent(body,h)
  if(!chain&&h.speed>.6)rage(body,'crash')
 }
 // Physics calls this every substep, including on slower phones. Collision
 // detection must not depend on the renderer seeing a frame of overlap.
 graph.resolveTraffic=p=>{
  for(const c of active)touch(p,c,false)
  for(const c of detached)touch(p,c,false)
 }
 function moveLoose(dt){
  for(const c of detached){
   const speed=hypot(c.vx,c.vz)
   if(speed<.005&&abs(c.spin)<.005&&!c.roll&&!c.pitch)continue
   const limit=speed>.01?graph.walkerLimit?.(c.x,c.z,c.vx/speed,c.vz/speed,c.halfLength)??Infinity:Infinity
   brakeLoose(c,graph,dt,limit)
   c.pitch*=Math.exp(-dt*7);c.roll*=Math.exp(-dt*6)
   if(abs(c.pitch)+abs(c.roll)<.001)c.roll=c.pitch=0
   const yaw=c.yaw+c.spin*dt,X=c.x+c.vx*dt,Z=c.z+c.vz*dt
   const fx=-Math.sin(yaw),fz=-Math.cos(yaw)
   if(!graph.inBounds(X,Z)||graph.walkerOccupied?.(X,Z,yaw,c.halfLength,c.halfWidth)){
    c.vx*=-.21;c.vz*=-.21;c.spin*=-.26
   }else if(!looseWall(c,graph,X,Z,yaw,fx,fz)){
    c.x=X;c.z=Z;c.yaw=yaw;c.fx=fx;c.fz=fz
    c.rollAt+=dt*(fx*c.vx+fz*c.vz)
   }
   for(const o of active)touch(c,o,true)
   for(const o of detached)if(o!==c)touch(c,o,true)
  }
 }
 // Closest point on the swept centre line. Pedestrians check this before
 // entering a crosswalk. The player is handled by the walker controller.
 // Pass the caller's deck explicitly. People crossing the street below
 // a footbridge are still at street level when the player is above them.
 graph.trafficNear=(x,z,r=1,seconds=1.3,deck=null)=>{
  function near(c){
   if(c.detached&&!c.source)return false
   const dx=x-c.x,dz=z-c.z
   const forward=dx*c.fx+dz*c.fz,side=dx*c.fz-dz*c.fx
   if(!c.source)return abs(side)<r+c.halfWidth&&forward>=-c.halfLength-r&&forward<c.halfLength+r+(c.speed||0)*seconds&&!differentLevels(deck,c)
   const t=max(0,min(seconds,(c.vx*dx+c.vz*dz)/(c.vx*c.vx+c.vz*c.vz+.00001)))
   const X=dx-t*c.vx,Z=dz-t*c.vz
   return abs(X*c.fx+Z*c.fz)<c.halfLength+r&&abs(X*c.fz-Z*c.fx)<c.halfWidth+r&&!differentLevels(deck,c)
  }
  return active.some(near)||detached.some(near)
 }
 function reset(){
  net?.reset();incidents?.reset();pickups?.reset()
  for(const c of detached)c.source.detached=false
  active.length=cars.length=parked.length=detached.length=pieces.length=0
  graph.speaker=null;graph.honkCool=0
  interval=tick=hornUntil=0;px=pz=undefined;hidden.clear()
 }
 function updateTraffic(x,z,dt){
  if(hypot(x-px,z-pz)>220)reset()
  dt=min(.1,max(0,dt||0));interval-=dt;time+=dt
  const player=graph.player
  const ux=player?-Math.sin(player.yaw):0,uz=player?-Math.cos(player.yaw):-1
  px=x;pz=z
  for(let i=detached.length-1;i>=0;i--){
   const c=detached[i],d=hypot(x-c.x,z-c.z)
   if(d>130||graph.reserved?.(c.x,c.z)){
    c.source.detached=false;detached.splice(i,1)
   }else c.alpha=sat((130-d)/20)
  }
  net?.step(cars,x,z,dt,!tick)
  const density=streetLoad(graph)
  const weather=density&&!graph.under?graph.weather:null
  const slippery=weather&&(weather.snow||weather.wet)
  incidents?.before(cars,x,z,dt,!!density)
  const unit=incidents?.unit
  const cap=density||(graph.raceTraffic?24:11)
  if(interval<=0&&cars.length<cap){
   if(density){
    rush(x,z,min(cap-cars.length,tick===0?cap:4),!tick)
    interval=.226-graph.rushHour*.082
   }else{
    const n=tick===0?cap:1
    for(let i=0;i<n&&cars.length<cap;i++)if(!spawn(x,z))break
    interval=graph.raceTraffic?.17:.45
   }
  }
  tick++
  shade.count=active.length=0
  if(graph.under)parked.length=0
  else parking.nearby(x,z,parked)
  const radius=min(115,sqrt(parked[maxParked]?.dist??13225))
  for(let i=0;i<min(maxParked,parked.length);i++){
   const p=parked[i]
   if(p.detached||incidents?.day.closed(p.x,p.z,2.53)||incidents?.streets.blocked(p.x,p.z,3.181)||graph.north?.docked?.(p.x,p.z,3))continue
   // Keep curb slots clear at custom starts and when leaving a challenge.
   if(graph.reserved?.(p.x,p.z)||(tick===1||graph.onFoot)&&player&&hypot(p.x-player.x,p.z-player.z)<(player.halfLength||2.31)+3.69&&overlaps(player,p))hidden.add(p)
   if(hidden.has(p)){
    if(p.dist<18**2||graph.onFoot&&hypot(p.x-player.x,p.z-player.z)<(player.halfLength||2.31)+3.69||graph.reserved?.(p.x,p.z))continue
    hidden.delete(p)
   }
   p.alpha=sat((radius-sqrt(p.dist))/13)
   if(p.alpha>0)active.push(p)
  }
  pickups?.update(active,cars,x,z,dt,tick===1,!!density)
  incidents?.streets.active(active)
  if(unit)passPlayer(graph,unit,parked)
  for(let i=cars.length-1;i>=0;i--){
   const c=cars[i],dx=x-c.x,dz=z-c.z,distance=hypot(dx,dz)
   const priority=net?.riding||net?.want,held=c===priority
   if(!held&&(c.detached||graph.north?.docked?.(c.x,c.z,3)||distance>186||graph.reserved?.(c.x,c.z)||c.len-c.d<.15||c.wait>26&&distance>18)){
    cars.splice(i,1);continue
   }
   at(c,c.d+(c.bus?5:c.beacon?3.64:2.4),ahead);at(c,c.d-(c.bus?4:c.beacon?2.9:1.68),trail)
   const vx=ahead.x-trail.x,vz=ahead.z-trail.z,length=hypot(vx,vz)||1
   const bend=c.fx?atan2(-c.fx*vz+c.fz*vx,c.fx*vx+c.fz*vz):0
   const response=1-Math.exp(-dt*9)
   c.steering=(c.steering||0)+(max(-.43,min(.43,bend*(c.bus?6.2:2.711)/max(.14,dt*c.speed)))-(c.steering||0))*response
   c.fx=vx/length;c.fz=vz/length
   // Anticipate turns from the same spline followed by the steering rack.
   at(c,c.d+max(14,c.speed*2.384),here)
   const off=(here.z-c.z)*c.fx-(here.x-c.x)*c.fz
   if(abs(off)>3.05&&c.speed<14){c.indicate=Math.sign(off);c.cancelAt=c.d+7}
   else if(c.d>c.cancelAt)c.indicate=0
   // Leave a longer rolling gap on slick streets and slow down before
   // bends. Keep emergency braking, walk signals and priority units intact.
   const grip=slippery&&c!==unit&&!graph.submerged?.(c.x,c.z)?pavementGrip(weather.wet,weather.snow,c.speed):1
   const pace=sqrt(grip)
   let target=c.pace*ahead.v*(.35+.65*pace)
   if(graph.rail&&!graph.under&&!c.deck)target=min(target,graph.rail.limit(c))
   const avoid=(X,Z,side,stop)=>{
    const forward=c.fx*X+c.fz*Z
    if(forward>0&&forward*pace<24&&abs(c.fz*X-c.fx*Z)<side)
     target=min(target,max(0,(forward-stop)*.94*pace))
   }
   const side=abs(c.fx*uz-c.fz*ux),along=abs(c.fx*ux+c.fz*uz)
   const hW=c.halfWidth,hL=c.halfLength
   const signalLimit=graph.under?Infinity:graph.signalSpeed?.(c.x,c.z,c.fx,c.fz,hL,c,dt)??Infinity
   if(c===unit){
    if(signalLimit<Infinity)target=min(target,max(7.32,signalLimit))
   }else{
    target=min(target,signalLimit)
    if(unit||c.merged||c.makeWay){
     giveWay(c,unit,dt)
     target=min(target,c.yieldSpeed)
    }
   }
   if(incidents?.streets.event||c.detour||pickups?.rows.length){
    incidents?.streets.route(c)
    pickups?.route(c)
    target=min(target,c.workLimit)
   }
   const W=player?.halfWidth??.935,L=player?.halfLength??2.31
   const halfWidth=hW+side*L+along*W,halfLength=hL+side*W+along*L
   const gap=dx*c.fx+dz*c.fz-halfLength,offset=abs(dx*c.fz-dz*c.fx)
   const closing=c.speed-(player?.v||0)*(c.fx*ux+c.fz*uz)
   const sameFloor=!separate(player,c)
   if(sameFloor&&distance<14&&graph.manners?.pass(c,dx,dz,ux,uz))rage(c,'cutoff',true)
   if(graph.operating!==false&&!graph.onFoot&&sameFloor&&offset<halfWidth+.32&&gap>-.8&&gap<12&&target>1){
    if(gap<max(2,closing*.9)&&closing>4&&side>.24)rage(c,'cutoff')
    c.blocked+=dt
    if(c.blocked>(c.pace>1.06?.74:1.45)*(1-.46*(graph.temper||0))&&gap<5&&c.speed<2.5)rage(c,'blocked')
   }else c.blocked=0
   if(sameFloor&&graph.onFoot)avoid(player.x-c.x,player.z-c.z,halfWidth+.23,halfLength+1.72)
   else if(sameFloor)avoid(dx,dz,halfWidth+.23,halfLength+1.72)
   for(const o of detached)if(!separate(c,o))avoid(o.x-c.x,o.z-c.z,hW+o.halfWidth+.57,hL+o.halfLength+2.1)
   const keyAtCar=cellKey(c.x,c.z)
   let parkingGap=Infinity
   for(let row=-1;!graph.under&&row<=1;row++)for(let col=-1;col<=1;col++){
    const list=parking.tiles.get(keyAtCar+row*10000+col)
    if(!list)continue
    for(const p of list){
     const X=p.x-c.x,Z=p.z-c.z
     if(X*X+Z*Z>26**2||p.detached||hidden.has(p)||graph.reserved?.(p.x,p.z))continue
     const dot=abs(p.fx*c.fx+p.fz*c.fz),cross=abs(p.fx*c.fz-p.fz*c.fx)
     const lateral=abs(c.fz*X-c.fx*Z)-hW-2.48*cross-.97*dot
     const forward=c.fx*X+c.fz*Z
     let clearance=max(lateral,abs(forward)-hL-.98*cross-2.48*dot)
     if(c.kind===9&&clearance<.32){
      // A long step van swings its cab into the lane first. Test both
      // boxes so a parked sedan's projected corner cannot erase its tail.
      clearance=max(abs(c.fz*X-c.fx*Z)-hW-p.halfLength*cross-p.halfWidth*dot,
       abs(forward)-hL-p.halfWidth*cross-p.halfLength*dot,
       abs(p.fz*X-p.fx*Z)-p.halfWidth-hL*cross-hW*dot,
       abs(p.fx*X+p.fz*Z)-p.halfLength-hW*cross-hL*dot)
     }
     parkingGap=min(parkingGap,clearance)
     if(!c.service&&!c.beacon&&lateral<.1&&forward>0&&dot>.956)target=min(target,max(0,(forward-hL-3.4)*.98))
    }
   }
   const spaceForBus=density&&priority?turnout(priority,c):0
   const roadSpeed=target
   let stopped=Infinity,spacing=Infinity
   if(density&&sameFloor&&offset<halfWidth+.36&&gap>0&&!graph.onFoot&&abs(player?.v||0)<2.43)stopped=gap
   for(let j=0;j<cars.length;j++){
    if(i===j||cars[j].detached)continue
    const o=cars[j]
    const X=o.x-c.x,Z=o.z-c.z
    if(abs(X)>40||abs(Z)>40||separate(c,o))continue
    const dot=o.fx*c.fx+o.fz*c.fz
    if(c===unit){
     const across=abs(X*c.fz-Z*c.fx)
     if(across<hW+o.halfWidth+.136)avoid(X,Z,hW+o.halfWidth+.14,hL+o.halfLength+1.042)
     continue
    }
    if(o===unit&&dot>-.1&&X*c.fx+Z*c.fz<0)continue
    if(held&&dot<-.71&&abs(c.fz*X-c.fx*Z)>hW+o.halfWidth+.147)continue
    if(density&&dot<-.747&&narrowPass(c,o,X,Z,dot))continue
    if(density&&c.patience!=null&&dot>.851){
     const forward=X*c.fx+Z*c.fz
     if(forward>0&&abs(X*c.fz-Z*c.fx)<hW+o.halfWidth+.304){
      const space=forward-hL-o.halfLength
      spacing=min(spacing,space)
      if(o.speed<2.15)stopped=min(stopped,space)
      // Hold a moving headway, then close the gap as the queue stops.
      const room=space-(1.112+c.patience*1.11+.426*(1-graph.rushHour))
      target=min(target,max(0,min(sqrt(max(0,o.speed*o.speed+10.51*grip*room)),room*.974*pace+.126*o.speed)))
     }
    }else if(density&&dot<-.747&&c.slipTo&&c.wait<1.8){
     const wanted=target
     avoid(X,Z,hW+(o.bus?1.56:1.26),hL+(o.bus?8.32:5.03))
     if((X*c.fx+Z*c.fz)>hL+o.halfLength+.84)target=min(wanted,max(target,.93))
    }else avoid(X,Z,hW+(o.bus?1.56:1.26),hL+(o.bus?8.32:5.03))
    if(!o.fx||abs(dot)>.89||j>i)continue
    // Give the older stream priority at crossing roads.
    const vx=c.fx*c.speed-o.fx*o.speed,vz=c.fz*c.speed-o.fz*o.speed
    const t=((o.x-c.x)*vx+(o.z-c.z)*vz)/(vx*vx+vz*vz+.01)
    if(t>0&&t<2.25&&(o.x-c.x-t*vx)**2+(o.z-c.z-t*vz)**2<23)target=min(target,1.2)
   }
   if(density&&c.patience!=null)target=approach(graph,c,x,z,stopped,spacing,target,dt,time,cars)
   // A stopped bus must be able to finish a wide turn. If a pair of
   // vehicles is still interlocked on green, allow a crawl through the
   // conflict. The occupied bus has priority in the clearance pass below.
   if(held||c===unit){
    if(c.dwell||signalLimit<.31&&held||target>1.3)c.holdUp=0
    else c.holdUp=(c.holdUp||0)+dt
    if(c.holdUp>(held?4.75:1.783))target=min(roadSpeed,max(target,held?1.567:2.931))
   }
   if(c.service)target=min(target,net.limit(c,dt))
   const limit=graph.under?Infinity:min(graph.walkerLimit?.(c.x,c.z,c.fx,c.fz,hL)??Infinity,graph.commuting?.limit(c,at)??Infinity)
   c.braking=min(limit,target)<c.speed-1||c.speed<.45
   const had=c.speed
   c.speed=min(limit,c.speed+min(2.85*pace*dt,max(target-c.speed,-7.5*dt)))
   if(c.age>0){
    const pitch=c.speed<.1?0:max(-.016,min(.031,(c.speed-had)*.0044/max(.013,dt)))
    c.pitch=(c.pitch||0)+(pitch-(c.pitch||0))*response
    const bank=max(-.041,min(.041,-c.speed*c.speed*c.steering*.00263))
    c.roll=(c.roll||0)+(bank-(c.roll||0))*response
   }
   c.wait=c.speed<.25?c.wait+dt:0
   c.d+=c.speed*dt;c.age+=dt
   while(c.i<c.path.length-2&&c.path[c.i+1].d<c.d)c.i++
   at(c,c.d,here);c.x=here.x;c.z=here.z;c.deck=here.deck
   if(density)lateral(c,dt,c.veer||spaceForBus||c.makeWay||c.detour)
   if(!held&&!c.beacon&&(parkingGap<-.09||graph.reserved?.(c.x,c.z))){cars.splice(i,1);continue}
   c.alpha=held?1:sat(min(c.beacon?1:(parkingGap+.09)/.27,c.age*1.4,(c.len-c.d)/10,(181-distance)/25,distance<18?1:26-c.wait))
   c.yaw=atan2(-c.fx,-c.fz)-(c.leaning||0)
  }
  // Resolve occasional conflicting movements from disconnected junctions.
  // Test both oriented footprints so legal side-by-side passes stay visible.
  for(let i=0;i<cars.length;i++){
   const c=cars[i]
   const w=c.bus?1.28:c.kind>=6?c.halfWidth:.951,l=c.kind>=5?c.halfLength:2.46
   let space=Infinity
   for(let j=0;j<i;j++){
    const o=cars[j],X=o.x-c.x,Z=o.z-c.z
    if(X*X+Z*Z>132||separate(c,o))continue
    const W=o.bus?1.28:o.kind>=6?o.halfWidth:.951,L=o.kind>=5?o.halfLength:2.46
    const dot=abs(o.fx*c.fx+o.fz*c.fz),cross=abs(o.fx*c.fz-o.fz*c.fx)
    space=min(space,max(abs(c.fx*X+c.fz*Z)-l-L*dot-W*cross,
     abs(c.fz*X-c.fx*Z)-w-W*dot-L*cross,
     abs(o.fx*X+o.fz*Z)-L-l*dot-w*cross,
     abs(o.fz*X-o.fx*Z)-W-w*dot-l*cross))
   }
   if(space<=0){cars.splice(i--,1);continue}
   c.alpha=min(c.alpha,sat(space/.44))
   if(c.alpha>0)active.push(c)
  }
  incidents?.after(cars)
  if(net)net.live=cars.filter(c=>c.service&&!c.detached)
  // A skidded vehicle can come to rest diagonally across another lane.
  // Resolve approaching drivers against it even when it has stopped moving.
  for(const c of detached)for(const o of active)if(!o.parked)touch(c,o,true)
  const steps=Math.ceil(dt*90)
  for(let i=0;i<steps;i++){
   if(detached.length)moveLoose(dt/steps)
   if(player&&!graph.onFoot&&(!graph.aboard||graph.aboard.land)&&(detached.length||i===0))graph.resolveTraffic(player)
  }
  if(pieces.length||caps.count)scatter(dt)
  // Check the curb against the final positions of any dislodged cars.
  crew?.(incidents.streets.event,x,z,time)
  forEachVisible(draw)
  lighting.flush(player,nightMix.value&&player?position(player,true):null)
  driversPool.flush()
  for(const pair of pools)for(const mesh of pair)mesh.flush()
  shade.visible=shade.count>0;shade.instanceMatrix.needsUpdate=true
 }
 updateTraffic.parking=parking
 updateTraffic.forEachVisible=forEachVisible
 updateTraffic.centerStart=(p,h)=>{
  const s=h.s
  if(!graph.desktop||!s.profile||h.challenge||h.shopView||!Number.isFinite(h.t))return
  const sign=-(Math.sin(p.yaw)*s.dx+Math.cos(p.yaw)*s.dz)>0?1:-1
  if(sign<0&&s.road.o)return
  const k=streamOffset(s,sign,sign>0?h.t:s.len-h.t,parking,0)
  const x=h.x-k*s.dz*sign,z=h.z+k*s.dx*sign
  if(!graph.inBounds(x,z)||[-1.36,0,1.36].some(t=>graph.collides(x+t*s.dx,z+t*s.dz,1.02,s.bridge)))return
  p.x=x;p.z=z
 }
 updateTraffic.nearPool=kind=>pools[kind][1]
 updateTraffic.now=()=>time
 updateTraffic.reset=reset
 updateTraffic.honk=()=>{
  if(time<hornUntil)return
  let nearest,range=36
  for(const c of active){
   if(c.parked&&!c.pickup||c.detached||separate(graph.player,c)||c.nextRage>time)continue
   let d=hypot(c.x-px,c.z-pz)
   if(c.pickup&&d<21)d*=.165
   if(d<range){range=d;nearest=c}
  }
  if(nearest){
   if(nearest.pickup)pickups?.hurry(nearest)
   rage(nearest,nearest.pickup?'pickup':'horn');hornUntil=time+4.5
  }
 }
 return updateTraffic
}
