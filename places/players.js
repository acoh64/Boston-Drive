import * as T from 'three'
import {batch} from '../architectural.js'
import {fabric} from '../tailor.js'
import {character} from '../people.js'
import {sculpture} from '../forms.js'
import {roomLight} from './patrons.js'

const {cos,sin,PI,min,max,sqrt,abs,floor}=Math
const black=0x201e1d,ebony=0x261814,rosewood=0x4d2617,oak=0xbc6b28,bone=0xfeedce,brass=0xdca742,nickel=0xc9c7c0
const V=T.Vector3
function hardware(name,build,polish=.472){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:polish,envMapIntensity:1.329})
 const B=batch(T,mat),f=B.frame(0,0)
 build(f,sculpture(B,f),B)
 const o=B.mesh(name)
 o.receiveShadow=true
 return o
}
// Contour an instrument from its lower bout, waist and shoulders. Separate
// edge binding and top outlines prevent a white silhouette around the sides.
function bouts(B,L,R,profile,sides,binding,color,m=29){
 const row=(off=0)=>profile.map(([x,w,b=w])=>[x,w-off,b-off])
 const shell=(z,h,r,c)=>{
  const prev=r[0]
  for(let i=1;i<r.length;i++){
   const [x,w,b]=r[i],[a,W,A]=r[i-1]
   for(const j of [1,-1]){
    const p=j>0?w:-b,u=j>0?W:-A
    B.poly([L(a,u,z),L(x,p,z),L(x,p,z+h),L(a,u,z+h)],c)
   }
  }
  const end=r.at(-1)
  for(const [x,w,b]of [prev,end])B.poly([L(x,-b,z),L(x,w,z),L(x,w,z+h),L(x,-b,z+h)],c)
 }
 const face=(z,r,c)=>{
  for(let i=1;i<r.length;i++){
   const [a,w,b]=r[i-1],[x,A,D]=r[i]
   B.poly([L(a,-b,z),L(a,w,z),L(x,A,z),L(x,-D,z)],c)
  }
 }
 const at=R[0],h=R[1]-at,lip=m*.00014
 const outline=row()
 shell(at,h,outline,sides)
 face(at-.0004,outline,sides)
 for(const k of [0,h-lip])shell(at+k,lip,profile.map(([x,w,b=w])=>[x,w+.0008,b+.0008]),binding)
 face(at+h+.0004,outline,binding)
 const slim=row(lip)
 face(at+h+.0017,slim,color)
}
function guitar(electric=false,bass=false,hue=0x902517){
 const lead=electric||bass,length=bass?.718:.587
 return hardware(bass?'Four-string bass':electric?'Electric guitar':'Dreadnought',(f,{oval,loft},B)=>{
  const h=lead?.047:.111,w=lead?.046:.052
  const body=lead?[[-.198,.008,.009],[-.192,.027,.021],[-.169,.048,.023],[-.109,.067,.026],
   [-.064,.098,.062],[-.121,.076,.112],[-.125,.066,.137],[-.11,.083,.14],[-.018,.123,.092],
   [.057,.129,.089],[.118,.158,.135],[.193,.176,.169],[.244,.159,.171],[.284,.121,.14],[.313,.071,.08],[.327,.015,.016]]:
   [[-.172,.066],[-.161,.118],[-.14,.149],[-.109,.159],[-.063,.159],[-.018,.146],[.015,.129],
    [.05,.125],[.076,.135],[.115,.162],[.159,.187],[.194,.194],[.246,.187],[.286,.171],[.31,.134],[.335,.071],[.342,.004]]
  if(lead){
   // The neck pocket sits inside both horns.
   body.splice(4,4,[-.119,.067,.076],[-.085,.076,.129],[-.061,.094,.141],[-.044,.113,.13])
   body[3][0]=-.14
  }
  bouts(B,(x,y,d)=>[x,y,-d],[0,h],body,lead?0x401c1c:rosewood,bone,lead?hue:0xe1a357)
  const z=-h-.002
  if(!lead){
   for(const [r,t,c]of [[.063,0,rosewood],[.06,.001,bone],[.058,.002,rosewood],[.055,.003,brass],[.051,.004,0x120e0f]])
    oval(.014,0,z-t,r,r,.0017,c,28,4)
   oval(.031,-.085,z-.003,.081,.031,.002,0x511b17)
  }else{
   oval(.069,-.031,z-.003,.128,.064,.004,bone,22)
   for(const x of [-.033,.053,.108])f.block(x,-.036,z-.01,.022,.072,.013,black)
   for(const i of [0,1,2])oval(.122+i*.042,-.092+i*.016,z-.01,.016,.015,.011,nickel)
   if(!bass)f.beam([.172,-.046,z-.007],[.005,-.135,z-.036],.005,nickel)
  }
  const d=length+.019
  f.block(.159,-.066,z-.007,.044,.132,.014,lead?nickel:rosewood)
  f.block(.151,-.037,z-.017,.009,.074,.009,bone)
  f.block(-length/2-.028,-w*.5,z+.011,length-.054,w,.038,oak)
  f.block(-length/2-.028,-w*.491,z-.012,length-.048,w*.982,.011,ebony)
  for(let i=0;i<=22;i++){
   const x=.154-(length+.154)*2**(-i/12)
   if(x>-.05)break
   f.block(x,-w*.5,z-.018,i?.0017:.006,w,.002,i?nickel:bone)
   if([3,5,7,9,12,15,17].includes(i))for(const off of i===12?[-.01,.01]:[0])
    oval(x-.011,off,z-.018,.0042,.0042,.001,bone,10,4)
  }
  loft('x',[[-d-.139,0,z+.017,.033,.011],[-d-.117,0,z+.014,.044,.013],[-d-.021,0,z+.013,.034,.015],[-d+.02,0,z+.009,.026,.014]],lead?0xdba468:rosewood,10)
  const n=bass?4:6
  for(let i=0;i<n;i++){
   const t=i/(n-1)-.5,k=Math.sign(t)
   const a=-d-.004-.042*(i<n/2?i:n-1-i)
   f.beam([.166,t*.062,z-.022],[-length,t*.035,z-.021],i===0?.00123:.00088,nickel,4)
   f.beam([-length,t*.035,z-.021],[a,k*.023,z-.007],.00093,nickel,4)
   f.beam([a,.016*k,z-.009],[a,.051*k,z+.008],.0057,nickel,7)
   oval(a,.054*k,z+.01,.011,.006,.009,nickel)
  }
 })
}
function violin(){
 return hardware('Fiddle',(f,{oval,loft},B)=>{
  const profile=[[-.292,.017],[-.285,.054],[-.26,.079],[-.227,.083],[-.194,.076],[-.18,.084],
   [-.175,.063],[-.144,.055],[-.123,.061],[-.112,.088],[-.096,.082],[-.07,.099],[-.034,.104],
   [.002,.099],[.034,.081],[.056,.048],[.066,.012]]
  bouts(B,(x,w,y)=>[x,y,w],[-.022,.014],profile,0x693012,brass,0xb7490f,19)
  oval(.017,.027,-.046,.064,.017,.04,ebony,12)
  loft('x',[[-.552,.016,0,.009,.012],[-.52,.005,0,.021,.02],[-.47,.008,0,.02,.015],[-.39,.016,0,.012,.015],[-.303,.015,0,.018,.024],[-.284,.004,0,.021,.027]],oak)
  f.block(-.309,.027,0,.312,.017,.039,ebony)
  f.block(-.028,.017,0,.097,.012,.026,ebony)
  f.block(-.106,.016,0,.009,.046,.044,0xfedb9a)
  for(let i=0;i<4;i++){
   const t=(i-1.5)*.008,a=-.47-i*.019
   f.beam([-.066,.03,t],[-.108,.062,t],.001,nickel,4)
   f.beam([-.108,.062,t],[a,.049,t],.00093,nickel,4)
   oval(a,.014,i%2?.026:-.026,.011,.012,.022,black,6)
  }
  for(const j of [-1,1]){
   const pts=[[-.16,.036],[-.155,.04],[-.152,.04],[-.146,.038],[-.138,.032],[-.096,.042],[-.084,.058],[-.079,.054]]
   for(let i=1;i<pts.length;i++)f.beam([pts[i-1][0],.016,j*pts[i-1][1]],[pts[i][0],.016,j*pts[i][1]],.003,ebony,6)
  }
 },.212)
}
function bow(){
 return hardware('Bow',(f)=>{
  f.beam([0,.022,-.069],[0,.022,.655],.0047,rosewood,8)
  f.beam([0,.021,.655],[0,.003,.65],.0057,rosewood,8)
  f.block(0,0,.005,.014,.023,.051,black)
  f.block(0,0,.331,.008,.0028,.638,bone)
 })
}
function frameDrum(){
 return hardware('Bodhrán',(f,{loft,oval})=>{
  loft('x',[[-.065,0,0,.174],[-.064,0,0,.196],[.067,0,0,.196],[.068,0,0,.176]],0x703512,36)
  for(const x of [-.065,.065])loft('x',[[x-.006,0,0,.197],[x+.006,0,0,.198]],black,34)
  loft('x',[[.074,0,0,0],[.074,0,0,.193]],0xe6d3a8,40)
  for(let i=0;i<28;i++){
   const a=i*PI/14
   oval(.04,cos(a)*.196,sin(a)*.196,.0047,.0047,.0047,brass,6,4)
  }
 })
}
function whistle(){
 return hardware('D whistle',(f,{oval})=>{
  f.beam([0,0,0],[0,-.241,-.202],.009,brass,12)
  f.beam([0,0,0],[0,-.039,-.034],.013,0x274636)
  for(let j=0;j<6;j++)oval(0,-.091-.026*j,-.089-.021*j,.0037,.0037,.0037,black,6,4)
 })
}

const axis=new V(0,1,0)
function joint(parent,F,name){
 const m=F.mesh(name)
 parent.add(m)
 return m
}
function boneSpan(m,from,to,base){
 const chord=new V().subVectors(to,from)
 m.position.copy(from)
 m.scale.y=chord.length()/base
 m.quaternion.setFromUnitVectors(axis,chord.normalize())
}
// Solve elbows in the plane of the shoulder, wrist and a hint outside
// the ribcage. The targets are fixed in the moving instrument's frame.
export function limb(parent,s,options){
 const {coat,skin,style}=options
 const start=new V(.17*s*(options.build||1),.393,0)
 const F=fabric(),G=fabric(),H=fabric()
 F.strand([[0,-72,0,15],[0,-46,0,55],[0,0,0,67],[0,109,0,66],[0,163,0,62],[0,189,0,65],[0,217,0,63],[0,266,0,61],[0,312,0,41],[0,335,0,22]],coat,14)
 G.strand([[0,-42,0,26],[0,-22,0,54],[0,6,0,57],[0,59,0,55],[0,138,0,45],[0,209,0,43],[0,242,0,37],[0,256,0,36],[0,288,0,32]],style==='tee'?skin:coat,13)
 if(style!=='tee')G.strand([[0,229,0,39],[0,263,0,38],[0,267,0,2]],0x2f2826,10)
 H.oval(0,0,0,38,47,36,skin)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*17
  H.strand([[x,1,-18,11],[x,27,-19,11],[x,45,-12,10],[x,48,4,8.3],[x,42,16,5]],skin,7)
 }
 H.oval(31*s,9,0,13,30,18,skin,8,6)
 const upper=joint(parent,F,'Sleeve'),lower=joint(parent,G,'Forearm'),hand=joint(parent,H,'Hand')
 const bend=new V(),chord=new V(),elbow=new V()
 return (target,tilt=0,lift=0,stretch=0)=>{
  chord.copy(target).sub(start)
  const d=chord.length()
  chord.normalize()
  bend.set(.564*s,-1+lift,.141+stretch)
  bend.addScaledVector(chord,-bend.dot(chord)).normalize()
  const a=(.305*.305-.302*.302+d*d)/(2*d)
  elbow.copy(start).addScaledVector(chord,a).addScaledVector(bend,sqrt(max(.0005,.305*.305-a*a)))
  boneSpan(upper,start,elbow,.31)
  boneSpan(lower,elbow,target,.302)
  hand.position.copy(target)
  hand.rotation.set(-.23,tilt,-s*.524)
 }
}

function wand(name,t=.103,b=0){
 return hardware(name,(f,{oval})=>{
  f.beam([0,-b,-t],[0,b,t],.0062,oak)
  for(const s of [-1,1])oval(0,b*s,t*s,.012,.009,.013,rosewood,7,4)
 })
}
export function performer(v,kind,seed,x,d,yaw,opt={}){
 const options={name:kind,coat:0x4d5c38,skin:0xc68459,build:1,belt:false,articulated:true,style:'denim',...opt}
 const actor=character(seed,options),{root,face}=actor
 const standing=!!opt.standing,hip=(standing?.865:.526)*(opt.size||1)
 root.position.set(x,(opt.y||0)+hip,-d)
 root.rotation.y=yaw
 const neck=limb(root,-1,options),hand=limb(root,1,options)
 let go,prop,stick
 const pos=new V(),point=(o,x,y,z)=>pos.set(x,y,z).applyQuaternion(o.quaternion).add(o.position)
 function make(m){root.add(m);return m}
 if(kind==='fiddle'){
  prop=make(violin());stick=make(bow())
  prop.position.set(-.036,.482,-.108)
  prop.rotation.set(-.112,-.921,.017,'YXZ')
  go=(t,unit,n,velocity)=>{
   const shift=.161*sin(unit*PI*.497+.339)+.038*sin(unit*PI)
   stick.quaternion.copy(prop.quaternion)
   stick.position.copy(point(prop,-.141,.064,-.317+shift*velocity))
   stick.rotateX(.037*sin(unit*2.2))
   neck(point(prop,-.396+sin(unit*.653)*.018,.019,.012),-.11,-.07,.036)
   hand(point(stick,0,.021,-.006),.487,.835,-1.21)
   face.rotation.x-=.196;face.rotation.z+=.154
  }
 }else if(kind==='drum'){
  prop=make(frameDrum());stick=make(wand('Tipper'))
  prop.position.set(-.05,.337,-.27)
  prop.rotation.y=.643
  go=(t,u,n,v)=>{
   const k=cos(u*PI/3)*v
   stick.position.copy(point(prop,.153,.002+.027*k,-.016))
   stick.quaternion.copy(prop.quaternion)
   stick.rotateY(-.771*k);stick.rotateX(.363)
   neck(point(prop,-.114,-.002,.034),.126)
   hand(stick.position,-.657,.215,-.36)
  }
 }else if(kind==='whistle'){
  prop=make(whistle())
  go=(t,u,n,v)=>{
   face.rotation.y*=.55
   prop.position.copy(point(face,0,.095,-.102))
   prop.rotation.set(-.023+.047*v*sin(u*.171),face.rotation.y*.651,.053,'YXZ')
   neck(point(prop,-.027,-.107,-.074),.16,-.141)
   hand(point(prop,.024,-.198,-.133),-.28,-.037)
  }
 }else if(['trumpet','trombone','tuba'].includes(kind)){
  prop=make(horn(kind))
  const bass=kind==='tuba',slide=kind==='trombone'
  if(slide)stick=make(horn('slide'))
  go=(t,u,n,v)=>{
   face.rotation.y*=.451
   prop.position.copy(point(face,0,.087,-.119))
   prop.rotation.set(.041+.043*v*sin(u*.47),face.rotation.y*.694,.026*cos(u*.28),'YXZ')
   const reach=.378+.137*v*sin(u*.806)
   if(slide){
    stick.position.copy(point(prop,0,0,-reach))
    stick.quaternion.copy(prop.quaternion)
   }
   neck(point(prop,bass?-.214:-.036,bass?-.238:-.039,slide?-.216:bass?-.271:-.237),.158,-.059)
   hand(point(prop,.037,slide?-.02:bass?-.093:.062,slide?-reach:bass?-.42:-.253),-.276,-.062)
  }
 }else if(kind==='kit'){
  prop=make(wand('Left stick',.211));stick=make(wand('Right stick',.211))
  go=(t,u,n,v)=>{
   for(const k of [-1,1]){
    const o=k>0?stick:prop
    const angle=cos(u*PI*(k>0?1:.5)),side=k>0?.237:-.133
    o.position.set(side,.232+.023*v*(1-angle),-.299)
    o.rotation.set(-.51+.619*v*angle,k>0?.228:-.153,0,'YXZ')
    const p=point(o,0,0,.113)
    if(k>0)hand(p,-.623,.443)
    else neck(p,.113,.273)
   }
  }
 }else if(['guitar','electric','bass'].includes(kind)){
  const lead=kind!=='guitar',bass=kind==='bass'
  prop=make(guitar(kind==='electric',bass,opt.hue))
  prop.position.set(.015,standing?.194:.281,-.185)
  prop.rotation.set(-.103,-.237,-.181,'YXZ')
  if(standing){
   const sling=fabric()
   sling.strand([[-174,351,93,17],[-190,467,58,27],[-187,479,-25,27],[-175,415,-89,26],[-152,316,-153,26],[-149,221,-211,26]],black,9,[1,0,0])
   sling.strand([[165,295,89,24],[185,221,12,23],[217,176,-74,23],[291,164,-81,18]],black,9,[1,0,0])
   make(sling.mesh('Guitar strap'))
  }
  go=(t,u,n,v)=>{
   const chord=.066*sin(n*.531),stroke=(lead?.051:.094)*v*cos(u*PI*(bass?.5:1))
   prop.rotation.z=-.186+.037*sin(n*1.51)+.017*v*cos(u*.419)
   const h=lead?.071:.137
   neck(point(prop,(bass?-.453:-.419)+chord,-.011,-h+.012),.094,.196,.7)
   hand(point(prop,lead?.103:.027,stroke,-h-.023),-.13,.58,-.699)
  }
 }else throw Error('Unknown player '+kind)
 v.group.add(root)
 roomLight(root,opt.fill??.562)
 function step(dt,time,division,bar,v=1,solo=false){
  const u=division+(seed%3)*.032
  actor.update(time,solo,.03,.095*sin(time*.63+seed),dt)
  face.rotation.x-=.049+.045*cos(u*PI/2)*v
  root.rotation.z=.022*sin((u+seed)*.487)*v
  root.rotation.y=yaw+.029*sin(.68*time+seed)
  go(time,u,bar,v)
 }
 step(.01,0,0,0)
 return {root,step,prop,stick}
}
// Shared stage hardware. Positive z faces the audience.
export function stand(f,x,y,z,h){
 const c=0x212121
 for(let j=0;j<3;j++){
  const a=j*PI*2/3
  f.beam([x,y+.16,z],[x+.26*cos(a),y+.027,z+.26*sin(a)],.014,c)
 }
 f.beam([x,y+.062,z],[x,y+h,z],.012,c)
 f.beam([x,y+h-.166,z+.18],[x,y+h+.065,z-.275],.01,c)
 f.beam([x,y+h+.078,z-.164],[x,y+h+.083,z-.321],.019,c)
 f.beam([x,y+h+.083,z-.319],[x,y+h+.083,z-.366],.032,0x998e83)
}
export function drumkit(B,f,x,y,z){
 const s=sculpture(B,f)
 const burgundy=0x7b251e,brass=0xc78d3a,chrome=0xb3aeaa,stand=0x393836
 for(const u of [-1,1]){
  f.beam([x+.254*u,y+.031,z+.513],[x+.184*u,y+.285,z+.616],.012,chrome)
 }
 s.loft('z',[[x,y+.289,z+.268,.226],[x,y+.289,z+.281,.284],[x,y+.289,z+.796,.284],[x,y+.289,z+.803,.282,.282,chrome],[x,y+.289,z+.807,.26,.26,black],[x,y+.289,z+.807,.001,.001,black]],burgundy,24)
 for(const [a,d,h,r,b]of [[.172,.488,.766,.141,.202],[-.165,.491,.738,.151,.214],
  [.493,.226,.52,.219,.311],[-.172,.489,.524,.189,.13]]){
  f.lathe(x+a,z+d,[[r-.031,y+h-b,chrome],[r,y+h-b+.015],[r,y+h-.023],[r+.005,y+h,chrome],[r,y+h+.007,bone],[0,y+h+.007,bone]],burgundy,22)
  f.beam([x+a,y+.037,z+d],[x+a,y+h,z+d],.013,chrome)
  for(let i=0;i<9;i++){
   const u=x+a+cos(i*.698)*r,l=z+d+sin(i*.698)*r
   f.beam([u,y+h-b,l],[u,y+h,l],.007,chrome)
  }
 }
 for(const [a,d,h,r,n]of [[.676,.559,1.176,.287,1],[-.593,.646,1.187,.247,1],[-.467,.241,.825,.189,2]]){
  for(let j=0;j<n;j++){
   const v=y+h+.045*j
   f.lathe(x+a,z+d,[[r,v],[r,v+.007],[.065,v+.026],[.032,v+.051],[0,v+.051]],brass,27)
  }
  f.beam([x+a,y+.043,z+d],[x+a,y+h+.107,z+d],.013,chrome)
  for(let j=0;j<3;j++)f.beam([x+a,y+.231,z+d],[x+a+.192*cos(j*2.094),y+.031,z+d+.192*sin(j*2.094)],.012,stand)
 }
 f.lathe(x,z,[[.197,y+.035],[.021,y+.096],[.021,y+.413],[.21,y+.421],[.206,y+.469],[0,y+.469]],black,18)
}

// Brass instruments live in the horn player's local frame, mouthpiece
// at the origin. Roll through each turn instead of using square-ended
// cylinders for the crooks. The free slide binds to the right hand.
function horn(kind){
 const gold=0xe9b353,warm=0xad6720,bell=0xf7cf64
 const slide=kind==='slide',bone=kind==='trombone',bass=kind==='tuba'
 const builder=hardware(kind,(f,{loft,oval})=>{
  function curl(x,y,z,r,d,h=0,n=12,a=0,b=PI){
   const at=k=>[x+h*cos(k),y+(1-h)*r*cos(k),z+d*sin(k)]
   for(let j=0;j<n;j++)f.beam(at(a+(b-a)*j/n),at(a+(b-a)*(j+1)/n),bass?.028:bone||slide?.013:.009,gold,8)
  }
  if(slide){
   for(const k of [-1,1])f.beam([0,.048*k,0],[0,.048*k,-.341],.014,gold,9)
   curl(0,0,-.341,.048,-.053)
   f.beam([0,-.048,0],[0,.048,0],.011,nickel,8)
   return
  }
  if(bass){
   f.beam([0,0,0],[-.248,0,-.223],.015,nickel,9)
   for(let j=0;j<4;j++){
    const y=-.476+j*.058,z=-.251-.043*j
    for(const s of [-1,1])f.beam([-.043+s*(.231-.041*j),y,z],[-.043+s*(.231-.041*j),-.023,z],.026,gold,9)
    for(let i=0;i<18;i++){
     const at=a=>[-.043+(.231-.041*j)*cos(a),y-.132*sin(a),z]
     f.beam(at(i*PI/18),at((i+1)*PI/18),.027,gold,8)
    }
   }
   f.beam([-.279,-.065,-.247],[-.279,.164,-.176],.057,gold,12)
   f.beam([-.276,.168,-.173],[-.225,.362,-.266],.053,gold,12)
   loft('z',[[0,.391,-.207,.057],[-.092,.428,-.344,.086],[-.111,.46,-.447,.141],[-.115,.466,-.487,.221],[-.115,.466,-.501,.302],[-.115,.466,-.504,.287],[-.115,.459,-.461,.161,.161,bell],[-.11,.451,-.435,.111,.111,warm],[-.111,.447,-.408,.031,.031,black]],gold,24)
   f.beam([-.226,.344,-.277],[-.029,.415,-.249],.065,gold,12)
  }
  const y=bone?.048:bass?-.151:0,c=bass?-.443:-.253
  if(!bass){
   f.beam([0,0,0],[0,y,-.501],.009,nickel,9)
   const off=bone?-.059:0,h=bone?.082:.031,L=bone?-.797:-.537,m=bone?.107:.071
   f.beam([off,h,bone?.209:-.162],[off,h,L+.143],.013,gold,9)
   loft('z',[[.317,.013],[.218,.019],[.111,.027],[.051,.043],[.018,m*.84],[.005,m],[0,m*1.025],[-.006,m],[.006,m*.82,bell],[.042,.028,warm],[.111,.002,black]].map(([d,r,t])=>[off,h,L+d,r,r,t??gold]),gold,21)
   if(bone){
    f.beam([0,-.048,-.198],[0,-.048,-.634],.011,nickel,9)
    f.beam([0,.048,-.202],[0,.048,-.663],.009,nickel,9)
    f.beam([off,-.042,.216],[0,-.048,-.201],.012,gold,9)
    f.beam([0,-.048,-.213],[off,.082,-.211],.011,gold,9)
    curl(off,.021,.21,.064,.07)
    oval(off,0,.136,.031,.064,.049,gold)
    return
   }
   f.beam([0,-.063,-.434],[0,-.063,-.109],.009,gold,7)
   curl(0,-.031,-.437,.034,-.044)
   curl(0,-.015,-.101,.048,.045)
  }
  for(let j=-1;j<=1;j++){
   const z=c+j*.035
   f.beam([.016,y-.081,z],[.016,y+.044,z],.016,gold,9)
   f.beam([.016,y+.044,z],[.016,y+.082,z],.006,nickel,6)
   oval(.016,y+.084,z,.018,.006,.016,0xfff1de,8,4)
  }
 },.216)
 builder.material.metalness=.608
 return builder
}
