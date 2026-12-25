import * as T from 'three'
import {site,areaDetail,bench} from './publicWorks.js'
import {batch,dice} from './architectural.js'
import {acorn} from './parks.js'
import {banner} from './hatch.js'
import {lifeRing} from './floats.js'
import {panelAtlas,rect,ink} from './panels.js'
import {swanBoat} from './swan.js'
import {pier,floatY,level} from './lagoon.js'

const {cos,sin,PI,ceil,abs,hypot}=Math
const green=0x255240,inkGreen=0x203b33,fir=0x436e53,white=0xf4f0dc,silver=0xa7aaa7,black=0x2d2d28
function pavilion(B,S,art,scene){
 const f=S.F(0,0,1,0,floatY),{block,beam}=f
 const r=dice(25)
 function floater(x,z,w,d){
  block(x,-.393,z,w,.341,d,green)
  block(x,-.137,z,w+.047,.069,d+.041,inkGreen)
  const n=Math.ceil(d/.139)
  for(let j=0;j<n;j++)block(x,-.066,z+(j+.5-n*.5)*d/n,w,.064,d/n-.002,[0xaa9380,0xc5af97,0xc5b19a,0xaf9a83][Math.floor(r()*4)],4)
 }
 floater(.053,-.03,7.737,6.714)
 floater(-3.006,-7.921,1.659,9.103);floater(-3.006,10.687,1.659,14.74)
 for(let i=0;i<24;i++){
  const a=-11.908+1.27*i
  block(-3.864,-.34,a,.079,.332,.127,white)
  if(i%3===0){
   block(-3.649,-.022,a,.236,.05,.105,silver)
   beam([-3.649,0,a-.154],[-3.649,.059,a+.158],.027,silver)
  }
 }
 for(const d of [-1,1]){
  const span=d<0?8.994:14.651
  for(const y of [.166,.606,1.034])block(-2.119,y,d*(3.327+span*.5),.047,.046,span,fir)
  for(let j=0;j<=6;j++)block(-2.119,0,d*(3.327+span*j/6),.066,1.076,.063,green)
 }
 // Turn the shore boardwalk into the pavilion across a short gangway.
 for(let j=0;j<12;j++){
  const x=3.971+.14*j
  block(x,-.081-j*.0236,0,.146,.087,3.306,0xa99982,4)
 }
 for(let s of [-1,1]){
  const z=1.626*s
  beam([3.893,.91,z],[5.631,.622,z],.039,green,7)
  beam([3.893,.395,z],[5.631,.107,z],.023,fir,6)
  for(let j=0;j<=2;j++)block(3.901+j*.836,-.098-j*.126,z,.065,.986,.065,green)
 }
 for(let x of [-3.554,-1.247,1.198,3.586]){
  for(let s of [-1,1]){
   const z=s*3.238
   block(x,-.09,z,.129,2.58,.136,green)
   if(abs(x)<3)for(let e of [-1,1])beam([x,1.91,z],[x+e*.546,2.466,z],.061,fir,4)
   beam([x,1.83,z],[x,2.516,z-.618*s],.062,green,4)
   block(x,2.561,s*1.624,.116,.11,3.286,green)
   beam([x,2.461,z],[x,3.103,0],.073,fir,4)
   block(x,2.564,0,.108,.491,.115,green)
   block(x,0,z,.191,.271,.19,inkGreen)
  }
 }
 for(let s of [-1,1]){
  const v=s*3.537
  block(0,2.448,v,7.973,.173,.111,green)
  block(0,2.451,s*3.213,7.884,.138,.18,inkGreen)
  for(let y of [.261,.976])block(.836,y,3.212*s,5.634,.076,.104,green)
  for(let i=0;i<18;i++){
   const X=-3.965+7.93*i/18
   B.poly([f.p(X,2.611,v),f.p(X+.444,2.611,v),f.p(X+.444,3.183,0),f.p(X,3.183,0)],i%2?green:0x315143)
   beam([X,2.622,v],[X,3.198,0],.019,0x344d46,4)
  }
  for(let sign of [-1,1]){
   const x=sign*3.948
   beam([x,2.547,v],[x,3.117,0],.093,green,4)
   beam([x,2.597,v],[x,3.167,0],.079,green,4)
  }
  block(s*3.639,2.41,0,.176,.176,6.776,green)
  block(s*3.532,-.018,-1.636,.132,2.492,.136,green)
  block(s*3.532,-.018,1.636,.132,2.492,.136,green)
 }
 block(0,3.096,0,8.008,.118,.177,green)
 for(let sign of [-1,1]){
  block(0,2.639,sign,1.002,.051,.091,0xffedbe,16)
 }
 S.light(scene,0,0,2.552,0xffefcf,.529)
 const k=S.F(.74,-1.884,0,-1,floatY)
 k.block(0,.006,0,2.086,.891,1.985,green)
 k.block(0,.889,0,2.278,.079,2.12,inkGreen)
 k.block(0,1.854,0,2.167,.346,2.054,green)
 for(const z of [-.953,.956])for(const x of [-.986,.99])k.block(x,.943,z,.071,1.132,.073,green)
 const sign=art.plate('landing',418,72,(c,W,H)=>{
  rect(c,0,0,W,H,'#1e453b');rect(c,5,6,W-10,H-12,'#d8c698')
  rect(c,7,8,W-14,H-16,'#285543')
  ink(c,'SWAN  BOATS',W/2,H/2,0,W-42,'#fff3d4','bold 46px Georgia')
 })
 sign(k,0,1.848,1.036,2.074,.349)
 k.block(.631,.972,.769,.282,.249,.358,black)
 k.block(.631,1.149,.953,.25,.061,.035,0x6997a3,16)
 const tariffs=art.plate('rides',277,337,(c,W,H)=>{
  rect(c,0,0,W,H,'#fffae4');rect(c,4,5,269,327,'#215348');rect(c,7,8,263,321,'#fffae4')
  ink(c,'SWAN BOATS',139,43,0,240,'#902323','bold 31px Georgia')
  ink(c,'BOSTON PUBLIC GARDEN',139,78,23,239,'#294137')
  ink(c,'•    SINCE 1877    •',139,116,0,244,'#556e5a','bold 22px Georgia')
  for(const [i,msg]of ['PLEASE REMAIN','SEATED DURING','YOUR RIDE'].entries())ink(c,msg,138,171+42*i,32,244,'#443023')
  ink(c,'Thank you!',139,298,0,226,'#a23a24','italic 32px Georgia')
 })
 k.block(-.745,.922,1.046,.433,.575,.032,white)
 tariffs(k,-.745,.942,1.065,.424,.539)
 for(let j=0;j<8;j++)k.block(.132,.969+j*.029,.822,.284,.026,.321,j%2?redBook:white)
 const back=S.F(0,0,0,1,floatY)
 lifeRing(B,back,-1.791,1.387,3.671,.335)
 banner(B,S.F(0,0,1,0,floatY+3.121),0,0,2.763,.486)
}
const redBook=0xbc563e


function square(B,S,art,scene){
 const r=dice(2441)
 const X=5.277,Z=8.237,f=S.F(X,Z,1,0,level+.037)
 f.lathe(0,0,[[4.063,-.179],[4.084,-.023],[0,-.023]],0x81776a,58)
 const stone=[0xa39992,0xad9e8e,0xb9b2a8,0xa49787,0xb7a7a4,0xcac2b6]
 for(let i=0;i<18;i++){
  const a=.628+i*.192,n=Math.round(a*2*PI/.234)
  const p=(a,t)=>f.p(a*cos(t),0,a*sin(t))
  for(let j=0;j<n;j++){
   const t=(j+(i%2)*.5)*2*PI/n,d=2*PI*.94/n
   B.poly([p(a,t),p(a+.184,t),p(a+.184,t+d),p(a,t+d)],stone[Math.floor(r()*stone.length)],4)
  }
 }
 f.lathe(0,0,[[.627,-.091],[.623,.005],[.588,.006],[.567,.013,0xe1d5bd],[0,.013,0xe6dbc3]],black,32)
 const a=i=>[.53*cos(PI*i/4),.017,.53*sin(PI*i/4)]
 for(let i=0;i<8;i++){
  const d=(i+.5)*PI/4
  const v=j=>f.p(.173*cos(d+j*PI/4),.017,.173*sin(d+j*PI/4))
  B.poly([f.p(0,.017,0),v(-1),f.p(...a(i))],0x908575)
  B.poly([f.p(0,.017,0),v(0),f.p(...a(i))],0xc3a67a)
 }
 for(const v of [6.393,8.732]){
  f.block(-3.383,.348,v-Z,.647,.149,2.196,0xcbc4b9,4)
  for(const a of [-.803,.803])f.block(-3.383,-.06,v-Z+a,.403,.417,.231,0xb6aca0,4)
  S.post(X-3.383,v,.541)
 }
 for(let i=0;i<2;i++){
  const m=i?'ENTRANCE':'TICKETS'
  const sign=art.plate(m,331,131,(c,w,h)=>{
   rect(c,0,0,w,h,'#fff8ed');rect(c,6,6,w-12,h-12,'#972a29');rect(c,9,9,w-18,h-18,'#fff8ed')
   ink(c,m,w/2,h*.507,0,w-32,'#942225','900 56px Georgia')
  })
  const T=S.ground(X+2.916-i*1.363,Z+1.439,0,-1)
  T.lathe(0,0,[[.173,.013],[.172,.033],[.021,.112],[.017,1.679]],black,10)
  T.block(0,1.336,.027,.787,.337,.028,white)
  sign(T,0,1.342,.046,.774,.324)
  S.post(X+2.916-i*1.363,Z+1.439,.139)
 }
 const queue=[[6.54,6.636],[4.451,5.637],[3.489,7.359],[4.203,9.902],[5.754,11.588]]
 for(let j=0;j<queue.length;j++){
  const [x,z]=queue[j],F=S.ground(x,z)
  F.lathe(0,0,[[.135,.02],[.134,.06],[.048,.086],[.024,.13],[.018,.886],[.044,.94],[0,.97]],black,7)
  S.post(x,z,.085)
  if(!j)continue
  const [a,b]=queue[j-1]
  const p=t=>[t*(a-x),.876-.23*sin(PI*t),t*(b-z)]
  for(let i=0;i<8;i++)F.beam(p(i/8),p((i+1)/8),.012,black,4)
 }
 acorn(S,scene,5.247,3.848,1)
 const benchFrame=S.ground(3.1,3.794,1,0)
 bench(benchFrame,0,0,2.547,0x244e3d)
 S.post(3.1,3.794,.363)
}
export function boatLanding(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),S=site(B,g,...pier),art=panelAtlas()
 pavilion(B,S,art,scene);square(B,S,art,scene)
 art.finish(group,'Tickets and boat rules')
 group.add(B.mesh('Landing · covered stand and compass rose'))
 const idle=swanBoat(false).root
 const share=idle.clone(true)
 const {berth}=g.garden
 for(const [boat,z]of [[idle,6.72],[share,-7.161]]){
  const [x,u]=S.world(-5.495,z)
  boat.position.set(x,level-.036,u)
  boat.rotation.y=berth.start.yaw+(z<0?PI:0)
  group.add(boat)
 }
 berth.moored=idle
 return areaDetail(scene,'Swan Boat landing',pier[0],pier[1],391,group)
}
