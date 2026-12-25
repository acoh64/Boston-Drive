import * as T from 'three'
import {fabric,curve} from '../../tailor.js'
import {character} from '../../people.js'
import {roomLight,patron} from '../patrons.js'
import {limb} from '../players.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {clamp} from '../../roads.js'
import {angle} from '../../sim.js'
import {tables} from './plan.js'

const {PI,cos,sin,exp,hypot,atan2,min,max}=Math
function caterer(v,server){
 const opt={standing:true,name:server?'Fran · table four':'Mick · front counter',build:server?.893:1.045,
  hair:server?0x36211c:0x261910,skin:server?0xd99a75:0xb9754e,coat:server?0x2b252b:0x3f2728,
  style:'tee',bun:server,fringe:server,long:server,beard:server?0:5,shoes:0x241f1d,
  pants:0x27232b,articulated:true,faceLead:0,belt:false}
 const actor=character(server?431:406,opt),{root,body}=actor
 const scale=server?1.007:1.087
 const armA=limb(root,-1,opt),armB=limb(root,1,opt)
 root.scale.setScalar(scale)
 root.position.set(server?-2.068:-2.151,.865*scale,server?-5.094:-4.047)
 root.rotation.y=server?PI:-1.927
 // Oxblood bib, crossed ties, ticket pocket and order pencil.
 const F=fabric(),burgundy=server?0x76221c:0x211e1c,bone=0xf5ce84
 F.patch(24,16,burgundy,(u,v)=>{
  const t=(2*u-1)*(v<.488?1.623:.625+1.01*(1-v)**3)
  return [168*sin(t),v*551-164,(-173+44*min(v*1.4,1))*cos(t)-7-3*cos(47*u+v*4),.731+.224*sin(36*u+v*.21)]
 })
 F.section([[0,56,0,188,147],[0,91,0,188,146]],burgundy)
 for(const s of [-1,1]){
  F.strand(curve([[s*85,376,-126,8],[s*77,447,-86,9],[s*70,484,2,9],[s*74,437,84,7],[s*90,85,127,8]]),burgundy,9)
  for(const y of [369,96])F.oval(s*79,y,-129,6,6,4,bone,7,5)
 }
 F.patch(12,4,0x401a18,(u,v)=>[(2*u-1)*78,-62+v*104,-168+(2*u-1)**2*20,.72+.18*v])
 F.strand([[44,2,-161,4],[57,85,-148,4],[57,92,-148,3]],0xffbd3b,8)
 root.add(F.mesh('Apron and pencil'))
 const badge=panelAtlas(128)
 badge.plate('Apron',118,62,c=>{
  rect(c,0,0,118,62,'#3a1812',9)
  ink(c,'5 SPICES',59,24,26,109,'#ffc068','bold 29px Georgia')
  ink(c,server?'FRAN':'MICK',59,48,18,91,'#ffecd9')
 }).face([[.062,.236,-.142],[-.062,.236,-.142],[-.062,.3,-.141],[.062,.3,-.141]])
 badge.finish(root,'Embroidered apron')
 roomLight(root,.765);v.group.add(root)
 const pos=body.geometry.attributes.position,rest=pos.array.slice()
 let last=0,march=0,pace=0
 function walk(dt,amount){
  if(!amount&&!last)return
  last=amount
  const a=pos.array
  march+=amount*dt*10.12
  const arc=sin(march)*amount,lift=cos(march)*amount
  for(let j=0;j<a.length;j+=3){
   const height=-rest[j+1]
   if(height<.027)continue
   const s=rest[j]<0?-1:1,k=clamp((height-.027)*1.221,0,1)
   const toe=max(0,lift*s)
   a[j+1]=rest[j+1]+k*k*(.089*toe+.029*arc*arc)
   a[j+2]=rest[j+2]+s*.283*arc*k-.095*sin(PI*k)*toe
  }
  pos.needsUpdate=true
 }
 const A=new T.Vector3(),B=new T.Vector3(),inv=new T.Matrix4()
 function step(t,dt,aim,look,speaking,hand,busy,prep){
  if(prep){
   root.position.x=prep.x;root.position.z=-prep.d
   root.rotation.y=-PI/2
  }
  const dx=aim[0]-root.position.x,dz=-aim[1]-root.position.z
  const dist=hypot(dx,dz),a=min(1,(1.61*dt)/max(dist,.0001))
  root.position.x+=a*dx;root.position.z+=a*dz
  pace+=(min(1,dist*5)-pace)*(1-exp(-12*dt))
  if(pace<.009)pace=0
  walk(dt,pace)
  const targetYaw=atan2(root.position.x-look[0],root.position.z+look[1])
  const yaw=dist>.211?atan2(-dx,-dz):targetYaw
  root.rotation.y+=angle(yaw-root.rotation.y)*(1-exp(-dt*8.2))
  const glance=clamp(angle(targetYaw-root.rotation.y),-.71,.71)
  root.position.y=.865*scale+.003*cos(t*1.842)+pace*.027*sin(2*march)
  root.rotation.z=.016*sin(t*1.67)+.027*pace*cos(march)
  root.rotation.x=prep?(busy?-.153:-.063):hand?clamp((hand[1]-1.064)*.281,-.123,0):-.011-.033*pace
  actor.update(t,speaking,0,glance,dt)
  actor.face.rotation.x+=busy?(prep?-.354:-.169):0
  const wave=speaking?.045:0
  A.set(-.242,.005+.159*(1-pace)+wave*sin(t*6),-.238+pace*(.18+.131*sin(march)))
  B.set(.216,.023+wave*sin(t*8.45)+.139*(1-pace),-.233+pace*(.18-.131*sin(march)))
  if(hand&&(dist<.574||hand.length===6)){
   root.updateMatrix()
   inv.copy(root.matrix).invert()
   A.fromArray(hand).applyMatrix4(inv)
   if(hand.length===6)B.fromArray(hand,3).applyMatrix4(inv)
   else B.set(.214,.003-.011*sin(5*t),-.054)
  }else if(!pace){
   if(server){
    // Crossed hands and an impatient little tap.
    A.set(.052,.134+wave*sin(t*7),-.228)
    B.set(-.038,.222+wave*cos(t*5),-.19)
   }else{
    A.set(-.081,.126+.035*sin(t*2),-.329)
    B.set(.119,.172+wave*cos(t*7),-.286)
   }
  }
  armA(A,prep?.071:hand?1.16:.235,prep?.17:hand?.41:0)
  armB(B,prep?-.071:-.26,prep?.17:0)
 }
 return {step,root}
}

export function staff(v,K){
 const mick=caterer(v,false),fran=caterer(v,true)
 K.shadow(-2.17,4.074,.486,.431)
 const guests=[]
 const diners=[
  [3,-1,.36,0x53614a,0xd3936b,'cup'],[3,1,.31,0x232b41,0x996344,'phone'],
  [6,1,.39,0x183944,0xbd8757],[6,-1,.301,0x754427,0xe1aa78],
  [8,1,-.36,0x846666,0xaf6c4c,'phone'],
  [5,1,-.39,0x566590,0xd28f60],[9,-1,.327,0xb08243,0xaf6643,'cup']
 ]
 for(let j=0;j<diners.length;j++){
  const [id,s,off,coat,skin,pose]=diners[j],[,a,d]=tables.find(q=>q[0]===id)
  const x=a+off,D=d+s*.6
  guests.push(patron(v,4629+j*191,x,D,s<0?.012:PI+.059,{style:j%2?'hood':'denim',coat,skin,hair:j%2?0x432216:0x271815,
   long:j%3===1||j===2,bun:j===4,pose,y:.542,size:.933+sin(j*7)*.092,beard:j===3?11:0}))
 }
 const service={hand:null,prep:null,table:false,away:false,
  fromKitchen(){
   fran.root.position.set(-.556,.871,-8.881)
   fran.root.rotation.y=-2.581
  },
  atTable(){
   fran.root.position.set(.876,.871,-6.552)
   fran.root.rotation.y=-2.398
  },step(dt,t,d){
  if(!v.current&&d>28)return
  const line=v.g.dialogue?.active||'',q=v.g.onFoot
  const person=q&&v.current?v.plan.local(q.x,q.z):{a:0,d:0}
  const qPrep=service.prep
  const look=qPrep?[-.46,qPrep.focus]:service.table?[1.576,5.79]:[person.a,person.d]
  mick.step(t,dt,qPrep?[-2.144,3.839]:[-2.104,4.037],[Math.max(-.449,look[0]),clamp(look[1],2.78,5.121)],
   line.startsWith('grill_'),null,false)
  const spot=qPrep?[qPrep.x,qPrep.d]:service.table&&!service.away?[.876,6.552]:[-2.068,5.094]
  fran.step(t,dt,spot,look,line.startsWith('chilli_'),qPrep?.hand||service.hand,qPrep?qPrep.down:service.table&&!service.away,qPrep)
  for(let j=0;j<guests.length;j++){
   guests[j].step(dt,t,false,j!==1&&j!==4&&sin(2.61*j+t*.966)>.72)
  }
 },get location(){return fran.root.position}}
 return service
}
