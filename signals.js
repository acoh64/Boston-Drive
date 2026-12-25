// Cycle the signals on intersecting streets together. The municipal
// inventory gives locations. Phase lengths and grouping are simulated.
import * as T from 'three'
import {hypot} from './roads.js'
import {nearby} from './nearby.js'
import {glowBatch} from './lanterns.js'
import {controls,axis,phase as display} from './streets/controls.js'
import {optics} from './streets/indicators.js'
import {step,lensDepth} from './streets/hardware.js'

function basicJunctions(g,survey,phase){
 const inventory=nearby(survey.map(([x,z])=>({x,z})),40),links=nearby([],50)
 for(const n of g.nodes){
  if(!n.junction||n.x>4075&&n.z< -690&&n.z> -1980)continue
  const cam=g.cambridge(n.x,n.z)
  const roads=n.edges.filter(e=>e.road.n&&e.road.t!=='service')
  if(!roads.length)continue
  const main=roads.reduce((a,b)=>a.w>b.w?a:b)
  if(cam?inventory.within(n.x,n.z,19).next().done:!roads.some(e=>['primary','secondary'].includes(e.road.t)))continue
  const q={x:n.x,z:n.z,w:n.w,dx:main.dx,dz:main.dz,delay:Math.abs(n.x*.071+n.z*.048)%28}
  const linked=links.within(q.x,q.z,33).next().value
  if(linked){q.delay=linked.delay;q.dx=linked.dx;q.dz=linked.dz}
  n.light=q;links.add(q)
 }
 g.signalSpeed=(x,z,dx,dz,half)=>{
  let speed=Infinity
  for(const q of links.within(x,z,50)){
   const X=q.x-x,Z=q.z-z
   const toLine=dx*X+dz*Z-q.w-half-2.1
   if(toLine<-.8||toLine>27||Math.abs(X*dz-Z*dx)>Math.min(q.w+1,6.7))continue
   const light=phase(q,axis(q,dx,dz))
   if(light===0||light===1&&toLine>8)speed=Math.min(speed,Math.max(0,toLine*.85))
  }
  return speed
 }
 // Judge a crossing only at the actual stop line. Checking both axle
 // positions avoids counting someone who is simply parked on red.
 g.stopLine=(x,z,dx,dz,half)=>{
  let result=null,nearest=Infinity
  for(const q of links.within(x,z,26)){
   const X=q.x-x,Z=q.z-z,side=X*dz-Z*dx
   const gap=X*dx+Z*dz-q.w-half-2.1
   if(gap< -6.6||gap>9||Math.abs(side)>Math.min(q.w+.6,6.65))continue
   if(Math.abs(gap)<nearest){
    nearest=Math.abs(gap)
    result={gap,light:phase(q,axis(q,dx,dz)),q}
   }
  }
  return result
 }
}

export function junctions(g,survey){
 let clock=0
 const phase=(q,a)=>display(q,a,clock)
 if(g.corners)controls(g,()=>clock)
 else basicJunctions(g,survey,phase)
 const heads=[]
 let crossings
 return {
  fit(item){heads.push(item)},
  synchronize(entry){crossings=entry},
  add(x,z,a,n,dx,dz){heads.push({x,z,a,q:n.light,axis:axis(n.light,dx,dz)})},
  prepare(scene){
   const bulbs=nearby(heads)
   const lens=new T.InstancedMesh(new T.CircleGeometry(.134,14),new T.MeshBasicMaterial(),Math.max(1,Math.min(512,heads.length)))
   lens.material.userData.nightEmitter=true
   const arrows=g.corners?optics(lens):null
   lens.name='Live traffic lights'
   const glow=glowBatch(scene,lens.instanceMatrix.count,true)
   const obj=new T.Object3D,col=new T.Color()
   scene.add(lens);lens.frustumCulled=false;lens.count=0
   let last=-100,lastX=1e6,lastZ=1e6
   return (dt,x,z)=>{
    clock+=dt
    if(clock-last<(g.corners?.049:.14)&&hypot(lastX-x,lastZ-z)<18)return
    last=clock;lastX=x;lastZ=z
    crossings?.light(clock)
    let count=0
    for(const h of bulbs.within(x,z,220)){
     if(count===lens.instanceMatrix.count)break
     const i=phase(h.q,h.axis)
     if(arrows)arrows.array[count]=h.arrow||0
     const y=h.y==null?g.height(h.x,h.z)+4.29+.38*(1-i):h.y+step*(1-i)
     obj.position.set(h.x,y,h.z);obj.rotation.y=h.a;obj.translateZ(h.y==null?.304:lensDepth)
     glow.set(count,obj.position.x,obj.position.y,obj.position.z,[0xff2e16,0xffb324,0x27ff92][i],.93,h.a)
     obj.updateMatrix();lens.setMatrixAt(count,obj.matrix);lens.setColorAt(count++,col.set([0xff3626,0xffbf28,0x4ff899][i]))
    }
    lens.count=count;lens.instanceMatrix.needsUpdate=true
    if(arrows)arrows.needsUpdate=true
    glow.finish(count)
    if(lens.instanceColor)lens.instanceColor.needsUpdate=true
   }
  }
 }
}
