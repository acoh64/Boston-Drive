import {lunchRush} from './lunchRush.js'
import {serveSoup} from './chowda.js'
import {directory,counterOrder} from './marketOrders.js'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {center as C,top as H} from './marketPlan.js'

const views=[
 ['Under the dome',[.091,1.695,C-3.018],[-.152,5.463,C+6.194],73,'dome'],
 ['Oculus',[.067,2.811,C-.318],[.062,15.641,C+.821],66,'up'],
 ['Old signs',[-3.826,H+1.593,C-2.371],[-.89,H+3.718,C+10.931],51,'sign'],
 ['Balcony',[1.586,H+1.765,C+5.816],[-2.331,H-.241,C-4.087],76,'spot'],
 ['East end',[.169,1.59,147.237],[.107,1.856,162.384],76,'first']
]
function tour(v,idx,spot){
 const go=i=>{idx=i;v.say('tessq_'+views[i][4]);render()}
 const bar=actionBar(v,[],{pose(cam){
  const [,eye,aim,fov]=views[idx]
  spot.a=eye[0];spot.d=eye[2]
  lens(cam,v.plan,eye,aim,Math.max(fov,71/cam.aspect))
 }})
 function render(){
  bar.setTitle(views[idx][0],null,'Quincy Market   /   '+(idx+1)+' of '+views.length)
  bar.setButtons([['Next view',()=>go((idx+1)%views.length)],['Previous',()=>go((idx+views.length-1)%views.length)],
   ['Food hall',()=>v.walk('directory')],['Lunch rush',()=>v.walk('lunch')],
   idx===4?['Greenway exit',()=>v.walk('greenway')]:['Keep exploring',v.done]])
 }
 go(idx)
 return bar
}

import {marketCrowd} from './marketCrowd.js'
import {foodCases} from './foodCases.js'
import {rotunda} from './rotunda.js'
import {fitout} from './fitout.js'
import {foodHall} from './colonnade.js'

export function hall(v){
 const K=fitout(v.group,[-8.29,8.29,4.399,159.689,19.83],{sheet:2048,pack:true,
  probe:[.32,1.581,-45.32],warm:0xffedd9,windows:[.16,.152,.16,.152]})
 const spin=foodHall(K,v)
 rotunda(K)
 foodCases(K)
 const visitors=marketCrowd(v)
 const visit={orders:new Set(),page:0}
 let eye=null
 K.finishUp('Quincy Market · Food Colonnade')
 return {
  enter(){visit.orders.clear();visit.page=0;v.say('tessq_enter')},
  action(id,s){
   eye={a:s.a,d:s.d}
   if(id==='lunch')return lunchRush(v,eye)
   if(id==='chowda')return serveSoup(v,eye)
   if(s.stall)return counterOrder(v,s.stall,visit,eye)
   if(id==='directory')return directory(v,visit,eye)
   if(id==='rotunda'||id==='east'||id==='view')return tour(v,id==='rotunda'?0:id==='view'?3:4,eye)
  },
  step(dt,t,d){spin(t);visitors(dt,t,d,v.busy?eye:null)},
  capture:K.capture,dispose:K.dispose
 }
}
