import * as T from 'three'
import {fabric} from '../tailor.js'
import {clamp} from '../roads.js'

const {cos,sin,hypot,atan2,abs,min,max,acos,PI}=Math
const coat=1,face=2,ruff=3,ear=4,collar=5,boot=6
const tooth=0xf9eedc,nose=0x211f23,eye=0x261919,gold=0xc09458,tag=0xd49d44,pink=0xbf6568
const point=1,bib=2,dock=4,mask=8,spot=16
// Fleece, muzzle, throat, ears, paws, relative scale, markings. A
// common set of joints lets a short-legged terrier or a long retriever
// use the same three instanced draws.
const coats=[
 [0x332f31,0xf5ede0,0xebdfcd,0x242327,0xece7d6,.63,bib|point|dock],
 [0xc88848,0xe6b674,0xe4b46e,0xb16830,0xd79e5f,.96,0],
 [0xeed9a9,0xf2e1c2,0xefe3bc,0xdcb372,0xedd8ab,1.07,0],
 [0x282528,0x42393a,0x333135,0x242328,0x333031,1,0],
 [0x674637,0x714f3d,0x815a45,0x432f2a,0x715346,1,0],
 [0xb7753d,0x332922,0xdfb77e,0x3f332c,0xc39062,1.14,point|mask],
 [0xe5dbca,0xe9d9c9,0xfaf4e2,0x87503a,0xeee4da,.538,bib|spot],
 [0x382e32,0xf1ece4,0xf0ebdb,0x292528,0xf1ead7,.838,point|bib],
 [0xc37136,0xf6dfc2,0xf1dfbe,0xb26236,0xe7d5bb,.73,point|bib]
]
export function breed(index,r){
 const k=index%coats.length
 const [coat,face,ruff,ear,boot,nominal,uniform]=coats[k]
 return {coat,face,ruff,ear,boot,scale:nominal*(.902+r()*.186),uniform,style:k,
  collar:[0xbb2831,0x0a838a,0x22548e,0xde4729,0xb22b65][Math.floor(r()*5)]}
}

function model(lod){
 const sharp=lod===0,mid=lod!==2,n=sharp?15:mid?9:6,m=sharp?9:mid?6:4
 let bone=0,show=0
 const info=[],pixels=[],cache={}
 function link(i,s=0){bone=i;show=s}
 const F=fabric(([x,y,z],col,val)=>{
  const dye=col<=6?col:0
  info.push(bone,dye,show,0)
  if(dye)pixels.push(val,val,val)
  else{
   const c=cache[col]??=new T.Color(col)
   pixels.push(c.r*val,c.g*val,c.b*val)
  }
 })
 const {patch,strand,section}=F
 function ball(x,y,z,w,h,d,c,tilt=0,t=1,l=m){F.oval(x,y,z,w,h,d,c,l,max(3,Math.floor(l*.687)),tilt,t)}
 // Rump to shoulder, pronounced waist, high withers.
 const ribs=[
  [366,-5,11,17],[345,-6,67,73],[304,-8,99,112],[241,5,114,129],
  [163,14,105,115],[96,24,97,98],[34,14,105,118],[-64,-3,128,154],
  [-166,-8,139,172],[-234,-12,123,163],[-298,4,91,111],[-321,18,37,52],[-331,17,1,1]
 ]
 patch(n+2,ribs.length-1,coat,(u,v,i,j)=>{
  const [z,y,a,b]=ribs[j],theta=u*PI*2
  const hair=sharp?2.1*sin(u*52+v*17):0
  return [sin(theta)*(a+hair),y-cos(theta)*(b+hair),z,.858-.171*cos(theta),cos(theta)>.835?ruff:coat]
 },true,true)
 link(0,bib)
 section([[0,-171,-177,21,28],[0,-129,-218,74,79],[0,-49,-253,71,77],
  [0,61,-231,87,93],[0,127,-216,109,86]],ruff,n)
 link(0,mask)
 ball(0,41,83,109,96,229,ear,0,1,n)
 for(const s of [-1,1]){
  ball(76*s,21,-57,58,115,151,ear)
  ball(78*s,58,201,40,71,107,ear)
 }
 link(0,spot)
 for(const [x,y,z,r] of [[-71,53,218,62],[86,8,-84,56],[-67,4,-117,76],[26,116,6,41]]){
  ball(x,y,z,r*.84,r,r*1.23,ear)
 }
 // Neck yaw and pitch rotate at the shoulders. Fasten the collar &
 // brass lead ring above the chest, below the pivot under the chin.
 link(1)
 section([[0,-65,29,91,103,.76],[0,0,0,128,124],[0,93,-65,121,127],
  [0,155,-100,109,114],[0,204,-161,87,94],[0,218,-172,68,71]],coat,n+1,(p,u,v,s,c)=>{
   if(c>.57)p[4]=ruff
   p[3]*=.917-.093*c
  })
 strand([[0,107,-78,126,137],[0,145,-102,124,131]],collar,n+3,[0,1,0])
 if(mid){
  for(const y of [109,141])strand([[0,y,-79-(y-109)*.683,126,136],
   [0,y+3,-81-(y-109)*.683,126,136]],0x412825,n+3,[0,1,0])
  ball(0,53,-193,22,27,8,tag)
  strand([[0,196,6,11],[0,207,28,11],[0,217,32,9]],collar,6)
  ball(0,216,29,15,16,11,tag)
 }
 // Head, jowls and white blaze. Floppy and pricked ears are separate
 // patterns so a terrier's silhouette is apparent even across the street.
 link(2)
 section([[0,-87,0,12,29,.58],[0,-74,-8,76,81,.72],[0,-21,-16,109,107,.94],
  [0,24,-4,119,108],[0,79,-6,108,94],[0,114,3,67,68],[0,124,5,8,12]],coat,n)
 link(2,bib)
 ball(0,47,-91,24,68,27,face)
 link(2)
 const snout=[[0,-15,-68,76],[0,-19,-132,65],[0,-7,-177,51],[0,1,-201,36]]
 strand(snout,face,n,[0,1,0])
 ball(0,-59,-126,65,35,82,nose,0,.81,n)
 ball(0,-72,-129,55,29,75,face,0,.94,n)
 ball(0,12,-203,38,25,22,nose,0,1,n)
 if(mid){
  ball(0,-75,-192,34,21,30,pink)
  ball(5,-86,-204,26,26,11,pink,-.11)
 }
 for(const s of [-1,1]){
  link(2)
  ball(29*s,-21,-161,41,44,52,face)
  ball(58*s,46,-94,27,22,16,ear)
  ball(57*s,48,-104,15,15,13,eye)
  if(sharp){
   ball(s*59,47,-113,11,10,5,gold)
   ball(s*57,49,-118,8.8,10,3,nose)
   ball(s*54,55,-121,3.4,3.4,2.2,tooth)
   ball(s*15,17,-223,7,5,3,0x100f12)
   ball(s*64,75,-92,37,15,13,coat,-s*.22)
   for(const x of [35,49,57])ball(x*s,-36+(x%3)*6,-213+(x-35)*.247,3,3,3,ear)
   ball(64*s,-56,-123,6,11,8,tooth)
  }
  link(2,-point)
  section([[123*s,-66,-1,4,3],[134*s,-46,1,27,26],[141*s,18,-1,23,63],
   [127*s,73,-5,38,59],[99*s,93,5,16,39],[89*s,103,7,3,6]],ear,m)
  link(2,point)
  section([[64*s,43,14,56,43],[87*s,77,6,57,49],[111*s,154,9,33,27],
   [121*s,204,1,12,14],[120*s,214,2,3,4]],ear,m)
  if(mid)section([[89*s,75,-42,39,11],[112*s,147,-14,22,12],[121*s,195,-11,2,3]],0x8e564b,m)
  // Shoulder, leg, wrist or hock, pads and individual toes.
  const k=s<0?4:8
  for(const b of [0,1]){
   const j=k+b*2,rear=b===1,d=rear?-1:1
   link(j)
   section([[0,-207,0,24,27,.71],[0,-164,4*d,41,38],[0,-97,0,rear?61:51,rear?69:49],
    [0,-5,0,rear?78:63,rear?92:67],[0,68,16,62,62],[0,104,3,30,36],[0,112,0,1,1]],coat,n)
   link(j+1)
   section([[0,-193,0,18,22,.88],[0,-178,3,31,34,1,boot],[0,-138,14*d,26,27,1,boot],
    [0,-58,rear?28:3,31,33],[0,8,0,41,45],[0,31,0,26,22],[0,38,0,8,7]],coat,m)
   ball(0,-181,-19,45,34,66,boot)
   if(sharp)for(let i=-1;i<=1;i++)ball(i*21,-196,-62+abs(i)*7,17,18,27,boot)
  }
 }
 link(3,-dock)
 strand([[0,0,0,35],[0,17,73,38],[0,46,140,36],[0,81,202,31],[0,124,256,26],
  [0,162,288,16],[0,183,310,4]],coat,m)
 link(3,dock)
 ball(0,12,28,39,36,55,coat)
 const mesh=F.mesh('Leashed pet'),geo=mesh.geometry
 mesh.material.dispose()
 geo.setAttribute('bindInfo',new T.Float32BufferAttribute(info,4))
 geo.setAttribute('color',new T.Float32BufferAttribute(pixels,3))
 return geo
}

// A four-beat walk transitions to a diagonal trot when a smaller dog
// has to catch up. Solve the front elbows and rear knees in opposite
// directions with the planted paws travelling back at ground speed.
function rig(p,bone,pigment,time){
 const {phase:q,effort:m,sniff,style}=p
 const t=time*(1.337+.28*p.scale)+style,run=clamp((p.speed/p.scale-1.42)*.76,0,1)
 const y=.422+.016*m*cos(2*q)+.003*sin(t*2.61)
 const head=sin(1.248*t+.944)*.173,turn=head+.17*sniff*sin(t*4.11)
 const neckline=-.059-.033*m*sin(2*q+.676)-sniff*1.561
 const tilt=-.042+.032*sin(2.33*t)+.046*m*cos(2*q)-sniff*(1.031+.107*sin(t*3.857))
 pigment(1,p.coat);pigment(2,p.face);pigment(3,p.ruff);pigment(4,p.ear);pigment(5,p.collar);pigment(6,p.boot)
 bone(0,0,y,0,-.027*cos(q)-.131*sniff,.042*m*sin(q*1.12),.013*sin(q))
 bone(1,0,y+.052,-.207,neckline,turn*.417)
 const neck=.219*sin(neckline)-.172*cos(neckline)
 bone(2,neck*sin(turn*.417),y+.052+.219*cos(neckline)+.172*sin(neckline),-.207+neck*cos(turn*.417),
  tilt,turn,.084*sin(2.12*t))
 bone(3,0,y+.065,.294,.459-.22*m+.375*sin(.98*t),(.53+.368*sin(2.12*t))*sin(t*7.23))
 for(const s of [-1,1]){
  for(const rear of [0,1]){
   const j=(s<0?4:8)+2*rear
   const k=(q/PI+(s<0?0:1)+(rear?.632+.368*run:0))%2
   const phase=k>1?k-1:0,step=rear?.193:.175
   const forward=(k>1?cos(PI*phase):2*k-1)*m*step
   const lift=(.073+.05*run)*sin(phase*PI)*m
   const vertical=y-.053-lift
   const length=hypot(vertical,forward)
   const angle=atan2(-forward,vertical),flex=acos(clamp(length/.385,.39,1))*(rear?1:-1)
   const upper=angle+flex,lower=angle-flex
   const stretch=max(1,length/.385)
   const x=s*(rear?.092:.098),z=rear?.232:-.198
   bone(j,x,y-.019,z,upper,0,0,1,stretch)
   bone(j+1,x,y-.019-.192*stretch*cos(upper),z-.192*stretch*sin(upper),lower,0,0,1,stretch)
  }
 }
}

export const pets={model,rig}
