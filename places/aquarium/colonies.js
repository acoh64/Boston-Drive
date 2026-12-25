import * as T from 'three'
import {dice} from '../../architectural.js'
import {M} from './light.js'
import {rock,animalMesh} from './reef.js'
import {ball} from './forms.js'

const {PI,sin,cos}=Math
function penguin(B,swim){
 const black=0x171b21,cream=0xfffbeb,face=M.beak,k=swim?M.fin:M.feather
 // White cheek and eyebrow around a black mask, pink bare patch at eye
 // level, dark breast stripe and a small coloured identification band.
 ball(B,0,.294,0,.169,.264,.166,black,M.feather,12,7)
 ball(B,.073,.273,0,.123,.219,.147,cream,M.feather,12,7)
 ball(B,.011,.545,0,.116,.181,.119,black,M.feather,8,4)
 ball(B,.051,.64,0,.139,.136,.128,black,face,10,7)
 for(const s of [-1,1]){
  ball(B,.088,.634,s*.064,.097,.096,.075,cream,face,8,5)
  ball(B,.135,.645,s*.087,.088,.072,.055,black,face,8,5)
  ball(B,.16,.678,s*.136,.032,.014,.007,0xf09586,face,6,3)
  ball(B,.166,.644,s*.137,.014,.015,.008,0x060816,face,6,4)
  ball(B,.169,.651,s*.145,.004,.004,.003,cream,face,4,3)
  const w=swim?.44:.234
  B.poly([[.043,.454,.117*s],[-.061,.443,.124*s],[-.174,.221,w*s],[-.058,.305,w*s]],0x30353b,k)
  B.poly([[-.058,.305,w*s],[-.174,.221,w*s],[-.149,.166,(w+.032)*s]],black,k)
  ball(B,.063,.038,.088*s,.121,.029,.07,0x242429,M.feather,8,4)
 }
 B.poly([[.009,.416,.141],[-.081,.397,.143],[-.108,.377,.168],[-.019,.392,.17]],0xffba26,k)
 for(const s of [-1,1]){
  B.poly([[.157,.642,s*.069],[.309,.593,0],[.161,.552,s*.061]],black,face)
  B.poly([[.157,.642,s*.069],[.173,.676,0],[.309,.593,0]],0x363c42,face)
  B.poly([[.161,.559,s*.058],[.309,.593,0],[.196,.547,0]],0xb05c47,face)
 }
}
function moon(B){
 const f=B.frame(0,0)
 const glow=0x8acff5
 f.lathe(0,0,[[0,.59],[.397,.571],[.68,.514],[.912,.31],[1,.061],[.962,-.06,0xddc6fa],[.918,-.073,0xf5dffd],[.879,.026],[.713,.242],[0,.325]],glow,24,M.cap)
 for(let i=0;i<4;i++){
  const a=i*PI/2
  const p=(j,r)=>[.214*cos(a)+r*sin(j*PI/7),.407,.214*sin(a)+r*cos(j*PI/7)]
  for(let j=0;j<14;j++){
   B.poly([p(j,.087),p(j,.153),p(j+1,.153),p(j+1,.087)],0xffc4ed,M.cap)
  }
 }
 for(let i=0;i<24;i++){
  const a=i*PI/12,r=i%6===0?.236:.934
  const h=i%6===0?1.27:.32+.119*cos(i)
  const segments=i%6===0?14:6
  for(let j=0;j<segments;j++){
   const p=(u,s)=>[r*cos(a)+.056*sin(8.1*u/segments+a)+s,.024-u*h/segments,r*sin(a)+.026*sin(i+u)]
   const w=(i%6===0?.071:.009)*(1-j/segments*.72)
   B.poly([p(j,-w),p(j,w),p(j+1,w),p(j+1,-w)],i%6===0?0xd8c9fc:0xa3d6fb,M.thread)
  }
 }
}
export function colonies(K,detailed){
 const {B,f}=K,random=dice(245)
 for(let x=-16;x<16;x+=2)for(let z=-17;z<14.3;z+=2){
  const end=Math.min(14.3,z+2)
  B.poly([[x,-.082,z],[x+2,-.082,z],[x+2,-.082,end],[x,-.082,end]],0x178ca1,M.pool)
 }
 const count=detailed?28:16
 const bird=animalMesh(K,B=>penguin(B,false),'African penguins')
 const heads=new T.InstancedMesh(bird.geometry,K.solid,count)
 heads.name=bird.name
 const tmp=new T.Object3D()
 for(let j=0;j<count;j++){
  const s=j%2===0?1:-1,i=j>>1
  const [x,z]=i<6?[s*(3.32+1.39*i),10.81+.39*sin(i*3.74+s)]:i<9?[s*(9.649+.423*i),9.11-2.277*(i-6)]:[s*(10.8+random()*1.3),2.3-2.907*(i-9)]
  const h=.478+random()*.65
  rock(B,x,-.185,z,1.36,h+.16,.883,j%3?0x8b817c:0xa59a86,M.stone,random)
  rock(B,x+.5,-.19,z+.478,.868,h*.72,.75,0x6d7076,M.stone,random)
  tmp.position.set(x,h-.061,z)
  tmp.scale.setScalar(.806+.303*random())
  tmp.rotation.set(.03,-1.6+s*(.36+random()*.86),.008+.196*random())
  tmp.updateMatrix();heads.setMatrixAt(j,tmp.matrix)
 }
 K.add(heads)
 const dive=animalMesh(K,B=>penguin(B,true),'Diving penguins')
 const swimmers=new T.InstancedMesh(dive.geometry,K.solid,4)
 swimmers.name=dive.name
 swimmers.instanceMatrix.setUsage(T.DynamicDrawUsage)
 swimmers.frustumCulled=false
 K.add(swimmers)
 // A separate, transparent jelly tank recessed into the lobby wall.
 const jelly=animalMesh(K,moon,'Moon jellies',true)
 const n=detailed?15:9,jellies=new T.InstancedMesh(jelly.geometry,K.clear,n)
 jellies.name=jelly.name
 jellies.instanceMatrix.setUsage(T.DynamicDrawUsage)
 jellies.renderOrder=1;jellies.frustumCulled=false
 K.add(jellies)
 return t=>{
  for(let j=0;j<4;j++){
   const a=t*.407+j*1.868,s=j%2===0?1:-1
   tmp.position.set(s*(7.4+4.31*sin(a)),.057+.061*cos(a*3),12.876+.726*cos(a))
   tmp.rotation.set(.27*sin(a*3),Math.atan2(.726*sin(a),s*4.31*cos(a)),-1.406+.119*cos(a*3),'YXZ')
   tmp.scale.setScalar(1)
   tmp.updateMatrix();swimmers.setMatrixAt(j,tmp.matrix)
  }
  swimmers.instanceMatrix.needsUpdate=true
  for(let i=0;i<n;i++){
   const a=i*27.18+.55*t,s=.117+.174*(.5+.5*cos(i*27.59))
   tmp.position.set(5.817+(i%5)*1.085+.28*sin(i*44.184)+.14*sin(a),.697+Math.floor(i/5)*.752+.206*sin(.45*a),18.729+.069*sin(i*3.86))
   tmp.rotation.set(.49*cos(a)-.52,i,.354*sin(.62*a),'XYZ')
   tmp.scale.setScalar(s)
   tmp.updateMatrix();jellies.setMatrixAt(i,tmp.matrix)
  }
  jellies.instanceMatrix.needsUpdate=true
 }
}
