import * as T from 'three'
import {clamp} from '../../roads.js'

const {atan2,cos,sin,PI,floor,sqrt,min,max}=Math
const students=[[-15.696,34.081],[-4.279,47.279],[-17.791,53.393]]
const rest=new T.Vector3(-.281,.847,-.084)
const ready=new T.Vector3(-.304,1.141,-.325)
const catchAt=new T.Vector3(-.216,1.324,-.524)
const draw=new T.Vector3(.093,1.153,-.204)
const wind=new T.Vector3(-.596,1.262,-.261)
const release=new T.Vector3(-.236,1.458,-.469)
const back=new T.Vector3(-.566,1.338,-.233)
const step=(a,b,x)=>{
 const t=clamp((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
export function toss(group){
 const plastic=new T.MeshPhongMaterial({color:0xf95420,emissive:0x431506,shininess:34})
 const contour=[[.005,.011],[.117,.011],[.133,.005],[.137,-.014],[.13,-.018],[.124,-.004],[.005,.002]]
 const shape=new T.LatheGeometry(contour.map(p=>new T.Vector2(...p)),32)
 plastic.side=T.DoubleSide
 const disk=new T.Mesh(shape,plastic)
 disk.castShadow=true;disk.receiveShadow=true;disk.name='Killian · flying disc'
 const trim=new T.Mesh(new T.RingGeometry(.086,.092,32),new T.MeshLambertMaterial({color:0xfffdec}))
 trim.rotation.x=-PI/2;trim.position.y=.012;disk.add(trim)
 const stamp=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:0x27251d,opacity:.24,transparent:true,depthWrite:false}))
 stamp.rotation.x=-PI/2
 group.add(stamp,disk)
 const roster=students.map(([x,z])=>[x,z,0,'toss'])
 const at=i=>students[(i+3)%3]
 const heading=(i,j)=>atan2(at(j)[0]-at(i)[0],at(j)[1]-at(i)[1])
 const turn=(a,b,t)=>a+t*atan2(sin(b-a),cos(b-a))
 const players=[]
 // Derive the grip directly from the animated player's hand. During
 // flight, both palms stay on their end poses through the transition.
 function join(p){
  const grip=p.grip=new T.Vector3()
  p.palm=new T.Vector3()
  p.attach=(m,data,base)=>{
   const k=base+12*10
   grip.set(data[k+3]-.171*data[k+1],data[k+7]-.171*data[k+5]+.028,data[k+11]-.171*data[k+9]).applyMatrix4(m)
  }
  p.scale=.973+players.length*.047;p.bag=p.phone=p.scarf=p.rainGear=false
  p.hat=.683;p.jacket=[0x912132,0xfbe9c7,0x1b324e][players.length];p.print=1
  p.style=.664+.061*players.length
  players.push(p)
 }
 const a=new T.Vector3(),b=new T.Vector3()
 const beat=3.573,windup=1.437
 let last,next,flight,u,spin
 function aim(t){
  const cycle=floor(t/beat),phase=t-cycle*beat
  last=cycle%3;next=(last+1)%3
  flight=phase>=windup;u=max(0,(phase-windup)/(beat-windup))
  spin=cos(cycle*.719)
  for(const [i,p] of players.entries()){
   const delta=(i-last+3)%3
   const palm=p.palm
   const from=heading(i,i-1),to=heading(i,i+1)
   if(delta===0){
    p.yaw=turn(from,to,step(.245,1.165,phase))
    palm.copy(catchAt).lerp(ready,step(.063,.464,phase))
     .lerp(draw,step(.701,1.155,phase)).lerp(release,step(1.186,windup,phase))
     .lerp(back,step(windup+.036,windup+.204,phase)).lerp(rest,step(windup+.208,windup+.706,phase))
    p.lean=.093*sin(step(.253,windup,phase)*PI)
   }else if(delta===1){
    p.yaw=from
    palm.copy(ready).lerp(catchAt,step(.681,.976,u))
    p.lean=.069*sin(PI*u)
   }else{
    p.yaw=turn(to,from,step(.651,beat-.062,phase))
    palm.copy(rest).lerp(ready,step(windup+.137,beat-.165,phase))
    p.lean=0
   }
  }
 }
 function drawDisc(t,ground){
  const p=players[last],q=players[next]
  stamp.visible=disk.visible=!!p&&p.alpha>.43&&(!flight||q.alpha>.43)
  if(!disk.visible)return
  if(!flight)disk.position.copy(p.grip)
  else{
   // Keep endpoints fixed once the disc leaves a hand. Slow down a
   // little into the catch. The crosswind bends each throw differently.
   const s=u+.186*u*(1-u)
   const h=sin(PI*u),swirl=(.59+.676*spin)*h,angle=heading(last,next)
   a.copy(release);b.copy(catchAt)
   for(const [v,k,yaw]of [[a,p,angle],[b,q,angle+PI]]){
    // Match the hand transform's 0.12 radian wrist angle.
    v.x-=.171*sin(.12);v.z-=.171*cos(.12)
    v.multiplyScalar(k.scale);v.y+=.028
    const x=v.x,z=v.z
    v.set(k.x-cos(yaw)*x-sin(yaw)*z,k.base+v.y,k.z+sin(yaw)*x-cos(yaw)*z)
   }
   disk.position.lerpVectors(a,b,s)
   disk.position.x+=swirl*cos(angle);disk.position.z-=swirl*sin(angle)
   disk.position.y+=h*(1.135+.339*spin)
  }
  disk.rotation.set(flight?.128*cos(PI*u):.047,t*26,flight?.223*spin:.064,'XZY')
  const {x,z,y}=disk.position,H=ground(x,z),w=.115+.072*sqrt(max(0,y-H))
  stamp.scale.setScalar(w)
  stamp.position.set(x,H+.042,z)
 }
 return {roster,players,join,aim,draw:drawDisc,disk}
}
