import * as T from 'three'
import {batch} from '../../architectural.js'
import {plowModel} from '../../snowplow.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {contact} from '../../contact.js'
import {offset} from '../common.js'
import {center,point} from './lot.js'
import {snowPad} from './surface.js'
import {buildDrifts} from '../../winter/drifts.js'

const {PI,cos,sin,abs,min,max,exp}=Math
const amber=0xffb120,sea=0x149ac2,white=0xfff9f0,steel=0x495464,night=0x19263a
const surface=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function banner(B,art,at,text,note,color,span=3.7,base=1.55){
 const f=B.frame(at.x,at.z,cos(at.yaw),-sin(at.yaw),at.h)
 for(const k of [-1,1]){
  const x=k*span*.374
  f.block(x,0,0,.094,base+.51,.087,steel)
  f.block(x,0,0,.656,.207,.52,night)
  f.block(x,.25,.048,.096,.17,.01,white)
 }
 const h=span*.412
 f.block(0,base,-.052,span,h,.13,night)
 f.block(0,base+h-.026,-.058,span+.032,.052,.192,white)
 art.plate(text+note,368,152,(c,w,h)=>{
  rect(c,0,0,w,h,'#122238')
  rect(c,0,0,w,13,color)
  ink(c,text,184,67,64,330,'#f6f7f6','bold 64px Arial')
  ink(c,note,184,121,24,322,color,'bold 24px Arial')
 })(f,0,base,.023,span,h)
}

function flags(root,g,course){
 const B=batch(T,surface()),art=panelAtlas(1024,{lit:true})
 function panel(q,r,d,a,b,color,w,h){
  const at=offset(q,r,d)
  at.h=g.height(at.x,at.z)+.053
  banner(B,art,at,a,b,color,w,h)
 }
 const [speed,box,,,exit]=course.gates
 for(const sign of [-1,1]){
  panel(speed,sign*8.8,0,'BRAKE','AT THE STRIPE','#ffcb47',3.9,1.42)
  panel(course.start,sign*8,5,'30 MPH','TARGET SPEED','#ffcb47',3.32,1.26)
  panel(box,sign*8.21,8.8,'STOP','IN THE BLUE BOX','#83dffe',3.18,1.159)
 }
 panel(exit,10,3,'SLALOM','FOLLOW THE FLAGS','#ffb83f')
 const q=point(30,80)
 panel(q,0,0,'SOUTH LOT','BOSTON   /   SKID SCHOOL','#ffcb47',7.86,1.5)
 panel(course.gates.at(-1),0,13.617,'FINISH','STOP IN THE BOX','#83dffe',6.7,.962)
 // Bend boards. A bank of arrows is visible before the approach and
 // reads from both sides of the car in the very low hood view.
 for(let j=0;j<7;j++){
  const at=course.path.sample(course.gates[2].d+12+j*10.6,12,2)
  const yaw=at.yaw-1.043
  const f=B.frame(at.x,at.z,cos(yaw),-sin(yaw),g.height(at.x,at.z))
  f.block(0,0,0,.098,1.97,.066,steel)
  f.block(0,.887,0,1.135,1.434,.12,amber)
  for(const k of [-1,1]){
   B.poly([f.p(-.454,1.604,.062),f.p(-.049,1.604,.062),f.p(.382,1.604+k*.61,.062),f.p(-.022,1.604+k*.61,.062)],night)
  }
 }
 // Numbered rigid pennants set back a little from the actual hit cones.
 for(const [i,q] of course.gates.entries()){
  if(q.box||!i)continue
  for(const k of [-1,1]){
   const at=offset(q,k*(q.width+.592))
   const f=B.frame(at.x,at.z,cos(at.yaw),-sin(at.yaw),g.height(at.x,at.z)+.055)
   f.block(0,0,0,.115,3.24,.105,night)
   f.block(0,.031,0,.554,.111,.597,steel)
   f.block(0,.778,0,.141,.89,.137,amber)
   const plate=art.plate('Gate '+i,105,153,(c,w,h)=>{
    rect(c,0,0,w,h,'#132339')
    ink(c,i-1,53,73,94,93,'#ffcc42','bold 95px Arial')
    rect(c,0,135,w,18,'#ffffff')
   })
   const a=.568*k
   f.block(a,1.71,0,1.013,1.49,.084,night)
   plate(f,a,1.718,.044,1.01,1.46)
  }
 }
 // A snow-covered guard fence with high-mast parking lights outside
 // the practice area. The ground plane is triangulated against Boston's DEM.
 for(let row=0;row<4;row++){
  const long=row%2===0,n=long?38:32
  const p=(u,v)=>long?point(row===0?-80-v:78+v,u*94):point(u*79-1,row===1?85+v:-101-v)
  const front=long?center.yaw+PI/2:center.yaw
  for(let j=0;j<n;j++){
   const a=p(-1+2*(j+.5)/n,0),b=B.frame(a.x,a.z,cos(front),-sin(front),g.height(a.x,a.z))
   const L=long?188/n:158/n
   b.block(-L*.5,0,0,.124,1.14,.12,steel)
   b.block(0,.567,0,L+.03,.323,.123,j%2?0xb4bcc2:0x949fab)
   b.block(0,.877,0,L+.03,.073,.142,white)
   if(j%8!==4)continue
   b.lathe(0,0,[[.389,0],[.342,.814],[.12,.91],[.082,12.8]],steel,9)
   b.block(0,12.5,0,2.51,.126,.151,night)
   for(const k of [-1,1]){
    b.block(.89*k,12.361,0,.844,.25,.94,steel)
    b.block(.89*k,12.31,0,.788,.065,.872,white)
   }
  }
 }
 root.add(B.mesh('South lot · course signs and lights'))
 art.finish(root,'Snow school · instructions')
}
function lineUp(root,g){
 const rows=[]
 for(const [r,d,end,finish] of [[-76,-96,-76,80],[74,-96,74,80],[-76,-96,74,-96],[-76,80,74,80]]){
  for(let l=0;l<3;l++){
   const a=point(r+l*.66,d-l*.39),b=point(end+l*.66,finish-l*.39),L=Math.hypot(b.x-a.x,b.z-a.z)
   rows.push({x:a.x,z:a.z,L,dx:(b.x-a.x)/L,dz:(b.z-a.z)/L,w:2.48})
  }
 }
 const geo=buildDrifts({edges:rows},g,()=>1)
 const berm=new T.Mesh(geo,surface());berm.position.y=.062;berm.receiveShadow=true
 root.add(berm)
 const vehicle=plowModel()
 for(let j=0;j<3;j++){
  const a=point(-43+j*6,87),plow=j?vehicle.clone():vehicle
  plow.position.set(a.x,g.height(a.x,a.z)+.056,a.z)
  plow.rotation.y=center.yaw+PI
  root.add(plow)
 }
}

function pylons(root,g,cones){
 const B=batch(T,surface()),f=B.frame(0,0)
 f.block(0,0,0,.582,.064,.582,0x28272d)
 const orange=0xff5610
 f.lathe(0,0,[[.228,.043],[.23,.104],[.192,.157],[.155,.325],[.129,.442,white],
  [.103,.547],[.07,.691,white],[.043,.824],[.03,.838],[.022,.835,0x5e290d],[.011,.783,0x351e12]],orange,16)
 const model=B.mesh('Cone')
 const set=new T.InstancedMesh(model.geometry,model.material,cones.length)
 set.name='South lot · cones';set.frustumCulled=false;set.castShadow=set.receiveShadow=true
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI*.5),contact(),cones.length)
 shade.name='Cone contact';shade.frustumCulled=false
 const pose=new T.Object3D()
 root.add(set,shade)
 let first=true
 return ()=>{
  let dirty=false
  for(const [i,c] of cones.entries()){
   if(!first&&(!c.down||c.settled))continue
   const size=c.gate?1.33:1
   let {x,z,yaw}=c,roll=0,tilt=0,lift=0
   if(c.down){
    const t=c.down
    const d=(.37+c.speed*.297)*(1-exp(-3.15*t))
    const fall=min(t*(3.957+c.speed*.12),1)
    x-=d*sin(c.dir);z-=d*cos(c.dir)
    yaw=c.dir+c.side*min(1.23,t)*.662
    tilt=-1.881*fall
    roll=sin(18*t)*exp(-3.2*t)*.396
    lift=(.306*fall+abs(sin(7.4*t))*(.13+.064*c.speed)*exp(-2.9*t))*size
    if(t>1.6)c.settled=true
   }
   const y=g.height(x,z)+.054
   pose.position.set(x,y+lift,z)
   pose.rotation.set(tilt,yaw,roll,'YXZ')
   pose.scale.setScalar(size);pose.updateMatrix()
   set.setMatrixAt(i,pose.matrix)
   pose.position.set(x-.34*sin(yaw)*(-tilt/1.881),y+.011,z-.34*cos(yaw)*(-tilt/1.881))
   pose.rotation.set(0,yaw,0,'YXZ');pose.scale.set(size*1.288,1,size*(1.33-.42*tilt))
   pose.updateMatrix();shade.setMatrixAt(i,pose.matrix)
   dirty=true
  }
  first=false
  if(dirty)set.instanceMatrix.needsUpdate=shade.instanceMatrix.needsUpdate=true
 }
}

export function practiceLot(root,g,school,cones,s){
 root.add(snowPad(g,school))
 lineUp(root,g);flags(root,g,school)
 const update=pylons(root,g,cones);update()
 const B=batch(T,surface())
 const f=B.frame(0,0)
 for(let i=0;i<2;i++){
  const t=i*.597
  B.poly([f.p(-1.07,t+.102,0),f.p(0,t-.387,0),f.p(0,t-.091,0),f.p(-1.07,t+.406,0)],white)
  B.poly([f.p(1.07,t+.102,0),f.p(0,t-.387,0),f.p(0,t-.091,0),f.p(1.07,t+.406,0)],white)
 }
 const arrow=B.mesh('Current gate')
 arrow.castShadow=false;arrow.receiveShadow=false
 root.add(arrow)
 return ()=>{
  update()
  const q=s.next
  arrow.position.set(q.x,g.height(q.x,q.z)+3.58+.135*sin(s.elapsed*2.62),q.z)
  arrow.rotation.y=q.yaw
  arrow.visible=!s.inside&&!s.done
  arrow.material.emissive.setHex(q.box?0x086a9f:0xfb950a)
  arrow.material.color.setHex(q.box?sea:amber)
 }
}
