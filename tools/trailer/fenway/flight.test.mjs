import assert from 'node:assert/strict'
import {Vector3,Line3} from 'three'
import {ball,launch,barrelVelocity,ballRadius,barrel,sweet,swing,pose,seconds,impact,bones} from './flight.js'
import {frameInfo,frame} from '../cut.js'

const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' differs from '+b)
near(seconds(impact),0)
for(const [time,vertical] of [[66.4,false],[38.77,true]]){
 const {file}=frameInfo(frame(time),false,vertical)
 assert(file.endsWith('/bat/'+String(impact).padStart(4,'0')+'.png'))
}
const {grip,bat,end}=swing(0)
near(end.distanceTo(grip),sweet)
near(end.distanceTo(ball(0)),ballRadius+barrel)
near(ball(0).sub(end).dot(bat),0)
assert(barrelVelocity.length()>27&&barrelVelocity.length()<35)
assert(launch.length()>43&&launch.length()<52&&launch.y>18&&launch.z<0)
assert(ball(-.4).z<ball(-.01).z&&ball(.4).z<ball(.01).z)
assert(ball(1).y>14&&ball(1).x< -10&&ball(1).z< -30)
assert(ball(4).y<ball(3).y)
let last
const plant=pose(0).sides[0]
for(let ms=-420;ms<=961;ms++){
 const t=ms*.001,p=pose(t)
 const [left,right]=p.sides
 const line=new Line3(p.grip.clone().addScaledVector(p.bat,-.129),p.grip.clone().addScaledVector(p.bat,.73))
 const dist=q=>line.closestPointToPoint(q,true,new Vector3()).distanceTo(q)
 assert(dist(p.crown)>.19)
 if(ms)assert(dist(ball(t))>barrel+ballRadius)
 if(ms>=-132){
  near(left.foot.distanceTo(plant.foot),0)
  near(left.ankle.distanceTo(plant.ankle),0)
 }
 near(right.foot.y,0)
 near(left.fist.distanceTo(right.fist),.095)
 assert(left.wrist.distanceTo(right.wrist)>.10)
 for(const arm of p.sides){
  near(arm.fist.distanceTo(p.grip),.0475)
  near(dist(arm.fist),0)
  near(arm.fist.distanceTo(arm.wrist),bones.hand)
  near(arm.wrist.distanceTo(arm.elbow),bones.fore)
  near(arm.elbow.distanceTo(arm.shoulder),bones.upper)
  near(arm.ankle.distanceTo(arm.knee),bones.shin)
  near(arm.knee.distanceTo(arm.hip),bones.thigh)
  assert(dist(arm.elbow)>.115)
  if(last)assert(arm.elbow.distanceTo(last.sides[arm.front?0:1].elbow)<.013)
 }
 last=p
}
assert(pose(-.26).sides[0].foot.y>.12&&pose(.08).sides[1].ankle.y>.13)
console.log('Fenway • contact, clearance, kinetic chain and flight checked at 1 ms •',
 'exit',Math.round(launch.length()*2.23694),'mph at',Math.round(180/Math.PI*Math.asin(launch.y/launch.length()))+'°')
