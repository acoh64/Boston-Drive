import * as T from 'three'
import {fabric,curve,gradient} from './tailor.js'
import {portrait,facePose} from './portrait.js'

const {sin,cos,PI,abs,max,min}=Math
function trousers(F,standing,pants,shoes,gap){
 const bright=gradient(pants,0xd9d7c8,.085)
 for(let s of [-1,1]){
  const x=gap*s,z=s>0?-24:43
  const right=standing?[
   [x*.611,135,2,76,91],[x*.689,62,6,78,89],[x*.84,-45,14,92,98],
   [x*.98,-281,4+z,71,82],[x,-335,-14+z,71,69],[x,-365,-13+z,63,66],
   [x,-402,-4+z,76,75],[x*1.05,-467,22+z,65,73],[x*1.13,-613,46+z,55,68],
   [x*1.16,-715,51+z,63,78],[x*1.17,-748,51+z,56,71],[x*1.17,-766,54+z,59,69]
  ]:[
   [x*.76,63,98,79,66],[x*.8,58,17,101,103],[x*.89,48,-88,96,106],
   [x*.94,52,-219,85,95],[x,75,-332,75,82],[x,73,-361,73,82],
   [x,54,-389,71,76],[x,19,-405,72,79],[x,-86,-422,69,78],
   [x,-195,-436,57,65],[x,-274,-454,62,62],[x,-302,-458,62,66]
  ]
  F.strand(curve(right),pants,14,standing?[0,0,1]:[0,1,0])
  const [X,Y,Z]=right.at(-1)
  F.oval(X,Y-36,Z-41,62,68,133,shoes)
  F.oval(X,Y-81,Z-49,67,19,146,0xcfcac1)
  for(let k=1;k<6;k++)F.strand([[X-34,Y-k*6,Z-40-k*11,4],[X,Y-k*6+6,Z-45-k*11,5],[X+34,Y-k*6,Z-51-k*11,4]],bright,5)
  for(const t of [.34,.54,.88]){
   const [x,y,z,w,d]=right[Math.floor(t*right.length)]
   F.strand([[x-w*.64,y-25,z-d*.6,1],[x+6,y-14,z-d,4],[x+w*.76,y+25,z-d*.63,2]],bright,6)
  }
 }
}
function jacket(F,seed,{style,skin,coat,lining,standing,tee,straps=false,scarf=0,build=1}){
 const shade=gradient(coat,0x140e1a,.34),piping=gradient(coat,0xc3cccb,.134)
 const body=curve([[0,8,0,176,124],[0,39,0,183,132],[0,64,0,177,125],
  [0,88,3,175,125],[0,123,3,180,132],[0,171,5,169,119],[0,241,7,158,113],
  [0,313,2,171,125],[0,344,-2,176,131],[0,381,-1,189,125],
  [0,413,2,194,108],[0,452,6,181,92],[0,473,9,145,79],[0,502,2,81,62],[0,509,0,30,31]],36)
 F.section(body,coat,38,(p,u,v,s,c)=>{
  const q=sin(v*59+s*6)*max(0,.63-abs(v-.26))*6+sin(u*50+v*11)*2.5
  p[0]=build*(p[0]+s*q)
  p[2]+=q*c
  p[3]=.67+v*.34-.13*sin(v*34+s*4)+.056*cos(u*46-v*5)
  if(c>.52&&abs(s)<.27+v*.158&&v>.42&&style!=='hood'&&style!=='tee')p[4]=tee
  if(abs(s)>.85)p[3]*=.74
 })
 F.section([[0,434,0,68,71,.65],[0,509,4,58,57,.71],[0,545,-1,51,52,.75],[0,606,-2,50,57,.86],[0,624,-3,56,63,.975]],skin,24)
 if(style==='tee'){
  F.section([[0,449,2,87,88],[0,464,2,96,87],[0,483,6,88,76],[0,494,7,79,73],[0,498,7,71,71]],coat,26)
  F.section([[0,489,7,82,74],[0,497,7,82,74]],shade,26)
  return
 }
 const band=style==='hood'
 for(const s of [-1,1]){
  const X=s*build
  if(band){
   F.strand(curve([[X*17,457,-73,25],[X*92,481,-69,49],[X*116,524,39,48],[X*52,531,84,81],[X*6,519,95,64]]),coat,11)
   F.strand(curve([[s*32,464,-91,3.4],[s*57,397,-123,3],[s*67,337,-134,4],[s*54,285,-120,4.2]]),0xd8d9ce)
  }else{
   const edge=curve([[s*14,35,-114,6],[s*26,162,-119,6],[s*44,285,-123,6],
    [s*73,347,-133,9],[s*72,398,-113,6],[s*64,464,-86,9],[s*63,507,-67,4]])
   F.strand(edge,lining,9)
   F.patch(8,edge.length-1,piping,(u,v,i,j)=>{
    const [x,y,z]=edge[j]
    return [x+s*u*(34+v*22),y+12*u,z+u*u*(17+28*v)-5*sin(PI*u),.87+.075*cos(12*v)]
   },false,s===-1)
   F.strand([[s*59,431,-106,4],[s*86,451,-95,23],[s*74,504,-72,37],[s*61,528,3,35],[s*65,518,44,11]],coat,8)
   for(let j=0;j<6;j++){
    const [x,y,z]=edge[3+j*2]
    F.oval(x+s*12,y,z-8,5,5,3,0xa99e83,8,5)
   }
   if(straps)F.strand(curve([[s*139,269,-100,24],[s*139,397,-102,28],[s*129,482,17,28],[s*128,387,117,28]]),shade)
  }
 }
 if(scarf){
  F.section([[0,394,-6,18,25],[0,443,-27,111,95],[0,478,-14,144,127],[0,526,-6,127,93],[0,524,-5,57,54]],scarf,24,(p,u,v,s,c)=>{p[1]+=s*16+c*14*cos(PI*v);p[3]=1+.07*cos(u*55)})
  F.strand(curve([[-51,468,-111,51,11],[2,382,-147,47,14],[78,298,-132,45,10],[68,169,-113,42,11]]),scarf)
 }
 if(style==='denim'){
  for(const s of [-1,1]){
   const x=s*127
   F.strand([[x+s*41,376,-74,1],[x,352,-113,3],[x-s*27,362,-121,2]],piping,5)
   F.strand([[x+s*32,392,-87,2],[x,392,-112,2],[x-s*33,392,-122,2]],piping,5)
  }
 }
}

function arms(F,{standing,skin,coat,pose,build,style}){
 const cuff=gradient(coat,0x1e1920,.33)
 for(const s of [-1,1]){
  const phone=pose==='phone',up=pose==='wave'&&s>0,cup=pose==='cup'&&s<0
  const low=standing&&!phone&&!cup&&!up
  const [x,y,z]=up?[286,578,-109]:low?[258*s,-20,-27]:cup?[s*126,294,-234]:
   phone?[56*s,246,-294]:[99*s,149,-205]
  const E=up?[308,389,-29]:[s*225,low?205:182,low?18:-77],A=[s*170*build,388,4]
  const sleeve=[...A,66],elbow=[...E,58]
  const m=(a,b,t,w)=>[0,1,2].map(i=>a[i]*(1-t)+b[i]*t).concat(w)
  const wrist=[x,y,z,38]
  const jacket=[m(E,A,1.356,15),m(E,A,1.237,53),sleeve,m(E,A,.47,64),m(E,A,.19,56),
   elbow,m(E,wrist,.14,59),m(E,wrist,.33,54),m(E,wrist,.74,42),m(E,wrist,.79,48),
   m(E,wrist,.844,41),m(E,wrist,.936,39)]
  if(style==='tee'){
   F.strand(curve([m(E,A,.431,47),m(E,A,.29,49),m(E,A,.01,47),m(E,wrist,.3,44),m(E,wrist,.71,34),m(E,wrist,.934,27),wrist],19),skin,14,[1,0,0])
   F.strand(curve([m(E,A,1.311,16),m(E,A,1.236,48),sleeve,m(E,A,.551,74),m(E,A,.342,72),m(E,A,.316,64),m(E,A,.318,32)],18),coat,18,[1,0,0])
  }else{
   F.strand(curve(jacket,27),coat,17,[1,0,0])
   F.strand([m(E,wrist,.899,42),m(E,wrist,.961,39),m(E,wrist,1,36),m(E,wrist,1,2)],cuff,14)
  }
  const darker=gradient(skin,0x752617,.12)
  const dir=up?1:low?-1:0
  F.oval(x,y,z,29,37,34,skin,14,9)
  const X=x-8*s,Y=y+dir*39,Z=z-(dir?0:29)
  F.oval(X,Y,Z,dir?19:29,39,dir?38:42,skin,14,10)
  for(let j=0;j<4;j++){
   const a=j-1.5,l=[56,67,62,48][j]
   const rows=dir?[[X,Y+dir*18,Z+a*15,9],[X,Y+dir*(l*.68),Z+a*17,8],
    [X-s*6,Y+dir*l,Z+a*19,7],[X-s*7,Y+dir*(l+6),Z+a*19,1]]:
    [[X,Y-a*15,Z-21,9.46],[X-s*7,Y-a*16,Z-l*.67,8.6],[X-s*24,Y-a*15,Z-l*.79,7],[X-s*32,Y-a*15,Z-l*.77,1.81]]
   F.strand(curve(rows,7),j===3?darker:skin,7)
  }
  F.strand(curve([[x-s*4,y+11,z-17,14],[X-s*15,Y+31,Z-9,13],[X-s*32,Y+37,Z-25,11],
   [X-s*41,Y+36,Z-34,4]],8),skin,8)
 }
 if(pose==='phone'){
  // Glass, bumper, camera island and metallic accent around each lens.
  for(let j=0;j<3;j++)F.patch(8,17,[0x1b2230,0x293647,0x75b9d7][j],(u,v)=>{
   const t=j===2?.904:1
   return [(u-.5)*82*t,249+(v-.5)*146*t,-347-(v-.5)*67+9*j,1]
  },false,j===2)
  for(let s of [-1,1]){
   F.strand([[s*41,176,-308,5],[s*41,322,-375,5]],0x151820)
   F.strand([[-41,249+s*73,-341-s*34,6],[41,249+s*73,-341-s*34,6]],0x151820)
  }
  for(let j=0;j<2;j++)F.oval(-24,303-j*18,-378+j*7,8,8,5,0x0f1723)
 }
 if(pose==='cup'){
  F.section([[-117,207,-292,29,29],[-117,381,-292,45,45],[-117,388,-292,46,46,1,0xf6eddf]],0xc39276)
  F.oval(-117,385,-292,44,6,44,0xf1ebe1)
  F.strand([[-117,386,-292,5],[-139,502,-306,5]],0xe4572b)
 }
}

// A separate head pivot allows eye contact without twisting the legs
// through the other seats. Hip is the local origin, looking down -Z.
export function character(seed,options={}){
 const opt={skin:0xc08263,hair:0x4c3023,tee:0xf2ebe3,coat:0x88422e,lining:0x392633,
  pants:0x2d3540,shoes:0x5e4133,build:1,standing:false,style:'denim',...options}
 const group=new T.Group(),F=fabric(),size=opt.size||1
 trousers(F,opt.standing,opt.pants,opt.shoes,opt.gap||103)
 jacket(F,seed,opt)
 if(!opt.articulated)arms(F,opt)
 if(!opt.standing&&opt.belt!==false){
  const k=opt.seat===1?-1:1
  const belt=curve([[k*236,314,194,23,3],[k*228,514,155,22,3],[k*184,515,14,23,3],[k*163,466,-88,25,3],[k*97,404,-139,25,3],
   [k*15,329,-151,25,3],[-k*135,175,-144,25,3],[-k*188,119,-76,25,3],
   [-k*196,81,1,25,3]],28)
  // Strap stays flush to the clothing as it comes over the shoulder.
  F.patch(10,belt.length-1,0x685b4a,(u,v,i,j)=>{
   const [x,y,z]=belt[j],d=(u-.5)*48
   return [x-k*d*.707,y+d*.707,z-5+3.42*Math.abs(d/24),i===1||i===9?.61:.92]
  },false,k>0)
  F.oval(-k*192,94,-53,32,32,19,0xc9b697)
  F.oval(-k*193,93,-65,23,26,11,0x802628)
 }
 const body=F.mesh('Clothes and accessories')
 const face=portrait(seed,opt)
 face.position.set(0,.497,-.018)
 group.add(body,face)
 group.scale.setScalar(size)
 group.name=opt.name||'Passenger'
 let interest=0
 function update(t,speaking=false,k=0,look=0,dt=.027){
  interest+=((speaking?1:0)-interest)*min(.9,dt*5.1)
  const a=t+seed
  face.rotation.y=look+(opt.faceLead??1)*(opt.seat===1?-1:1)*interest*.63+.061*sin(a*1.15)+.031*cos(a*3.2)+k*.284*sin(t*1.528)
  face.rotation.z=.04*cos(a*2.21)+.057*interest*sin(t*.9)+k*.203*cos(a*2.63)
  face.rotation.x=-.083+(opt.pose==='phone'&&!speaking?-.31:.007)+.027*cos(a*2)+k*.124*cos(a*2.5)+interest*.034*sin(t*10.5)
  facePose(face,seed,t,speaking,k)
 }
 update(0)
 return {root:group,face,update,body}
}
