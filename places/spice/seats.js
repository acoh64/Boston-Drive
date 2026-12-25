import * as T from 'three'
import {actionBar,focus} from '../actions.js'
import {lens} from '../space.js'
import {utensil,morsels,foot} from './cookware.js'
import {wok} from './wok.js'
import {china} from './tables.js'
import {banquet,tableTop as H} from './plan.js'
import {ticket} from './menu.js'
import {servingBowl} from './meal.js'
const {PI,sin,cos,min,max,exp}=Math

function platter(v){
 const top=new T.Group()
 top.position.set(banquet[0],H+.045,-banquet[1]);v.group.add(top)
 top.name='Lazy Susan'
 const surface=utensil('Round lacquer tray',f=>{
  f.lathe(0,0,[[0,0],[.459,0],[.459,.018],[.446,.023],[0,.024]],0xad6431,61)
  f.lathe(0,0,[[.457,.011],[.457,.015]],0xf1bc61,61)
  for(let j=0;j<5;j++){
   const t=j*PI*.4
   china(f,.312*cos(t),.024,.312*sin(t),.137,false,31)
  }
 },.232)
 const flavor=['beef','bok','shrimp','lotus','lamb']
 const trays=morsels('Family style · five dishes',B=>{
  const food=wok(B,7129)
  for(let j=0;j<5;j++){
   const t=j*PI*.4,x=.312*cos(t),z=.312*sin(t)
   B.frame(x,z).lathe(0,0,[[.105,.044],[.079,.041],[.021,.041],[0,.041]],j===1?0x91612b:0x963812,28)
   for(let i=0;i<43;i++){
    const a=2.396*i,r=.0154*Math.sqrt(i)
    food(i%5===0?'chilli':flavor[j],x+r*cos(a),.066-.235*r,z+r*sin(a),a,cos(i)*.4,sin(i)*.367,1.127)
    food('sesame',x+r*cos(a),.08-.235*r,z+r*sin(a),a,0,0,1.54)
   }
   food('cilantro',x,.078,z,5*j,0,0,1.37)
  }
 })
 top.add(surface,trays)
 const pot=ticket();pot.preset(0);pot.spice(1)
 const {plate,steam}=servingBowl(pot,true)
 plate.position.y=.027;top.add(plate)
 const disc=foot(.57,.751);disc.position.copy(top.position);disc.position.y=H+.001;v.group.add(disc)
 let spin=0
 return {step(t,dt){
  steam.setSteam(t+.881,.72)
  top.rotation.y+=spin*dt
  spin*=exp(-dt*1.139)
 },spin(a){spin=max(-5,min(5,spin+a))}}
}
export function tableside(v){
 const disc=platter(v)
 const window=()=>{
  let view=0
  const seats=[[[1.777,1.249,2.724],[1.622,1.397,-.752],69],
   [[2.471,1.498,2.031],[-1.661,1.445,4.771],64],
   [[.453,1.466,2.151],[2.917,1.629,5.885],67]]
  const pose=c=>lens(c,v.plan,...seats[view])
  v.say('grill_park',true)
  return actionBar(v,[['Mass Ave',()=>view=0],['Counter',()=>view=1],['River scene',()=>view=2],
   ['Order dry pot',()=>v.walk('drypot')]],{tag:'Table 1',pose})
 }
 function counter(){
  let view=0
  const shots=[focus(v,[-.148,1.531,4.137],[-2.317,1.391,4.654],57),
   focus(v,[-.657,1.782,5.338],[-3.2,1.862,5.491],41),
   ...Array.from({length:4},(_,j)=>{
    const t=[4.528,5.086,5.757,7.22][j]
    return focus(v,[-.894,j===3?1.274:1.733,t-.217],[-1.402,1.05,t+.038],52)
   })]
  v.say('grill_toGo',true)
  return actionBar(v,[['Order dry pot',()=>v.walk('drypot')],['Chalkboard',()=>view=1],['Ingredients',()=>view=view<2||view===5?2:view+1],
   ['Host',()=>{view=0;v.say('grill_line',true)}]],{pose:c=>shots[view](c)})
 }
 function banquetSeat(){
  let distance=0,goal=0
  const stir=k=>{disc.spin(k*1.625);v.sound.rush(616,1,.057,.54)}
  v.say('grill_sit',true)
  return actionBar(v,[['Turn left',()=>stir(-1)],['Turn right',()=>stir(1)],
   ['Closer look',()=>goal=1-goal],['Order dry pot',()=>v.walk('drypot')]],{
   step:dt=>{distance+=(goal-distance)*(1-exp(-dt*6))},
   pose:c=>lens(c,v.plan,[.444+.441*distance,1.416-.203*distance,13.53],[1.664-.203*distance,.808,13.523],max(54,68/c.aspect)),
   hotkey(k,repeat){
    if(repeat)return
    if(k==='ArrowLeft'||k==='KeyA')stir(-1)
    if(k==='ArrowRight'||k==='KeyD')stir(1)
   }
  })
 }
 return {counter,window,banquet:banquetSeat,step:disc.step}
}
