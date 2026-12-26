import {staticGeometry} from '../../staticBuffers.js'
import {fitout} from '../fitout.js'
import {footfall} from '../footfall.js'
import {plan,bounds,door} from './plan.js'
import {roomShell} from './room.js'
import {produce,stillLife} from './produce.js'
import {groceries,displays} from './grocery.js'
import {kitchen} from './kitchen.js'
import {checkout} from './lanes.js'
import {basket} from './basket.js'
import {register} from './register.js'
import {shop} from './shop.js'

function shoppers(v){
 const paths=[
  [[[-15.29,-10.65],[-15.01,-10.38],[-6.16,-10.38],[3.61,-10.42],[6.33,-11.07],[12.19,-10.873],[15.87,-11.06],[17.32,-12.62],[17.31,-20.58],[14.96,-21.58]],5,.873,undefined,.18],
  [[[-16.34,-22.75],[-16.38,-18.795],[-15.68,-17.839],[-15.69,-15.736],[-12.011,-14.702],[-1.06,-14.343],[.31,-13.06],[.35,-9.431],[2.81,-5.527],[3.18,-1.21]],3,.903,undefined,.16]
 ]
 const staff=[[13.59,-7.51,.12],[8.31,-7.54,-.16],[-1.16,-25.46,.31],[6.13,-25.55,-.21],[15.57,-25.42,.087]]
 const rests=[...staff.map(p=>[...p,'staff']),[-10.56,-6.38,2.96],[-6.91,-11.01,2.964],
  [-11.839,-19.589,-1.56],[11.78,-18.567,-1.616],[18.997,-18.1,1.63],[18.88,-10.94,1.479],
  [6.61,-4.743,-3.081],[9.277,-22.948,3.23],[1.83,-16.399,1.54]]
 const guests=footfall(v,paths,rests,{name:'Kendall · lunchtime shoppers',range:28,locals:true,
  seed:1322,height:()=>.015,clearance:.694})
 for(const p of guests.bodies)if(p.role==='staff'){
  Object.assign(p,{jacket:0x9aba3a,bag:false,shades:false,scarf:false,phone:false,style:.78,hat:.08,pants:0x27282a,accent:0x1b211e})
 }
 return guests.step
}

function model(v){
 const site=v.g.brothers
 const cart=basket()
 let kit,crowd,till
 function visible(on){
  v.group.visible=on
  if(site){
   site.inside=on
   if(site.front)site.front.backdrop.visible=!on
  }
 }
 function build(){
  if(!kit){
   kit=fitout(v.group,bounds,{sheet:2048,pack:true,probe:[.362,1.698,-10.61],res:256,
    warm:0xffefdb,windows:[.79,.28,0,0],exposure:1.09,grid:.398})
   const fruit=stillLife(v.group)
   roomShell(kit)
   checkout(kit)
   groceries(kit)
   kitchen(kit,fruit)
   produce(kit,fruit)
   displays(kit)
   fruit.finish()
   kit.finishUp('Brothers · market hall')
   kit.B.clear()
   kit.G.clear()
   // The floor plan owns collisions. Only the fixed displays and their
   // lettering can release CPU geometry after their first GPU upload.
   for(const m of v.group.children)if(m.isMesh&&!m.isInstancedMesh)staticGeometry(m.geometry)
   crowd=shoppers(v)
   till=register(v.group)
   v.group.updateMatrixWorld(true)
  }
  visible(true)
 }
 function step(dt,t,d){
  const p=v.g.onFoot
  if(v.current||p&&!p.deck&&d<14){
   if(!v.group.visible)build()
  }else if(v.group.visible&&(!p||p.deck||d>20))visible(false)
  let gap=Infinity
  if(p&&!p.deck){
   const {a,d}=plan.local(p.x,p.z)
   gap=Math.hypot(a-door,d-.06)
  }
  site?.tick?.(dt,gap)
  if(v.group.visible){crowd(dt,t,d);till.step(dt)}
 }
 function dispose(){
  visible(false)
  site?.front?.open(0)
  kit?.dispose()
 }
 visible(false)
 return {enter:build,step,dispose,leave(){cart.reset();till?.hide()},
  capture(renderer){if(v.group.visible)kit?.capture(renderer)},
  action(id,s){return shop(v,id,s,cart,till)}
 }
}
export const brothers={...plan,model}
