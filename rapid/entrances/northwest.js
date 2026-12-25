// The garage is a single 185 m Cambridge survey object. Keep its ramp,
// roof and service wings. Open the strip elevations visually at the decks
// and bring out the lantern tower over the exposed concrete stair.
import * as Three from 'three'
import {batch} from '../../architectural.js'
import {air} from '../../atmosphere.js'
import {tDisc} from '../../parks.js'
import {annex} from './layout.js'
import {descent,doors,curtain,bench,quad,pad,bollards,ticket,fareGate,lift,rail,
 sides,metal,bright,frame,led,stone,frost,ink} from './kit.js'
import {word,fascia,diagram,countdown,roundel,totem} from './wayfinding.js'

const {PI,cos,sin,hypot,min}=Math
const blue=0x3679a5,cement=0xb1aa9d,white=0xe4e8e1
function decks(K,[x,z],[X,Z],n){
 const w=hypot(X-x,Z-z),f=K.B.frame((x+X)/2,(z+Z)/2,(X-x)/w,(Z-z)/w)
 const dx=w/n
 f.panel(0,7.44,.141,w,12.65,0x28343d)
 for(let i=0;i<4;i++){
  const y=7.52+i*3.176
  f.block(0,y,.213,w,.976,.273,cement,6)
  f.block(0,y-.072,.147,w,.104,.23,0x544f46)
  f.block(0,y+.951,.287,w,.052,.153,metal)
  f.block(0,y+1.079,.263,w,.058,.063,blue)
  for(let j=0;j<n;j++){
   const c=-w*.5+(j+.5)*dx
   f.panel(c,y+1.129,.182,dx-.234,1.721,0x4b5350,7,.72)
   if((j*13+i*71)%6<3)f.panel(c-.264,y+2.539,.199,dx*.261,.046,led,16)
  }
 }
 f.block(0,19.939,.19,w,.369,.24,cement,6)
 for(let i=0;i<=n;i++){
  const c=-w*.5+i*dx
  f.block(c,7.189,.208,.399,13.061,.363,0xb8aa95,6)
  for(const a of [0,.5])if(i<n)f.block(c+a*dx,20.21,.241,.061,1.038,.072,blue)
 }
 for(const y of [20.524,21.195])f.block(0,y,.241,w,.057,.071,blue)
}
function lantern(K,p){
 const y=K.level(p)
 const {b,t,gl}=K.pair(p)
 const S=K.plaza(p)
 // Tall narrowing glass drum over Alewife Brook Parkway. Steel diagonals,
 // zigzagging stair and bridge landings show through the smoked screen.
 b.block(0,3.13,-1.364,p.w,7.949,.774,0x586469,6)
 for(let j=0;j<4;j++){
  const h=3.277+j*1.842,s=j%2?-1:1
  for(let k=0;k<12;k++)t.block((k-5.5)*s*.385,h+.148*k,-.683,.393,.165,.515,0x8b9492)
  t.beam([-s*2.329,h+.895,-.384],[s*2.329,h+2.7,-.384],.033,blue)
  b.block(s*2.948,h+1.772,-.678,1.289,.116,.624,bright)
  t.panel(s*2.927,h+1.723,-.312,1.102,.057,led,16)
 }
 gl.panel(0,3.195,-.151,p.w,7.852,frost)
 for(let j=-4;j<=4;j++)b.block(j*1.125,3.049,-.127,.083,7.966,.133,frame)
 for(let i=0;i<5;i++)b.block(0,3.199+i*1.92,-.139,9.17,.072,.084,frame)
 for(const s of sides){
  b.block(s*4.463,-.284,-.717,.484,11.36,1.966,cement,6)
  b.beam([s*4.332,3.177,-.039],[-s*4.332,10.99,-.039],.071,bright,8)
 }
 b.block(0,11.012,-.815,9.689,.348,2.238,cement,6)
 roundel(K,p,0,7.749,.133,2.566,0,false)
 const tower=annexTower()
 function annexTower(){
  const a=[-5455.58,-4635.16],dx=10.8,dz=-3.92,w=hypot(dx,dz)
  return K.B.frame(a[0]+.5*dx,a[1]+.5*dz,dx/w,dz/w)
 }
 tower.block(0,22.168,.094,11.41,10.761,.341,cement,6)
 for(const s of sides)tower.block(s*5.356,22.19,.208,.674,10.69,.636,0x94897b,6)
 tDisc(K.art)(tower,0,24.844,.286,6.32)
 for(const [x,d]of [[-3.9,-1.12],[3.197,-1.38]]){
  tower.beam([x,32.34,d],[x,37.28,d],.048,metal,6)
  tower.block(x,34.171,d,.178,1.552,.253,white)
 }
 for(const s of sides){
  const q=K.pair(p,s*4.361,-.922,-s*PI/2,y)
  curtain(q,0,0,1.658,3.336,2,blue)
 }
 pad(S,-4.92,5.21,-.13,5.51,0xba7659,2)
 for(let i=0;i<3;i++)S.path(-4.93,1.46*i+.364,5.18,1.46*i+.364,.099,0xbaac9c,4,.085)
}
function breezeway(K,p,hero=false){
 const {b,t,gl}=K.pair(p),w=p.w,a=w*.5
 const count=w>8?4:3,central=Math.min(4.63,w*.566),each=(w-central)/2
 const depth=p.d-.083
 b.block(0,-.176,-depth*.5,w,.267,depth+.117,0x927e70,4)
 b.block(0,3.172,-.145,w+.402,.354,depth+1.872,cement,6)
 t.block(0,3.099,-.27,w,.08,depth+1.874,ink,7)
 t.block(0,3.051,.412,w-.37,.064,.153,led,16)
 b.block(0,.062,-depth,w,3.13,.141,0x303e43)
 doors(K,p,0,-.083,central,count,{color:blue})
 fascia(K,t,0,2.458,.066,central+.148,.595,1)
 for(const s of sides){
  b.block(s*(a-.262),-.191,-depth/2,.528,3.381,depth+.369,cement,6)
  b.block(s*(a-.261),.09,.224,.486,.531,.153,0x81786f,4)
  const x=s*(central+each)*.5
  gl.panel(x,.106,-.106,each,2.904,frost)
  t.block(x,.095,-.079,each,.211,.087,blue)
  t.block(x,2.344,-.087,each,.097,.098,blue)
  t.panel(x,1.213,-depth+.094,each*.874,1.441,0x849391,7)
 }
 if(w>7.82){
  diagram(K,t,-a+1.195,.621,.028,.961)
  countdown(K,t,a-1.23,1.865,.028,1.131,1)
  word(K,t,a-1.23,1.521,.029,1.068,.267,'↓  Trains')
 }
 if(hero){
  fareGate(K,p,-.226,-.925,3)
  word(K,t,0,1.779,-1.287,3.774,.347,'↓   Red Line   /   Buses   /   Parking')
  bollards(K,p,[[-4.096,2.34],[-2.842,2.35],[3.236,2.37],[4.387,2.38]])
  roundel(K,p,3.191,3.975,1.746,1.378,-.4)
 }else{
  const S=K.plaza(p)
  pad(S,-a-.23,a+.23,-.084,2.295,0xac765b,2)
 }
 K.light(p,0,3.061,.49,.571)
}
function russell(K,p){
 const {b,t}=K.pair(p),q=annex.alfcl.wing
 const S=K.plaza(p),y=K.level(p)
 // Russell Field is a separate, low, accessible pavilion east of the
 // parkway, with an equipment wing and three roof monitors behind it.
 b.block(4.927,-.421,-22.01,21.32,5.45,20.443,0xb9b8af,6)
 b.block(10.513,-.403,-5.884,10.113,5.319,11.82,0x8a928f,6)
 b.block(4.926,4.949,-16.11,q.w+.107,.23,q.d+.223,0x838988,6)
 b.block(-4.317,-.334,-16.082,2.784,7.387,32.256,0x737f80,6)
 b.block(-4.215,7.04,-16.131,3.145,.17,32.404,bright)
 const row=K.pair(p,0,0,0,y)
 for(let j=0;j<3;j++){
  const x=j===2?1.51:4.6,z=-7.5-j*7.256
  b.block(x,5.124,z,2.128,.97,2.201,metal,7)
  b.block(x,6.091,z,2.226,.15,2.27,bright)
 }
 curtain(row,6.477,.053,7.788,4.982,6)
 curtain(K.pair(p,-5.656,-16.1,PI/2,y),0,0,32.22,4.931,16,frame,.765)
 doors(K,p,0,0,5.116,5,{open:2})
 t.block(0,3.215,.017,5.481,.108,.213,frame)
 row.gl.panel(0,3.31,0,5.461,1.66,frost)
 for(const x of [-2.7,-1.36,0,1.36,2.7])t.block(x,3.282,.005,.056,1.676,.093,frame)
 t.block(0,4.679,-1.475,9.224,.147,4.33,metal)
 for(const x of [-2.12,0,2.12])t.block(x,4.586,-1.511,.145,.076,3.708,led,16)
 fascia(K,t,0,2.456,.127,5.354,.707,1)
 roundel(K,p,-4.187,4.132,.274,1.873,0,false)
 fareGate(K,p,0,-2.401,2)
 ticket(K,p,3.287,-2.382)
 descent(K,p,{split:true})
 totem(K,p,4.677,1.113,-.187,1)
 pad(S,-6.7,11.73,-.095,6.26,0xb17a64,2)
 bollards(K,p,[[-5.219,2.754],[6.971,2.754],[8.127,2.754],[9.277,2.754]])
 K.light(p,0,4.597,.457,.741)
}
export function alewife(K,E){
 decks(K,[-5523.46,-4528.74],[-5429.4,-4562.92],14)
 decks(K,[-5429.4,-4562.92],[-5455.58,-4635.16],11)
 decks(K,[-5586.54,-4702.76],[-5523.46,-4528.74],27)
 lantern(K,E.alewife)
 for(const key of ['alewife','alewifes','cambridgepark','pathbusway','steel'])breezeway(K,E[key],key==='alewife')
 russell(K,E.russell)
}

// A lightweight articulated wind vane on the point of the triangular plaza.
// Rotation is derived from simulation time, never a separate animation loop.
function vane(K,p){
 const x=8.472,z=4.826,h=K.level(p,x,z),f=K.plane(p,x,z,0,h)
 f.lathe(0,0,[[.881,-.175],[.879,.42],[.793,.539],[.281,.564]],cement,12,4)
 f.lathe(0,0,[[.249,.549],[.191,2.212],[.126,11.124],[.239,11.321],[.22,11.572],[.063,11.726]],white,12)
 K.post(p,x,z,.851)
 const blades=batch(Three,K.mat),u=blades.frame(0,0)
 for(let j=0;j<3;j++){
  const a=j*2*PI/3,c=cos(a),s=sin(a)
  const pt=(x,y,z)=>[c*x-s*z,y,c*z+s*x]
  const tip=pt(3.649,.653,0)
  u.beam([0,0,0],tip,.051,bright,7)
  u.beam([0,-.071,0],pt(2.634,1.143,.441),.023,metal,5)
  for(const r of sides)u.beam(pt(1.198,.229,0),pt(3.11,r*1.11+.653,r*.61),.018,bright,5)
  const arc=(i,k)=>{
   const a=i*PI/10-Math.PI*.5,v=k/4
   return pt(2.689+1.594*cos(a)*(.835+.165*v)+.349*v,
    .567+1.573*sin(a)*(.391+.61*v),.896*v-.564+.597*sin(a)+.192*sin(v*PI))
  }
  for(let i=0;i<10;i++)for(let k=0;k<4;k++){
   const q=[arc(i,k),arc(i+1,k),arc(i+1,k+1),arc(i,k+1)]
   blades.poly(q,k===0?0xb01b27:0xdf2529,0,null,.778+.214*k/3)
  }
  for(let i=0;i<10;i++)u.beam(arc(i,4),arc(i+1,4),.016,0x9d1d25,4)
 }
 const rotor=blades.mesh('Porter · wind vanes')
 const [X,Z]=p.at(x,z)
 rotor.position.set(X,h+11.586,Z)
 rotor.rotation.z=.161
 K.detail.add(rotor)
 K.tick.push(()=>{const t=air.bdTime.value;rotor.rotation.y=.237*t+.37*sin(t*.47)+.091*sin(t*1.396)})
}
function roofPanel(K,f,l,r,z,y,Z,Y,n){
 const section=(x,t)=>[x,y+(Y-y)*t,z+(Z-z)*t]
 quad(K.G,f,[section(l,0),section(r,0),section(r,1),section(l,1)],frost)
 for(let i=0;i<=n;i++){
  const x=l+(r-l)*i/n
  f.beam(section(x,0),section(x,1),.062,frame,5)
  if(i%2)continue
  const low=[x,min(y,Y)-.112,(z+Z)*.5]
  f.beam(section(x,0),low,.051,metal,5)
  f.beam(section(x,1),low,.051,metal,5)
 }
 for(const t of [0,.5,1])f.beam(section(l,t),section(r,t),t===.5?.039:.084,frame,7)
}
function porterWest(K,p){
 const {b,t,gl}=K.pair(p),w=p.w,d=p.d
 const wing=annex.portr.westWing
 const left=-12.486,right=4.126
 descent(K,p,{belt:-2,wall:0xb9b2ab})
 // The roof breaks over the front doors, rises to the ridge behind
 // them, then pitches back over the stair and the commuter rail cut.
 roofPanel(K,b,-4.204,right,.112,6.139,-3.058,8.312,6)
 roofPanel(K,b,left,right,-3.058,8.312,-9.071,4.433,12)
 for(const s of sides){
  const x=s*4.089
  const q=K.pair(p,x,-1.49,-s*PI/2)
  curtain(q,0,0,3.041,6.167,2)
  quad(K.G,b,[[x,6.116,0],[x,6.116,-3.042],[x,8.31,-3.042]],frost)
  b.beam([x,6.12,0],[x,8.31,-3.062],.084,metal)
  b.beam([x,1.872,-3.066],[x,5.972,-.057],.063,metal)
  b.block(x,.079,-3.055,.172,8.226,.218,frame)
  const edge=s===-1?left+.063:right-.049
  const end=K.pair(p,edge,-6.046,-s*PI/2)
  curtain(end,0,0,5.961,4.44,4)
  quad(K.G,b,[[edge,4.442,-3.045],[edge,8.314,-3.045],[edge,4.442,-8.994]],frost)
  b.beam([edge,8.269,-3.075],[edge,4.396,-9.018],.083,metal)
 }
 curtain(K.pair(p,(left+right)/2,-8.983,PI),0,0,right-left,4.46,12)
 curtain(K.pair(p,-8.332,-3.046),0,0,8.331,8.255,6)
 b.block(-8.314,-.21,-5.996,8.288,.312,6.022,cement,4)
 for(const x of [-11.1,-8.313,-5.511]){
  b.block(x,.096,-5.44,.298,6.275,.292,cement,6)
  b.beam([x,6.32,-5.413],[x,8.254,-3.136],.096,frame,8)
  b.beam([x,5.363,-5.417],[x,4.285,-8.843],.097,frame,8)
  b.beam([x,6.23,-5.197],[x,4.143,-3.137],.036,metal,6)
 }
 for(const z of [-3.303,-8.692])for(const s of sides){
  t.beam([-12.299,4.119+(1+s)*1.768,z],[-4.219,4.119+(1-s)*1.768,z],.054,bright,6)
 }
 for(const x of [-10.338,-8.923,-7.541])ticket(K,p,x,-4.453)
 const a=w*.5
 gl.panel(0,3.182,-.097,w,2.953,frost)
 for(const s of sides){
  b.block(s*(a-.229),-.19,-1.473,.44,3.531,2.976,cement,6)
  t.block(s*3.411,.17,-.138,1.08,2.223,.108,frame)
  t.panel(s*3.411,.372,-.076,.966,1.931,0x99acb6,11)
  t.beam([s*3.826,5.952,-.108],[-s*3.911,3.087,-.108],.049,metal,5)
  b.block(s*3.807,3.148,-.074,.146,2.986,.142,frame)
 }
 for(let i=-2;i<=2;i++)t.block(i*1.313,3.12,-.076,.065,3.037,.081,frame)
 t.block(0,3.151,-.083,8.01,.104,.226,frame)
 t.block(0,4.733,-.089,8.034,.071,.124,frame)
 doors(K,p,0,-.081,5.713,6,{open:2})
 fascia(K,t,0,2.429,.094,5.782,.742)
 roundel(K,p,0,4.706,.068,1.82,0,false)
 countdown(K,t,3.384,1.287,.037,1.048)
 diagram(K,t,-3.401,.671,.038,.852)
 for(let i=0;i<3;i++)t.block(0,4.081-i*.236,-1.966-i*2.7,6.193,.085,.163,led,16)
 for(let j=0;j<2;j++){
  const x=-7.328-j*2.13
  t.block(x,3.852,-3.455,1.729,.089,.241,led,16)
 }
 K.light(p,.21,3.44,-.401,.71)
 K.light(wing,0,4.16,-1.113,.632)
}
function porterEast(K,p){
 const {b,t,gl}=K.pair(p)
 descent(K,p,{wall:0x9a9486,split:true})
 const left=-7.731,right=3.962
 roofPanel(K,b,-3.927,1.367,.036,3.45,-2.767,5.83,4)
 roofPanel(K,b,left,right,-2.814,6.479,-8.964,2.931,8)
 b.block(2.616,-.192,-1.486,2.72,6.713,3.046,cement,6)
 b.block(2.611,6.475,-1.513,2.826,.111,3.173,frame)
 for(let j=0;j<2;j++){
  t.block(2.611+(j-.5)*.824,.117,.081,.784,2.137,.071,metal,7)
  t.panel(2.611+(j-.5)*.824,.48,.127,.651,1.446,0x79979b,11)
 }
 t.block(3.749,1.083,.099,.187,.429,.077,frame)
 t.panel(3.748,1.302,.141,.095,.071,0xe6a654,16)
 word(K,t,2.602,2.419,.083,2.116,.34,'Elevator')
 roundel(K,p,2.587,4.301,.209,1.34,0,false)
 b.block(-5.701,-.291,-5.911,4.117,.384,6.09,stone,4)
 curtain(K.pair(p,-5.786,-2.806),0,0,3.951,6.425,3)
 curtain(K.pair(p,-1.88,-8.862,PI),0,0,11.71,2.914,8)
 for(const s of sides){
  const X=s<0?left:right,q=K.pair(p,X,-5.823,-s*PI*.5)
  curtain(q,0,0,6.014,2.942,4)
  quad(K.G,b,[[X,2.932,-2.798],[X,2.932,-8.87],[X,6.457,-2.798]],frost)
  b.beam([X,6.443,-2.817],[X,2.94,-8.837],.076,frame)
  b.block(X,2.351,-2.803,.139,4.126,.168,frame)
 }
 curtain(K.pair(p,-3.893,-1.392,PI*.5),0,0,2.848,3.416,2)
 quad(K.G,b,[[-3.899,3.42,.033],[-3.899,5.847,-2.811],[-3.899,3.419,-2.81]],frost)
 doors(K,p,-1.266,-.081,4.969,5,{open:2})
 fascia(K,t,-1.293,2.429,.026,5.106,.722)
 b.block(-1.241,3.187,-.041,5.245,.223,.247,frame)
 gl.panel(-1.268,3.324,-2.787,5.201,3.126,frost)
 for(let j=0;j<4;j++)t.block(-1.284,3.311,-1.114-1.83*j,4.282,.067,.118,led,16)
 K.light(p,-1.444,3.146,-.172,.51)
}
function commuter(K,p,west){
 const {b,t}=K.pair(p),a=p.w/2,d=p.d
 descent(K,p,{wall:0x9e9484,band:0x862e66,sign:'↓   Fitchburg Line'})
 for(const s of sides){
  b.block(s*(a-.126),-.23,-d/2,.281,.663,d,cement,4)
  const q=K.pair(p,s*(a-.083),-d/2,-s*PI/2)
  if(west){
   curtain(q,0,0,d,2.916,6,frame,.395)
   b.beam([s*(a-.126),2.917,.098],[0,3.713,.098],.098,frame,7)
   quad(K.G,b,[[s*a,2.951,.166],[s*a,2.951,-d],[0,3.718,-d],[0,3.718,.166]],frost)
   for(let j=0;j<7;j++)t.beam([s*a,2.943,-j*d/6],[0,3.705,-j*d/6],.034,metal)
  }else rail(t,s*(a-.117),-.095,-d,1.171,frame)
 }
 b.block(0,-.173,-d,p.w,west?3.084:1.326,.221,cement,4)
 if(!west)for(const s of sides)b.block(s*(a-.114),.061,-.216,.121,2.967,.127,frame)
 word(K,t,0,2.32,.039,p.w-.141,.538,'Fitchburg Line','#80255e')
 t.block(0,2.272,-.047,p.w,.627,.15,frame)
 if(west)roundel(K,p,0,3.299,.188,.777,0,false)
}
export function porter(K,E){
 const p=E.escal,S=K.plaza(p)
 pad(S,-8.321,5.232,.031,4.82,0xbeb5a5)
 pad(S,-14.93,-4.15,-3.016,-.081,0xc0b4a4)
 for(const x of [-7.325,-3.838,-.352,3.133])S.path(x,.065,x,4.849,.08,0x867764,4,.082)
 porterWest(K,p)
 porterEast(K,E.elevator985)
 lift(K,E.elevator982,{name:'Commuter Rail',h:4.18})
 commuter(K,E.cracross,true);commuter(K,E.crtransfer,false)
 vane(K,p)
 bench(K,p,5.387,-5.266,3.14,-.847)
 totem(K,p,-5.916,1.234,-.324)
 roundel(K,p,4.872,3.744,.776,1.199,.516)
 bollards(K,p,[[5.417,2.749],[7.322,1.303],[8.725,-.883],[9.833,-2.821]],.291,.537)
 // Low stone seating at the plaza corner and stainless bicycle hoops.
 for(let i=0;i<4;i++){
  const x=8.917-i*2.171,z=i<2?8.281-i*.531:5.179-(i-2)*.548
  if(K.g.surfaceRoad(...p.at(x,z),1.337))continue
  const f=K.plane(p,x,z,.192,K.level(p,x,z))
  f.block(0,-.13,0,2.09,.607,1.035,0xab9d90,4)
  f.block(0,.471,0,2.102,.073,1.047,0xc8beb0,4)
  for(const a of [-.617,0,.617])K.post(p,x+a*cos(.192),z+a*sin(.192),.511)
 }
 for(let j=0;j<6;j++){
  const x=-7.701-j*.947,z=-.839,h=K.level(p,x,z),f=K.plane(p,x,z,.036,h)
  for(const s of sides)f.beam([0,.014,s*.351],[0,.653,s*.351],.027,metal,6)
  const curve=i=>[0,.65+.351*sin(i*PI/8),.351*cos(i*PI/8)]
  for(let i=0;i<8;i++)f.beam(curve(i),curve(i+1),.027,metal,6)
  K.post(p,x,z,.244)
 }
}
