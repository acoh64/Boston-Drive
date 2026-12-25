// Kendall Square has two different station buildings. The composite canopy
// crosses the entire south plaza. The terrace is across Main Street.
import * as Three from 'three'
import {air} from '../../atmosphere.js'
import {batch} from '../../architectural.js'
import {nightMix} from '../../nightState.js'
import {shrub} from '../../publicWorks.js'
import {descent,doors,curtain,bench,quad,pad,bollards,ticket,fareGate,rail,
 sides,metal,bright,frame,led,red,stone,frost,ink} from './kit.js'
import {word,fascia,diagram,countdown,roundel,totem} from './wayfinding.js'

const {PI,sin,cos}=Math
const zinc=0x66767b,pale=0xc5d1d1,oak=0xc48655,cement=0xbdbbb5

// Sections measured in the inbound entrance frame. Read each row as
// distance down the canopy, left edge, right edge. The upper and lower
// skins meet at two points above the plaza, with a broad crown halfway.
const loft=[
 [-.63,-2.77,-2.77],[4.8,-2.76,-.164],[11.1,-2.75,2.871],
 [17.12,-2.74,5.73],[18.51,-2.74,6.36],[19.62,-2.71,6.826],
 [20.99,-2.61,7.224],[22.07,-2.48,7.53],[22.99,-2.361,7.747],
 [24.43,-2.05,8.009],[25.4,-1.75,8.1],[26.41,-1.35,8.189],
 [27.52,-.92,8.231],[28.68,-.38,8.232],[34.52,2.367,8.181],
 [40.91,5.382,8.131],[46.63,8.08,8.08]
]
function surface([d,l,r],q,top=false){
 const rise=(r-l)/10.16,dihedral=4*q*(1-q)*rise
 return [l+(r-l)*q,8.71+(top?1.203*dihedral:-.321*dihedral-.157*rise),-d]
}
function ribbons(){
 // The sequential strips have no simulation state. UV.x is longitudinal
 // distance in metres, UV.y is transverse position. They share one draw.
 return new Three.ShaderMaterial({
  side:Three.DoubleSide,uniforms:{seconds:air.bdTime,night:nightMix},
  vertexShader:`
    #include <logdepthbuf_pars_vertex>
    varying vec2 along;
    void main(){
     along=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`
    uniform float seconds,night;
    varying vec2 along;
    #include <logdepthbuf_pars_fragment>
    void main(){
     #include <logdepthbuf_fragment>
     float p=sin(.255*along.x+2.1*along.y-seconds*.732);
     float q=sin(.155*along.x-6.0*along.y+seconds*.457);
     vec3 tint=mix(vec3(.257,.648,.94),vec3(1.,.803,.497),smoothstep(-.76,.84,p));
     vec3 v=mix(vec3(.84,.899,.92),tint*(1.+.39*q),.27+night*.73);
     gl_FragColor=vec4(v,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
 })
}
function canopy(K,p){
 const {b,t}=K.pair(p)
 const lines=batch(Three,ribbons())
 const ribCount=18
 for(let i=1;i<loft.length;i++){
  const A=loft[i-1],B=loft[i]
  // Both ends taper to a point. Emit just one triangle at each tip.
  const profile=(a,b,c,d)=>i===1?[a,c,d]:i===loft.length-1?[a,b,c]:[a,b,c,d]
  for(let j=0;j<ribCount;j++){
   const q=j/ribCount,r=(j+1)/ribCount
   for(const top of [true,false]){
    const face=profile(surface(A,q,top),surface(A,r,top),surface(B,r,top),surface(B,q,top))
    quad(K.B,b,face,top?pale:(j%2?0x93a0a5:0xa3b1b3))
   }
   const channel=(row,f)=>{
    const a=surface(row,f)
    a[1]-=.046
    return t.p(...a)
   }
   const l=q+.021,h=r-.021
   const uv=profile([A[0],l],[A[0],h],[B[0],h],[B[0],l])
   lines.poly(profile(channel(A,l),channel(A,h),channel(B,h),channel(B,l)),0xffffff,0,uv.flat())
  }
  for(const q of [0,1]){
   const a=surface(A,q),c=surface(B,q)
   quad(K.B,b,profile(a,surface(A,q,true),surface(B,q,true),c),metal)
   b.beam(a,c,.071,bright,7)
   t.beam(surface(A,q,true),surface(B,q,true),.046,pale,6)
  }
 }
 const mesh=lines.mesh('Kendall/MIT · linear canopy lights')
 K.detail.add(mesh)
 // The slender struts fork at different heights around the staircases.
 for(const [x,z,X,Z,H] of [[-2.912,-6.58,-1.592,-8.783,3.697],
   [2.937,-12.743,1.619,-13.816,4.795],[-2.715,-23.682,-1.431,-22.61,3.057],
   [7.241,-22.331,5.827,-20.284,3.863],[7.966,-36.352,6.424,-34.097,3.453]]){
  const f=K.plane(p,x,z,0,K.level(p,x,z))
  f.lathe(0,0,[[.251,-.093],[.239,.077],[.197,.113],[.159,.214],[.149,.582]],metal,12)
  const joint=[x,H,z],end=[X,8.691,Z]
  b.beam([x,.113,z],joint,.129,bright,12)
  b.beam(joint,end,.123,pale,12)
  b.beam(joint,[X+.112,8.812,Z+2.612],.092,bright,9)
  t.beam([x+.109,.111,z+.064],[x+.109,H,z+.064],.013,zinc,5)
  K.post(p,x,z,.216)
 }
 for(const [x,z]of [[-.781,-5.261],[1.874,-15.43],[3.375,-22.991],[5.28,-30.391],[6.928,-38.321]])
  K.light(p,x,7.851,z,.871,0xcde9ff)
}
function mainStair(K,p,back=false){
 const {w,d}=p,a=w/2,{t,b,gl}=K.pair(p)
 const H=back?3.241:3.905,h=back?2.661:2.983
 const point=(s,f,v=0,dx=0)=>[s*(a-.076+dx+.144*v),.113+(H-.113-f*(H-h))*v,-d*f+.192*v]
 descent(K,p,{belt:back?0:1,wall:cement,sign:'Ashmont / Braintree'})
 b.block(0,-.199,-d+.197,w,h+.206,.357,zinc)
 for(const s of sides){
  b.block(s*(a-.061),-.239,-d/2,.227,.673,d,cement,6)
  for(let j=0;j<6;j++){
   const m=j/6,n=(j+1)/6
   const u=point(s,m),v=point(s,n)
   quad(K.G,gl,[u,v,point(s,n,1),point(s,m,1)],0x98bfcd)
   b.beam(u,point(s,m,1),.053,zinc,5)
   b.beam(point(s,m,1),point(s,n,1),.076,zinc,5)
   for(const y of [.102,.814])t.beam(point(s,m,y),point(s,n,y),.022,metal,5)
  }
  // The roof line and side snow guards cant outward above eye level.
  b.beam([s*(a-.071),.055,-.096],point(s,0,1),.119,bright,6)
  b.beam(point(s,0,1),point(s,1,1),.117,bright,6)
  t.block(s*(a-.101),.093,-.096,.181,2.43,.236,metal)
  t.block(s*(a-.103),.167,-.096,.214,.161,.317,zinc)
  t.beam(point(s,.784,.084),point(s,.472,.983),.041,bright,6)
 }
 for(let i=0;i<6;i++){
  const f=i/6,g=(i+1)/6
  quad(K.G,gl,[point(-1,f,1),point(1,f,1),point(1,g,1),point(-1,g,1)],frost)
  b.beam(point(-1,f,1),point(1,f,1),.067,metal,6)
 }
 // Suspended linear lamps and a fret of brass fins above the landing.
 for(let j=0;j<16;j++){
  const x=w*((j+.5)/16-.5)*.896,h=.374+1.06*(.5+.5*sin(j*.91+.92))
  t.block(x,1.396-h*.51,-d+.453,.063,h,.12,j%3===0?0xa48053:0xc4a471)
 }
 t.block(0,2.379,-d+.464,w-.349,.117,.168,metal)
 t.panel(0,2.392,-d+.556,w-.413,.067,led,16)
 t.block(0,.446,-d+.464,w-.349,.116,.168,metal)
 t.panel(0,.465,-d+.556,w-.383,.073,led,16)
 const signH=back?.572:.69
 b.block(0,2.384,.037,w+.091,signH+.173,.369,zinc)
 fascia(K,t,0,2.462,.246,w-.148,signH,1)
 b.block(0,2.261,-.086,w-.294,.119,.261,metal)
 t.panel(0,2.286,.063,w-.362,.048,led,16)
 if(!back){
  gl.panel(0,3.204,.043,w,.655,frost)
  t.block(0,3.657,.077,w,.201,.222,bright)
  t.block(0,3.26,-.043,w,.375,.205,ink)
  countdown(K,t,.797,3.294,.094,2.249,1)
  word(K,t,-1.315,3.298,.091,1.469,.298,'INBOUND')
 }else gl.panel(0,3.049,.043,w,.143,frost)
 K.light(p,0,2.304,.019,.436)
}
function liftBank(K,p){
 const {t,b,gl}=K.pair(p),{w,d}=p
 b.block(0,-.258,-d/2,w,.577,d,metal,4)
 b.block(0,6.455,-d/2,w+.144,.271,d+.191,metal)
 b.block(0,6.722,-d/2,w+.206,.106,d+.273,pale)
 b.block(0,.261,-d+.147,w,6.244,.337,zinc)
 for(const s of sides){
  const x=s*1.283
  curtain(K.pair(p,s*w/2,-d/2,-s*PI/2),0,0,d,6.491,3,metal)
  b.block(x,.081,-1.562,2.471,2.239,2.977,ink)
  b.block(x,.121,-.072,1.861,2.117,.091,metal)
  for(const r of sides){
   const a=x+r*.458
   t.panel(a,.533,-.014,.783,1.401,0x486475)
   t.block(a,1.191,.006,.813,.057,.085,bright)
   t.block(x+r*.926,.12,-.007,.126,2.118,.14,metal)
   b.block(x+r*.935,2.195,-2.419,.139,4.25,.216,zinc)
   b.block(x+r*.271,2.158,-1.481,.036,4.323,.047,ink)
  }
  b.block(x,2.218,-.073,2.718,.967,.313,zinc)
  for(const r of sides)b.block(x+r*1.118,.114,.033,.311,6.367,.197,bright)
  word(K,t,x,2.353,.105,1.904,.307,'↓  ELEVATOR')
  t.block(x+.723,2.674,.096,.08,.111,.045,0x5fd390,16)
  gl.panel(x,3.176,.033,2.556,3.31,frost)
 }
 t.block(0,.131,.027,.304,6.291,.147,metal)
 for(const y of [3.137,4.875,6.271])b.block(0,y,-.029,w,.134,.159,bright)
 roundel(K,p,0,4.014,.175,1.42,0,false)
 t.block(0,.948,.14,.197,.433,.153,ink)
 t.panel(0,1.112,.233,.112,.121,0x71ce88,16)
}
function south(K,E){
 const p=E.sbmain,S=K.plaza(p)
 canopy(K,p)
 mainStair(K,p)
 mainStair(K,E.sbcarleton,true)
 liftBank(K,E.sbelevator)
 roundel(K,p,-3.52,3.763,.556,1.214,-.309)
 totem(K,p,3.497,.437,.257,1)
 pad(S,-5.366,6.369,.031,5.425,0xb4b4a9)
 pad(S,-1.175,2.016,-36.69,-10.83,0xa1a5a0)
 for(let i=-3;i<=3;i++){
  const x=i*1.47
  S.path(x,.128,x,5.425,.069,0x717a77,4,.085)
 }
 for(let j=0;j<10;j++){
  const z=-11.914-j*2.61
  S.path(-1.139,z,1.987,z-.917,.19,j%2?pale:metal,4,.087)
 }
 bench(K,p,4.371,-6.018,3.94,-PI/2)
 bench(K,p,6.983,-15.223,3.18,-PI/2)
 bench(K,p,-.121,-28.337,3.607,PI/2)
 bollards(K,p,[[-5.247,3.819],[-3.09,3.819],[3.06,3.819],[5.351,3.819]],.091,.861,metal)
}

function upperFlight(K,p,H){
 const {b,t}=K.pair(p),l=4.369,r=7.759,mid=(r+l)/2
 const n=30,rise=(H-.066)/n
 b.block(l,-.29,-p.d/2,.252,H+.377,p.d,0xb8886d,2)
 b.block(mid,-.499,-p.d+2.391,r-l,H+.509,4.781,cement,6)
 for(let j=0;j<n;j++){
  const top=.066+rise*(j+1),run=j===14?1.489:.318
  const z=-(j*.318+run/2+(j>14?1.171:0))
  t.block(mid,-.281,z,r-l,.281+top,run+.004,cement,4)
  t.block(mid,top-.047,z+.5*run,r-l,.036,.049,bright)
  if(j%3===0)for(const x of [l+.281,r-.281])t.block(x,top-.138,z+.5*run,.264,.051,.036,led,16)
 }
 for(const a of [l+.123,r-.101]){
  const path=[[a,1.018,.164],[a,1.018,.006],[a,1.018+15*rise,-4.769],
   [a,1.018+15*rise,-5.942],[a,H+.945,-10.712],[a,H+.945,-11.331]]
  for(let j=1;j<path.length;j++){
   const pt=(i,k)=>[a,path[i][1]-k,path[i][2]]
   t.beam(pt(j-1,0),pt(j,0),.035,metal,8)
   quad(K.G,t,[pt(j-1,.011),pt(j,.011),pt(j,.796),pt(j-1,.796)],frost)
   const count=j===2||j===4?5:1
   for(let i=0;i<count;i++){
    const c=i/count
    const y=(1-c)*path[j-1][1]+c*path[j][1],z=(1-c)*path[j-1][2]+c*path[j][2]
    t.block(a,y-1.086,z,.045,1.087,.049,metal)
   }
  }
 }
}
function terrace(K,p,H){
 const {b,t}=K.pair(p)
 const l=-7.804,r=4.367,d=p.d
 b.block((l+r)/2,H-.534,-d/2,r-l,.534,d,oak)
 b.block((l+r)/2,H-.629,-d/2,r-l+.154,.139,d+.117,zinc)
 for(let j=0;j<5;j++){
  t.block((l+r)/2,H-.466+.093*j,.061,r-l,.076,.093,j%2?0xd0a575:0xc68e60)
  t.block(l-.016,H-.466+.093*j,-d/2,.112,.078,d,j%2?0xb68c6a:0xc7956a)
 }
 // Decking, raised brick beds and gaps in the guard rail at the stair.
 for(let j=0;j<38;j++){
  const width=j<26?r-l:p.w
  t.block(l+width/2,H,-.209-d*j/38,width,.047,d/38-.015,j%2?0xaa7953:0xa57651)
 }
 const terrace=K.plane(p,0,0,0,K.level(p)+H)
 const fence=(X,Z,angle,width)=>{
  const f=K.plane(p,X,Z,angle,K.level(p)+H)
  f.beam([-width/2,1.031,0],[width/2,1.031,0],.037,metal,6)
  const n=Math.ceil(width/1.388)
  for(let j=0;j<=n;j++){
   const a=width*(j/n-.5)
   f.block(a,.036,0,.051,1,.064,frame)
   if(j===n)break
   quad(K.G,f,[[a,.166,0],[a+width/n,.166,0],[a+width/n,1.018,0],[a,1.018,0]],frost)
  }
 }
 fence((l+r)/2,-.211,0,r-l-.261)
 fence(l+.149,-d/2,PI/2,d-.401)
 fence(r-.11,-5.512,PI/2,10.634)
 fence(0,-d+.209,0,p.w-.297)
 fence(7.637,-13.139,PI/2,4.612)
 for(const [x,z,angle,width] of [[-.638,-2.101,0,6.991],[-5.982,-6.61,PI/2,10.86],
   [-.421,-13.831,0,7.43],[2.644,-7.143,PI/2,4.96]]){
  const m=K.plane(p,x,z,angle,K.level(p)+H)
  m.block(0,.013,0,width,.613,1.659,0xb57a58,2)
  m.block(0,.587,0,width+.133,.101,1.772,stone,4)
  m.block(0,.685,0,width-.193,.068,1.416,0x655840)
  for(let j=0;j<width-.71;j+=1.068){
   const q=j-width/2+.687
   shrub(K.T,m,q,.727,.142*cos(j),1.289,.806+.223*sin(j*3+x),j%2<1?0x6f873e:0x54703c,j,4)
   if(j>1)continue
   m.lathe(q,0,[[.108,.715],[.071,2.418]],0x785540,7)
   shrub(K.T,m,q,2.01,0,2.692,2.885,0x719748,x,8)
  }
  for(let i=0;i<4;i++)m.block(0,.447,1.029+i*.127,width-.627,.081,.113,oak)
  for(const s of sides)m.block(s*width*.327,.024,1.189,.211,.412,.599,frame)
 }
 for(const x of [-2.919,-.19])for(const z of [-5.01,-9.56]){
  terrace.lathe(x,z,[[.229,.033],[.221,.095],[.062,.117],[.062,.711],[.467,.759],[.467,.819],[.007,.821]],bright,10)
  for(const s of sides){
   terrace.block(x+s*.692,.392,z,.412,.079,.482,red)
   terrace.block(x+s*.886,.062,z,.072,.831,.431,red)
  }
 }
}
function lobbyLift(K,p,x,z,angle=0){
 const f=K.plane(p,x,z,angle)
 f.block(0,.063,-1.356,2.136,4.279,2.771,zinc)
 f.block(0,.107,.063,1.976,2.299,.139,metal)
 for(const s of sides){
  f.block(s*.423,.189,.126,.806,2.067,.128,0x6f8b91)
  f.panel(s*.423,.542,.205,.621,1.414,0xb9ccce,11)
 }
 f.block(0,2.378,.068,2.172,.512,.162,ink)
 word(K,f,0,2.409,.162,1.904,.366,'↓  ELEVATOR')
 f.panel(.927,.926,.164,.093,.218,0x8bce7d,16)
}
function north(K,E){
 const p=E.nbmain,{t,b}=K.pair(p)
 const H=4.962
 upperFlight(K,p,H)
 terrace(K,p,H)
 descent(K,p,{belt:-1,wall:0xd2bc9e,sign:'Alewife'})
 curtain(K.pair(p,-7.765,-p.d/2,PI/2),0,0,p.d,H-.54,10,frame)
 for(const x of [-6.861,3.406]){
  t.block(x,-.316,-p.d/2,1.732,.429,p.d,0xafa69c,4)
  for(const z of [-.458,-7.826,-14.49]){
   b.block(x,.074,z,.276,H-.394,.281,ink)
   t.block(x,.116,z+.147,.197,H-.504,.047,metal)
  }
 }
 for(const x of [-6.751,-4.452,-2.169,.131,2.386,3.744]){
  t.block(x,H-.792,-p.d/2,.215,.164,p.d-.072,frame)
  t.block(x,H-.861,-p.d/2,.096,.079,p.d-.237,led,16)
 }
 // T emblems project on a square red mounting in the wood spandrel.
 for(const [q,back]of [[p,false],[E.nbhotel,true]]){
  const {t,b,gl}=K.pair(q,0,0,0,K.level(p)),m=back?1:-1
  const width=back?6.237:6.726
  b.block(m,2.471,-.093,width+.179,.882,.276,zinc)
  fascia(K,t,m,2.546,.161,width-.049,.677,-1)
  t.block(m,2.365,-.083,width+.066,.147,.372,metal)
  t.panel(m,2.388,.129,width-.097,.061,led,16)
  gl.panel(m,3.287,-.179,width,.861,frost)
  for(let j=0;j<=5;j++){
   const x=m+(j/5-.5)*width
   b.block(x,3.216,-.143,.073,1.167,.138,frame)
  }
  for(const s of sides){
   const x=m+s*(width/2+.104)
   b.block(x,-.188,-.201,.188,4.59,.286,ink)
   t.block(x,.164,-.039,.105,4.179,.064,metal)
  }
  if(back){
   doors(K,q,m,-.293,width,6,{base:K.level(p),open:2})
   curtain(K.pair(q,0,0,0,K.level(p)),6.057,-.128,3.354,H-.601,3)
   b.block(-5.976,-.249,-.133,3.674,4.617,.369,0xb47959,2)
   curtain(K.pair(q,0,0,0,K.level(p)),-3.197,-.151,1.904,H-.601,2)
  }else{
   // Wide open portal with projecting transom and clear side lights.
   b.block(m,3.445,.348,width-.101,.136,1.693,frame)
   for(const j of [-2.73,2.73]){
    t.beam([m+j,4.287,-.013],[m+j,3.558,1.198],.034,metal,6)
    t.block(m+j,3.367,.455,.063,.114,1.366,metal)
   }
   t.block(m,3.383,.746,width,.071,.071,led,16)
   curtain(K.pair(q),-6.068,-.117,3.328,H-.627,3)
   curtain(K.pair(q),3.482,-.165,1.575,2.696,2)
   b.block(3.476,2.554,-.041,1.814,1.853,.301,red)
   roundel(K,q,3.474,3.443,.228,1.535,0,false)
   t.block(-5.498,.104,-.182,1.472,2.819,.371,frame)
   diagram(K,t,-5.5,.578,.092,1.046)
   countdown(K,t,-5.5,2.249,.102,1.328,-1)
  }
  K.light(q,0,2.416,.189,.588)
 }
 for(const x of [-6.842,-5.746])ticket(K,p,x,-3.118)
 lobbyLift(K,p,3.283,-2.964)
 lobbyLift(K,p,-6.184,-10.713,PI)
 fareGate(K,p,-.581,-11.812,4,PI)
 const S=K.plaza(p)
 pad(S,-10.711,8.331,.087,5.471,cement)
 for(let j=-3;j<4;j++)S.path(j*2.418,.097,j*2.418,5.459,.062,metal,4,.081)
 bench(K,p,-6.819,.774,1.903,.101)
 bench(K,p,-9.414,-3.183,3.851,PI/2)
 totem(K,p,8.769,.562,.319,-1)
}
function second(K,p,dir){
 const {w,d}=p,a=w/2,{b,t}=K.pair(p)
 descent(K,p,{wall:0xc0c1b9,sign:dir<0?'Alewife':'Ashmont / Braintree'})
 for(const s of sides){
  const x=s*(a-.084)
  b.block(x,-.201,-d/2,.178,.527,d,0xb0a699,4)
  b.block(x,.277,-d/2,.216,.073,d,metal)
  b.block(x,.318,-.111,.109,2.675,.143,frame)
  const m=K.plane(p,x,-d/2,-s*PI/2)
  for(let i=0;i<=27;i++)m.block((i/27-.5)*(d-.088),.33,0,.027,.898,.038,frame)
  m.block(0,1.208,0,d,.075,.104,zinc)
  for(const y of [.841,.964])m.block(0,y,0,d,.046,.046,metal)
 }
 rail(K.plane(p,0,-d+.099,PI/2),0,-a,a,1.239,zinc)
 b.block(0,-.202,-d+.096,w,.493,.237,stone,4)
 fascia(K,t,0,2.404,.075,w+.061,.588,dir)
 roundel(K,p,dir*(a+.431),3.433,-.279,.983,.431*dir)
}
export function kendall(K,E){
 south(K,E)
 north(K,E)
 second(K,E.nbsecond,-1)
 second(K,E.sbsecond,1)
}
