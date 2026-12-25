import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {batch,dice} from './architectural.js'
import {panelAtlas,rect,ink} from './panels.js'
import {truckShadow} from './contact.js'
import {lifeRing} from './floats.js'
import {passenger} from './passengers.js'
import {townie} from './townie.js'
import {nightMix} from './nightState.js'

const {PI,sin,cos,abs}=Math
const black=0x182128,iron=0x334044,steel=0xabb3b0,chrome=0xdadedd,rubber=0x222526,canvas=0xeee6cf,gold=0xfab935
const blue=0x1666a8,sea=0x105186,rail=0x113d62,ivory=0xfff5d8,red=0xad271b

function tire(mat){
 const B=batch(T,mat),f=B.frame(0,0)
 f.lathe(0,0,[[.274,-.146],[.394,-.165],[.469,-.148],[.498,-.127],[.508,-.101],[.508,.109],[.497,.134],[.463,.154],[.386,.165],[.286,.153]],rubber,36)
 for(const w of [-.118,0,.118]){
  const N=w===0?40:34
  for(let j=0;j<N;j++){
   const a=(j+(w?.5:0))*2*PI/N
   const r=w?.503:.514
   const p=(t,k)=>[r*cos(a+.068*t+w*k*.21),w+(w?.044:.072)*k,r*sin(a+.068*t+w*k*.21)]
   f.beam(p(-.243,-1),p(.243,1),.021,0x2b2d30,4)
  }
 }
 f.lathe(0,0,[[0,-.121],[.294,-.127],[.307,.133],[.292,.164],[.277,.171],[.239,.135],[.221,.081],[.163,.056],[.144,.131],[.103,.184],[.091,.216],[0,.216]],steel,32)
 for(let i=0;i<10;i++){
  const a=PI*i/5
  f.lathe(.197*cos(a),.197*sin(a),[[.033,.072],[.031,.113],[0,.118]],black,8)
  f.lathe(.126*cos(a+.321),.126*sin(a+.321),[[.018,.165],[.018,.19],[0,.19]],chrome,6)
 }
 return B.mesh('All-terrain tires').geometry.rotateZ(-PI/2)
}
function shell(B){
 const f=B.frame(0,0),p=f.block
 // Folded chines. The heavy underside and wheel wells sit well back
 // from the flared sides and the bow overhangs the front axle.
 const stations=[[-5.784,.976,1.528,.771,1.555,2.005],[-5.53,1.114,1.248,.842,1.23,2.028],
  [-4.448,1.27,1.134,.848,.324,1.986],[-3.85,1.294,1.155,.881,.282,1.945],
  [-2.971,1.298,1.176,.896,.273,1.933],[-2.644,1.298,1.176,.896,.273,2.126],
  [4.144,1.298,1.176,.897,.277,2.126],[4.826,1.291,1.166,.893,.58,2.126],
  [5.257,1.239,1.199,.882,.823,2.08],[5.448,1.085,1.235,.857,1.063,2.072]]
 function outline([z,w,y,k,b,h],s){
  return [[0,b,z],[s*k,b,z],[s*k*1.037,y-.138,z],[s*w,y,z],[s*w,h-.119,z],[s*(w-.028),h,z],[s*(w-.112),h,z],[s*(w-.112),1.451,z]]
 }
 for(const s of [-1,1]){
  let last
  for(const row of stations){
   const next=outline(row,s)
   if(last){
    for(let j=0;j<7;j++)B.poly([next[j],next[j+1],last[j+1],last[j]],([iron,rail,sea,blue,sea,blue,rail])[j])
    f.beam(last[4],next[4],.039,rubber,8)
    f.beam(last[5],next[5],.015,steel,5)
    if(row[0]<=-2.971){
     const a=last[6],b=next[6]
     B.poly([a,b,[0,b[1],b[2]],[0,a[1],a[2]]],blue)
    }
   }
   last=next
  }
  // Stamped steel around all three tires. Add the shadowed edge and
  // three beads on the lower body between the axles.
  for(const z of [-3.485,1.336,2.653]){
   const arc=(i,r)=>[s*1.282,.525+r*sin(PI*i/18),z+r*cos(PI*i/18)]
   for(let j=0;j<18;j++){
    const a=arc(j,.591),b=arc(j+1,.591)
    f.beam(a,b,.024,rail,5)
    if(j<9&&z===1.336||j>=9&&z===2.653)continue
    B.poly([a,b,[b[0],1.217,b[2]],[a[0],1.217,a[2]]],sea)
   }
  }
  for(const [z,w] of [[-1.056,3.533],[3.89,1.162]]){
   p(s*1.12,.536,z,.322,.654,w,sea)
   for(let j=0;j<3;j++)p(s*1.289,.598+.189*j,z,.035,.036,w-.037,blue)
   for(const k of [-1,1])p(s*1.294,.548,z+k*(w*.5-.116),.04,.602,.052,rail)
  }
  for(const z of [-2.776,3.35])p(s*1.097,.145,z,.417,.667,.039,rubber)
  for(let j=0;j<37;j++)f.beam([s*1.296,1.214,-3.798+j*.234],[s*1.319,1.214,-3.798+j*.234],.013,steel,5)
  for(let j=0;j<6;j++){
   const z=-4.311+j*1.762
   f.beam([1.26*s,1.875,z],[1.372*s,1.875,z],.037,iron,7)
   p(s*1.281,1.74,z,.054,.163,.083,rail)
  }
  // Bow rail, fairleads, towing eyes and tie-downs.
  for(const z of [-5.369,-4.804,-4.188,-3.61]){
   f.beam([s*1.023,1.951,z],[s*1.023,2.176,z],.019,steel,8)
  }
  f.beam([s*1.023,2.176,-5.369],[s*1.023,2.176,-3.61],.025,chrome,8)
  f.beam([s*1.023,2.176,-5.369],[s*.811,2.176,-5.677],.025,chrome,8)
  p(s*.887,1.423,-5.628,.169,.338,.205,iron)
  f.beam([s*.887,1.529,-5.549],[s*.887,1.238,-5.366],.036,steel,7)
 }
 for(const z of [-3.485,1.336,2.653])f.beam([-1.041,.524,z],[1.041,.524,z],.104,iron,10)
 p(0,1.336,1.185,2.48,.124,8.213,iron)
 p(0,1.487,-5.743,1.99,.516,.098,blue)
 p(0,1.422,-5.776,2.143,.121,.143,rail)
 p(0,1.465,-5.857,1.764,.031,.023,steel)
 p(0,1.95,-5.8,2.075,.056,.074,rubber)
 p(0,1.841,-3.37,2.42,.129,.626,blue)
 p(0,1.45,-3.061,2.342,.533,.235,rail)
 // Engine hatches, grilles and spray shield.
 for(const s of [-1,1]){
  p(s*.439,1.963,-4.26,.815,.079,1.351,sea)
  p(s*.439,2.041,-4.26,.704,.015,1.147,black)
  for(let j=0;j<16;j++)p(s*.439,2.054,-4.784+.069*j,.721,.028,.038,blue)
  p(s*.44,2.024,-5.207,.814,.022,.38,rail)
  for(let i=0;i<12;i++)p(s*.44,2.046,-5.379+i*.031,.816,.021,.013,iron)
  f.beam([s*.849,1.749,-5.741],[s*.849,1.749,-5.881],.144,iron,16)
  f.beam([s*.849,1.749,-5.881],[s*.849,1.749,-5.906],.117,chrome,16)
  for(let j=-1;j<=1;j++)f.beam([s*.849+j*.077,1.63,-5.949],[s*.849+j*.077,1.866,-5.949],.008,iron)
  f.beam([s*1.103,1.832,-5.451],[s*1.103,1.832,-5.53],.064,gold,10)
 }
 p(0,1.528,-5.811,1.221,.383,.068,rail)
 for(let j=-15;j<=15;j++)p(j*.038,1.556,-5.852,.015,.314,.012,iron)
 for(let j=0;j<8;j++)p(0,1.557+j*.044,-5.857,1.167,.012,.01,steel)
}
function stern(B,art){
 const f=B.frame(0,0),p=f.block
 p(0,.909,5.283,2.057,.456,.33,sea)
 p(0,1.152,5.373,2.19,.313,.178,blue)
 p(0,1.147,5.474,2.489,.114,.113,rail)
 p(0,1.14,5.541,2.511,.035,.023,steel)
 for(const s of [-1,1]){
  p(s*.78,1.442,5.3,.737,.639,.279,blue)
  p(s*.803,2.019,5.407,.804,.066,.121,rail)
  p(s*.776,2.083,5.365,.833,.04,.069,steel)
  p(s*1.035,.801,5.255,.375,.282,.199,rubber)
  for(const x of [.953,.773]){
   f.beam([s*x,1.352,5.446],[s*x,1.352,5.464],.075,black,16)
   f.beam([s*x,1.352,5.461],[s*x,1.352,5.489],.068,x>.8?red:gold,16)
  }
  p(s*.416,1.297,5.514,.063,1.997,.157,steel)
  p(s*.447,1.397,5.53,.019,1.862,.165,black)
  f.beam([s*.41,1.369,5.543],[s*.41,3.34,5.543],.025,steel,8)
  for(const y of [1.393,2.351,3.19])f.beam([s*.404,y,5.437],[s*.404,y,5.661],.042,iron,8)
  f.beam([s*.405,1.841,5.743],[s*.405,3.306,5.743],.019,chrome)
  f.beam([s*.405,1.841,5.743],[s*.405,1.423,5.566],.019,chrome)
 }
 for(let j=0;j<7;j++){
  p(0,1.508+.251*j,5.561,.811,.195,.093,steel)
  for(let k=0;k<4;k++)p(0,1.529+.251*j+.044*k,5.614,.756,.016,.013,iron)
  p(0,1.685+.251*j,5.623,.768,.025,.022,j%2===0?gold:black)
 }
 for(const x of [-.985,-.134,.134,.985])p(x,1.026,5.477,.164,.039,.029,red)
 f.beam([0,.452,4.56],[0,.452,5.187],.087,steel,10)
 p(0,.248,5.325,.074,.613,.286,iron)
 lifeRing(B,f,-.791,2.056,5.517,.373)
 p(.768,1.541,5.505,.634,.479,.072,rail)
 const warning=art.plate('stern',298,204,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffda51',9)
  rect(c,5,5,w-10,h-10,'#292829',8)
  rect(c,11,11,w-22,h-22,'#ffcf36',5)
  ink(c,'CAUTION',149,45,48,263,'#171814','900')
  ink(c,'FREQUENT',149,107,42,264,'#171814','900')
  ink(c,'STOPS',149,162,51,262,'#171814','900')
 })
 warning(f,.768,1.571,5.546,.599,.411)
}

function seating(B){
 const f=B.frame(0,0),p=f.block,r=dice(592)
 let count=0
 for(const s of [-1,1]){
  for(let j=0;j<9;j++){
   const z=-1.393+.758*j
   for(const x of [.383,1.016]){
    p(s*x,1.457,z,.074,.379,.124,steel)
    f.beam([s*x,1.696,z+.193],[s*x,2.418,z+.29],.024,iron,6)
   }
   const vinyl=j%3===0?0x304960:0x28475b
   p(s*.714,1.761,z,.941,.118,.45,vinyl)
   p(s*.714,1.912,z+.239,.945,.457,.096,vinyl)
   p(s*.714,2.351,z+.25,.953,.029,.113,rail)
   f.beam([s*.286,2.401,z+.252],[s*1.117,2.401,z+.252],.017,chrome)
   p(s*.341,1.526,z,.018,.207,.389,0xd5521c)
   for(let k=0;k<2;k++){
    if(k===0&&r()<.279||j===8&&k===0)continue
    const x=s*(.494+k*.451)
    const size=r()<.17?.732:.891+.066*r()
    const pose=k===1&&r()<.326?'photo':r()<.17?'cup':''
    passenger(B,f,x,1.869,z-.014,341+count,{size,turn:k?-s*.133:s*.045,gaze:s*(.287-r()*.986),pose})
    count++
   }
  }
  for(const h of [2.154,2.28])f.beam([s*1.201,h,-2.691],[s*1.201,h,5.284],.022,chrome,8)
 }
 return count
}
function top(B,G,art){
 const f=B.frame(0,0),p=f.block,rings=[-2.975,-2.122,-.599,.909,2.419,3.943,5.274]
 const round=(i,z)=>[i*.263,3.666-i*i*.0082,z]
 for(const s of [-1,1]){
  for(let i=0;i<rings.length;i++){
   const z=rings[i],x=s*1.228
   p(x,2.045,z,.046,1.444,.046,steel)
   if(i>0){
    f.beam([x,2.878,z],[x,3.447,z-.204],.021,iron,7)
    f.beam([x,3.145,z],[x,3.334,z-.096],.019,steel,6)
    for(let j=0;j<5;j++){
     B.poly([round(j*s,z),round((j+1)*s,z),round((j+1)*s,rings[i-1]),round(j*s,rings[i-1])],canvas)
    }
    f.beam([s*1.288,3.301,rings[i-1]],[s*1.288,3.301,z],.045,canvas,9)
    for(const delta of [.166,.495,.829])p(s*1.296,3.256,z+(rings[i-1]-z)*delta,.114,.171,.039,0x805434)
   }
   for(let j=0;j<5;j++)f.beam(round(j*s,z),round((j+1)*s,z),.025,steel,6)
  }
  p(s*1.209,3.393,1.16,.062,.061,8.34,iron)
  p(s*1.309,3.343,1.16,.035,.135,8.26,canvas)
  p(s*1.333,3.346,1.16,.014,.032,8.26,blue)
  for(const z of [-2.945,5.251]){
   p(1.039*s,3.311,z,.15,.069,.09,z<0?gold:red)
   p(1.202*s,3.361,z,.077,.066,.092,gold)
  }
  // Raised navigator's mirrors and two-piece laminated windshield.
  const socket=s*1.204
  const top=-(3.022),base=-3.252
  const win=(x,h)=>[s*x,2.052+1.299*h,base+h*(top-base)]
  G.poly([win(.022,0),win(1.203,0),win(1.203,1),win(.022,1)],0xb8e2ec)
  for(const x of [.018,1.203])f.beam(win(x,0),win(x,1),.027,rail,6)
  for(const h of [0,1])f.beam(win(.01,h),win(1.221,h),.043,rail,6)
  f.beam(win(.361,.031),win(.889,.165),.01,black)
  f.beam(win(.269,.124),win(1.161,.184),.013,black)
  for(const y of [2.279,2.721])f.beam([socket,y,-3.116],[s*1.511,y,-3.463],.021,iron,7)
  p(s*1.512,2.188,-3.459,.197,.638,.089,rubber)
  p(s*1.512,2.219,-3.405,.171,.583,.014,0x7698a7)
  p(s*1.512,2.354,-3.393,.181,.018,.012,black)
  f.beam([s*1.198,2.091,-3.219],[s*1.213,2.114,-2.582],.059,sea)
  p(s*1.229,1.909,-2.921,.081,.175,.67,blue)
 }
 for(const z of [-2.975,5.274])for(let j=-5;j<5;j++)B.poly([round(j,z),round(j+1,z),[(j+1)*.263,3.337,z],[j*.263,3.337,z]],canvas)
 for(const z of [-2.982,5.281])for(const x of [-.187,0,.187])p(x,3.533,z,.101,.039,.052,z<0?gold:red)
 for(let j=0;j<2;j++){
  const z=3.088+1.12*j
  p(0,3.598,z,1.41,.086,.89,0xccc9b7)
  p(0,3.679,z,1.353,.015,.814,ivory)
  for(const x of [-.537,.537])p(x,3.685,z,.041,.034,.863,iron)
 }
 const brand=art.plate('duck side',998,92,(c,w,h)=>{
  ink(c,'BOSTON  DUCK  TOURS',w/2,46,84,987,'#fff2cc','900')
 })
 const title=art.plate('name',917,109,(c,w,h)=>{
  rect(c,0,0,w,h,'#12395d',11)
  rect(c,3,3,w-6,h-6,'#fff5d9',8)
  ink(c,'BOSTON   DUCK   TOURS',w/2,54,85,881,'#0c435f','900')
 })
 const jet=art.plate('run',615,95,(c,w,h)=>{
  ink(c,'LAND   &   WATER',w/2,46,86,578,'#ffda5c','900')
 })
 const boat=art.plate('vessel',472,144,(c,w,h)=>{
  ink(c,'Charles  River',w/2,51,64,452,'#fff9de','italic bold 72px Georgia')
  ink(c,'B O S T O N      •      M A',w/2,114,36,392,'#ffe4a1','bold')
 })
 for(const s of [-1,1]){
  const wall=B.frame(1.309*s,0,0,-s)
  brand(wall,-s*.998,1.351,0,5.418,.462)
  jet(wall,s*2.574,1.383,0,1.426,.249)
  boat(wall,-s*4.416,1.395,0,1.254,.392)
  wall.block(-s*.934,1.289,.001,5.503,.025,.009,gold)
  for(const x of [-.599,.599])wall.block(s*2.602+x,1.703,0,.216,.024,.012,ivory)
  title(B.frame(0,s>0?5.298:-3.004,s,0),0,3.352,.017,1.897,.196)
 }
}
function cockpit(B,art){
 const f=B.frame(0,0),p=f.block
 p(-.612,1.446,-2.294,.483,.452,.493,iron)
 p(-.612,1.886,-2.296,.558,.093,.511,black)
 p(-.612,1.982,-2.071,.534,.532,.072,black)
 p(0,1.872,-3.063,2.386,.406,.425,rail)
 p(0,2.27,-3.042,2.433,.039,.485,black)
 p(-.613,2.126,-2.907,.903,.294,.147,iron)
 f.beam([-.612,2.226,-2.936],[-.612,2.318,-2.728],.042,black,8)
 const cluster=art.plate('cluster',531,159,(c,w,h)=>{
  rect(c,0,0,w,h,'#252826')
  for(const [x,r] of [[51,43],[171,69],[332,69],[452,43]]){
   for(const [k,t] of [[1,'#909597'],[.93,'#15171a']]){
    c.fillStyle=t;c.beginPath();c.arc(x,78,r*k,0,2*PI);c.fill()
   }
   c.save();c.translate(x,78);c.rotate(-2.21)
   for(let j=0;j<31;j++){
    rect(c,-1.5,-.85*r,3,j%5===0?12:6,'#d4f1c1')
    c.rotate(.143)
   }
   c.rotate(-1.752-x*.0042);rect(c,-2,-r*.72,4,.91*r,'#ff6a2b')
   c.restore()
  }
 })
 cluster(f,-.615,2.135,-2.829,.876,.273)
 p(.251,2.267,-3.008,.401,.212,.127,black)
 const gps=art.plate('gps',270,136,(c,w,h)=>{
  rect(c,0,0,w,h,'#e2dcae')
  c.fillStyle='#387f95';c.beginPath();c.moveTo(0,78);c.lineTo(67,39);c.lineTo(246,65);c.lineTo(w,53);c.lineTo(w,h);c.lineTo(0,h);c.fill()
  for(let i=0;i<9;i++)rect(c,16+i*28,14,3,94,'#e6e3db')
  rect(c,0,0,w,26,'#133042');ink(c,'BASIN   /   1 : 4000',135,13,21,243,'#e0f4de')
  c.fillStyle='#fabc00';c.beginPath();c.moveTo(129,102);c.lineTo(141,67);c.lineTo(155,103);c.lineTo(140,99);c.fill()
 })
 gps(f,.251,2.282,-2.939,.361,.179)
 for(let i=0;i<7;i++)p(-.031+i*.084,2.071,-2.836,.046,.098,.025,i===5?red:black)
 f.beam([-.142,1.485,-2.46],[-.163,2.12,-2.518],.017,steel,7)
 f.lathe(-.163,-2.518,[[.023,2.091],[.043,2.12],[.036,2.162],[0,2.179]],rubber,10)
 p(.782,1.461,-2.283,.743,.704,.587,sea)
 for(const x of [.521,1.041])p(x,1.482,-2.283,.056,.721,.621,black)
 lifeRing(B,f,.787,2.24,-1.967,.349)
}
export function duckBoat(){
 const root=new T.Group()
 root.name='Charles River · Land and water tour'
 const metal=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.518,metalness:.127})
 const glass=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,opacity:.159,shininess:86,specular:0xffffff})
 const B=batch(T,metal),G=batch(T,glass),art=panelAtlas(1024,{lit:true})
 shell(B);stern(B,art);top(B,G,art);cockpit(B,art)
 const load=seating(B)
 root.add(B.mesh('Truck boat · hull, shelter and tourists'),G.mesh('Split windshield'))
 art.finish(root,'Duck · paintwork')
 const driver=townie(T)
 driver.root.position.set(-.612,1.975,-2.329)
 driver.sit(.01,{drive:true})
 root.add(driver.root)
 const wheels=[],tread=tire(metal)
 for(const s of [-1,1])for(const z of [-3.485,1.336,2.653]){
  const hub=new T.Group(),wheel=new T.Mesh(tread,metal)
  hub.position.set(s*1.089,.524,z)
  wheel.castShadow=wheel.receiveShadow=true
  if(s<0)wheel.rotation.y=PI
  hub.add(wheel);root.add(hub)
  wheels.push({hub,wheel,front:z<0})
 }
 const steering=new T.Group()
 steering.position.set(-.612,2.318,-2.728)
 steering.rotation.x=-.516
 const rim=new T.Mesh(new T.TorusGeometry(.207,.017,7,34),new T.MeshStandardMaterial({color:rubber}))
 const dash=batch(T,metal),f=dash.frame(0,0)
 for(let i=0;i<3;i++){
  const q=PI/6+2*PI*i/3
  f.beam([0,0,0],[.197*cos(q),.197*sin(q),0],.0165,steel,7)
 }
 f.beam([0,0,0],[0,0,.023],.055,black,12)
 steering.add(rim,dash.mesh('Helm'));root.add(steering)
 const light=new T.MeshBasicMaterial(),tail=new T.MeshBasicMaterial()
 for(const s of [-1,1]){
  for(const [x,y,z,r,mat] of [[.849,1.749,-5.926,.111,light],[.953,1.352,5.488,.061,tail],[1.049,3.345,5.298,.039,tail]]){
   const lamp=new T.Mesh(new T.SphereGeometry(r,14,9),mat)
   lamp.position.set(x*s,y,z);lamp.scale.z=.166;root.add(lamp)
  }
 }
 function update(p,dt,driverView=false){
  driver.root.visible=!driverView
  driver.sit(dt,{drive:true,turn:p.steering,gaze:.45*p.steering})
  steering.rotation.z=6.493*p.steer
  for(const {hub,wheel,front} of wheels){
   hub.rotation.y=front?p.steer:0;wheel.rotation.x=-p.wheel
  }
  light.color.set(0xffe5b7).multiplyScalar(.709+3.91*nightMix.value)
  tail.color.set(0xff321a).multiplyScalar(p.brake?4.56:.53+1.49*nightMix.value)
 }
 moving(root)
 return {root,update,load,driver,wheels,shadow:truckShadow(root,5.34,15.174),seat:[-.607,2.784,-2.411],hood:[0,2.551,-4.79]}
}
