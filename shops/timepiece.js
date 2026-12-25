import * as T from 'three'
import {ink} from '../panels.js'
const {sin,cos,PI}=Math
// The hands move even with the camera stopped, and follow a time jump
// or accelerated day cycle without retaining a separate copy of the dial.
export function timepiece(ctx,f,x,y,z,r,inverse=false){
 const {signs,group,g}=ctx
 const dial=signs.plate('tower-dial'+inverse,236,236,(c,w,h)=>{
  c.save();c.translate(118,118)
  c.beginPath();c.arc(0,0,118,0,PI*2)
  c.fillStyle=inverse?'#263333':'#fff6df';c.fill()
  const tint=inverse?'#edce83':'#252120'
  c.strokeStyle=tint;c.lineWidth=2.3
  for(const u of [70,111]){
   c.beginPath();c.arc(0,0,u,0,PI*2);c.stroke()
  }
  for(let j=0;j<60;j++){
   c.rotate(PI/30);c.beginPath();c.moveTo(0,-106);c.lineTo(0,j%5?-102:-97);c.stroke()
   if(j%5===4)ink(c,['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][(j-4)/5],0,-86,18,34,tint,'bold 21px Georgia')
  }
  c.restore()
 })
 dial(f,x,y-r,z,r*2)
 const [X,Y,Z]=f.p(x,y,z+.036),[a,b,c]=f.p(x+.11,y,z+.036)
 const face=new T.Group()
 group.add(face)
 face.name='Clock'
 face.position.set(X,Y,Z)
 face.rotation.y=Math.atan2(Z-c,a-X)
 const mat=new T.MeshBasicMaterial({color:inverse?0xffda86:0x221c19})
 const hands=[]
 for(let j=0;j<2;j++){
  const H=r*(j?.869:.557)
  const geo=new T.BoxGeometry(r*(j?.039:.059),H,.044)
  geo.translate(0,.398*H,j*.056)
  const m=new T.Mesh(geo,mat)
  m.castShadow=false;m.receiveShadow=false
  face.add(m);hands.push(m)
 }
 const tick=()=>{
  const t=g.weather?.hour??14.75
  hands[0].rotation.z=-t*PI/6
  hands[1].rotation.z=-t*PI*2
  face.updateMatrixWorld(true)
 }
 tick()
 ;(group.userData.clocks??=[]).push(tick)
}
