import {V,Metal,group,turn,PI,sin,cos,radius,axle,hub,pivot,arm,post,
 blue,deep,ink,iron,graphite,bright,steel,amber} from './metal.js'
import {skirt,down,height,serial} from './decals.js'

function wheel(parent,mat,front){
 const b=new Metal()
 const tyre=0x23282f
 b.sweep(tyre,0,0,[[-.012,.302],[-.021,.307],[-.024,.321],[-.019,.334],[-.011,.341],
  [0,radius],[.011,.341],[.019,.334],[.024,.321],[.021,.307],[.012,.302]])
 b.sweep(graphite,0,0,[[-.014,.304],[.014,.304],[.014,.287],[0,.282],[-.014,.287],[-.014,.304]])
 const width=front?.036:.044,drum=front?.032:.046
 b.x(iron,0,0,0,drum,width*2,24)
 for(const s of [-1,1]){
  const stripe=(c,x,r,h)=>b.sweep(c,0,0,[[s*x,r],[s*x,r+h]])
  stripe(0xc6d4cf,.0242,.316,.005)
  stripe(bright,.0141,.297,.004)
  stripe(steel,.0141,.287,.006)
  b.x(steel,s*width,0,0,drum+.01,.006,24)
  b.x(graphite,s*.046,0,0,drum-.008,.016)
  b.x(iron,s*.057,0,0,.015,.017)
  // Tangential lacing, nipples and a pair of amber spoke reflectors.
  const pt=(t,x,r)=>[x*s,cos(t)*r,sin(t)*r]
  for(let i=0;i<18;i++){
   const t=2*PI*(i+(s+1)*.25)/18,a=t+(i%2?1:-1)*PI/3
   b.rod(steel,pt(a,width,drum+.004),pt(t,.004,.285),.00152,5)
   b.rod(bright,pt(t,.004,.273),pt(t,.004,.284),.003,5)
  }
  const a=.618+(s>0?PI:0)
  b.box(iron,0,.227*cos(a),.227*sin(a),.014,.026,.094,a)
  for(const k of [-1,1])b.box(amber,k*.007,.227*cos(a),.227*sin(a),.003,.02,.083,a)
  // Low-profile ribs flank the tyre's uninterrupted centre belt.
  for(let j=0;j<48;j++){
   const t=j*turn/48+.025*s
   b.rod(0x2e343b,pt(t,.007,.341),pt(t+.037,.021,.331),.002,4)
  }
 }
 b.rod(iron,[0,-.282,0],[0,-.256,0],.004)
 b.rod(steel,[0,-.262,0],[0,-.252,0],.003)
 const mesh=b.attach(parent,front?'Front · dynamo':'Rear · variable hub',mat)
 mesh.position.set(0,radius,front?-axle:axle)
 return mesh
}
function fender(b,z,from,to){
 b.sweep(blue,radius,z,[[-.034,.346],[-.032,.361],[-.024,.367],[0,.37],
  [.024,.367],[.032,.361],[.034,.346]],from,to,48)
 b.sweep(ink,radius,z,[[-.033,.346],[-.024,.36],[.024,.36],[.033,.346]],from,to,48)
 for(const s of [-1,1]){
  b.sweep(steel,radius,z,[[s*.034,.346],[s*.034,.351]],from,to,48)
  b.x(steel,.06*s,radius,z,.017,.021)
  b.x(iron,.073*s,radius,z,.013,.012,6)
  b.x(bright,.08*s,radius,z,.007,.003)
 }
}

function fork(){
 const b=new Metal()
 fender(b,-axle,-.92,1.97)
 b.sweep(iron,radius,-axle,[[-.041,.361],[.041,.361]],1.93,2.18,7)
 for(const s of [-1,1]){
  const x=s*.061
  b.tube(blue,.017,[[x,radius,-axle],[x,.423,-.521],[x,.659,-.47],[s*.044,.712,-.464],[0,.723,-.462]],20,12)
  b.tube(steel,.0038,[[x,radius,-axle],[x,.345,-.476],[s*.035,.258,-.193]])
  b.tube(steel,.0035,[[x,radius,-axle],[s*.038,.496,-.215]])
  b.x(deep,x,radius,-axle,.028,.012)
  b.x(amber,x*1.245,.532,-.498,.021,.005)
 }
 b.rod(iron,[0,.716,-.464],[0,.765,-.455],.041,16)
 return b
}

function frame(){
 const b=new Metal()
 // Deep step-through monocoque, steering collars and crank shell.
 b.tube(blue,.054,[[0,.298,.099],[0,.332,-.015],[0,.485,-.177],[0,.822,-.432]],32,16)
 b.tube(deep,.029,[[0,.444,.142],[0,.39,-.01],[0,.505,-.17],[0,.846,-.421]],24,12)
 const neck=y=>[0,y,-axle+.235*(y-radius)]
 b.rod(blue,neck(.754),neck(.948),.043,20)
 for(const y of [.747,.951]){
  b.rod(iron,neck(y-.014),neck(y+.014),.046,18)
  b.rod(steel,neck(y-.004),neck(y+.004),.047,18)
 }
 b.rod(blue,pivot,[0,.692,.218],.036,16)
 b.x(ink,0,pivot[1],pivot[2],.052,.153,20)
 b.x(blue,0,pivot[1],pivot[2],.063,.111,20)
 for(const s of [-1,1]){
  const a=s*.071
  b.rod(deep,[a,.344,.558],[s*.037,.669,.211],.016,12)
  b.rod(blue,[a,.344,.558],[s*.049,.291,.097],.022,12)
  b.rod(steel,[a,.344,.558],[s*.035,.538,.861],.004)
  b.print(down,[s*.0545,.615,-.274],[0,s*.292,-s*.228],[0,.043,.055])
 }
 fender(b,axle,-1.31,1.858)
 b.sweep(iron,radius,axle,[[-.04,.36],[.04,.36]],1.84,1.956,5)
 // The broad side panels clear the revolving spokes and join the mudguard.
 for(const s of [-1,1]){
  const x=.055*s,a=1.52
  const panel=Array.from({length:33},(_,j)=>{
   const t=a*(j/16-1)*s
   return [x,radius+.355*cos(t),axle+.355*sin(t)]
  })
  b.face(blue,panel)
  b.sweep(deep,radius,axle,[[x,.355],[x*.44,.368]],-a,a,32)
  b.rod(deep,panel[0],panel.at(-1),.007)
  b.print(skirt,[x*1.025,.477,axle],[0,0,-s*.485],[0,.191,0])
  for(const z of [.315,.555,.795])b.x(steel,x*1.043,.372,z,.005,.005,8)
 }
 // Enclosed drivetrain. The shield and panel stay still when freewheeling.
 b.x(deep,.074,pivot[1],pivot[2],.113,.029,40)
 b.x(blue,.089,pivot[1],pivot[2],.098,.007,40)
 b.x(iron,.094,pivot[1],pivot[2],.063,.003,36)
 b.x(blue,.073,radius,axle,.061,.023,28)
 b.face(deep,[[.089,.185,.1],[.089,.279,.551],[.089,.403,.55],[.089,.403,.1]])
 b.rod(blue,[.078,.39,.11],[.078,.39,.554],.014)
 b.rod(blue,[.078,.198,.1],[.078,.293,.559],.014)
 b.print(serial,[.09,.339,.427],[0,0,-.117],[0,.049,0])
 // Broad saddle, numbered post, cam adjuster and a recessed taillight.
 b.rod(steel,[0,.679,.214],[0,.84,.261],.022,16)
 b.print(height,[-.0224,.754,.236],[0,-.012,.04],[0,.096,.029])
 b.rod(iron,[0,.661,.208],[0,.699,.219],.038,16)
 b.rod(ink,[-.032,.682,.227],[-.037,.627,.269],.01)
 b.rod(ink,[-.037,.627,.269],[-.037,.594,.272],.014)
 for(const s of [-1,1]){
  b.tube(iron,.008,[[s*.046,.84,.183],[s*.025,.81,.256],[s*.053,.842,.353]])
  b.ball(graphite,s*.067,.819,.334,.023,.031,.027)
 }
 b.ball(ink,0,post[1]-.031,.303,.115,.035,.106)
 b.ball(ink,0,post[1]-.02,.218,.061,.024,.119)
 b.box(iron,0,.612,.815,.117,.067,.078,.705)
 b.box(0x711b21,0,.612,.842,.098,.041,.056,.703)
 return b
}

function crankset(root,mat){
 const body=new Metal(),pedals=[]
 body.x(steel,0,0,0,.016,.224,14)
 for(const s of [-1,1]){
  const x=.106*s,y=s*arm
  body.x(iron,x,0,0,.027,.019)
  body.rod(graphite,[x,0,0],[x,y,0],.015,10)
  body.x(steel,x,y,0,.018,.017)
  body.x(steel,s*.167,y,0,.008,.112)
  const b=new Metal()
  for(const k of [-1,1]){
   b.box(ink,0,0,k*.041,.113,.027,.013)
   b.box(amber,0,0,k*.048,.084,.013,.003)
   b.box(iron,k*.052,0,0,.014,.023,.086)
   for(let j=-3;j<=3;j++)b.box(graphite,j*.014,.012,k*.041,.007,.007,.012)
  }
  b.x(iron,0,0,0,.012,.105)
  const platform=b.attach(root,'Pedal '+s,mat,false)
  pedals.push({s,platform})
 }
 const crank=body.attach(root,'Crank arms',mat)
 crank.position.fromArray(pivot)
 return {crank,pedals}
}

export function bicycle(root,mat){
 const chassis=frame().attach(root,'Blue step-through · 0617',mat)
 const rear=wheel(root,mat,false),axis=V(0,1,.235).normalize()
 const headset=group(root,'Headset',hub)
 const bars=group(headset,'Fork and controls',hub.map(v=>-v))
 fork().attach(bars,'Fork · splash guards',mat)
 const front=wheel(bars,mat,true)
 const {crank,pedals}=crankset(root,mat)
 const standMetal=new Metal()
 standMetal.rod(iron,[0,0,0],[-.113,-.302,0],.011)
 standMetal.box(ink,-.113,-.304,0,.033,.016,.045)
 const stand=standMetal.attach(root,'Side stand',mat,false)
 stand.position.set(-.072,.311,.284)
 const step=({spin,crank:phase,steer,parked})=>{
  headset.quaternion.setFromAxisAngle(axis,steer)
  front.rotation.x=rear.rotation.x=-(spin/radius)%turn
  crank.rotation.x=-phase%turn
  for(const {s,platform} of pedals){
   platform.position.set(.17*s,pivot[1]+s*arm*cos(phase),pivot[2]-s*arm*sin(phase))
   platform.rotation.x=-.052-.066*s*sin(phase-.41)
  }
  stand.rotation.x=parked?0:-1.47
 }
 return {chassis,headset,bars,front,rear,crank,pedals,step}
}
