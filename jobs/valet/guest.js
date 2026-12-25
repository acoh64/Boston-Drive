import * as T from 'three'
import {fabric,curve,gradient} from '../../tailor.js'
import {character} from '../../people.js'
import {moving} from '../../daylight/mobility.js'
import {batch} from '../../architectural.js'
import {panelAtlas} from '../../panels.js'
import {angle} from '../../sim.js'
import {clamp} from '../../roads.js'
import {aim,offset,side,fraction} from '../common.js'
import {stub} from './ticket.js'

const {sin,cos,PI,max}=Math
const people=[
 {name:'Gia',size:1.014,skin:0xe4a675,hair:0x41271b,long:true,coat:0x306e6a,lip:0xc64638,scarf:0xc66934},
 {name:'Vinny',size:1.103,skin:0xc07a56,hair:0x272128,beard:9,coat:0x4b4562,build:1.08,tee:0xf1d6ae},
 {name:'Maya',size:.98,skin:0x894f30,hair:0x1f1718,bun:true,coat:0xd3ac81,scarf:0x732e37},
 {name:'Nate',size:1.07,skin:0xe0a272,hair:0x714027,beard:14,coat:0x824032,tee:0xa1b7b7},
 {name:'Tess',size:1.037,skin:0xc18569,hair:0x2c211b,bun:true,fringe:true,coat:0x39374a,scarf:0xd8b070},
 {name:'Elena',size:1.034,skin:0xcf9269,hair:0x6a2e14,long:true,coat:0x934553,tee:0xe7ddbd},
 {name:'Dre',size:1.11,skin:0x83503c,hair:0x261f1f,beard:6,coat:0x315469,build:1.04,tee:0xdeb573},
 {name:'Marco',size:1.067,skin:0xcf8255,hair:0x59432d,cap:0x183348,coat:0x46664b,tee:0xeee4da},
 {name:'Bea',size:.974,skin:0xe9b591,hair:0xc7a887,bun:true,fringe:true,coat:0x374e67,scarf:0xc24954}
]
function sleeves(root,opt){
 const {skin,coat}=opt,shade=gradient(coat,0x150f1b,.37),cuff=gradient(coat,0xf3ebda,.12)
 const F=fabric(),s=opt.build||1
 // Non-gesturing sleeve. The cuff falls over a relaxed hand.
 F.strand(curve([[-151*s,467,13,8],[-176*s,431,7,59],[-192*s,376,5,66],[-217,212,13,59],
  [-231,165,15,52],[-226,146,14,54],[-251,-8,-20,41],[-253,-21,-24,42],[-253,-28,-27,39]]),coat,14,[1,0,0])
 F.strand([[-252,-25,-26,39],[-253,-35,-29,39],[-253,-39,-29,24]],cuff,11)
 F.oval(-252,-64,-32,25,47,36,skin)
 for(let i=0;i<4;i++){
  const z=i*16-55
  F.strand(curve([[-248,-87,z,9],[-249,-112,z,8],[-238,-131+i*2,z,7],[-225,-133+i*2,z,4]],8),skin,7)
 }
 F.strand(curve([[-245,-51,-59,11],[-237,-77,-71,10],[-218,-89,-68,5]],7),skin,8)
 root.add(F.mesh('Tailored sleeve'))
 // Local -Y is the axis of both arm bones. The wrist counter-rotates
 // to hold the paper upright while the elbow extends to take the keys.
 const upper=fabric(),lower=fabric(),palm=fabric()
 upper.strand(curve([[-14,60,0,9],[0,37,0,49],[0,3,0,68],[13,-45,1,64],
  [29,-161,1,54],[28,-204,0,61],[33,-234,0,58],[33,-274,0,27],[33,-280,0,4]]),coat,16,[1,0,0])
 lower.strand(curve([[0,41,0,17],[0,13,0,57],[0,-37,0,54],[0,-128,0,45],
  [0,-146,0,48],[0,-157,0,43],[0,-184,0,42],[0,-193,0,33]]),coat,14,[1,0,0])
 lower.strand([[0,-179,0,41],[0,-193,0,43],[0,-198,0,38],[0,-206,0,37],[0,-211,0,29]],shade,15)
 lower.strand([[0,-203,0,37],[0,-208,0,38],[0,-211,0,33]],0xebdda9,14)
 for(let i=0;i<3;i++)lower.oval(41,-173+i*13,0,3,4,4,0xc19e61,7,5)
 palm.oval(0,0,-4,29,31,34,skin,15,8)
 palm.oval(-4,2,-37,26,34,39,skin,15,9)
 for(let i=0;i<4;i++){
  const h=22-i*15
  palm.strand(curve([[2,h,-52,9],[-2,h,-78+i*4,9],[-14,h+2,-91+i*6,7],
   [-29,h+2,-87+i*6,7],[-34,h+2,-82+i*6,5]],9),skin,7)
 }
 palm.strand(curve([[-14,10,-19,13],[-33,8,-35,14],[-40,18,-63,10],[-36,24,-78,7]],8),skin,9)
 const shoulder=upper.mesh('Shoulder'),elbow=lower.mesh('Cuff'),hand=palm.mesh('Claim hand')
 shoulder.position.set(.182*s,.404,0)
 elbow.position.set(.033,-.224,0)
 hand.position.set(0,-.214,0)
 root.add(shoulder);shoulder.add(elbow);elbow.add(hand)
 return {shoulder,elbow,hand}
}
function fob(parent){
 const F=fabric()
 const ring=Array.from({length:25},(_,i)=>[20*cos(PI*i/12),20*sin(PI*i/12),2*cos(PI*i/12),2.1])
 F.strand(ring,0xf3d59a,7)
 F.oval(8,-32,1,19,23,7,0x261f20,14,9,.31)
 F.oval(8,-34,-5,15,17,3,0x564947,12,8,.31)
 F.oval(9,-41,-8,7,5,1.4,0xc8403c)
 F.oval(6,-29,-8,5,4,1.4,0xffecd4)
 F.strand([[14,-48,2,6,2],[27,-92,2,6,2],[28,-96,2,2,2]],0xe9d6aa,6)
 for(let i=0;i<4;i++)F.strand([[18+i*2,-64-i*6,3,3],[13+i*2,-66-i*6,3,2]],0xc59f62,5)
 F.strand([[-9,-15,2,3],[-19,-34,2,3]],0xf3c872,6)
 F.oval(-22,-49,3,15,24,4,0xc5472d,11,7,-.41)
 F.oval(-22,-49,-1,11,16,1,0xffe8c7,12,7,-.41)
 const key=F.mesh('Key ring')
 key.position.set(-.022,.004,-.085);key.visible=false
 parent.add(key)
 return key
}
function claim(parent,q,run){
 const art=panelAtlas(256)
 const print=art.plate(q.code,222,182,c=>stub(c,q.code,run.accent,'VALET'))
 const f=batch(T).frame(-.068,-.081,-1,0)
 print(f,0,.012,0,.153)
 const [card]=art.finish(parent,'Perforated claim check')
 return card
}
// The valet steps into the lower corner of the pickup shot. At the
// exchange both objects keep their model-space positions while their
// pivots transfer between the two hands. The score never hides the swap.
function attendant(hand){
 const F=fabric(),skin=0xc38565,coat=0x282536
 F.strand(curve([[-170,-29,-173,28],[-181,-38,-192,44],[-195,-46,-211,51],
  [-233,-67,-278,46],[-254,-74,-286,52],[-293,-109,-349,54],[-357,-143,-407,60],
  [-413,-195,-479,64],[-464,-243,-528,69],[-594,-356,-606,72],[-736,-449,-738,74]],34),coat,17,[0,1,0])
 F.strand([[-185,-43,-199,43],[-161,-27,-162,39],[-148,-20,-147,29]],0xede5cf,16,[0,1,0])
 for(let k=0;k<3;k++)F.oval(-197-k*14,4-k*5,-221-k*15,7,4,7,0xc1a472)
 F.oval(-143,-16,-143,34,32,37,skin,17,11)
 F.oval(-111,-9,-119,45,34,26,skin,16,11,-.32)
 for(let i=0;i<4;i++){
  const h=11-15*i,bend=i*10
  F.strand(curve([[-102,h,-118,10],[-82,h,-97,9],[-55-bend,h+4,-89,9],
   [-43-bend,h+6,-82,7],[-38-bend,h+7,-74,5]],11),skin,8)
 }
 F.strand(curve([[-107,11,-132,15],[-91,22,-119,12],[-72,26,-104,11],[-57,22,-95,8]],11),skin,9)
 F.oval(-63,30,-102,7,2.5,8,0xe8b699)
 const arm=F.mesh('Valet · returning the keys')
 arm.visible=false
 hand.add(arm)
 return arm
}
// The small dolly is outside the passenger window, just above the roof
// line in case the bumper stopped a little long.
function eye(q,p,age){
 const right=max(side(q.wait,q)-1.65,side(p,q)+1.217)
 return offset(q,right,-.962+fraction(age/2.6)*.214)
}
export function lookAtGuest(g,p,s,cam){
 if(!s.served)return
 const q=s.run.guest,at=eye(q,p,s.served),t=q.wait
 const opt=people[[0,2,5][s.checkpoint-1]+q.i]
 const h=g.height(t.x,t.z)+.14+opt.size*1.46
 cam.position.set(at.x,h+.304,at.z)
 cam.lookAt(t.x,h-.063,t.z)
 cam.fov=54;cam.near=.032;cam.updateProjectionMatrix()
}

export function guest(g,run,q,stage){
 const i=[0,2,5][stage]+q.i,opt=people[i],seed=1336+i
 const actor=character(seed,{standing:true,style:'suit',articulated:true,faceLead:0,...opt})
 const {root}=actor
 const {shoulder,elbow,hand}=sleeves(root,opt)
 const card=claim(hand,q,run),keys=fob(hand)
 const arm=q===run.guest?attendant(hand):null
 if(arm)arm.add(keys)
 root.name=opt.name+' · ticket '+q.code
 moving(root,true)
 const y=g.height(q.wait.x,q.wait.z)+.133+opt.size*.877
 root.position.set(q.wait.x,y,q.wait.z)
 const home=q.yaw+PI*.5
 function update(p,s,t,dt){
  const age=q===run.guest?s.served:0
  const delta=clamp(angle(aim(q.wait,age?eye(q,p,age):p)-home),-1.58,1.58)
  const phase=t+i*7.31
  const curve=x=>{const k=fraction(x);return k*k*(3-2*k)}
  const nod=curve((age-.65)/.35)-curve((age-1)/.33)
  const reach=curve((age-.08)/.67)-curve((age-.95)/.67)
  const thanks=curve((age-1.16)/.67)-curve((age-2.19)/.51)
  const wave=.39+.08*sin(phase*2.1)+.022*sin(phase*4.87)
  root.rotation.y=home+delta*.57
  root.position.y=y+.0031*sin(phase*2.3)
  actor.update(t,age>1.12&&age<2.34,0,delta*.365,dt)
  actor.face.rotation.x-=nod*.165
  const straight=wave+reach*.87+thanks*.38
  const bend=1.736+sin(phase*2)*.025-reach*1.159+thanks*.576
  shoulder.rotation.x=straight
  shoulder.rotation.y=.108+reach*.216
  elbow.rotation.x=bend
  hand.rotation.x=-straight-bend+.081
  if(arm){
   const trade=age>=.825
   if(trade&&card.parent===hand){arm.add(card);hand.add(keys)}
   arm.visible=age>.18&&age<1.49
   const back=1-curve((age-.18)/.585)+curve((age-.932)/.55)
   arm.position.set(-.483*back,-.51*back,-.605*back)
   arm.rotation.y=.341*back
   arm.rotation.x=-.124*back
   keys.visible=true
   keys.rotation.z=-.175+sin(phase*7)*(.073+thanks*.203)
  }
 }
 return {root,update}
}
