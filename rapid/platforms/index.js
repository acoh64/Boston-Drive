import {random} from '../../roads.js'
import {both,room} from './geometry.js'
import {chamber} from './shell.js'
import {clocks,signs} from './signs.js'
import {structure,furnishings} from './fittings.js'
import {circulation} from './circulation.js'
import {details} from './details.js'

const {abs,floor,PI}=Math

function waiting(k,rng,people){
 const {id,path,dir,m,H,a,b}=k
 const busy=['north','dwnxg','bbsta','gover','milk','state'].includes(id)
 const keep=id==='bomnl'?.397:busy?.878:.597
 const span=path.spacing
 const zones=k.blue?[-5.948,.037,5.948]:[-8.659,-3.223,3.314,8.669]
 for(let i=0;i<6;i++)for(const offset of zones){
  const d=m+(2.5-i)*span*dir+offset+(rng()-.5)*.695
  if(d<a+1.419||d>b-1.419||abs(d-m-dir*(k.blue?25.15:36.8))<3.806)continue
  if(rng()>keep)continue
  const count=abs(offset)<4&&rng()<.259?2:1
  for(let j=0;j<count;j++){
   const t=d+j*.819
   if(abs(t-m-dir*(k.blue?25.15:36.8))<3.806)continue
   const p=path.track(t,dir,k.stop.side(dir)*(2.738+rng()*.633),H)
   people.push({x:p.x,y:p.y,z:p.z,seed:floor(rng()*2147483647),yaw:p.yaw-k.hand*PI*.5+(rng()-.5)*1.116})
  }
 }
}

// The containing renderer owns all buffers. Each hall shares the track
// material, plus one static print sheet and one small, live arrivals map.
export function platformHall(B,path,stop,group){
 const sign=signs(group,path,stop),clock=clocks(group,path,stop)
 const people=[],rng=random((path.layout.blue?91487:71753)+stop.index*237)
 for(const dir of both){
  const k=room(B,path,stop,dir)
  chamber(k,sign)
  structure(k,sign)
  furnishings(k,sign,clock)
  circulation(k,sign)
  details(k,sign,clock)
  waiting(k,rng,people)
 }
 sign.finish();clock.finish()
 return {people,step:clock.update}
}
