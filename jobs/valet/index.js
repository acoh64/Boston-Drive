import * as T from 'three'
import {disposeObject} from '../../raceMarks.js'
import {dot,distance} from '../common.js'
import {gold,mint} from '../status.js'
import {stands} from './stands.js'
import {guest,lookAtGuest} from './guest.js'
import {dashboard} from './ticket.js'
import {service} from './service.js'

export function valet(g,p,seed=Math.floor(Math.random()*4294967296)){
 const task=service(g,p,seed),{s}=task
 let root,block,actors,marks
 function show(run,stage){
  if(block)disposeObject(block)
  block=new T.Group()
  block.name=run.label+' · valet stand'
  root.add(block)
  marks=stands(block,g,run)
  actors=run.bays.map(q=>({q,stage}))
 }
 function clear(){
  if(block)disposeObject(block)
  block=root=actors=marks=null
 }
 function paint(dt){
  if(!block)return
  // Spread portrait construction across the run-up rather than pausing
  // the next dispatch to generate every customer on the first frame.
  const available=actors.find(a=>!a.person)
  if(available){
   const person=available.person=guest(g,s.run,available.q,available.stage)
   block.add(person.root)
  }
  block.visible=!g.under&&!g.over&&distance(s.run.center,p)<154
  if(!block.visible)return
  marks(s)
  for(const {q,person} of actors)if(person){
   person.root.visible=distance(q,p)<62
   if(person.root.visible)person.update(p,s,s.elapsed+s.served,dt)
  }
 }
 return {...task,
  begin(ctx){root=ctx.root;task.begin(ctx,{show})},
  clear,paint,
  pickupCamera:cam=>lookAtGuest(g,p,s,cam),
  chart(c){
   if(s.served)return
   for(const q of s.run.bays)dot(c,q,s.ready&&s.spot.q===q?mint:gold,4.4)
  },
  draw:c=>dashboard(c,s,p)}
}
