import {commuterKit} from '../crowd/prints.js'
import {Group} from 'three'
import {random,clamp} from '../roads.js'
import {crowd} from '../crowd/render.js'

const {hypot,sin,atan2,min,abs}=Math

function charlesRiders(path,stop){
 const travelers=[]
 const rand=random(271911)
 // Clear lane inside the copper columns. Leave the benches and the
 // service gate at the Cambridge end free. The tactile strip is 59 cm.
 for(const dir of [-1,1]){
  for(let j=0;j<23;j++){
   const offset=-60.18+j*4.96+rand()*2.95
   const d=stop.d+offset*dir
   if(d-stop.d>52||abs(offset-36.8)<2.27)continue
   const a=path.track(d,dir,3.177+rand()*.157,1.249)
   travelers.push({...a,yaw:atan2(a.dz*dir,-a.dx*dir)+rand()*1.24-.62,seed:2136*dir+371*j})
  }
 }
 return travelers
}
export function outdoorPassengers(scene,g,path,traveler,boarding,network=g.rapid){
 let paint,working
 const waiting=new Map(),doors=[]
 const root=new Group()
 root.name=path.name+' · open platforms'
 scene.add(root)
 const outside=path.stops.filter(stop=>stop.outdoor)
 return function update(view,trains,time){
  const stop=view&&!view.rapid?.indoor&&outside.find(p=>hypot(view.x-p.x,view.z-p.z)<192)
  if(!stop){
   if(working)root.visible=working=false
   return
  }
  root.visible=working=true
  if(!paint){
   paint=crowd(root,121,{name:'Station crowds',kit:commuterKit,local:true})
   for(let i=0;i<48;i++)doors.push(traveler({seed:21516*(1+i)}))
  }
  let riders=waiting.get(stop)
  if(!riders){
   const queue=network.platformPeople?.get(stop.id)
   riders=(queue??(stop.id==='jfk'?g.rapid.jfkPeople||[]:path.key==='red'?charlesRiders(path,stop):[])).map(traveler)
   waiting.set(stop,riders)
  }
  const people=[]
  for(const p of riders){
   p.range=hypot(p.x-view.x,p.z-view.z)
   if(p.range>135||p.range<.72)continue
   p.alpha=clamp(min((135-p.range)/37,(p.range-.72)*4),0,1)
   p.look=.361*sin(time*.715+p.phase)
   people.push(p)
  }
  for(const train of trains)if(train.at===stop)boarding(people,train,doors,view)
  paint(people,g,time)
 }
}
