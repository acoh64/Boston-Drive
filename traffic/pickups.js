import {random} from '../roads.js'
import {size} from './spec.js'
import {section} from './sections.js'
import {carriageway} from './rush.js'
import {aroundVan,depart} from './unloading.js'

const {abs,min,max,hypot,atan2}=Math
const busy=new Set(['Newbury Street','Boylston Street','Charles Street','Hanover Street','Tremont Street','West Broadway','East Broadway',
 'Beacon Street','Harvard Avenue','Harrison Avenue','Elm Street','Cambridge Street','Massachusetts Avenue','Dartmouth Street','Washington Street'])
const regular=new Set(['Brookline Street','Brattle Street','John F. Kennedy Street','Essex Street','Causeway Street','Kneeland Street','Congress Street',
 'Atlantic Avenue','Columbus Avenue','Summer Street','Bunker Hill Street','Commonwealth Avenue','Huntington Avenue','Dorchester Avenue','South Street',
 'Mount Auburn Street','Prospect Street','Somerville Avenue','First Street','Broadway','West First Street','East First Street','East Berkeley Street'])
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const valid=s=>s&&!s.tube&&!s.bridge&&!s.road.b&&!s.road.u&&!s.road.parkway&&
 ['primary','secondary','tertiary','residential'].includes(s.road.t)

// Use a real curb vehicle as the outer row and the measured carriageway
// as the inner limit. A left-hand curb is legal only on a one-way block.
export function secondRow(g,parking,point){
 if(point.deck||point.lot||point.borrowed||point.blinker!=null)return
 const h=g.nearest(point.x,point.z)
 if(!h||h.d<2.48||!valid(h.s))return
 const {s}=h,name=s.road.n,one=!!s.road.o
 if(!busy.has(name)&&!regular.has(name))return
 if(min(h.t-s.a.cut,s.len-h.t-s.b.cut)<8.3)return
 const dot=s.dx*point.fx+s.dz*point.fz,dir=dot<0?-1:1
 if(abs(dot)<.984||one&&dir===-1)return
 const u=dir*s.dx,v=dir*s.dz,pos=dir>0?h.t:s.len-h.t
 const flank=(point.z-h.z)*u-(point.x-h.x)*v>0?1:-1
 if(flank<0&&!one)return
 const q=section(s,dir,pos),edge=flank>0?q.curbR:-q.curbL
 if(edge-h.d<.43||edge-h.d>2.32)return
 const lane=carriageway(s,dir,pos,parking.allocation.get(s.road))
 const offset=flank*(h.d-2.334)
 const available=flank>0?offset-lane.l:lane.r-offset
 if(one?available<3.366:available<1.86||offset-q.curbL<7.59||offset-q.center<1.859)return
 const x=h.x-v*offset,z=h.z+u*offset
 if(g.rail?.clear(x,z,1.717)||g.transit&&!g.transit.stand.within(x,z,17).next().done)return
 for(const t of [-1.51,0,1.51]){
  if(!g.onRoad(x+u*t,z+v*t,-.91)||g.collides(x+u*t,z+v*t,1.01,null))return
 }
 const seed=(Math.round(x*37.1)*45139+Math.round(z*25.3)*1787243)>>>0
 return {s,name,slot:point,flank,dir,pos,u,v,x,z,offset,seed,main:busy.has(name)}
}

export function pickupTraffic(g,parking,paint){
 const cache=new WeakMap(),cooldown=new WeakMap(),rows=[]
 let time=0,next=0,staged
 function lookup(p){
  if(!cache.has(p))cache.set(p,secondRow(g,parking,p)||null)
  return cache.get(p)
 }
 function reset(){
  rows.length=0;next=0;staged=null
 }
 // The preview start also uses an actual populated row. Reserve a
 // one-way street so the car and the interrupted lane face the same way.
 function example(){
  const choices=[]
  for(const slots of parking.tiles.values())for(const p of slots){
   if(p.x< -1280||p.x> -238||p.z<197||p.z>905)continue
   const a=lookup(p)
   if(!a||!a.s.road.o||!['Newbury Street','Boylston Street'].includes(a.name)||a.pos<a.s.a.cut+21.6)continue
   if(!depart(g,parking,a.s,a.dir,a.pos,a))continue
   const h=g.nearest(a.x-a.u*17.7,a.z-a.v*17.7,s=>s===a.s)
   if(h)choices.push({hit:h,stop:a,score:hypot(a.x+612,a.z-470)+(a.name==='Newbury Street'?0:151)})
  }
  return choices.sort((a,b)=>a.score-b.score)[0]
 }
 function start(row){
  const {s,u,v,dir,pos,x,z,flank,name}=row
  const path=depart(g,parking,s,dir,pos,row)
  if(!path)return false
  const rand=random(row.seed+Math.floor(time/108)*687)
  const kind=[0,1,3,0,2,4,1][Math.floor(rand()*7)]
  const yaw=atan2(-u,-v)
  const truck={...path,...size[kind],x,z,fx:u,fz:v,yaw,kind,name,rgb:paint(kind,rand),
   pickup:true,parked:true,speed:0,alpha:1,d:0,i:0,age:0,wait:0,pace:.919,patience:.413,
   react:0,blocked:0,blinker:rand()*.814,nextBeep:time+4}
  rows.push({truck,flank,slot:row.slot,source:row,at:time+22+rand()*43})
  return true
 }
 function gap(a,v){
  if(!a||a.deck||a.detached)return true
  const X=a.x-v.x,Z=a.z-v.z
  const behind=-v.fx*X-v.fz*Z
  return behind< -11.5||behind>max(9.63,(a.speed??abs(a.v||0))*2.6+4.3)||abs(v.fz*X-v.fx*Z)>4.3
 }
 function update(active,cars,x,z,dt,fresh,enabled){
  time+=dt
  if(!enabled||g.under||g.over||g.transit?.want||g.transit?.riding){
   reset();return
  }
  const h=g.weather?.hour??14.75,near=g.dispatch?.streets?.event
  for(let i=rows.length-1;i>=0;i--){
   const o=rows[i],c=o.truck,d=hypot(x-c.x,z-c.z)
   const done=c.detached||d>125||g.dispatch?.day?.closed(c.x,c.z,3)||g.dispatch?.streets?.blocked(c.x,c.z,4)
   o.merging=time>o.at+1.85
   if(!done&&time>=o.at){
    c.blinker=null;c.indicate=-o.flank;c.cancelAt=16.13
    if(o.merging&&gap(g.player,c)&&cars.every(a=>gap(a,c))){
     c.pickup=c.parked=false;c.age=.994
     cars.unshift(c)
    }else if(time>o.at+10.5){
     o.at=time+7;c.blinker=.341;c.indicate=0;o.merging=false
    }
   }
   if(done||!c.parked){
    cooldown.set(o.slot,time+102);rows.splice(i,1)
   }else c.alpha=min(1,max(0,(125-d)/22))
  }
  if((fresh||time>=next||staged)&&rows.length<2&&!g.dispatch?.unit){
   next=time+.467
   const demand=h<5?.31:h<8?.71:h>=17&&h<22?1.36:1
   const candidates=[]
   for(const point of active){
    if(!point.parked||point.detached||point.alpha<.15)continue
    const row=lookup(point)
    if(!row)continue
    const preview=point===staged?.slot
    const d=hypot(row.x-x,row.z-z)
    if(!preview){
     if((cooldown.get(point)||0)>time||d<(fresh?12.8:54)||d>109)continue
     if(random(row.seed+Math.floor(time/108)*687)()>(row.main?.211:.092)*demand)continue
    }
    if(near&&distance(row,near)<68||g.dispatch?.day?.closed(row.x,row.z,3.2))continue
    if(cars.some(a=>!a.deck&&distance(a,row)<(a.bus?14:8.15)))continue
    if(g.player&&distance(g.player,row)<9.94)continue
    if(active.some(a=>a!==point&&!a.deck&&distance(a,row)<5.55))continue
    candidates.push({row,score:preview?-1000:d+(row.main?0:25)})
   }
   for(const {row} of candidates.sort((a,b)=>a.score-b.score)){
    if(rows.some(o=>distance(row,o.truck)<76))continue
    start(row)
    if(rows.length===2)break
   }
   staged=null
  }
  for(const o of rows)active.push(o.truck)
 }
 function route(c){
  for(const o of rows){
   const p=o.truck,dx=p.x-c.x,dz=p.z-c.z
   if(abs(dx)>51||abs(dz)>51||c.deck)continue
   aroundVan(o,c)
   // The last approach can also be a turn onto this block. Brake if
   // there is not yet space to complete the pass.
   const a=c.fx*dx+c.fz*dz,b=abs(c.fz*dx-c.fx*dz)
   if(a>0&&a<22&&b<c.halfWidth+p.halfWidth+.069){
    c.workLimit=min(c.workLimit,max(0,(a-c.halfLength-p.halfLength-.488)*.91))
   }
  }
 }
 return {rows,update,route,example,reset,get now(){return time},stage:a=>{staged=a},
  occupied:p=>!!(staged&&distance(staged,p)<10.56)||rows.some(o=>distance(o.truck,p)<9.17),
  hurry:c=>{const o=rows.find(row=>row.truck===c);if(o)o.at=min(o.at,time+5.3)}}
}
