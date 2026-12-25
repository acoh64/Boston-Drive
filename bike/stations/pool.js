import * as T from 'three'
import {at,pitch,terminal,halfDepth} from './layout.js'
import {enamel} from './art.js'
import {kiosk,lock,slab} from './hardware.js'
import {parked} from './parked.js'
import {wayfinding} from './map.js'
import {axle} from '../rig/metal.js'

const {hypot,max}=Math
const fineRadius=39,range=143
function limits(stations,r){
 // A circle of radius r containing a station can include only other
 // stations within 2r of that station. This bounds pool size even after
 // adding or moving records and for views between two nearby docks.
 let sites=0,slots=0
 for(const a of stations){
  let n=0,count=0
  for(const b of stations){
   if((a.cx-b.cx)**2+(a.cz-b.cz)**2>4*r*r)continue
   n++;count+=b.capacity
  }
  sites=max(sites,n);slots=max(slots,count)
 }
 return {sites,slots}
}

export function stationPool(scene,g,stations){
 const clock={value:0},material=enamel(clock),layers=[]
 function layer(name,geo,capacity,shadows){
  const until=new T.InstancedBufferAttribute(new Float32Array(capacity),1)
  until.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('dockUntil',until)
  const m=new T.InstancedMesh(geo,material,capacity)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.visible=false;m.count=0
  m.name='Bluebikes · '+name
  m.frustumCulled=false
  m.castShadow=shadows;m.receiveShadow=true
  if(shadows)m.userData.sunCaster=4
  m.matrixAutoUpdate=false
  layers.push(m)
  scene.add(m)
  return (pose,end=0)=>{
   const i=m.count++
   m.setMatrixAt(i,pose)
   until.setX(i,end)
  }
 }
 const neighborhood=limits(stations,range),close=limits(stations,fineRadius)
 const pave=layer('concrete platforms',slab(),neighborhood.slots+neighborhood.sites,false)
 const terminalAt=layer('solar terminals',kiosk(),neighborhood.sites,true)
 const locks=layer('docking stations',lock(true),close.slots,true)
 const bikes=layer('parked bicycles',parked(true),close.slots,true)
 const otherLocks=layer('distant docks',lock(false),neighborhood.slots,false)
 const otherBikes=layer('distant bicycles',parked(false),neighborhood.slots,false)
 const maps=wayfinding(scene,g,stations)
 const base=new T.Matrix4(),cycle=new T.Matrix4(),tile=new T.Matrix4(),scale=new T.Vector3()
 function place(p,u,w){
  const {dx,dz}=p,{x,z}=at(p,u,0)
  // Sample the same terrain triangles under each segment of the rack.
  // Keep verticals plumb on hills. Lift the front tyre onto the plate.
  const h=(a,d)=>g.height(x+dx*a-dz*d,z+dz*a+dx*d)
  const l=h(-w/2,0),r=h(w/2,0),front=h(0,-axle),back=h(0,axle)
  base.set(dx,0,-dz,x,(r-l)/w,1,(back-front)/(2*axle),(back+front)/2+p.ground,dz,0,dx,z,0,0,0,1)
  const left=Math.min(-halfDepth,p.apron),right=Math.max(halfDepth,p.apron)
  tile.copy(base).multiply(cycle.makeTranslation(0,-.002,(right+left)/2))
  tile.scale(scale.set(w,1,right-left))
  pave(tile)
 }
 function fill(p,fine,guide){
  const push=fine?locks:otherLocks,bike=fine?bikes:otherBikes
  p.ground??=g.cambridge?.(p.cx,p.cz)?.057:.041
  place(p,-p.half+terminal/2,terminal)
  terminalAt(base,p.until)
  if(guide)maps.show(p,base)
  for(let j=0;j<p.capacity;j++){
   const slot=p.order[j]
   place(p,-p.half+terminal+pitch*(slot+.5),pitch)
   push(base,slot===p.signal?p.until:0)
   if(j>=p.bikes)continue
   cycle.copy(base)
   cycle.elements[9]-=.062/(2*axle)
   cycle.elements[13]+=.031
   bike(cycle)
  }
 }
 let dirty=true,u=Infinity,v=Infinity,hidden=false
 function step(x,z,dt=0){
  clock.value+=dt
  maps.light()
  const hide=!!g.under
  if(!dirty&&hide===hidden&&(hide||hypot(x-u,z-v)<1.94))return
  u=x;v=z;dirty=false;hidden=hide
  for(const m of layers)m.count=0
  maps.start()
  if(!hide)for(const p of stations){
   const d=(x-p.cx)**2+(z-p.cz)**2
   if(d<=range*range)fill(p,d<=fineRadius*fineRadius,d<=22*22)
  }
  maps.light()
  for(const m of layers){
   m.visible=!!m.count
   if(!m.visible)continue
   for(const a of [m.instanceMatrix,m.geometry.attributes.dockUntil]){
    a.clearUpdateRanges()
    a.addUpdateRange(0,a.itemSize*m.count)
    a.needsUpdate=true
   }
  }
 }
 function flash(p,slot){
  p.signal=slot;p.until=clock.value+1.23
  dirty=true
 }
 function reset(){
  for(const p of stations)p.until=0
  dirty=true
 }
 return {step,reset,flash}
}
