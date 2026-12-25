import * as T from 'three'
import {styles} from './spec.js'
import {autoPool} from './pools.js'
import {motorists} from './drivers.js'
import {roadMaterials} from './finish.js'
import {nightMix} from '../nightState.js'

// Keep a fixed camera clear of adjacent vehicles in a pileup. This tiny
// scissor draws only one car and one driver using their live pose, with
// the same window travel, damage, clothes and paint as the street view.
export function driverCloseup(city,renderer,graph,traffic){
 const root=document.getElementById('bark'),frame=document.getElementById('speaker')
 const option=document.getElementById('reactions')
 const desktop=matchMedia('(min-width:921px) and (min-height:610px) and (pointer:fine)')
 const stored='bd.driver-close-ups'
 try{
  const on=localStorage.getItem(stored)
  option.checked=on==null?!matchMedia('(prefers-reduced-motion: reduce)').matches:on==='on'
 }catch{}
 option.onchange=()=>{try{localStorage.setItem(stored,option.checked?'on':'off')}catch{}}
 const cam=new T.PerspectiveCamera(29,2.107,.064,14)
 const scene=new T.Scene(),key=new T.DirectionalLight(0xffeed6,1.74)
 const fill=new T.HemisphereLight(0xc3e3ff,0xebccb6,1.61)
 const pos=new T.Matrix4(),cars=new Map()
 let person,finishes,old,box
 const day=new T.Color(0x919b9e),after=new T.Color(0x183147)
 scene.background=new T.Color()
 key.position.set(-4,2,-2)
 scene.add(key,fill)
 function reset(){
  box=null
  root.classList.remove('video')
 }
 addEventListener('resize',reset)
 return (suppressed=false)=>{
  const car=graph.speaker
  if(suppressed||root.hidden||!car?.shoutFor||!desktop.matches||!option.checked){
   if(box)reset()
   old=null
   return
  }
  if(car!==old||!box){
   old=car
   root.classList.add('video')
   box=frame.getBoundingClientRect()
   if(box.width<2){reset();return}
  }
  const {left,bottom,width,height}=box
  const t=traffic.now()
  if(!person){
   person=motorists(scene,1)
   finishes=roadMaterials(graph.transit?.signs,graph)
  }
  if(!cars.has(car.kind)){
   const layer=new T.Group();scene.add(layer)
   cars.set(car.kind,{layer,pool:autoPool(layer,car.kind,true,1,finishes,traffic.nearPool(car.kind))})
  }
  for(const [k,{layer}] of cars)layer.visible=car.kind===k
  const {pool}=cars.get(car.kind),speaker={...car,alpha:1}
  const [x,y,z]=styles[car.kind].seat
  const dt=Math.min(1,Math.max(0,t-car.spokeAt))
  cam.position.set(x-1.503+dt*.112,y+.625,z-.153)
  cam.lookAt(x-.151,y+.543,z-.138)
  const n=nightMix.value
  scene.environment=city.environment
  scene.environmentIntensity=city.environmentIntensity*.617
  fill.intensity=1.366-.984*n
  key.intensity=2.35-.827*n
  scene.background.copy(day).lerp(after,n)
  pool.draw(speaker,pos,t,false)
  pool.flush()
  person.draw(speaker,pos,t,graph.player)
  person.flush()
  renderer.setScissorTest(true)
  renderer.setViewport(left,innerHeight-bottom,width,height)
  renderer.setScissor(left,innerHeight-bottom,width,height)
  renderer.render(scene,cam)
  renderer.setScissorTest(false)
  renderer.setViewport(0,0,innerWidth,innerHeight)
 }
}
