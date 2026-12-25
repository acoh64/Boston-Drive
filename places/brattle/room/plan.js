import {floorPlan} from '../../space.js'
import {site} from '../site.js'

// Metres along West St and away from the storefront. Shelves and collision
// boxes share one layout. Face 1 and -1 are single rows against a wall.
export const pitch=3.7,bay=.913
export const flights=[
 {i:0,a:-4.16,half:1.051,d:11.1,end:17.44,count:22},
 {i:1,a:4.43,half:.805,d:17.44,end:11.1,count:22}
]
export const racks=[[],[],[]]
function rack(level,a,start,n,section,face=0){
 racks[level].push({a,d:start+bay*n/2,b:bay*n,n,w:face?.294:.563,section,face})
}
const lines=[-4.04,-2.36,-.57,1.26,3.08]
const sections=[
 ['Art','Fiction','Poetry','New England','Mystery'],
 ['Politics','History','Biography','Travel','Gardening'],
 ['Atlases','First editions','Leather','Illustrated','Fine press']
]
for(const level of [0,1,2]){
 for(const [i,a] of lines.entries()){
  if(level===2&&i!==0&&i!==4)continue
  rack(level,a,level===0?5.83:4,level===0?4:6,sections[level][i])
 }
 rack(level,-5.075,1.36,10,'',1)
 rack(level,5.13,level?1.36:5.93,level?10:11,'',-1)
}
for(const [level,labels] of [
 [0,['','Science fiction','Boston','Literature','Art history']],
 [1,['','Books on books','World history','Magic','Circus']],
 [2,['Bindings','Local history','Voyages','Americana','']]
]){
 for(const [i,label] of labels.entries()){
  if(label)rack(level,lines[i],11.16,6,label)
 }
}
rack(0,-3.18,1.74,3,'Paperbacks')
rack(2,-5.075,10.49,9,'',1)
rack(2,-2.36,1.18,3,'Signed')
rack(2,1.26,1.18,3,'Archives')
export const displays=[
 [{a:.4,d:3.11,w:2.24,b:1.48},{a:3.92,d:3.3,w:2.59,b:3.26}],
 [{a:.36,d:1.54,w:3.65,b:1.42}],
 [{a:.08,d:5.95,w:3.32,b:1.21}]
]
const stations=[
 ['browse','Browse books',-1.42,2.92,.4,3.43,'look'],
 ['maps','Maps & prints',.06,3.285,.22,1.46,'look'],
 ['rare','Rare books',.23,7.41,.04,5.62,'star']
]
const spec={...site,start:[-1.55,1.377,-1.02,6.74],pitch:-.067,exit:[-1.56,.845,-1.56,0],
 leave:'Exit to West St',pace:3.19,longWalk:true,upstairs:'Brattle Book Shop  ·  Upstairs'}
const {abs,min}=Math
const square=({a,d,w,b},pad=.294)=>[a-w/2-pad,a+w/2+pad,d-b/2-pad,d+b/2+pad]
const run=f=>f.end-f.d
const middle=f=>(f.end+f.d)/2
const active=(i,f)=>i===f.i||i===f.i+1
const width=f=>f.half-.344
const inLane=(a,d,f)=>abs(a-f.a)<width(f)+1e-6&&d>=11.1&&d<=17.44
function story(i){
 const fixtures=[...racks[i].map(r=>square(r)),...displays[i].map(r=>square(r,.31))]
 const via=[]
 if(!i)fixtures.push([-5.45,-2.065,-1,1.252],[-1.058,5.52,-1,1.252])
 for(const f of flights){
  if(!active(i,f))continue
  const near=i===1,d=middle(f)
  // Only the central overlap belongs to two navigation meshes. A barrier
  // closes the far end under the treads and prevents shortcutting a rail.
  for(const dir of [-1,1]){
   const x=f.a+dir*f.half
   fixtures.push([x-.344,x+.344,10.772,17.77])
  }
  fixtures.push([f.a-f.half-.247,f.a+f.half+.247,near?10.772:d+.315,near?d-.315:19.34])
  via.push([f.a,near?18.01:10.54],[f.a,d])
 }
 const walk=floorPlan({...spec,limits:[-4.955,4.995,i?.59:.769,18.57],fixtures,via,stations:[stations[i]]})
 for(const stop of walk.menu)stop.level=i
 return walk
}
const floors=[0,1,2].map(story),base=floors[0]
const menu=[...floors.map(f=>f.menu[0]),base.door]
function levelAt(a,d,i=0){
 for(const f of flights)if(active(i,f)&&inLane(a,d,f))return f.i+ +((d-middle(f))*run(f)>=0)
 return i
}
function floor(x,z,i=0){
 const {a,d}=base.local(x,z)
 for(const f of flights)if(active(i,f)&&inLane(a,d,f))return site.y+pitch*(f.i+(d-f.d)/run(f))
 return site.y+pitch*i
}
function route(from,to){
 let i=from.level||0,fromPoint=from
 const j=to.level||0,path=[]
 function across(target){
  const nodes=floors[i].route(fromPoint,target)
  if(!nodes.length)return false
  for(const p of nodes)path.push(p.level==null?{...p,level:i}:p)
  return true
 }
 while(i!==j){
  const next=i+(i<j?1:-1),f=flights[min(i,next)]
  const portal=k=>({...base.world(f.a,middle(f)+(k===1?.163:-.163)),level:k})
  if(!across(portal(i)))return []
  i=next
  fromPoint=portal(i)
  path.push(fromPoint)
 }
 return across(to)?path:[]
}
export const plan={...base,menu,floors,route,levelAt,floor,
 flight:{run:run(flights[0]),rise:pitch},
 free:(a,d,eye=false,i=0)=>floors[i].free(a,d,eye),
 between:(a,d)=>flights.some(f=>inLane(a,d,f)),
 climbing:(a,d,target)=>(target.d-d)*(a<0?1:-1)
}
