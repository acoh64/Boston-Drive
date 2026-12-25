import {roadCrew} from './hardhats.js'
import {takeouts,takeoutKit} from './takeout.js'
import {crowd} from '../crowd/render.js'
import {extras} from '../crowd/body.js'

const carton=524288
// A taped parcel with shipping label, handling arrows and barcode.
// Bound to the torso so it heaves with the courier's stride.
function clothing(kit){
 takeoutKit(kit)
 const {pocket,select,sharp,mid}=kit
 select(0,carton)
 pocket(0,132,-294,207,127,139,0xb58452)
 pocket(0,132,-294,28,128,141,0x916335)
 pocket(94,265,-299,58,3,74,0xf6f1e5)
 if(mid){
  pocket(-92,142,-435,71,42,2,0xf3efea)
  pocket(-83,161,-437,46,6,2,0x5a5551)
  pocket(122,187,-435,57,5,2,0x724227)
 }
 if(sharp){
  for(const s of [-1,1]){
   pocket(122+s*26,152,-435,6,27,2,0x724227)
   pocket(122+s*26,171,-435,14,4,2,0x724227)
  }
  for(let j=0;j<13;j++){
   pocket(-143+j*8,124,-438,j%2?2:3,14,1,0x211d17)
   pocket(49+j*7,269,-267,j%2?2:1,1,16,0x27272c)
  }
 }
}
export function team(scene,g){
 let paint
 const repairs=roadCrew(scene,g)
 const people=[]
 return (event,x,z,time)=>{
  repairs(event,x,z,time)
  people.length=0
  if(event?.type==='closure')people.push(...event.people)
  if(event?.type==='delivery'){
   for(const p of [event.person,event.receiver]){
    p.uniform=extras.cap|extras.tee|(p.lifting?carton:0)
    people.push(p)
   }
  }
  takeouts(g,x,z,people)
  if(people.length)paint??=crowd(scene,18,{name:'On the job',kit:{clothing}})
  paint?.(people,g,time)
 }
}
