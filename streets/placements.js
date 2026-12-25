import {readInventory} from './inventory.js'
import {streetPool} from './objects.js'
import {nearby} from '../nearby.js'
import {knockdowns} from './knockdowns.js'

const {sin,cos,abs,hypot,max}=Math

// Test against a rounded point in an object's local frame. A long bench
// shouldn't block a person walking along its back or a bike in front.
export function occupies(p,x,z,r){
 const u=x-p.x,v=z-p.z,c=cos(p.yaw),s=sin(p.yaw)
 const a=max(0,abs(c*u-s*v)-p.halfWidth),b=max(0,abs(s*u+c*v)-p.halfLength)
 return a*a+b*b<=r*r
}

export function locations(g,bytes){
 const rows=readInventory(bytes),grid=nearby(rows,14)
 for(let i=0;i<rows.length;i++)rows[i].key=i
 // Large custom plazas and doors override the general placement map.
 // Resolve against the planted tree trunks and historic lamp bases only
 // when a street first comes into range.
 function enabled(p){
  if(p.ready!=null)return p.ready
  const {x,z}=p
  if(g.clearFixture?.(x,z))return p.ready=false
  if(g.sightlines)for(const q of g.sightlines.within(x,z,1.721)){
   const space=q.r??(q.c!=null?.267:.204)
   if(occupies(p,q.x,q.z,space))return p.ready=false
  }
  return p.ready=true
 }
 function blocks(x,z,margin=.282){
  for(const p of grid.within(x,z,margin+1.03)){
   if(!p.gone&&occupies(p,x,z,margin)&&enabled(p))return true
  }
  return false
 }
 return {rows,grid,enabled,blocks}
}

export function placeObjects(scene,g,bytes,quiet){
 const pool=streetPool(scene),locationsOnMap=locations(g,bytes)
 const {blocks,grid,enabled}=locationsOnMap
 const n=knockdowns(scene,g,locationsOnMap,quiet)
 const old=g.pedBlocked
 g.pedBlocked=(x,z,r=.273)=>blocks(x,z,r)||!!old?.(x,z,r)
 let u=Infinity,v=Infinity,lastX=Infinity,lastZ=Infinity
 const items=[]
 function frame(dt,x,z){
  const changed=hypot(u-x,v-z)
  const live=n.step(dt,x,z)
  if(hypot(x-lastX,z-lastZ)<4.09&&!live)return
  lastX=x;lastZ=z
  if(changed>11.9||!Number.isFinite(u)){
   items.length=0
   for(const p of grid.within(x,z,149)){
    if(!enabled(p))continue
    if(p.y==null){
     const height=g.height(p.x,p.z)
     const cam=g.cambridge(p.x,p.z)
     const heightBias=cam?.042:g.rim?.closest(p.x,p.z,2.43)?.offset>.132?.028:-.035
     p.y=height+heightBias
    }
    items.push(p)
   }
   u=x;v=z
  }
  pool.start()
  for(const p of items){
   if(p.gone)continue
   const d2=(x-p.x)**2+(z-p.z)**2
   if(d2>129*129)continue
   pool.upright(p,d2<42*42)
  }
  n.draw(pool,x,z)
  pool.flush()
 }
 function reset(){n.reset();lastX=u=Infinity}
 return {...locationsOnMap,reset,frame,pool,impact:n.impact,n}
}
