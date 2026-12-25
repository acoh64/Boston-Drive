
import {quincy} from './marketPlan.js'
import {frontage} from './frontage.js'
import {pavers} from '../pavers.js'
import {bench,shrub} from '../publicWorks.js'
import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {bistro} from '../shops/showcases.js'
import {atTable} from '../shops/guests.js'
import {passenger} from '../passengers.js'
import {type} from './redSign.js'
import {taproom} from './terrace.js'
import {dockSquare} from './dockSquare.js'
import {cases} from './buskers.js'

const {abs,cos,sin,PI,min,max,round}=Math
const brick=0xaf6951,cobble=0xa2998a,granite=0xb0aca4,flag=0xc7c0b5,trim=0x6d7278
const black=0x28262a,blue=0x204483,wood=0x885430,steel=0x979a92,tan=0xe2c498,rope=0xcbbfa6
const white=0xf3ede0,lime=0xadcc4d,sea=0x2b9aab
function paving(V,g){
 const {pave,rectangle:zone,finish}=pavers(V.group,g,quincy)
 // Neutral through routes, running bond in front of the display bays.
 zone(-27.72,39.14,2.741,163.533,cobble)
 zone(-28.123,-16.967,2.895,163.641,brick,2,.034)
 zone(9.107,21.001,2.883,163.533,0xa85e4b,2,.035)
 zone(30.391,39.13,3.004,163.517,brick,2,.034)
 zone(-27.779,39.147,74.184,90.232,flag,3,.041)
 zone(-33.411,42.671,163.57,177.526,brick,2,.029)
 zone(-28.121,39.32,163.537,164.287,trim,3,.042)
 zone(-18.918,18.528,145.822,163.598,0xa29788,1,.037)
 zone(-42.708,58.819,-3.575,2.899,brick,2,.043)
 zone(-16.996,22.137,-16.513,2.995,cobble,1,.051)
 zone(-17.975,30.672,-58.11,-15.434,flag,3,.04)
 zone(-29.574,34.848,-58.132,-36.05,granite,3,.036)
 zone(-16.59,27.233,-86.679,-58.103,0xc6c0b2,3,.029)
 zone(.093,11.229,-87.427,-76.532,0x837e73,1,.037)
 zone(-17.023,23.934,-17.739,-16.616,granite,3,.054)
 zone(-45.54,-16.623,-17.511,-3.448,0x9e5741,2,.042)
 zone(22.079,36.93,-17.579,-3.504,0x9e5741,2,.042)
 zone(-49.154,-43.383,4.787,162.992,0x925845,2,.031)
 zone(56.784,60.096,4.907,163.533,0x9c634d,2,.031)
 for(const x of [-23.233,-17.012,20.845,30.357,34.358])zone(x,x+.26,2.936,163.617,trim,3,.047)
 for(const d of [-9.336,-1.282,18.413,39.341,69.294,94.452,125.183,146.667,168.326])
  zone(-26.971,38.61,d,d+.366,d<10?0xa0998d:trim,3,.054)
 for(const s of [-1,1]){
  const m=s<0?-20.85:25.733
  zone(m-2.28,m+2.28,163.861,176.962,granite,3,.041)
  zone(m-2.28,m+2.28,-10.456,3.582,granite,3,.049)
 }
 const path=[[-18.244,-84.582],[-4.9,-78.009],[14.269,-74.299],[19.865,-67.531],[19.789,-27.117],[17.956,-18.927],[-15.886,-18.93],[-15.897,-53.066]]
 for(let i=1;i<path.length;i++){
  const [x,d]=path[i-1],[a,b]=path[i],r=.153/Math.hypot(x-a,d-b),u=(b-d)*r,v=(x-a)*r
  pave([[x+u,d+v],[a+u,b+v],[a-u,b-v],[x-u,d-v]],0x8f4936,2,.062)
 }
 finish()
}
function globe(V,x,d,side=false){
 const {S}=V
 const {f,glass:g}=V.frame(x,-d,1,0,S.Y(x,-d))
 f.lathe(0,0,[[.323,-.042],[.335,.208],[.291,.376],[.285,.497],[.144,.557],[.109,2.709],
  [.092,5.917],[.151,5.917],[.158,6.127],[.047,6.198],[0,6.255]],black,9)
 f.lathe(0,0,[[.568,-.068],[.517,.252],[.398,.329],[.153,.334]],granite,10,4)
 for(let j=0;j<(side?6:18);j++){
  const a=j*2.551,y=2.671+j*(side?.325:.143),X=.475*cos(a),Z=.475*sin(a)
  f.beam([0,y-.097,0],[X,y-.02,Z],.032,black,5)
  f.beam([X*.668,y-.038,Z*.668],[X,y,Z],.058,steel,6)
  const r=side?.14:.232
  g.lathe(X,Z,[[0,y-r],[r*.798,y-.633*r],[r,y],[r*.783,y+.696*r],[0,y+r]],0xcee9ef,8)
  f.lathe(X,Z,[[0,y-.09],[.078,y-.017],[.067,y+.063],[0,y+.089]],0xffdf97,6,16)
  f.lathe(X+.03,Z+.05,[[.224,y+.032],[.205,y+.043]],0xd0d2c8,8)
 }
 for(let j=0;j<3;j++){
  const x=.301*cos(j*2.095),z=.301*sin(j*2.095)
  f.beam([0,5.121,0],[x,5.56,z],.043,black,5)
  f.lathe(x,z,[[0,5.402],[.156,5.485],[.166,5.682],[0,5.769]],trim,7)
 }
 S.light(V.scene,x,-d,4.339,0xffd3a2,1.048)
 S.post(x,-d,.431)
}
function settee(V,x,d,turn,w,full=0){
 const {S,B}=V,f=S.ground(x,-d,cos(turn),sin(turn))
 f.block(0,-.116,0,w,.618,.641,granite,4)
 f.block(0,.456,0,w+.023,.088,.693,0xc6c0b7,4)
 for(let i=0;i<full;i++){
  const u=w*((i+.5)/full-.5)
  const seed=1001+round((x+24)*36+i)
  passenger(B,f,u,.564,-.057,seed,{turn:i%2===0?-.049:PI+.056,size:seed%3?.923:1,pose:i?'cup':'phone'})
 }
 for(let j=0;j<w/.588;j++)S.post(x+cos(turn)*(j*.588-w*.5+.242),-d+sin(turn)*(j*.588-w*.5+.242),.325)
}
function bed(V,x,d,seed){
 const {S,B}=V,f=S.ground(x,-d)
 const rnd=dice(39872+seed)
 f.block(0,-.116,0,2.761,.39,2.832,0x654035,4)
 for(const k of [-1,1]){
  f.block(0,-.194,1.477*k,3.021,.638,.19,granite,4)
  f.block(1.499*k,-.195,0,.197,.639,3.135,granite,4)
  for(const q of [-1,1]){
   for(let j=0;j<7;j++){
    const u=(j-3)*.392,b=k*(1.087+rnd()*.093)
    const a=q<0?u:b,z=q<0?b:u
    if(q>0&&abs(z)>1.091)continue
    shrub(B,f,a,.238,z,.453,.247,j%2?0x768443:0x48613c,j+.7,3)
    const col=[0xffb6bb,0xe8d67b,0xc16597,0xf3e9d8][(j+seed)%4]
    for(let t=0;t<3;t++){
     const h=.443+rnd()*.123
     f.lathe(a+(rnd()-.5)*.217,z+(rnd()-.5)*.199,[[.031,h-.068],[.077,h],[0,h+.035]],col,5)
    }
   }
   S.post(x+k*.76,-d+q*.76,.757)
  }
 }
 S.tree(x,-d,1.339+rnd()*.162,seed%3===0?0x869a50:0xa9bb60,.246)
}


function parasol(V,f,x,z,r,col,y=.083){
 const {B}=V,h=2.672+y
 f.lathe(x,z,[[.293,y],[.294,y+.029],[.146,y+.067],[.041,y+.107],[.031,h+.077],[0,h+.139]],0x524739,7)
 for(let i=0;i<8;i++){
  const p=(t,s,a)=>f.p(x+cos(t*PI/4)*r*s,a,z+sin(t*PI/4)*r*s)
  const sheet=(a,b,u,v,tone,power=1)=>B.poly([p(i,a,u),p(i+1,a,u),p(i+1,b,v),p(i,b,v)],tone,0,null,power)
  sheet(1,.143,h-.482,h,col,[.866,.693,1,.92])
  sheet(.18,.029,h-.017,h+.082,col)
  sheet(1,1,h-.604,h-.481,col)
  sheet(1.004,1.004,h-.603,h-.58,cream)
  if(i%2===0)f.beam([x,h,z],[x+cos(i*PI/4)*r,h-.487,z+sin(i*PI/4)*r],.014,wood,4)
 }
}
const cream=0xffe9c3
function chain(V,a,b,d,D,h=.871){
 const {S}=V
 const L=Math.hypot(a-b,d-D),n=max(1,round(L/1.624))
 const f=S.ground(a,-d,(b-a)/L,(d-D)/L)
 for(let i=0;i<=n;i++){
  const x=L*i/n
  f.lathe(x,0,[[.18,.024],[.174,.062],[.052,.112],[.033,h],[.064,h+.031],[0,h+.104]],black,7)
  if(i===n)break
  let last
  for(let j=0;j<7;j++){
   const k=j/6,p=[x+(L/n)*k,h-.688*k*(1-k),0]
   if(last)f.beam(last,p,.015,rope,4)
   last=p
  }
 }
 for(let j=0;j<=n*3;j++){
  const t=j/(n*3)
  V.S.post(a+(b-a)*t,-d+(d-D)*t,.125)
 }
}
function cafe(V,x,d,n,m,colors,turn=0,seed=23,percent=.54){
 const {S}=V,c=cos(turn),s=sin(turn)
 const f=S.ground(x,-d,c,s)
 const rnd=dice(seed)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const l=(i-(n-1)*.5)*2.713,v=(j-(m-1)*.5)*2.411
  const a=x+l*c-v*s,z=-d+l*s+v*c
  const y=.061+S.Y(a,z)-S.Y(x,-d)
  const k=i+3*j
  bistro(f,l,v,k%3===0?0x4f5747:black,k%2?0xb99c72:0x55615c,y,k)
  if(colors.length)parasol(V,f,l,v,1.186,colors[k%colors.length],y)
  if(rnd()<percent)for(const s of [-1,1])atTable(f,l,v,y,seed+k,s+1,s)
  S.post(a,z,.568)
 }
}
function growler(V,f,x,y,z,c=0xd79036){
 f.lathe(x,z,[[.031,y],[.047,y+.191],[.048,y+.208,white],[0,y+.208,cream]],c,6)
}
function picnic(V,x,d,j){
 const f=V.S.ground(x,-d,0,1)
 for(const s of [-1,1]){
  const a=s*1.726
  f.block(a,.106,0,.102,.646,.472,black)
  f.block(a,.062,0,.122,.118,1.634,black)
  f.block(a,.136,.668,.103,.297,.125,black)
  f.block(a,.136,-.668,.103,.297,.125,black)
  f.block(0,.458,.678*s,3.978,.071,.387,wood,4)
  for(const off of [-1.411,0,1.439])V.S.post(x+s*.476,-d+off,.479)
 }
 for(let j=-2;j<=2;j++)f.block(0,.755,.158*j,4.147,.084,.153,0xae7241)
 for(let i=0;i<8;i++){
  const a=(i%4-1.534)*.861,z=i<4?.635:-.635
  if((i*7+12*j)%11>=7)continue
  growler(V,f,a,.839,z*.44,i%3?0xb06726:0x674428)
 }
 if(j%4===1)for(let i=0;i<3;i++){
  passenger(V.B,f,(i-1)*.972,.551,i%2?-.613:.649,j*36+i,{turn:i%2?PI:.04,size:.965,pose:'cup'})
 }
}
function beerGarden(V){
 const {S,B}=V
 chain(V,16.086,30.014,18.736,18.736)
 chain(V,16.086,30.016,39.206,39.206)
 chain(V,30.023,30.023,18.764,27.53)
 chain(V,30.023,30.023,30.47,39.219)
 S.surface([[15.796,-18.741],[30.076,-18.741],[30.076,-39.214],[15.796,-39.214]],0x90523a,2,.054)
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const x=18.13+j*3.129,d=22.531+k*6.425
  picnic(V,x,d,j+4*k)
  if((j+k)%3===0)parasol(V,S.ground(x,-d),0,0,1.573,0x475941,.201)
 }
 for(const x of [16.986,23.639,29.197]){
  const f=S.ground(x,-28.962,0,1)
  for(const z of [-9.653,0,9.653]){
   f.block(z,.014,0,.101,3.607,.111,black)
   f.block(z,.045,0,.487,.327,.492,0x383836)
   S.post(x,-28.962+z,.238)
  }
  for(const j of [0,1]){
   let last
   for(let k=0;k<=20;k++){
    const t=k/20,u=(j+t-1)*9.653,y=3.497-t*(1-t)*1.891
    const p=[u,y,0]
    if(last)f.beam(last,p,.014,black,4)
    if(k%2===1){
     f.block(u,y-.109,0,.041,.127,.033,black)
     f.lathe(u,0,[[0,y-.188],[.064,y-.142],[.033,y-.083]],0xffdf94,6,16)
    }
    last=p
   }
  }
  S.light(V.scene,x,-28.961,3.132,0xffbd80,.64)
 }
 const f=S.ground(30.064,-25.996,0,-1)
 f.block(0,.062,0,1.889,1.327,.119,0x2b4129)
 type(V.art,'Tree House','#e6e6c2','italic bold 57px Georgia',271,69)(f,0,.792,.066,1.659,.528)
 type(V.art,'B E E R   G A R D E N','#ead7a4','bold')(f,0,.504,.07,1.579,.233)
 type(V.art,'ENTRANCE  →','#fff3de','bold')(f,0,.179,.07,1.204,.184)
}
function tables(V){
 cafe(V,-35.51,-7.699,4,2,[sea,lime,sea,lime],.018,251)
 chain(V,-42.719,-28.544,-11.114,-11.114)
 chain(V,-42.719,-42.719,-2.328,-11.112)
 chain(V,-28.537,-28.537,-6.691,-11.116)
 cafe(V,49.08,-6.335,4,2,[0x9e2538,0xd74643,0xcf2737],0,334)
 chain(V,42.651,55.695,-9.831,-9.831)
 chain(V,42.651,42.651,-9.831,-5.338)
 // The Salty Dog awning sits around the corner from the west entry.
 cafe(V,-13.14,14.966,4,2,[blue,0x21438b],-.014,127)
 cafe(V,-15.24,8.045,3,2,[blue,0x203c7c],.014,518)
 chain(V,-19.238,-9.383,4.93,4.93)
 chain(V,-19.233,-19.233,4.936,10.796)
 chain(V,-19.234,-19.234,12.911,18.562)
 cafe(V,12.096,4.518,2,2,[blue],0,615)
 chain(V,9.328,15.369,1.297,1.297)
 cafe(V,25.319,147.866,3,2,[0x953037,0x933447],.103,224)
 cafe(V,13.784,157.973,2,2,[],.006,17,.25)
 beerGarden(V)
}


function shelter(V){
 const {B,S,art}=V,a=28.239,d=82.114
 const f=S.ground(a,-d,1,0),mint=0xa7beba
 const glass=V.frame(a,-d,1,0,S.Y(a,-d)).glass
 const map=art.plate('market diagram',167,305,(c,w,h)=>{
  rect(c,0,0,w,h,'#eae1c8')
  rect(c,0,0,w,52,'#23504d')
  ink(c,'FANEUIL  HALL',83,17,19,157,'#fff3d1','bold 19px Georgia')
  ink(c,'M A R K E T P L A C E',83,35,12,152,'#fff4cf')
  for(let i=0;i<3;i++)for(let j=0;j<18;j++){
   const x=21+i*49
   rect(c,x,63+j*9,29,8,i===1?'#3a6363':['#dfb48a','#ac6537','#892f19','#707d54'][j%4])
  }
  rect(c,59,237,47,29,'#a55537')
  ink(c,'CONGRESS  STREET',83,286,11,152,'#30231d')
  ink(c,'★',115,139,21,111,'#ff2932')
 })
 for(const s of [-1,1]){
  for(const j of [-1,0,1]){
   const z=j*3.378,x=s*1.817
   f.block(x,-.041,z,.18,3.071,.18,mint)
   f.block(x,.088,z,.326,.624,.319,trim)
   f.block(x,2.713,z,.39,.234,.311,mint)
   f.beam([x,2.373,z],[x*.611,3.277,z],.047,mint)
   f.beam([0,4.227,z],[s*2.541,2.871,z],.086,mint,4)
  }
  glass.panel(s*1.523,.771,0,.591,1.921,0xc9e4e9)
  f.block(s*1.829,2.909,0,.199,.213,7.791,mint)
  V.G.poly([glass.p(0,4.226,-3.932),glass.p(s*2.553,2.894,-3.932),
    glass.p(s*2.553,2.894,3.932),glass.p(0,4.226,3.932)],0xaddcd2)
  for(let j=-5;j<=5;j++)f.beam([s*2.545,2.902,j*.782],[0,4.231,j*.782],.039,white,4)
  f.block(0,.077,2.701*s,2.001,2.451,.247,mint)
  const q=S.ground(a,-d+2.711*s,s,0)
  map(q,0,.384,.132,1.07,1.912)
  q.block(0,2.791,1.085,3.967,.137,.099,mint)
  const disc=art.plate('information',132,132,(c,w,h)=>{
   c.fillStyle='#223935';c.beginPath();c.arc(66,66,64,0,2*PI);c.fill()
   ink(c,'?',66,68,108,106,'#f1f1ce','bold 111px Georgia')
  })
  disc(q,0,2.716,1.196,.956,.956)
  f.block(s*1.841,.097,0,.114,6.183,.115,white)
  f.lathe(s*1.841,0,[[.062,6.277],[.153,6.381],[0,6.541]],steel,8)
 }
 f.block(0,4.162,0,.191,.144,7.925,mint)
 for(let i=-2;i<=2;i++)f.block(0,3.491,1.411*i,1.171,.07,.14,0xffe8bf,16)
 bench(f,0,1.58,2.304,0x9c6847)
 S.light(V.scene,a,-d,3.126)
}
function lemonade(V,x,d,a){
 const {B,S}=V,f=S.ground(x,-d,cos(a),sin(a)),yellow=0xf0af24
 const cover=V.art.plate('lemonade',281,53,(c,w,h)=>{
  rect(c,0,0,w,h,'#e6ac19')
  ink(c,'LEMONADE',w/2,27,46,w-18,'#513220','bold 44px Georgia')
 })
 const face=V.art.plate('lemon slice',251,123,(c,w,h)=>{
  rect(c,0,0,w,h,'#fcca43')
  for(const k of [0,1,2]){
   c.beginPath();c.arc(124,115,109-7*k,0,PI*2);c.fillStyle=['#46723c','#fffdd6','#f8ac1a'][k];c.fill()
  }
  for(let j=0;j<9;j++){
   const a=j*PI/8
   c.beginPath();c.moveTo(124,115);c.lineTo(124+99*cos(a),115-99*sin(a));c.strokeStyle='#fff3cd';c.lineWidth=4;c.stroke()
  }
  rect(c,0,48,251,44,'#1a5546')
  ink(c,'Fresh squeezed',125,69,34,218,'#fff5bb','italic bold 32px Georgia')
 })
 for(const row of [-1,1]){
  f.block(row*.985,.271,0,.047,1.649,.056,steel)
  for(const k of [-1,1]){
   const z=.421*k
   f.beam([row*.826,.194,z],[row*.826,.194,z+.096*k],.15,black,11)
   f.block(row*.826,.117,z+.094*k,.156,.166,.021,steel)
  }
 }
 f.block(0,.256,0,2.116,.736,.981,yellow)
 f.block(0,.952,0,2.29,.099,1.065,steel)
 face(f,0,.293,.496,1.291,.612)
 for(let k=0;k<8;k++){
  const x=(k-3.5)*.264
  f.lathe(x,.264,[[.087,1.059],[.089,1.287],[.039,1.392],[.026,1.471],[.006,1.473]],k%3===0?0xe98b19:0xe6cf5b,7)
  f.lathe(x,.264,[[.033,1.462],[.038,1.489],[.003,1.493]],white,6)
 }
 const cloth=[yellow,0x1b594c,yellow,yellow]
 for(let k=0;k<8;k++){
  const a=k*PI/4,b=a+PI/4,p=(u,y)=>f.p(1.563*cos(u),y,1.259*sin(u))
  B.poly([p(a,2.084),p(b,2.084),f.p(0,2.798,0)],cloth[k%4])
  cover.face([p(b,1.89),p(a,1.89),p(a,2.094),p(b,2.094)])
 }
 f.block(0,1.011,-.353,.064,1.647,.067,cream)
 S.post(x,-d,.839)
}
function barrels(V,x,d){
 const f=V.S.ground(x,-d)
 f.lathe(0,0,[[.313,.052],[.373,.326],[.379,.526],[.32,.869],[.271,.87],[.23,.789,black],[0,.731,black]],wood,12)
 for(const y of [.121,.449,.777]){
  const r=y===.449?.387:.347
  f.lathe(0,0,[[r,y],[r,y+.067]],trim,12)
 }
 V.S.post(x,-d,.365)
}
export function plaza(scene,g,mat){
 const V=frontage(scene,g,mat,quincy,1024)
 paving(V,g)
 dockSquare(V)
 taproom(scene,g,mat,parasol)
 tables(V)
 shelter(V)
 cases(V)
 for(const [a,d]of [[-9.871,-9.294],[11.299,-10.137],[-18.369,53.951],[-18.239,77.211],
  [-18.626,103.112],[18.755,54.622],[19.132,77.029],[19.249,87.101],[18.55,110.237],[-9.441,164.446],[10.106,164.358]])globe(V,a,d)
 for(const [a,d]of [[9.074,-2.618],[-8.861,-2.657],[-11.78,1.126],[17.801,79.794],
  [-18.669,88.961],[15.714,161.539],[-11.361,165.485],[-24.81,66.01],[-24.516,99.331],
  [34.128,113.541],[19.775,44.477],[6.354,-14.086],[-13.703,-14.28],[32.088,-15.118]])barrels(V,a,d)
 for(const [x,d,turn,w,n]of [[12.811,-14.691,0,4.081,3],[17.141,-14.699,0,4.318,2],[21.497,-14.723,0,4.18,4],
  [-16.336,-12.77,0,5.774,2],[10.638,-14.624,PI/2,2,1],[-14.462,-16.424,PI/2,3.698,2],
  [-13.953,155.99,0,3.944,1],[22.979,159.187,PI/2,4.546,3]])settee(V,x,d,turn,w,n)
 lemonade(V,-10.783,-5.3,.36)
 lemonade(V,25.198,69.122,-1.203)
 const rows=[
  [-20.516,1.25],[-20.664,52.811],[-19.39,64.965],[-19.334,98.568],[-19.608,111.913],[-15.538,151.872],
  [22.613,4.675],[26.153,-3.231],[26.719,12.514],[25.427,48.212],[25.473,58.603],[25.658,64.331],
  [29.343,49.363],[29.721,59.748],[29.645,69.158],[26.693,98.75],[26.838,109.368],[26.801,120.417],
  [29.744,99.616],[29.95,110.732],[29.865,120.644],[27.259,135.941],[25.695,157.749],[-21.579,158.317]
 ]
 for(const [i,[x,d]]of rows.entries()){
  bed(V,x,d,i)
  if(i%2===1)bench(V.S.ground(x,-d+2.035),0,0,2.327)
 }
 for(const s of [-1,1]){
  const x=s<0?-47.083:59.883
  for(let j=0;j<6;j++)globe(V,x,13.873+28.122*j,true)
 }
 V.finish('The marketplace · cobbles, patios, lanterns and performers',278,0,-49.561)
}
