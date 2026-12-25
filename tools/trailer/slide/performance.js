// One continuous stunt in the existing City Hall scene. Distances are metres.
// The clock here runs at wall time, independently of the game's reaction windows.
import {Euler,Matrix4,Quaternion,Vector3,MathUtils} from 'three'
import {track,trackLength} from '../../../slideTrack.js'
import {costume} from './costume.js'

const V=(...a)=>new Vector3(...a),Q=(...a)=>new Quaternion().setFromEuler(new Euler(...a))
const smooth=MathUtils.smoothstep
const down=V(0,-1,0),g=9.81
export const tip=track(1)
const basis=f=>new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(f.right,f.up,f.forward.clone().negate()))
// The hip can settle lower as the circular bed opens into its flat tongue.
const seat=(f,u=1)=>f.center.clone().addScaledVector(f.up,-.399-.009*smooth(u,.486,.53)-.013*smooth(u,.82,.96))
const {sqrt,min,max,abs}=Math

// Integrate along the actual steel, including grade, sliding friction and drag.
// Work per kilogram is g*drop minus losses over each length of the curved bed.
function run(){
 const knots=[],n=960
 let speed=4.9,time=0,last
 for(let i=0;i<=n;i++){
  const u=i/n,point=seat(track(u),u)
  if(last){
   const delta=point.clone().sub(last),ds=delta.length()
   const loss=.086*g*Math.hypot(delta.x,delta.z)+.0035*speed*speed*ds
   const next=sqrt(speed*speed-2*(g*delta.y+loss))
   time+=2*ds/(speed+next)
   speed=next
  }
  knots.push(time)
  last=point
 }
 function at(t){
  let a=0,b=n
  while(b>a+1){
   const m=(a+b)>>1
   if(knots[m]<t+time)a=m
   else b=m
  }
  return max(0,min(1,(a+(t+time-knots[a])/(knots[b]-knots[a]))/n))
 }
 return {at,speed,launch:time-knots[524]}
}
export const descent=run()

// Shape-preserving cubic interpolation through the dramatic poses. No
// overshoot past a planted hand or a reversing foot.
function arc(...rows){
 const n=rows.length-1
 const tangents=rows.map((row,i)=>row.map((v,k)=>{
  if(!i||i===n)return 0
  const a=rows[i-1],b=rows[i+1]
  const l=(v-a[k])/(row[0]-a[0]),r=(b[k]-v)/(b[0]-row[0])
  return l*r>0?2*l*r/(l+r):0
 }))
 return t=>{
  let i=0
  while(i<n-1&&t>rows[i+1][0])i++
  const a=rows[i],b=rows[i+1],d=b[0]-a[0],u=max(0,min(1,(t-a[0])/d))
  return a.slice(1).map((v,j)=>{
   const k=j+1
   return v+(b[k]-v)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*tangents[i][k]-u*tangents[i+1][k])
  })
 }
}

// Time zero is the lip. The uphill shoulder leads, hip catches the mat,
// shoulders follow and the feet swing through. The head stays tucked.
const spine=arc(
 // t, recline, shoulder roll, side bend, heading, chin, glance, jaw
 [-1,.44,.045,.02,0,-.32,-.07,.46],
 [-.68,.47,-.08,-.04,.02,-.38,-.11,.72],
 [-.35,.32,-.13,.09,-.075,-.28,-.12,.92],
 [-.17,.34,-.04,.045,-.068,-.28,-.12,.7],
 [0,.56,-.12,-.085,-.07,-.36,-.18,1.29],
 [.16,.78,-.31,-.17,-.18,-.39,-.19,1.54],
 [.31,.98,-.61,-.2,-.32,-.5,-.14,1.58],
 [.45,1.27,-.91,-.15,-.32,-.63,.09,.8],
 [.59,1.53,-.55,-.083,-.28,-.68,.04,.53],
 [.76,1.51,.11,.04,-.18,-.57,-.18,1.2],
 [.94,1.35,.58,.098,-.17,-.59,-.34,.67],
 [1.14,1.46,.17,.06,-.24,-.49,-.3,.44],
 [1.33,1.49,-.13,-.04,-.31,-.53,-.39,.48],
 [1.57,1.27,-.21,-.09,-.36,-.68,-.53,.96],
 [1.84,.85,-.26,-.09,-.36,-.59,-.68,.81],
 [2,.906,-.25,-.08,-.36,-.52,-.56,.57],
 [2.21,.91,-.2,-.07,-.36,-.63,-.73,.92],
 [2.96,.94,-.2,-.07,-.36,-.62,-.66,.61])
const feet=arc(
 // Left and right ankle positions (x, y, z) in heading space and toe lift.
 [-1,-.132,.025,-.785,1.45,.124,.02,-.78,1.44],
 [-.63,-.145,.04,-.775,1.36,.137,.027,-.785,1.46],
 [-.35,-.129,.022,-.79,1.32,.164,.074,-.735,1.47],
 [-.15,-.142,.044,-.773,1.49,.14,.05,-.778,1.46],
 [0,-.169,.105,-.76,1.55,.171,.134,-.73,1.56],
 [.23,-.215,.29,-.734,1.82,.207,.123,-.72,1.35],
 [.36,-.17,.46,-.635,1.9,.24,.034,-.737,1.35],
 [.51,-.12,.66,-.436,2.1,.24,.16,-.66,1.66],
 [.73,-.218,.48,-.481,1.72,.308,.601,-.476,2.11],
 [.94,-.298,.054,-.705,1.49,.226,.46,-.579,1.84],
 [1.12,-.287,-.019,-.78,1.48,.19,.097,-.551,1.44],
 [1.23,-.269,.029,-.773,1.28,.196,-.036,-.619,1.42],
 [1.37,-.255,-.022,-.78,1.49,.204,.004,-.571,1.36],
 [1.68,-.254,-.016,-.783,1.48,.225,-.033,-.476,.52],
 [2.13,-.24,-.016,-.79,1.43,.249,-.027,-.484,.56])
const wrists=arc(
 [-1,-.255,.183,-.295,.256,.194,-.306],
 [-.61,-.295,.188,-.34,.271,.184,-.34],
 [-.33,-.306,.211,-.394,.316,.247,-.354],
 [-.16,-.342,.299,-.411,.317,.229,-.356],
 [0,-.461,.682,-.285,.409,.391,-.379],
 [.16,-.511,.91,-.052,.514,.182,-.312],
 [.29,-.435,.894,.121,.61,-.019,-.067],
 [.44,-.304,.666,.063,.618,-.081,.234],
 [.62,-.496,.35,.06,.579,-.014,.484],
 [.8,-.713,.052,.24,.58,.31,.132],
 [.96,-.615,-.048,.49,.387,.584,-.109],
 [1.16,-.688,.032,.339,.554,.209,.039],
 [1.34,-.619,-.063,.17,.662,-.061,.368],
 [1.57,-.548,-.051,.039,.528,-.059,.426],
 [1.84,-.343,.151,-.202,.487,-.078,.535],
 [2.14,-.31,.079,-.219,.486,-.068,.534])

function reach(a,b,c,parent,from,to,pole,end){
 const u=-b.position.y,v=-c.position.y,axis=to.sub(from)
 let d=max(abs(u-v)+.0001,axis.length())
 if(!end&&d>u+v-.035)d=u+v-.035*Math.exp(-(d-u-v+.035)/.035)
 d=min(u+v-.0001,d)
 const along=(u*u-v*v+d*d)/(2*d)
 axis.normalize()
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const bend=axis.clone().multiplyScalar(along).addScaledVector(pole,sqrt(max(0,u*u-along*along)))
 const far=new Quaternion().setFromUnitVectors(down,axis.multiplyScalar(d).sub(bend).normalize())
 const near=new Quaternion().setFromUnitVectors(down,bend.normalize())
 a.quaternion.copy(parent).invert().multiply(near)
 b.quaternion.copy(near).invert().multiply(far)
 if(end)c.quaternion.copy(far).invert().multiply(end)
 else c.quaternion.identity()
 return far
}

// The townie mesh is rigid per triangle. Cache visible vertices in each
// joint's bind space to measure support even as a thigh or shoulder rolls.
function hull(suit){
 const {geometry:geo,skeleton}=suit,{position,skinIndex}=geo.attributes
 const parts=skeleton.bones.map(bone=>({bone,points:[]}))
 for(const i of new Set(geo.index.array)){
  const id=skinIndex.getX(i)
  const p=V().fromBufferAttribute(position,i).applyMatrix4(suit.bindMatrix).applyMatrix4(skeleton.boneInverses[id])
  parts[id].points.push(p.x,p.y,p.z)
 }
 return ()=>{
  const floor=new Map()
  let low=Infinity,contact
  for(const {bone,points} of parts){
   const m=bone.matrixWorld.elements
   let y=Infinity
   for(let i=0;i<points.length;i+=3)y=min(y,m[1]*points[i]+m[5]*points[i+1]+m[9]*points[i+2])
   const pad=skeleton.bones[bone.userData.brace]||bone
   floor.set(pad,min(floor.get(pad)??Infinity,y+m[13]))
   if(y+m[13]<low){low=y+m[13];contact=pad.name}
  }
  return {low,contact,floor}
 }
}

export function performanceFor(root){
 const suit=root.children.find(m=>m.isSkinnedMesh)
 const catchArm=costume(suit)
 const joint=name=>suit.skeleton.getBoneByName(name)
 const hip=joint('Pelvis'),body=joint('Spine'),head=joint('Head'),eyes=joint('Blink'),mouth=joint('Voice')
 const legs=[-1,1].map(s=>{
  const at=name=>joint(name+' '+s)
  return {s,thigh:at('Thigh'),calf:at('Calf'),shoe:at('Sneaker'),upper:at('Shoulder'),fore:at('Elbow'),hand:at('Palm')}
 })
 const support=hull(suit)
 const weights=[
  [hip,.153,V()],[body,.39,V(0,.262,0)],[head,.087,V(0,.17,0)],
  ...legs.flatMap(({thigh,calf,shoe,upper,fore,hand})=>[
   [thigh,.1,V(0,-.18,0)],[calf,.046,V(0,-.19,0)],[shoe,.014,V(0,0,-.064)],
   [upper,.013,V(0,-.14,0)],[fore,.009,V(0,-.15,0)],[hand,.003,V()]])
 ]
 function articulate(t){
  const u=descent.at(t),f=track(u)
  root.position.set(0,0,0);hip.position.set(0,0,0)
  root.quaternion.copy(basis(f))
  const [lean,roll,side,yaw,chin,glance,jaw]=spine(t)
  root.rotateY(yaw)
  const hipQ=Q(lean*.75,roll*.62,side*.65,'XZY'),bodyQ=Q(lean,roll,side,'XZY')
  hip.quaternion.copy(hipQ)
  body.quaternion.copy(hipQ).invert().multiply(bodyQ)
  head.rotation.set(chin,glance,-.21*side,'YXZ')
  mouth.scale.y=jaw
  eyes.scale.y=1-.96*max(0,...[.32,.61,1.32,1.84].map(x=>1-abs(x-t)/.056))
  const ahead=track(u+.786/trackLength).center.sub(f.center).applyQuaternion(basis(f).invert())
  const turn=ahead.x*(1-smooth(u,.48,.57))
  const tuck=max(0,ahead.y)+.035*(1-smooth(u,.47,.57))
  const ankles=feet(t),palms=wrists(t)
  // Plant each extremity from the actual contact patch on its mesh. The
  // two heels slap down a few frames apart, then the near palm takes weight.
  const landings=[
   [smooth(t,.94,1.105),smooth(t,.78,.935)*(1-smooth(t,1.09,1.28))],
   [smooth(t,1.119,1.213),smooth(t,.24,.336)*(1-smooth(t,.47,.617))+smooth(t,1.18,1.33)]
  ]
  let surface
  for(let pass=0;pass<(t>.24?3:1);pass++){
   legs.forEach(({s,thigh,calf,shoe,upper,fore,hand},i)=>{
    if(surface){
     const {floor}=surface,[foot,palm]=landings[i]
     const low=min(floor.get(hip),floor.get(body),...legs.map(l=>floor.get(l.upper)))
     const first=i?1.213:1.105
     const bounce=max(0,(t-first)*(.16+first-t)*3.1)
     const weight=pass===1?foot:foot**4
     ankles[4*i+1]+=(low-floor.get(shoe)+bounce+.002)*weight/hip.scale.y
     palms[3*i+1]+=(low-floor.get(hand)+.001)*(pass===1?palm:palm**4)/hip.scale.y
    }
    const [x,y,z,pitch]=ankles.slice(4*i)
    const rel=thigh.position.clone().applyQuaternion(hipQ)
    reach(thigh,calf,shoe,hipQ,rel,V(x+turn,y+tuck,z),V(s*.17,1,.06),Q(pitch,-s*.21,s*.094,'YXZ'))
    const shoulder=upper.position.clone().applyQuaternion(bodyQ).add(body.position.clone().applyQuaternion(hipQ))
    const bend=smooth(t,-.13,.19)
    const wrist=V().fromArray(palms,i*3)
    if(surface&&landings[i][1]){
     // The wrist sits above the pads now. Slide it in along the ground
     // if the old fist position is beyond the extended arm's reach.
     const span=-fore.position.y-hand.position.y-.043
     const flat=Math.hypot(wrist.x-shoulder.x,wrist.z-shoulder.z)
     const free=sqrt(max(0,span**2-(wrist.y-shoulder.y)**2))
     if(flat>free){
      const closer=(1-free/flat)*landings[i][1]
      wrist.x+=(shoulder.x-wrist.x)*closer
      wrist.z+=(shoulder.z-wrist.z)*closer
     }
    }
    const far=reach(upper,fore,hand,bodyQ,shoulder,wrist,V(s*.6,-.38+.4*bend,.72))
    catchArm(t,i,hand,far)
   })
   root.updateMatrixWorld(true)
   surface=support()
  }
  const com=V()
  for(const [bone,weight,offset] of weights)com.addScaledVector(offset.clone().applyMatrix4(bone.matrixWorld),weight)
  return {com,u,f,...surface}
 }
 const atExit=articulate(0),release=seat(tip).add(atExit.com)
 const vy=.26,v=descent.speed
 const air=t=>release.clone().addScaledVector(tip.forward,v*t).add(V(0,vy*t-g*t*t*.5,0))
 let a=0,b=.6
 for(let i=0;i<20;i++){
  const t=(a+b)/2,{com,low}=articulate(t)
  if(air(t).y-com.y+low>0)a=t
  else b=t
 }
 // A non-bouncing impact removes vertical speed. Its normal impulse also
 // takes horizontal speed off the skid, followed by kinetic friction.
 const hit=b,mu=.755,after=v-mu*(g*hit-vy),duration=after/(mu*g)
 function pose(t){
  suit.geometry.setDrawRange(0,suit.geometry.index.count)
  const {com,u,f,low,contact}=articulate(t)
  const d=min(duration,max(0,t-hit)),skid=after*d-mu*g*d*d*.5
  if(t<0)root.position.copy(seat(f,u))
  else{
   root.position.copy(air(min(t,hit))).addScaledVector(tip.forward,skid).sub(com)
   if(t>=hit)root.position.y=.004-low
  }
  root.updateMatrixWorld(true)
  return {u,hit,skid,com:com.add(root.position),clearance:root.position.y+low,contact,
   speed:t<hit?v:after-mu*g*d,face:V(0,.173,-.018).applyMatrix4(head.matrixWorld)}
 }
 return {pose,hit,duration,vy}
}
