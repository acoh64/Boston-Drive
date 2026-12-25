import * as T from 'three'
import {clamp} from '../../roads.js'
import {sidewalkKit} from '../../crowd/streetwear.js'
import {footfall} from '../footfall.js'
import {coords,at,base,approach} from './plan.js'
import {toss} from './disc.js'

const {PI,sin,hypot,max,abs}=Math
function studentsOrStaff(i){return i%4===1?'staff':'student'}
function routes(){
 const walks=[
  [[[-4.088,-3.516],[-4.14,4.531],[-3.256,7.486],[-4.974,27.854],[-3.651,49.532],[1.161,84.938],[.681,114.527],[.636,173.043],[11.153,173.011],[34.878,172.696],[75.257,172.81]],6,1.258,studentsOrStaff,.776],
  [[[101.263,103.262],[47.295,102.568],[47.291,92.825],[-36.731,92.322],[-47.466,92.794],[-53.875,92.49]],5,1.364,'student'],
  [[[-80.482,171.846],[.297,172.711],[.173,142.356],[41.91,142.632],[47.124,141.589],[47.454,93.529],[53.643,92.389]],3,1.331,'student'],
  [[[.711,172.873],[.226,144.871],[3.783,137.131],[7.6,109.616],[9.621,86.461],[5.341,45.863],[2.572,15.994],[4.293,4.181],[4.229,-3.404]],4,1.6,'student'],
  [[[-54.159,151.757],[-50,151.48],[-47.733,141.869],[47.862,141.784],[49.818,151.982],[53.771,152.12]],4,1.206,studentsOrStaff,.42]
 ]
 for(const s of [-1,1]){
  const pair=(x,z)=>[s*x,z]
  walks.push([
   [pair(8.393,-3.394),pair(8.553,4.566),pair(12.376,5.837),pair(46.386,5.273),pair(47.99,7.928),
    pair(48.167,139.567),pair(44.96,142.395),pair(36.271,142.752),pair(35.456,144.754),pair(35.44,172.546),pair(111.573,172.806)],
   6,1.378,studentsOrStaff,.486])
  walks.push([
   [pair(81.407,162.318),pair(48.513,162.142),pair(46.773,142.175),pair(46.625,7.968),
    pair(45.971,5.926),pair(18.603,6.798),pair(1.266,6.82),pair(.386,5.343),pair(.195,-3.131)],
   4,1.499,studentsOrStaff,.593])
 }
 return walks
}
function guests(){
 const rests=[
  [4.57,63.314,PI+.068,'tourist'],[3.67,63.031,PI+.05,'tourist'],
  [-7.837,119.247,PI-.064,'tourist'],[-8.629,118.953,PI-.072,'tourist'],
  [-3.109,142.981,PI-.026,'tourist'],[1.762,166.872,PI+.013,'tourist'],
  [12.616,28.791,1.336,'coffee'],[13.83,29.064,-1.653,'coffee'],[13.18,28.126,.177,'phone'],
  [-16.84,74.936,2.475,'coffee'],[-16.306,74.197,-.836,'coffee'],
  [-2.207,10.34,-1.451,'student'],[-3.361,10.362,1.512,'phone'],
  [19.125,138.444,PI,'rest'],[17.891,138.421,PI-.326,'rest'],
  [-17.741,138.392,PI,'rest'],[-32.112,138.343,PI,'rest']
 ]
 for(const [s,z,l]of [[-1,18,-.442],[-1,18,.397],[1,33.46,.546],[-1,80.53,.554],[1,113.74,-.409],[1,126.211,-.493]]){
  rests.push([s*44.489,z+l,s*PI/2,'rest'])
 }
 return rests
}
function groupByDistance(bodies,eye){
 // Nudge only the rare crossing paths. Keep the legs and the disc
 // choreography independent of whether a walker is in the far LOD.
 for(let i=0;i<bodies.length;i++){
  const p=bodies[i]
  if(p.still||abs(p.x-eye.a)>87||abs(p.z+eye.d)>87)continue
  for(let j=0;j<bodies.length;j++){
   const q=bodies[j],x=p.x-q.x,z=p.z-q.z
   if(i===j||abs(x)>.867||abs(z)>.867)continue
   const gap=hypot(x,z)
   if(gap>.838||gap<.0001)continue
   const m=(.838-gap)/gap*(q.still?1:.718)
   p.x+=x*m;p.z+=z*m
  }
 }
}
export function campusLife(group,g){
 const frisbee=toss(group)
 const plan={range:269}
 const height=(x,z)=>{
  const p=at(x,z)
  let y=g.height(p.x,p.z)+.026
  const step=approach(x,z)
  if(step!=null)y=max(y,base.y+step)
  return y
 }
 let idle=false,quiet=false
 const flow=footfall({group,plan,g},routes(),guests().concat(frisbee.roster),{
  seed:31916,name:'Killian · on campus',kit:sidewalkKit,space:groupByDistance,clearance:.627,range:162,height,
  actor(p,t){
   if(p.role==='toss'){
    p.look=.074*sin(t)
    if(idle)p.alpha=0
    return
   }
   if(quiet&&(p.still||p.bias>-.085))p.alpha=0
   if(idle&&p.still&&!p.phone)p.alpha=0
   if(p.role==='tourist')p.photo=clamp((sin(p.phase+t*(.69+p.style*.437))+.051)*4,0,1)
   if(p.seated)p.look=.4*sin(t*.611+p.phase)
  }
 })
 for(const [i,p]of flow.bodies.entries()){
  p.rainGear=p.style>.19&&!p.seated
  switch(p.role){
   case 'toss':frisbee.join(p);break
   case 'tourist':p.phone=false;break
   case 'staff':p.cup=i%3===1;break
   case 'rest':p.bag=false;p.scale=1;p.seated=true;p.rainGear=false;p.phone=i%4>1;p.cup=i%4===1;break
   case 'phone':p.phone=true;break
   case 'coffee':p.cup=true;p.bag=i%3!==1;break
   case 'student':
    p.bag=p.hat>.193;p.cup=i%5===1
    if(i%4!==2){
     p.print=1;p.jacket=[0x353b46,0x992637,0xd0cecb,0xad1b3d,0x35476b,0xebd9bc][i%6]
    }
    break
  }
 }
 function step(dt,t,d,eye){
  const {hour=14,condition='clear',wet=0,season=1}=g.weather||{}
  quiet=hour<6.77||hour>21.89
  idle=quiet||season===3||hour<8.6||hour>19.6||wet>.23||condition==='snow'
  frisbee.aim(t)
  flow.step(dt,t,d,eye)
  frisbee.draw(t,height)
 }
 return {step,flow,frisbee}
}
export function students(scene,g){
 if(!g.killian)return
 const group=new T.Group(),origin=at(0,82)
 group.name='Killian Court · campus life'
 group.position.set(base.x,0,base.z)
 group.rotation.y=base.yaw
 scene.add(group)
 let live
 return (x,z,dt,t)=>{
  const d=hypot(x-origin.x,z-origin.z)
  if(d>=269){group.visible=false;return}
  const [a,v]=coords(x,z)
  group.visible=true
  live??=campusLife(group,g)
  live.step(dt,t,d,{a,d:-v})
 }
}
