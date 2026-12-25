import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site,areaDetail,shrub} from './publicWorks.js'
import {course} from './course.js'
import {crossing,pier,level,nearBridge} from './lagoon.js'
import {lamps,benchSites,mature,chain,iron,beds} from './gardenSurvey.js'
import {raft} from './lagoonLife.js'
import {willows} from './willows.js'
import {flowers,instanceSet} from './gardenBeds.js'

const {sin,cos,hypot,abs,PI,ceil,min,max,round,atan2}=Math
const ironBlack=0x272d2d
function furniture(scene,g,mat,S){
 const K=g.garden
 const slats=batch(T,mat),lantern=batch(T,mat),fencing=batch(T,mat),link=batch(T,mat)
 const wood=0x604035
 const f=slats.frame(0,0)
 for(let side of [-1,1]){
  const x=side*.769
  f.block(x,-.097,.049,.106,.188,.52,ironBlack)
  f.beam([x,.018,.022],[x,.402,.012],.057,ironBlack,6)
  for(let k of [-1,1])f.beam([x,.245,.019],[x,.393,k*.256],.034,ironBlack,6)
  f.beam([x,.379,.294],[x,.387,-.25],.039,ironBlack)
  f.beam([x,.398,-.236],[x,.881,-.334],.035,ironBlack)
 }
 for(let k=0;k<5;k++)f.block(0,.427,-.178+k*.097,2.052,.054,.082,wood)
 for(let k=0;k<4;k++)f.block(0,.503+k*.104,-.222-k*.02,2.052,.084,.052,wood)
 const l=lantern.frame(0,0)
 l.lathe(0,0,[[.166,.001],[.182,.114],[.141,.189],[.116,.24],[.113,.571],[.141,.687],[.067,.773],
  [.062,3.151],[.08,3.214],[.144,3.324],[.153,3.36],[.112,3.39]],ironBlack,8)
 l.lathe(0,0,[[.1,3.371],[.177,3.454],[.186,3.638],[.17,3.843],[.082,3.918]],0xfff3e2,10,16)
 l.lathe(0,0,[[.111,3.824],[.182,3.848],[.081,3.927],[.059,3.971],[0,4.073]],ironBlack,9)
 l.lathe(0,0,[[.193,3.56],[.193,3.585]],ironBlack,10)
 const F=fencing.frame(0,0)
 F.block(0,-.166,0,3.009,.293,.302,0xb0a99e,4)
 F.block(0,.121,0,3.012,.109,.352,0xd3cbbd,4)
 for(const y of [.373,1.131,1.279])F.block(0,y,0,3.016,.034,.069,ironBlack)
 for(let i=0;i<20;i++){
  const x=-1.5+.15*i
  F.block(x,.296,0,.023,1.119,.027,ironBlack)
  F.lathe(x,0,[[.035,1.359],[.043,1.414],[.001,1.51]],ironBlack,4)
 }
 F.block(-1.5,.194,0,.072,1.244,.095,ironBlack)
 F.lathe(-1.5,0,[[.06,1.37],[.089,1.441],[0,1.595]],ironBlack,7)
 const L=link.frame(0,0)
 L.lathe(-1,0,[[.023,-.05],[.019,.346],[.032,.362],[.022,.452],[0,.48]],ironBlack,6)
 const sag=j=>[(j/3-1),.373-.177*sin(j*PI/6),0]
 for(let j=0;j<6;j++)L.beam(sag(j),sag(j+1),.0096,ironBlack,3)
 const models=[slats,lantern,fencing,link].map(b=>b.mesh('').geometry)
 const sets=new Map()
 function put(id,x,z,a=0,s=1){
  const key=Math.floor(x/86)*100+Math.floor(z/86)
  if(!sets.has(key))sets.set(key,{x,z,list:[[],[],[],[]]})
  sets.get(key).list[id].push([x,g.height(x,z)+.013,z,a,s,1,1])
 }
 for(const [i,rows]of [iron,chain].entries())for(const points of rows){
  if(!i&&points[0][1]>139&&points.at(-1)[1]>143)continue
  const path=course(points)
  const n=round(path.length/(i?2.047:3.041))||1,d=path.length/n
  for(let j=0;j<n;j++){
   const a=path.sample(d*j),b=path.sample(d*(j+1))
   const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
   if(i&&(nearBridge(x,z)&&K.bridge.project(x,z).distance<5.78||hypot(x-441,z)<17.916||hypot(x-431,z+168)<6))continue
   put(i?3:2,x,z,atan2(a.z-b.z,b.x-a.x),hypot(a.x-b.x,a.z-b.z)/(i?2:3))
   if(!i)for(let h of [.16,.5,.84])S.post(a.x*(1-h)+b.x*h,a.z*(1-h)+b.z*h,.468)
  }
 }
 for(const [x,z]of lamps){
  if(nearBridge(x,z)&&K.bridge.project(x,z).distance<4.621||hypot(x-446,z)<8.625)continue
  put(1,x,z)
  S.post(x,z,.128)
  S.light(scene,x,z,3.62,0xffdaad,.663)
 }
 const seats=K.seats=[]
 for(const [x,z] of benchSites){
  if(hypot(x-451,z)<7.617||K.bridge.project(x,z).distance<3.128)continue
  const q=K.path(x,z,13)
  if(!q)continue
  const side=(q.x-x)*q.dz-(q.z-z)*q.dx<0?1:-1
  const angle=atan2(-q.dz*side,q.dx*side)
  put(0,x,z,angle)
  seats.push({x,z,yaw:angle+PI})
  for(const a of [-.684,0,.684])S.post(x+a*q.dx,z+a*q.dz,.267)
 }
 for(const {x,z,list}of sets.values()){
  const group=new T.Group()
  list.forEach((a,i)=>instanceSet(group,models[i],mat,a,['Painted slats','Acorn lamps','Iron pickets','Border chains'][i],i<3))
  areaDetail(scene,'Public Garden fixtures',x,z,238,group)
 }
}
function edging(g,B){
 const {points}=g.garden.shore
 const r=dice(839099),ticket=site(null,g,...pier),foot=site(null,g,...crossing)
 for(let i=0;i<points.length-1;i++){
  const {x,z,len,dx,dz}=points[i],n=ceil(len/2.451),d=len/n
  const a=g.water.contains(x+dx*len*.5-dz*.364,z+dz*len*.5+dx*.364)?-1:1
  for(let j=0;j<n;j++){
   const X=x+dx*d*(j+.5),Z=z+dz*d*(j+.5)
   const [u,v]=ticket.local(X,Z),[l,k]=foot.local(X,Z)
   if(abs(u)<4.47&&abs(v)<3.89||abs(k)<6.411&&abs(l)<16.2)continue
   const f=B.frame(X,Z,dx,dz,level)
   f.block(0,-.168,.102*a,d+.034,.241,.34,0x796f59,4)
   f.block(0,.034,.125*a,d-.006,.112,.364,0xbab7af,4,.84+.25*r())
   f.block(d*.5,.031,.125*a,.021,.102,.351,0x767067,4)
   if(r()>.42){
    const w=.143+r()*.703
    for(let u=0;u<14;u++){
     const e=(r()-.5)*w
     B.poly([f.p(e,-.053,-a*.147),f.p(e+.048,-.053,-a*.147),f.p(e+r()*.181,.077+r()*.166,-a*.169)],0x787844)
    }
   }
  }
 }
}
function plant(g,S,group){
 const K=g.garden,r=dice(1923),before=g.clearFixture
 g.clearFixture=(x,z)=>K.inside(x,z)||!!before?.(x,z)
 const willow=[[425.1,-37,1.287,.535],[389.5,-124.2,1.363,1.268],[373.8,-47.7,1.132,-1.186],
  [498.4,76.5,1.426,2.23],[415.1,63.2,1.301,-2.93],[464.5,104.5,1.033,1.5],[348.2,-106.8,1.143,.397]]
 willows(group,g,willow)
 const planted=g.planted??=[]
 for(const [x,z] of mature){
  if(g.water.contains(x,z)||g.solids.contains(x,z)||willow.some(([u,v])=>hypot(x-u,z-v)<3.42))continue
  const q=K.path(x,z,5)
  if(q&&q.distance<q.r+.054||K.bridge.project(x,z).distance<5.696||K.dock(x,z,1))continue
  const s=r()<.256?.523+r()*.363:1.062+r()*.719
  const c=[0x769d41,0x92a84c,0x899842,0x788e34,0x588134,0x989341,0x658537][Math.floor(7*r())]
  planted.push({x,z,s,a:r()*PI*2,c,park:true})
 }
}
export function publicGarden(scene,g,mat){
 const K=g.garden,group=new T.Group(),B=batch(T,mat),S=site(B,g,0,0)
 const height=g.viewHeight
 g.viewHeight=(x,z)=>{
  if(nearBridge(x,z)){
   const q=K.bridge.project(x,z)
   if(q.distance<2.484)return K.bridge.y(q.d)
  }
  return height(x,z)
 }
 plant(g,S,group)
 furniture(scene,g,mat,S)
 edging(g,B)
 raft(B)
 K.blooms=flowers(scene,S,beds)
 const f=S.F(391.964,-76.692,1,0,level)
 f.lathe(0,0,[[5.697,-.206],[6.368,.161],[5.884,.298],[4.947,.612],[1.216,.82],[0,.797]],0x747735,24,4)
 const r=dice(491)
 for(let j=0;j<35;j++){
  const a=j*2.4,k=5.238*r()**.57
  shrub(B,f,k*cos(a),.313,k*sin(a),1.292+r(),.658+r()*1.271,[0x58783e,0x718d37,0x4b6735][j%3],j)
 }
 for(let j=0;j<4;j++)S.tree(391.96+3.35*cos(j*2.45),-76.664+3.53*sin(j*2.45),1.335-j*.148,0x83a040,.431)
 group.add(B.mesh('Lagoon edge and plantings'))
 areaDetail(scene,'Public Garden',412,-15,459,group)
 return K
}
