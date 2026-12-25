import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {staticGeometry} from '../../staticBuffers.js'
import {ink,rect} from '../../panels.js'
import {F} from './surface.js'
import {notice} from './art.js'
const {sin,cos,PI}=Math
const rail=0xa8805d,metal=0x9696a0,black=0x21202e,deep=0x482938,red=0x943b43,
 wine=0xe71c3c,honey=0xff9a53
export const tonics=[
 ['Black cherry','Cherry, lime & soda',0xd9143e,0xcaff77],
 ['Violet fizz','Lavender, lemon & soda',0x8550ff,0xffcf65],
 ['Ginger spark','Ginger, orange & soda',0xff8338,0xffbb78]
]
export function bottleRack(group,mat){
 const bottles=[]
 function put(f,x,y,z,scale,height){
  const m=new T.Matrix4().makeScale(scale,height,scale)
  m.setPosition(...f.p(x,y,z));bottles.push(m)
 }
 function finish(){
  const B=batch(T,mat),f=B.frame(0,0)
  f.lathe(0,0,[[.042,.001],[.047,.009],[.047,.046],[.047,.129,0xd7c697,F.linen],
   [.047,.175],[.022,.201],[.017,.223],[.017,.289],[.02,.292,metal,F.steel],
   [.02,.319,0x7b4935,F.steel],[0,.321,metal,F.steel]],0x5c605c,8,F.glass)
  f.panel(0,.054,.0475,.067,.011,deep)
  const base=B.mesh('Bottle')
  const rack=new T.InstancedMesh(staticGeometry(base.geometry),mat,bottles.length)
  rack.name='ManRay · back bar bottles'
  for(let i=0;i<bottles.length;i++)rack.setMatrixAt(i,bottles[i])
  rack.computeBoundingSphere()
  group.add(rack)
  const sphere=new T.Sphere(new T.Vector3(),.275)
  rack.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return frustum=>{
   let count=0
   for(const bottle of bottles){
    sphere.center.setFromMatrixPosition(bottle)
    sphere.center.y+=.156
    if(frustum.intersectsSphere(sphere))rack.setMatrixAt(count++,bottle)
   }
   rack.count=count
   rack.instanceMatrix.needsUpdate=true
  }
 }
 return {put,finish}
}

function placard(art){
 return art.plate('Bar menu',315,406,(c,w,h)=>{
  rect(c,0,0,w,h,'#b56844');rect(c,4,4,w-8,h-8,'#281420')
  ink(c,'D O M I N I O N',w/2,39,31,w-23,'#ffd1ac')
  ink(c,'H O U S E    S O D A S',w/2,79,18,w-38,'#da936c')
  for(let i=0;i<tonics.length;i++){
   const [a,b]=tonics[i],y=131+i*94
   rect(c,37,y-26,w-74,1.5,'#c28a72')
   ink(c,a,w/2,y+6,31,w-33,'#ffe5c3')
   ink(c,b,w/2,y+40,19,w-20,'#dfae99','normal')
  }
 })
}
function stool(f,x,z){
 f.lathe(x,z,[[.248,.014],[.263,.038],[.223,.076],[.055,.098],[.055,.633],
  [.18,.647],[.245,.677],[.252,.764,deep,F.velvet],[.226,.793,red,F.velvet],[0,.793,red,F.velvet]],metal,11,F.steel)
 f.lathe(x,z,[[.194,.257],[.213,.276],[.197,.292],[.184,.27],[.194,.257]],rail,11,F.steel)
 f.beam([x-.201,.276,z],[x+.201,.276,z],.017,rail,5)
}
function taps(f,x,z){
 f.lathe(x,z,[[.076,1.115],[.071,1.146],[.045,1.151],[.045,1.466],[.078,1.496]],rail,9,F.steel)
 f.beam([x-.311,1.51,z],[x+.311,1.51,z],.073,rail,8)
 for(let i=-2;i<=2;i++){
  const a=x+i*.118
  f.beam([a,1.51,z],[a,1.388,z-.115],.018,metal,6)
  f.beam([a,1.55,z],[a,1.657,z+.013],.014,metal,5)
  f.lathe(a,z,[[.033,1.622],[.029,1.759+.012*(i%2)],[0,1.772]],i%2?red:0xd3b17b,6)
 }
}
function pendant(f,g,x,z,y=2.17){
 f.beam([x,y+.263,z],[x,3.77,z],.008,black,5)
 f.lathe(x,z,[[0,y-.017],[.123,y,0xffcc85,F.source],[.135,y+.028,0xff8342,F.source],
  [.079,y+.231,wine,F.source],[.071,y+.249],[.024,y+.273],[.021,y+.339]],rail,11,F.steel)
 g.flare(f.p(x,y+.033,z+.02),0xff4c32,5)
}
function bar(f,w,art,G,rack,{lounge=false,seed=9}={}){
 const random=dice(seed)
 const n=Math.floor(w/1.32)
 const z=1.635
 const breaks=Array.from({length:n},(_,i)=>w*((i+.5)/n-.5))
 // Fluted apron, brass kick and recessed red foot lighting.
 f.block(0,.006,z,w-.167,1.018,.547,deep,F.velvet)
 f.block(0,1.015,z,w,.099,.789,0x76534d,F.table)
 f.block(0,1.085,z+.37,w,.034,.095,rail,F.steel)
 f.block(0,.127,z+.28,w-.141,.794,.042,black)
 f.block(0,.982,z+.324,w-.18,.023,.037,wine,F.source)
 f.block(0,.041,z+.312,w-.174,.023,.054,wine,F.source)
 f.beam([-w*.49,.224,z+.447],[w*.49,.224,z+.447],.029,rail,8)
 for(let i=0;i<Math.floor(w/.112)-1;i++){
  const a=-w*.5+.178+.112*i
  f.block(a,.156,z+.31,.088,.743,.046,i%2?red:deep,F.velvet)
 }
 // Backbar mirror panels behind three runs of shelves. Row heights
 // leave room for the hanging stemware on top.
 f.block(0,.017,.207,w,2.629,.382,black)
 f.block(0,2.56,.316,w,.084,.457,rail,F.steel)
 f.block(0,.864,.285,w,.085,.61,deep,F.table)
 f.block(0,3.629,1.023,w,.183,2.332,black)
 for(const a of breaks){
  const width=w/n
  f.block(a+width*.461,.003,.241,.05,2.568,.516,metal,F.steel)
  f.panel(a,1.11,.405,width*.874,1.31,0x755968,F.mirror)
  f.block(a,1.132,.407,.031,1.317,.047,rail,F.steel)
  f.block(a,2.432,.454,width*.934,.028,.055,wine,F.source)
  f.beam([a,.227,z+.273],[a,.227,z+.445],.019,rail,5)
  pendant(f,G,a,z-.023,2.272)
  for(let j=0;j<3;j++){
   const h=.979+j*.463
   f.block(a,h,.457,width-.039,.066,.239,deep,F.table)
   f.block(a,h+.017,.582,width-.065,.018,.013,j%2?wine:honey,F.source)
   for(let i=-3;i<=3;i++){
    if(random()<.086)continue
    rack.put(f,a+i*(width*.125)+random()*.036,h+.068,.48+random()*.047,.83+random()*.449,.75+random()*.553)
   }
  }
  if(Math.abs(a)>.48||!lounge)stool(f,a,2.391)
 }
 for(let i=0;i<2;i++){
  const a=(i?1:-1)*w*.374
  if(!i)taps(f,a,1.475)
  else {
   f.block(a,1.114,1.597,.467,.056,.237,black)
   f.block(a,1.14,1.519,.087,.184,.085,metal)
   f.block(a,1.286,1.523,.435,.296,.039,black)
   f.panel(a,1.308,1.548,.384,.242,0x845d7e,F.linen)
   f.block(a-.593,1.114,1.615,.228,.192,.228,metal,F.steel)
   for(let j=0;j<9;j++)f.beam([a-.619,1.232,1.614],[a-.62+.13*random(),1.437+random()*.048,1.636],.006,rail,5)
  }
 }
 for(let i=0;i<n;i++){
  const x=breaks[i]+.232
  if(lounge&&Math.abs(x)<1.5)continue
  f.lathe(x,1.783,[[.053,1.113],[.058,1.229],[0,1.236,0xff9970,F.source]],0xad5a54,8,F.glass)
  f.block(x-.21,1.114,1.849,.136,.011,.134,0xc69570,F.linen)
 }
 if(lounge){
  f.block(-.821,1.111,1.598,.392,.491,.061,black)
  placard(art)(f,-.821,1.139,1.633,.347,.431,0xffdfc6,.873)
 }else{
  const word=notice(art,'M A N R A Y',251,61,'#fed4c3','#291521')
  word(f,.49*w-.564,.439,1.991,.834,.201)
 }
}

export function backBars(B,art,G,rack){
 bar(B.frame(-7.396,-14.787,0,-1),12.618,art,G,rack,{seed:2})
 bar(B.frame(8.072,-18.89,0,1),6.454,art,G,rack,{seed:47})
 bar(B.frame(12.659,-7.08,0,1),7.783,art,G,rack,{lounge:true})
}

// A fresh soda appears on the counter in the actual room, where it
// stays after leaving the close-up. The most recent order replaces it.
export function mixer(group,mat){
 const glasses=tonics.map(([name,,color,garnish])=>{
  const B=batch(T,mat,true),f=B.frame(12.659,-7.08,0,1)
  f.lathe(0,1.764,[[.063,1.116],[.071,1.126],[0,1.132]],0xcc9260,18)
  f.lathe(0,1.764,[[.049,1.131],[.047,1.148],[.062,1.33,color,F.soda],[.063,1.352],[.058,1.355],[.056,1.333],[0,1.333,color,F.soda]],0x977f98,19,F.glass)
  for(let i=0;i<3;i++){
   const t=i*2.0944
   f.block(.029*cos(t),1.32,.028*sin(t)+1.764,.036,.028,.032,0xc3becf,F.glass)
  }
  f.beam([0,1.318,1.756],[.066,1.478,1.724],.005,0xffe6cc,7)
  f.beam([-.06,1.365,1.786],[-.06,1.365,1.797],.044,garnish,16)
  for(let i=0;i<16;i++){
   const t=2*PI*i/16,u=2*PI*(i+1)/16
   B.poly([f.p(-.06,1.365,1.797),f.p(-.06+.044*cos(t),1.365+.044*sin(t),1.797),
    f.p(-.06+.044*cos(u),1.365+.044*sin(u),1.797)],garnish,i%2?F.linen:F.source)
  }
  const m=B.mesh('ManRay · '+name)
  staticGeometry(m.geometry)
  m.castShadow=m.receiveShadow=m.visible=false
  group.add(m)
  return m
 })
 let ordered=-1
 return {select(i){ordered=i;glasses.forEach((m,j)=>{m.visible=i===j})},get current(){return ordered}}
}
