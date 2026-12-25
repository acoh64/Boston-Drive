import {fitout} from '../fitout.js'
import {counter,diningRoom} from './room.js'
import {furniture} from './tables.js'
import {staff} from './staff.js'
import {casework} from './display.js'
import {dinner} from './dinner.js'
import {tableside} from './seats.js'
import {entrance} from './door.js'

export function spiceRoom(v){
 const K=fitout(v.group,[-3.253,3.14,.183,17.937,2.786],
  {sheet:2048,pack:true,probe:[.644,1.371,-6.398],grid:.457,warm:0xffedd9,windows:[.81,0,0,0]})
 const door=entrance(v,K)
 diningRoom(K);counter(K);furniture(K)
 const viewCase=casework(v),people=staff(v,K),seats=tableside(v),table=dinner(v,people)
 let visits=0
 K.finishUp('Central Square · 5 Spices House')
 return {
  capture:K.capture,dispose:K.dispose,
  enter(){door.open();v.say(['grill_door2','grill_already','grill_door','grill_line'][visits++%4])},
  leave(){door.open(.79);table.drop()},
  get hint(){return table.pending?'drypot':null},
  action(id){return id==='drypot'?table.start():seats[id]?.()},
  step(dt,t,d){door.step(dt);viewCase(d);table.prep(dt,t);people.step(dt,t,d);seats.step(t,dt)}
 }
}
