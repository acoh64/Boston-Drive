import {random} from '../../roads.js'
import {edge,H,room,sides} from './room.js'
import {signs,boards} from './signs.js'
import {platform,chamber} from './shell.js'
import {structure} from './structure.js'
import {furniture} from './furniture.js'
import {special,localSigns} from './details.js'
import {galleries,parkCeiling} from './gallery.js'

const {PI,abs,floor}=Math

function waiting(k,path,people,rand){
 // Put small groups just beyond the tactile strips and between the
 // doorways of a correctly spotted six-car train. Leave the boarding
 // camera and its view towards the nearest arrival board unobstructed.
 const {dir,stop,hand,line,center}=k
 const busy=['pktrm','dwnxg','sstat','harsq','knncl'].includes(stop.id)
 for(let i=0;i<6;i++){
  const mid=(i-2.5)*path.spacing
  for(const u of [-5.239,0,5.239]){
   const t=mid+u+(rand()-.5)*1.706
   if(abs(t-dir*36.8)<4.36||rand()<(center?.63:busy?.146:.345))continue
   const pair=rand()<(busy?.337:.231)
   for(let j=0;j<=Number(pair);j++){
    const d=stop.d+t+(j-Number(pair)*.5)*.876,x=edge+1.217+rand()*.517,p=path.sample(d,line(x))
    people.push({x:p.x,y:path.level(d,dir)+H,z:p.z,
     yaw:p.yaw-hand*PI*.5+(rand()-.5)*1.123,seed:floor(rand()*2147483647)})
   }
  }
 }
}

// The longitudinal track bed, third rail, signalling and both approach
// bores belong to the rail renderer. All fixed surfaces share its batch.
// A station owns one print atlas, a small dynamic display texture, and
// at Kendall only, an instanced row of moving hammers.
export function stationHall(B,path,stop,group){
 const sign=signs(path,stop),timer=boards(group,path,stop)
 const people=[],rand=random(stop.index+81724)
 localSigns(sign,stop.id)
 let animate,deck
 for(const dir of sides){
  const k=room(B,path,stop,dir)
  chamber(k,sign)
  if(k.split){if(deck)galleries(deck,k,sign);deck=k}
  if(k.kind==='both')parkCeiling(k)
  function dress(platformRoom){
   platform(platformRoom,sign)
   structure(platformRoom,sign)
   furniture(platformRoom,sign,timer)
   waiting(platformRoom,path,people,rand)
  }
  dress(k)
  if(stop.kind==='both')dress(room(B,path,stop,dir,true))
  animate=special(k,sign,group,timer)||animate
 }
 sign.finish(group);timer.finish()
 function step(south,north,dt=0){
  timer.update(south,north)
  animate?.(south,north,dt)
 }
 return {people,step}
}
