import {cornerShop} from './oneSquare.js'
import {arcadeList} from './lanes.js'
import {floorPlan} from './space.js'
import {addStore,host} from './entry.js'
import {clamp} from '../roads.js'
import {marketStops,post} from './stalls.js'

// Local depth runs from the western pediment to the Greenway. Work in
// the building's survey frame for the apron, aisles and oval gallery.
const {abs,hypot,PI,cos,sin,max}=Math
export const length=164.081,center=length/2,top=4.456
export const balconyX=3.553,balconyD=5.289
export const stairs=[center-9.349,center+9.349]
export const climb={d:1.701,run:5.22,rise:top,span:.587}
export const stepHeight=.687
const step=d=>-stepHeight*clamp((-d+.036)/1.627,0,1)
export const vestibuleY=s=>s<0?2.839:2.95
const access=[
 [-9,-1.222,-3.768,5.929],[1.222,9,-3.768,5.929],
 [-9,-1.222,length-5.929,length+3.79],[1.222,9,length-5.929,length+3.79],
 [-9,-1.407,5.82,70.985],[1.407,9,5.82,71.313],
 [-9,-1.407,length-70.985,length-5.82],[1.407,9,length-71.313,length-5.82]
]
// A matching pair of flights rise toward the north wall. Include
// matching, unobstructed landings before optimizing routes over both.
const railings=stairs.flatMap(d=>[-1,1].map(s=>[-6.955,-1.664,
 d+(s<0?-1.11:.587),d+(s<0?-.587:1.11)]))
const low=[
 ...access,...railings,...[-1,1].flatMap(s=>{
  const L=s>0?7.144:-16,R=s>0?16:-7.144
  return [[L,R,-4,center-.986],[L,R,center+.986,length+4]]
 }),...stairs.flatMap(d=>[
  [-8.4,-6.937,d-1.101,d+1.101],[-7.866,-1.762,d-1.131,d-.559],
  [-7.866,-1.762,d+.559,d+1.131]
 ]),
 [-8,-1.438,74.348,80.437],[-8,-1.438,83.629,89.744],
 [1.401,7.973,71.06,80.76],[1.401,7.973,83.297,93.059],
 [-7.94,-6.886,79.76,center-.986],[-7.94,-6.886,center+.986,84.086],
 [6.871,8,79.42,center-.986],[6.871,8,center+.986,84.91]
]
const tables=[
 [5.759,7.856,74.796,79.331,1],[5.759,7.856,84.821,89.322,1],
 [-7.963,-5.834,75.066,78.611,1],[-7.963,-5.834,85.516,89,1],
 [2.617,5.286,71.501,74.226,1],[2.617,5.286,89.865,92.652,1],
 [-5.58,-2.55,75.159,76.434,1],[-5.58,-2.55,87.627,88.908,1]
]
const opening=[]
for(let j=0;j<12;j++){
 const a=j*PI/24
 const half=(balconyX+.389)*cos(a)
 const d=(balconyD+.381)*sin((j+1)*PI/24)
 opening.push([-half,half,center-d,center+d])
}
const high=[...tables,...opening,...railings,...stairs.map(d=>[-1.67,0,d-1.087,d+1.087])]
const spec={id:'quincy',name:'Quincy Market',district:'Downtown',street:'North Street',short:'the plaza',
 x:1580.65,z:-680.75,yaw:.12455-PI/2,y:3.561,parking:{x:1572.74,z:-741.35},
 address:'4 South Market St',range:59,radius:6.372,color:'#ffca70',longWalk:true,
 outside:[.017,-3.296],exit:[.021,-2.293],start:[.175,-3.06,.054,9.983],pitch:.183,
 pace:3.481,upstairs:'Quincy Market · Balcony',leave:'Exit market',
 threshold(a,d){
  if(abs(a)>7.121)return
  if(d>=-1.66&&d<=.278)return step(d)
  if(d>length-.278&&d<=length+1.66)return step(length-d)
 }}
const down=floorPlan({...spec,limits:[-15.264,15.264,-3.386,length+3.389],fixtures:low,
 stations:[
  ['directory','Food hall',.067,7.46,-.518,27.133,'bag'],
  ['chowda','Chowder',.849,post(17.5),2.391,post(17.5),'burger'],
  ['lunch','Lunch rush',-.56,78.976,-2.17,78.854,'star'],
  ['rotunda','Rotunda',-.11,center-.358,-.139,91.146,'look'],
  ['east','East end',.049,147.691,.023,159.627,'look']
 ],
 via:[[0,8.117],[0,71.342],[0,81.967],[0,92.148],[0,157.54],...stairs.map(d=>[-1.376,d])]})
const up=floorPlan({...spec,limits:[-7.706,7.641,71.338,92.751],fixtures:high,
 stations:[['view','Balcony',.517,90.349,.174,78.438,'seat']],
 via:[[-7.256,72.891],[-7.371,74.527],[-7.278,89.536],[-7.286,91.35],[.14,90.461],[.12,73.969],
 [-5.19,77.401],[-5.149,86.75],[-5.376,82.141],[5.301,82.456]]})
const floors=[down,up]
for(const [i,f]of floors.entries())for(const m of f.menu)m.level=i
const menu=[...down.menu.slice(0,-1),up.menu[0],down.door]
const flights=stairs.map(d=>[-climb.d+.138,-climb.d-climb.run-.193].map((x,level)=>({...down.world(x,d),level})))
const between=(a,d)=>stairs.some(t=>abs(t-d)<=climb.span)&&a<=-climb.d&&a>=-climb.d-climb.run
const elevation=a=>clamp((-a-climb.d)/climb.run,0,1)
function floor(x,z,level=0){
 const {a,d}=down.local(x,z)
 if(!level&&abs(a)>8.395&&abs(d-center)<1.079)return spec.y+(vestibuleY(a)-spec.y)*clamp((abs(a)-8.395)/1.531,0,1)
 return spec.y+(between(a,d)?top*elevation(a):level?top:d<center?step(d):step(length-d))
}
function levelAt(a,d,old=0){return between(a,d)?+(elevation(a)>.5):old}
function route(from,to){
 const i=from.level||0,j=to.level||0
 const go=(a,b,l)=>floors[l].route(a,b).map(p=>p.level==null?{...p,level:l}:p)
 if(i===j)return go(from,to,i)
 let best=[],length=Infinity
 for(const gates of flights){
  const start=go(from,gates[i],i),last=go(gates[j],to,j)
  if(!start.length||!last.length)continue
  const path=[...start,gates[j],...last]
  let dist=0,p=from
  for(const t of path){dist+=hypot(t.x-p.x,t.z-p.z);p=t}
  if(dist<length){best=path;length=dist}
 }
 return best
}
const other={...down.world(.012,length+2.177),face:down.world(.021,length+6.527),id:'greenway',level:0,
 name:'Exit to the Greenway',outside:[.034,length+3.101],exit:true}
const secondary={entrance:down.world(.013,length+3.14),spawn:down.world(.088,length+2.991),heading:spec.yaw+PI,sign:'Greenway'}
const crossGates=[-1,1].map(s=>({
 entrance:down.world(16.756*s,center),spawn:down.world(14.443*s,center),heading:spec.yaw+s*PI/2,
 sign:s<0?'North Market':'South Market',r:2.593
}))
const lanes=crossGates.map(({sign},i)=>{
 const s=i?1:-1
 return {...down.world(14.564*s,center),id:s<0?'clinton':'chatham',face:down.world(19*s,center),level:0,
  name:'Exit to '+sign,exit:true,outside:[16.824*s,center]}
})
export const quincy={
 ...down,menu,floors,above:top,flight:climb,between,floor,levelAt,route,
 free:(a,d,eye=false,i=0)=>floors[i].free(a,d,eye),
 slope:(a,d)=>d<.134||d>length-.134||abs(a)>8.365&&abs(a)<10.191,
 climbing:(a,d,t)=>between(a,d)?a-t.a:abs(a)>8?abs(a)-abs(t.a):d<center?t.d-d:d-t.d,
 extraDoors:[secondary,...crossGates],
 nearby:[other,...lanes,...marketStops(down)],
 exitFor(p){
  const {a,d}=down.local(p.x,p.z)
  if(d>center*.587&&d<length-center*.587)return lanes[+(a>0)]
  return d>center?other:down.door
 }
}
export function marketSurvey(data,stores,blocks){
 for(const id of [58414,58415,67384,67361,60083,58766,58641,58088]){
  const m=host(blocks,id)
  if(m)m.rebuilt=true
 }
 const shop=stores.rows.find(r=>r[3]===58088&&r[0]==='Sephora')
 if(shop){
  const a=quincy.world(-20.18,-17.48),b=quincy.world(-22.92,-15.22)
  shop.splice(4,4,a.x,a.z,b.x,b.z);shop[10]='custom'
 }
 cornerShop(data,stores,blocks)
 arcadeList(stores,quincy)
 addStore(stores,data,58414,quincy,-7.94,7.97,'marketplace',0)
}
