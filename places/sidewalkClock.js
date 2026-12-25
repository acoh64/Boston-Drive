import * as T from 'three'
import {ink} from '../panels.js'

const {sin,cos,PI}=Math
const iron=0x183633,rim=0x182c2b,patina=0x45645c,brass=0xba9858
const H=4.413
export function sidewalkClock(V,g,x,z,angle){
 const {S,art,B,group}=V,[X,Z]=S.world(x,z),Y=g.height(X,Z)
 const base=S.ground(x,z)
 S.post(x,z,.285)
 for(const [w,h,y,c] of [[.688,.241,-.028,rim],[.6,.061,.213,patina],[.556,1.17,.274,iron],[.593,.063,1.444,patina]]){
  base.block(0,y,0,w,h,w,c)
 }
 const dials=new T.Group()
 dials.name='Central Square · town clock'
 dials.position.set(X,Y+H,Z)
 group.add(dials)
 base.lathe(0,0,[[.376,1.507],[.122,1.635],[.119,1.924],[.133,1.931,brass],[.134,1.995,brass],
  [.111,2.017],[.106,3.593],[.162,3.625],[.179,3.67,brass],[.159,3.715],[.14,3.861]],iron,12)
 const ticks=art.plate('Mass Ave dial',436,436,(c,w,h)=>{
  c.translate(w*.5,h*.5)
  for(let j=1;j<=60;j++){
   c.rotate(PI/30)
   c.fillStyle='#192527'
   const long=j%5===0
   c.fillRect(long?-4:-2,-205,long?8:4,long?21:11)
  }
  for(let i=1;i<=12;i++)ink(c,String(i),153*sin(i*PI/6),-153*cos(i*PI/6),58,72,'#21302b','bold 58px Georgia')
 })
 const low=art.plate('Clock base',145,375,(c,w,h)=>{
  c.strokeStyle='#3b594b';c.lineWidth=6
  c.strokeRect(9,8,w-18,h-16)
  c.fillStyle='#19282a';c.fillRect(16,17,w-32,h-34)
  c.beginPath();c.arc(w/2,69,44,PI,2*PI);c.lineWidth=3;c.strokeStyle='#947951';c.stroke()
 })
 const hands=[],mat=new T.MeshBasicMaterial({color:0x182321})
 const outline=(s,d,r,i)=>s.p(r*sin(i*PI/24),H+r*cos(i*PI/24),d)
 for(const s of [-1,1]){
  const f=S.ground(x,z,0,-s)
  low(f,0,.337,.283,.468,1.043)
  base.block(0,H+.736,s*.409,.262,.121,.041,brass)
  const face=new T.Group()
  face.rotation.y=angle+s*PI*.5
  dials.add(face)
  for(let i=0;i<48;i++){
   const a=(z,r)=>outline(f,z,r,i),b=(z,r)=>outline(f,z,r,i+1)
   B.poly([f.p(0,H,.193),b(.193,.568),a(.193,.568)],0xffecc6,32)
   for(const [d,r,D,R,c] of [[0,.712,.124,.72,iron],[.124,.72,.192,.698,rim],
    [.192,.698,.254,.665,patina],[.254,.665,.264,.629,iron],[.264,.629,.269,.606,brass],[.269,.606,.251,.579,rim],[.251,.579,.189,.552,rim]]){
    B.poly([a(d,r),b(d,r),b(D,R),a(D,R)],c)
   }
  }
  ticks(f,0,H-.558,.198,1.116,1.116)
  for(const k of [0,1]){
   const len=k?.475:.307
   const pivot=new T.Group(),arm=new T.Mesh(new T.BoxGeometry(k?.029:.047,len+.089,.017),mat)
   pivot.name=k?'Minute hand':'Hour hand'
   arm.position.set(0,(len-.089)/2,.213+.019*k)
   pivot.add(arm)
   face.add(pivot)
   hands.push(pivot)
  }
  f.block(0,H-.047,.248,.094,.094,.024,brass)
 }
 for(const s of [-1,1])base.beam([0,3.631,s*.07],[0,H-.467,s*.526],.026,brass)
 base.block(0,H+.757,0,.435,.086,.911,iron)
 base.block(0,H+.851,0,.338,.132,.725,patina)
 base.block(0,H+.992,0,.396,.061,.839,brass)
 const sight=cam=>{
  const {x,z}=cam.position
  dials.visible=(x-X)**2+(z-Z)**2<147**2
  if(!dials.visible)return
  const hour=g.weather?.hour??14.75
  hands.forEach((mesh,i)=>{
   mesh.rotation.z=-hour*(i%2?2*PI:PI/6)
  })
  dials.updateMatrixWorld()
 }
 return sight
}
