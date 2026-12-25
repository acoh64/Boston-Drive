// Coordinates in metres at home plate, in a catcher's view. +X points
// across the box to first, +Z back towards the camera, Y up. A fixed
// high-speed shutter at the collision, eased out to regulation speed.
import {Vector3,Matrix4,Quaternion} from 'three'
const {abs,hypot,sign,sin,cos,min,max,asin,PI,atan2}=Math
const rad=PI/180
const v=(...xyz)=>new Vector3(...xyz)
const up=v(0,1,0)
export const impact=26,ballRadius=.0366,sweet=.566,barrel=.0327
export function seconds(i){
 const d=abs(i-impact),n=min(18,d)
 return sign(i-impact)*(n/128+(1/30-1/128)*n**3/(3*18**2)+(d-n)/30)
}
// Shape-preserving cubic Hermite, with physical key times in milliseconds.
// A planted foot, for example, stays exactly at its mark between keys.
function track(frames){
 const rate=(k,j)=>(frames[k+1][j]-frames[k][j])/(frames[k+1][0]-frames[k][0])
 function tangent(k,j){
  if(!k||k===frames.length-1)return 0
  const a=rate(k-1,j),b=rate(k,j)
  if(a*b<=0)return 0
  const t=(frames[k][0]-frames[k-1][0])/(frames[k+1][0]-frames[k-1][0])
  return 3/((2-t)/a+(1+t)/b)
 }
 const tangents=frames.map((a,k)=>a.map((_,j)=>tangent(k,j)))
 return time=>{
  const t=1000*time
  let k=0
  while(k+2<frames.length&&frames[k+1][0]<t)k++
  const a=frames[k],b=frames[k+1],h=b[0]-a[0]
  const u=max(0,min(1,(t-a[0])/h)),r=1-u,s=u*u*(1+2*r)
  return a.slice(1).map((x,j)=>x+s*(b[j+1]-x)+u*r*h*(r*tangents[k][j+1]-u*tangents[k+1][j+1]))
 }
}

// Select the point and the normal on the actual cylindrical barrel. The
// ball touches it on the pitcher side, just above the barrel centre line.
const aim=v(-.156,.294,-.943).normalize()
const point=v(-.048,.874,-.538)
const elevation=-12.1
const yaw=(atan2(-aim.x,-aim.z)+asin(aim.y*Math.tan(-elevation*rad)/hypot(aim.x,aim.z)))/rad
function axis(a,h){return v(cos(a*rad)*cos(h*rad),sin(h*rad),-sin(a*rad)*cos(h*rad))}
const gripAtImpact=point.clone().addScaledVector(axis(yaw,elevation),-sweet)
const ballAtImpact=point.clone().addScaledVector(aim,barrel+ballRadius)
const path=track([
 // time, centre of both gloves, barrel azimuth and altitude
 [-490,-.763,1.43,.209,-192,56],
 [-351,-.771,1.485,.252,-204,63],
 [-220,-.758,1.511,.286,-186,56],
 [-156,-.743,1.476,.264,-171,49],
 [-120,-.719,1.442,.224,-158,37],
 [-93,-.68,1.398,.158,-139,20],
 [-69,-.625,1.304,.042,-111,1],
 [-49,-.573,1.183,-.092,-82,-10],
 [-32,-.548,1.092,-.205,-53,-14],
 [-17,-.548,1.036,-.307,-24,-13.8],
 [-8,-.566,1.011,-.356,-5,-13],
 [0,...gripAtImpact.toArray(),yaw,elevation],
 [9,-.633,.994,-.475,32,-10],
 [20,-.718,1.011,-.538,54,-6],
 [38,-.87,1.074,-.571,85,1],
 [65,-1.111,1.225,-.565,120,14],
 [101,-1.294,1.431,-.482,150,34],
 [152,-1.407,1.549,-.331,184,48],
 [226,-1.362,1.613,-.163,229,26],
 [314,-1.319,1.582,-.128,252,2],
 [452,-1.304,1.566,-.106,262,-10],
 [660,-1.298,1.554,-.137,258,-7],
 [1020,-1.31,1.516,-.217,244,9],
 [1440,-1.24,1.313,-.273,219,19]
])
export function swing(t){
 const [x,y,z,a,h]=path(t),grip=v(x,y,z),bat=axis(a,h)
 return {grip,bat,end:grip.clone().addScaledVector(bat,sweet)}
}

// A 145 g ball on a dropping fastball, scattered by the normal velocity
// of the sweet spot. Use an effective mass at the impact point, since the
// wood rotates about the hands. Integrate drag and backspin in free flight.
const epsilon=.00001
export const barrelVelocity=swing(epsilon).end.sub(swing(-epsilon).end).multiplyScalar(.5/epsilon)
const incoming=v(-.23,-3.137,38.39)
const impulse=barrelVelocity.clone().sub(incoming).dot(aim)*(1+.49)/(1+.145/.732)
export const launch=incoming.clone().addScaledVector(aim,impulse)
const trackRate=480
function integrate(pitch){
 const velocity=(pitch?incoming:launch).clone(),p=ballAtImpact.clone()
 const dt=(pitch?-1:1)/trackRate
 const samples=[p.clone()]
 for(let k=1;k<=trackRate*(pitch?.5:5);k++){
  const accel=velocity.clone().multiplyScalar(-.00468*velocity.length())
  accel.y+=-9.81+(pitch?.00196:.00136)*(velocity.x**2+velocity.z**2)
  p.addScaledVector(velocity,dt).addScaledVector(accel,.5*dt*dt)
  velocity.addScaledVector(accel,dt)
  samples.push(p.clone())
 }
 return samples
}
const pitch=integrate(true),drive=integrate(false)
export function ball(t){
 const list=t<0?pitch:drive
 const frame=min(abs(t)*trackRate,list.length-1),k=min(frame|0,list.length-2)
 return list[k].clone().lerp(list[k+1],frame-k)
}

// Hips uncoil first. The head and lead shoulder stay closed a fraction
// longer while the back knee drives toward the pitcher.
const spine=track([
 // hip xyz, pelvis angle, shoulder angle, spine lean x/z, eye line yaw/pitch
 [-490,-1.021,.887,-.042,86,77, .159,-.058,155,6],
 [-384,-1.03,.87,.029,81,69, .16,-.066,156,6],
 [-287,-1.033,.86,.072,76,63, .167,-.082,157,6],
 [-210,-1.035,.859,.042,80,66, .172,-.072,157,8],
 [-158,-1.034,.85,-.011,91,70, .177,-.058,157,9],
 [-123,-1.025,.847,-.061,104,77, .181,-.04,156,11],
 [-82,-1.012,.852,-.119,127,94, .182,-.009,155,15],
 [-48,-1.006,.868,-.158,144,112, .177,.046,151,19],
 [-18,-1.004,.882,-.181,156,131, .171,.094,146,25],
 [0,-1.004,.891,-.19,162,144, .171,.115,143,28],
 [37,-1.006,.901,-.208,173,170, .13,.138,143,27],
 [77,-1.012,.901,-.214,180,190, .076,.132,151,18],
 [132,-1.021,.899,-.21,186,208, .032,.097,171,1],
 [236,-1.029,.898,-.201,190,221,-.011,.024,194,-14],
 [383,-1.025,.901,-.181,191,226,-.032,.001,199,-18],
 [570,-1.022,.899,-.169,187,221,-.018,-.006,198,-19],
 [1010,-1.01,.884,-.167,181,207,.019,-.018,198,-18],
 [1420,-1,.872,-.171,176,192,.049,-.033,198,-17]
])
const cleats=track([
 // Pivot about the ball of the back foot. The lead heel reaches down
 // only after the toe touches clay. No sliding after it accepts weight.
 // lead pivot xyz / yaw / heel, rear yaw / heel
 [-490,-.887,0,-.389,99,0,85,0],
 [-414,-.889,0,-.389,97,5,85,0],
 [-310,-.9,.107,-.287,86,19,85,0],
 [-264,-.905,.129,-.305,87,22,85,0],
 [-197,-.908,.061,-.497,101,20,85,0],
 [-161,-.919,.004,-.636,112,13,86,0],
 [-133,-.919,0,-.636,116,0,88,1],
 [-76,-.919,0,-.636,116,0,104,12],
 [0,-.919,0,-.636,116,0,137,29],
 [76,-.919,0,-.636,116,0,159,42],
 [196,-.919,0,-.636,116,0,173,46],
 [406,-.919,0,-.636,116,0,175,43],
 [890,-.919,0,-.636,116,0,165,32],
 [1420,-.919,0,-.636,116,0,152,18]
])
export function basis(x,y,z){
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
}
function bend(a,b,pole,A,B){
 const line=b.clone().sub(a),r=line.length()
 line.normalize()
 const along=(r*r+A*A-B*B)/(2*r)
 pole.addScaledVector(line,-line.dot(pole)).normalize()
 return a.clone().addScaledVector(line,along).addScaledVector(pole,Math.sqrt(max(0,A*A-along*along)))
}
export const bones={upper:.332,fore:.278,hand:.077,thigh:.452,shin:.429}
// Both gloves turn with the same handle. The heel of each palm is
// offset from the bat axis, with the bottom hand on top at contact.
// Model wrist cock separately from elbow flexion.
const release=track([
 // wrist angles around handle, axis component for each heel
 [-490,92,208,-.46,-.35],[-340,95,222,-.55,-.44],[-207,90,208,-.57,-.26],
 [-131,74,179,-.63,-.07],[-90,56,161,-.65,.05],
 [-58,23,130,-.666,.12],[-30,-8,107,-.65,.08],
 [0,-28,88,-.56,-.26],[32,-34,74,-.39,-.496],[68,-56,48,-.12,-.62],
 [121,-92,19,.08,-.611],[186,-131,-19,.087,-.53],
 [273,-179,-70,.119,-.49],[412,-219,-112,.128,-.43],
 [654,-222,-117,.126,-.44],[1130,-195,-87,.122,-.46]
])
export function pose(t){
 const {upper,fore,hand,thigh,shin}=bones
 const stroke=swing(t)
 const [x,y,z,a,b,sx,sz,yaw,pitch]=spine(t)
 const [lx,ly,lz,left,lift,right,heel]=cleats(t)
 const pelvis=v(x,y,z)
 const sides=[1,-1].map(s=>{
  const front=s>0
  const foot=front?v(lx,ly,lz):v(-.884,0,.221-.098*heel/46)
  const theta=(front?left:right)*rad
  const roll=(front?lift:heel)*rad
  const shoe=new Quaternion().setFromAxisAngle(up,theta).multiply(new Quaternion().setFromAxisAngle(v(1,0,0),roll))
  const ankle=v(0,.085,-.111).applyQuaternion(shoe).add(foot)
  const hip=v(.097*s,-.005,0).applyAxisAngle(up,a*rad)
  // Drive into a braced front knee, just short of a locked joint.
  const span=hypot(ankle.x-x-hip.x,ankle.z-z-hip.z)
  pelvis.y=min(pelvis.y,ankle.y-hip.y+Math.sqrt((thigh+shin-.006)**2-span*span))
  return {front,s,foot,shoe,ankle,hip,theta,roll}
 })
 const liftAxis=v(sx,Math.sqrt(.548**2-sx**2-sz**2),sz)
 const chest=pelvis.clone().add(liftAxis)
 const Y=liftAxis.normalize(),flat=v(cos(b*rad),0,-sin(b*rad))
 const Z=v().crossVectors(flat,Y).normalize(),X=v().crossVectors(Y,Z)
 const torso=basis(X,Y,Z),belt=new Quaternion().setFromAxisAngle(up,a*rad)
 const crown=chest.clone().addScaledVector(Y,.105).addScaledVector(up,.059)
 const head=new Quaternion().setFromAxisAngle(up,yaw*rad)
  .multiply(new Quaternion().setFromAxisAngle(v(1,0,0),pitch*rad))
 const {grip,bat}=stroke
 const wrists=release(t),normal=v().crossVectors(bat,up).normalize().cross(bat)
 for(const side of sides){
  const {hip,ankle,s,theta,front}=side
  hip.add(pelvis)
  const knee=bend(hip,ankle,v(0,0,1).applyAxisAngle(up,theta+s*.225),thigh,shin)
  const shoulder=chest.clone().addScaledVector(X,.196*s)
  const fist=grip.clone().addScaledVector(bat,-s*.0475)
  const extend=max(0,min(1,(t-.013)/.109))
  const wrap=extend**2*(3-2*extend)
  const armPole=(front?v(.8,-.392+.54*wrap,1.04-.63*wrap):v(-.73,-.919,.15+2.03*wrap)).applyQuaternion(torso)
  const tilt=wrists[front?2:3]
  const heel=normal.clone().applyAxisAngle(bat,wrists[front?0:1]*rad)
  const wrist=fist.clone().addScaledVector(heel,hand*Math.sqrt(1-tilt*tilt)).addScaledVector(bat,hand*tilt)
  const elbow=bend(shoulder,wrist,armPole,upper,fore)
  Object.assign(side,{knee,shoulder,fist,elbow,wrist,heel})
 }
 return {...stroke,pelvis,belt,chest,torso,crown,head,sides}
}
