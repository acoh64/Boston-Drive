import {curve} from '../../../tailor.js'
import {T,group,sin,cos,PI,sculpt,pulse,ease} from './rig.js'

const red=0xd12831,ivory=0xfff3d9,skin=0xba7755
function watch({section,strand,oval,patch}){
 // Taper to the two measured wrist sections. The leather thickens
 // around the rolled edges and compresses a little under the case.
 section([[0,209.1,0,25,20],[0,209.4,0,30.1,26.4],[0,210.2,0,30.6,26.9],
  [0,211.1,0,30.65,26.8],[0,212.4,0,30.1,26.3],
  [0,231.3,0,29.4,24],[0,232.4,0,29.8,24.6],
  [0,233.2,0,29.3,24.1],[0,233.7,0,24,19]],0x302322,72)
 for(let i=0;i<49;i++){
  for(const [y,a,b] of [[213.8,30.2,26.27],[229.7,29.67,24.34]]){
   strand([i,i+.65].map(j=>[a*sin(j*PI*2/49),y,b*cos(j*PI*2/49),.25]),0xab8356,5)
  }
 }
 // A stepped brushed metal bezel, crown and mineral crystal. Keep the
 // hands and index marks on one plane so they read at oblique angles.
 const steel=0xa3a8af,ink=0x0c1320
 for(const side of [-1,1]){
  for(const y of [211,232]){
   strand([[side*22.9,y,16.8,1.45],[side*20,y,21,1.62],
    [side*14.9,y,26,2.02]],steel,8)
  }
 }
 const profile=[[15,20],[18.4,23],[18.7,27.9],[17.9,29.8],[16.6,30],
  [16.1,29.1],[15.6,28.9],[.001,28.9]]
 patch(84,profile.length-1,steel,(u,v,i,j)=>{
  const [r,z]=profile[j]
  return [r*sin(u*2*PI),221.5+r*cos(u*2*PI),z,j===3?1.55:1,j>4?ink:steel]
 },true)
 oval(0,240.5,25.6,2.6,2.4,2.55,0x858385,16,7)
 const a=-.235
 const pt=(theta,rad,z,w)=>[sin(theta)*rad,221.5+cos(theta)*rad,z,w]
 for(let i=0;i<12;i++){
  const theta=i*PI/6+a,wide=i%3===0
  strand([pt(theta,wide?11.6:12.6,29.05,wide?.6:.42),pt(theta,14.4,29.05,wide?.6:.42)],ivory,8)
 }
 for(const [theta,r,w,z,color] of [[-1.76,8.1,.87,29.27,ivory],[.76,11.65,.55,29.52,ivory],[2.37,13,.23,29.84,red]]){
  strand([pt(theta+a,-2,z,w),pt(theta+a,r,z,w*.67)],color,7)
 }
 oval(0,221.5,29.95,1.23,1.23,.52,steel)
}
function farArm({section}){
 section(curve([[0,-21,0,12,11,.62],[0,23,0,49,48,.76],
  [0,91,0,47,46,.65],[0,199,0,34,33,.73],[0,249,0,28,27,.67]],21),skin,27)
}
function rightHand({oval,strand}){
 // Fingers grip the eleven o’clock section of the steering wheel.
 oval(-443,1067,-482,53,31,46,skin,18,12,-.14)
 for(let i=0;i<4;i++){
  const x=-473+i*23,y=1050-3*i
  strand(curve([[x,y,-465,13],[x,y+21,-495,13],[x,y+16,-520,11.5],[x,y-4,-530,11.5],
   [x,y-23,-521,10],[x,y-24,-511,4]],19),skin,11)
  oval(x,y-15,-532,7,9,2.3,0xe9ab95,11,8)
 }
 strand(curve([[-464,1061,-462,15],[-481,1045,-477,14],[-482,1024,-488,12],[-471,1020,-507,4]],17),skin,12)
}

// The forearm is Y up, pivoting at the elbow. Aim the humerus back at
// the shoulder and distribute the wrist's turn over the radius and ulna.
// The anatomical hinge lies in the XY plane in the baked rest mesh.
function articulate(arm,rig,bend,roll,tilt,extension){
 const s=sin(tilt),c=cos(tilt),u=sin(extension),v=cos(extension)
 arm.geometry.userData.deform((src,dest)=>{
  for(let i=0;i<src.length;i+=3){
   const x=src[i],y=src[i+1],z=src[i+2]
   if(y<.204){
    const flex=bend*ease(-.036,.044,.39*x-.92*y)
    const a=cos(flex)*x-sin(flex)*y
    const spin=roll*ease(.204,.027,y)
    dest[i]=cos(spin)*a+sin(spin)*z
    dest[i+1]=sin(flex)*x+cos(flex)*y
    dest[i+2]=cos(spin)*z-sin(spin)*a
   }
  }
 })
 // The fingers flex in hand space. Apply the wrist hinge after those
 // keys instead of blending them with the moving elbow.
 arm.userData.wrist.set(c,-s*v,s*u,s*v*rig.wrist,
                        s,c*v,-c*u,(1-c*v)*rig.wrist,
                        0,u,v,-u*rig.wrist,0,0,0,1)
}

export function arms(root,arm,rig){
 const raised=group(root,'Left forearm')
 arm.userData.wrist=new T.Matrix4()
 arm.userData.humerus=new T.Vector3()
 raised.add(arm)
 sculpt(raised,'Leather strap',watch).position.set(.001,0,.001)
 sculpt(root,'Grip',rightHand)
 const farWrist=sculpt(root,'Steering arm',farArm)
 const up=new T.Vector3(0,1,0),v=new T.Vector3()
 function bone(m,from,to,length){
  m.position.fromArray(from)
  v.fromArray(to).sub(m.position)
  m.scale.set(1,v.length()/length,1)
  m.quaternion.setFromUnitVectors(up,v.normalize())
 }
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),r=new T.Matrix4()
 const upper=new T.Vector3()
 return ({near,elbow,steer,lift,accent,shake,t})=>{
  const bend=Math.min(3,Math.max(0,(lift-.145)*4.55))
  for(let i=0;i<3;i++)arm.morphTargetInfluences[i]=Math.max(0,1-Math.abs(bend-i))
  // The forearm leaves the front edge of the door before the knuckles
  // turn. Lead each spoken stress with the elbow, then settle through
  // the wrist. Use the plane of the two bones to define pronation.
  const upstroke=ease(.21,1.025,t)-.52*ease(3.74,4.37,t)
  const jab=.87*pulse(t,1.532,.18)+pulse(t,2.804,.154)+.64*pulse(t,3.438,.20)
  const ask=pulse(t,2.065,.248)
  const pitch=-.184+1.21*upstroke-.092*jab+.061*pulse(t,1.034,.146)-.142*ask
  const yaw=.39+.621*upstroke+.083*shake-.157*jab+.083*ask
  const roll=1.02+1.016*ease(.34,1.067,t)+.167*accent+.194*shake-.23*ask
  y.set(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
  upper.copy(near).sub(elbow).normalize()
  z.crossVectors(upper,y).normalize()
  x.crossVectors(y,z).applyAxisAngle(y,-roll)
  z.crossVectors(x,y)
  arm.userData.humerus.set(upper.dot(x),upper.dot(y),upper.dot(z))
  raised.position.copy(elbow)
  raised.quaternion.setFromRotationMatrix(r.makeBasis(x,y,z))
  const flex=Math.asin(upper.dot(y))-rig.bend
  // Let the knuckles follow the arm by a couple of frames. The wrist
  // then straightens on the stressed word before dropping back.
  const settle=pulse(t,1.59,.164)+pulse(t,2.87,.138)+.75*pulse(t,3.51,.178)
  articulate(arm,rig,flex,roll,.04+.107*lift+.028*jab-.094*settle+.058*shake,
    -.068-.151*lift+.081*settle-.05*ask)
  bone(farWrist,steer.toArray(),[-.438,1.063,-.464],.248)
 }
}
