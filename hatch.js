import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site,areaDetail} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {nightMix} from './nightState.js'
import {lamp} from './spans.js'

const {PI,sin,cos,round,abs,max,min,hypot}=Math
const stone=0xc7af9b,granite=0xbc9f8b,edge=0xd9c5ac,shadow=0x746254
const alloy=0x4c514e,glass=0x27252a,brass=0xac8849,black=0x212123
const angle=.2472,origin=[107.19,-362.23],base=1.679,h=2.778
const dark=[0x633119,0x714231,0x4b3026]
export function parkLots(data,blocks){
 // A hand-built pavilion occupies the footprint of three old blocks. Keep
 // one matching collision outline at the service wall and stage ledge.
 const b=data.buildings
 if(b[34673]?.p[0][0]!==117.1)return
 for(const id of [34673,50607,50608])b[id].retired=true
 const p=[]
 const world=(x,z)=>[origin[0]+cos(angle)*x-sin(angle)*z,origin[1]+sin(angle)*x+cos(angle)*z]
 for(let j=0;j<=24;j++){
  const a=j*PI/24
  p.push(world(-16.38*cos(a),-17.474*sin(a)))
 }
 p.push(...[[16.38,1],[11.72,1.04],[8.04,2.1],[4,3.51],[0,4.44],[-4,3.51],[-8.04,2.1],[-11.72,1.04],[-16.38,1]].map(a=>world(...a)))
 b.push({handBuilt:true,h:14.13,p})
}
// The reflector uses radial courses of splayed wood panels. Individual
// herringbone leaves alternate grain direction on either side of a seam.
function parquet(art,index){
 return art.plate('wood'+index,189,236,c=>{
  const r=dice(73+139*index)
  rect(c,0,0,189,236,'#461a0c')
  for(const s of [-1,1]){
   c.save()
   c.translate(94.5,1);c.scale(s,1)
   c.beginPath();c.rect(0,0,93.15,234);c.clip()
   c.rotate(-.672)
   for(let i=-2;i<35;i++){
    const col=r()*.7+.2
    const x=-193,y=i*9
    rect(c,x,y,368,9,'rgb('+round(140+80*col)+','+round(62+55*col)+','+round(28+37*col)+')')
    rect(c,x,y+8.46,368,.41,'#19090393')
    for(let j=0;j<37;j++){
     c.fillStyle=r()<.5?'#33130028':'#ffe29c24'
     c.fillRect(r()*287-175,y+r()*9,r()*104+6,r()*.94)
    }
   }
   c.restore()
  }
 })
}
function canopy(scene,B,f,wood){
 const r=dice(44818),N=52
 const point=(a,R,z)=>f.p(cos(a)*R,h+sin(a)*R,z)
 // A half-ellipsoidal rain screen over the inner stepped acoustic shell.
 for(let i=0;i<N;i++){
  const a=i*PI/N,b=(i+1)*PI/N
  for(let j=0;j<24;j++){
   const t=j*PI/48,u=(j+1)*PI/48
   const p=(theta,q,m=0)=>point(q,12.31*cos(theta)+m,-14.448*sin(theta))
   const color=[0xb69b92,0xb59889,0xab8c83,0xaa9189][Math.floor(r()*4)]
   B.poly([p(t,a),p(u,a),p(u,b),p(t,b)],color,4,[0,0,1,0,1,1,0,1])
   B.poly([p(t,a,.01),p(u,a,.01),p(u,a+.0013,.01),p(t,a+.0013,.01)],0x6e5a52)
   if(!(j%3))B.poly([p(t,a,.01),p(t,b,.01),p(t+.001,b,.01),p(t+.001,a,.01)],0x695851)
  }
  const rim=[[12.31,0,alloy],[12.363,.107,0x434443],[12.343,.218,0x574942],[12.231,.265,0x9c8871],
   [12.162,.263,alloy],[12.106,.214,shadow],[11.77,.214,edge],[11.686,.142,stone],[11.117,.142,stone],
   [11.04,.038,granite],[10.959,.034,0x4c3830],[10.93,-.182,shadow],[10.897,-.215,0x44241b]]
  for(let k=1;k<rim.length;k++){
   const [A,D]=rim[k-1],[R,Z,c]=rim[k]
   B.poly([point(a,A,D),point(b,A,D),point(b,R,Z),point(a,R,Z)],c,4,[0,0,.48,0,.48,.29,0,.29],.945+r()*.055)
  }
  if(i%2===0)for(const [R,A,D] of [[11.7,11.113,.144],[12.105,11.77,.217]])
   B.poly([point(a,A,D),point(a,R,D),point(a+.00099,R,D),point(a+.00099,A,D)],shadow)
 }
 const curves=[[10.903,-.209],[10.239,-1.809],[9.204,-3.268],[8.281,-4.634],[7.488,-5.911],[6.561,-7.182],[5.612,-8.431],[4.677,-9.644],[4.339,-10.018]]
 for(let i=1;i<curves.length;i++){
  const [R,d]=curves[i-1],[A,z]=curves[i],n=round(PI*R/(i>3?1.12:1.271))
  const dim=1.11-i*.096
  for(let j=0;j<n;j++){
   const a=j*PI/n,b=(j+1)*PI/n
   const inset=i===1?0:.194
   const k=point(a,R+inset,d),l=point(b,R+inset,d)
   if(inset)B.poly([k,l,point(b,R,d),point(a,R,d)],dark[i%3],4,null,.81)
   const tint=[0xe8aa80,0xf8b58b,0xf6c391,0xfbc28e,0xfcb986][(r()*5)|0]
   parquet(wood,(r()*12)|0).face([k,l,point(b,A,z),point(a,A,z)],tint,dim*(.85+.27*r()))
  }
 }
 for(let j=0;j<15;j++){
  const a=j*PI/15,b=(j+1)*PI/15
  parquet(wood,j%12).face([point(a,4.383,-10.018),point(b,4.383,-10.018),point(b,0,-10.018),point(a,0,-10.018)],0xce8b68,.412)
 }
}
function rear(B,f,S){
 const p=(t,r,y)=>f.p(r*cos(t),y,-1.068*r*sin(t))
 for(let i=0;i<40;i++){
  const a=i*PI/40,b=(i+1)*PI/40,t=(a+b)/2
  for(const [r,y,k,c,tex] of [[16.445,-1.64,2.356,granite,5],[16.525,2.356,2.486,shadow,0],[16.609,2.486,2.986,stone,4]]){
   B.poly([p(a,r,y),p(a,r,k),p(b,r,k),p(b,r,y)],c,tex,[0,0,0,(k-y)*.55,.583,(k-y)*.55,.583,0])
  }
  B.poly([p(a,16.584,2.986),p(b,16.584,2.986),p(b,9.8,h),p(a,9.8,h)],0x796d64,4)
  if(i%4===1){
   const q=S.F(14.568*cos(t),-15.666*sin(t),-sin(t),-cos(t),base)
   q.block(0,2.894,0,2.191,.194,1.622,alloy)
   const top=q.p(0,3.485,0)
   const verts=[[-1,-.75],[-1,.75],[1,.75],[1,-.75]].map(([x,z])=>q.p(x,3.089,z))
   for(let k=0;k<4;k++)B.poly([verts[k],verts[(k+1)%4],top],k%2===0?0xbcb5a4:0x959080)
  }
  if([5,10,19,25,34].includes(i)){
   const q=S.F(16.465*cos(t),-17.612*sin(t),-sin(t),-cos(t),base)
   q.block(0,-.888,0,1.671,3.083,.165,shadow)
   for(const d of [-1,1]){
    q.block(d*.369,-.79,.099,.72,2.807,.125,0x52514f)
    q.block(d*.088,.584,.186,.032,.33,.046,0x9e8f73)
   }
   q.block(0,2.287,.055,.472,.119,.217,alloy)
   q.block(0,2.291,.162,.404,.086,.021,0xffdfa7,16)
  }
 }
}
function flood(f,x,z,w){
 f.block(x,3.041,z,w,.155,1.337,0x373435)
 for(const s of [-1,1]){
  f.block(x+s*(w*.5-.037),3.16,z,.067,2.634,1.219,alloy)
  f.block(x+s*(w*.5-.125),3.366,z,.136,2.117,1.254,glass)
  f.block(x+s*.057,3.117,z,.062,2.823,1.273,0x313436)
 }
 f.block(x,5.756,z,w+.084,.101,1.329,alloy)
 f.block(x,5.893,z,.387,.179,.727,alloy)
 for(let j=0;j<26;j++)f.block(x,3.282+j*.085,z,w-.145,.042,1.267,j%5?alloy:0x7c7971)
}
function stage(scene,B,f,S,art){
 const {block}=f
 block(0,-1.33,-4.9,23.84,h+1.33,10.311,shadow,4)
 for(let i=0;i<142;i++){
  const x=(i-70.5)*.151
  block(x,h,-4.844,.15,.018,10.012,[0x8f6538,0x815434,0xa07043,0x805031][(i*7+Math.floor(i/16))%4])
 }
 for(let i=0;i<6;i++){
  const w=15.7-i*1.336
  block(0,h+.021,-6.932-i*.567,w, .137*(i+1),.584,0x714a32,4)
  block(0,h+.151+i*.137,-6.64-i*.567,w,.019,.038,brass)
 }
 for(const s of [-1,1]){
  block(s*14.288,-1.32,-1.562,4.632,4.372,3.981,stone,5)
  flood(f,s*15.002,-.611,1.479)
  block(s*12.841,3.047,-.345,1.141,.723,.833,shadow)
  block(s*12.841,3.683,-.296,1.245,.107,1.031,alloy)
  lamp(scene,f.p(s*11.85,4.223,1.143),.56,0xffc175,base)
 }
 for(let i=0;i<14;i++){
  const x=(i-6.5)*1.324
  block(x,h+.023,.032,1.12,.026,.211,black)
  for(let j=-2;j<=2;j++)f.lathe(x+.207*j,.032,[[.087,h+.047],[.071,h+.067],[.014,h+.089]],0xffe291,8,16)
  if(i%4===1)lamp(scene,f.p(x,h+.163,.164),.247,0xffbd72,base+h)
 }
}

const names=['PUCCINI','SULLIVAN','STRAUSS','SCHUMANN','LOEFFLER','MACDOWELL','FOSTER','DEBUSSY','BEACH','HERBERT','GLUCK','CHOPIN','RAVEL','WAGNER','WEBER','RIMSKY-KORSAKOV','VERDI','HAYDN','MONTEVERDI','DVORAK','LISZT','BEETHOVEN',
 'BACH','PALESTRINA','MUSSORGSKY','FOOTE','HANDEL','MENDELSSOHN','GRIEG','GERSHWIN','MOZART','TCHAIKOVSKY','BIZET','CHADWICK','WILLIAMS','BRAHMS','FRANCK','SAINT-SAËNS','ROSSINI','SCHUBERT','BERLIOZ','OFFENBACH','GOUNOD']
function face(f,art){
 // A stepped pink-granite apron with cast bronze names and a curved lift.
 const {block}=f
 block(0,-1.301,.261,24,3.905,.787,granite,4)
 block(0,2.594,.398,18.554,.132,.604,granite,4)
 block(0,2.724,.455,17.921,.053,.615,0xb09775)
 for(let i=0;i<3;i++)for(const side of [-1,1]){
  block(14.935*side,-1.036,.821+.772*i,15.96-i*3.525,1.361-i*.127,1.632,stone,4)
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   block(s*(16.891+j*.972),-1,.399,.99,2.393-j*.292,1.168,granite,4)
   block(s*(16.891+j*.972),1.39-j*.292,.399,1.006,.057,1.209,edge,4)
  }
  for(const [x,w,d,H] of [[14.205,4.597,1.269,2.981],[9.542,4.716,2.349,2.568],[2.508,4.959,4.762,1.908]]){
   block(s*x,-1.174,(d+.133)*.5,w,H+1.174,d-.133,granite,5)
   block(s*x,H,(d+.133)*.5,w+.03,.126,d-.097,stone,4)
   block(s*x,.203,d+.022,w,.211,.082,0xaf9480,4)
   if(x<4){
    for(let j=0;j<4;j++){
     const Z=d-.376-j*.859
     block(s*x,H+j*.163,(Z+.129)*.5,w-.036,.251,Z-.096,stone,4)
    }
   }
  }
  for(let i=0;i<17;i++){
   const z=.842+i*.283,y=2.654-i*.17
   block(6.084*s,-.921,z,2.148,y+.921,.302,granite,4)
   block(6.084*s,y-.047,z+.008,2.181,.057,.318,stone)
  }
 }
 const brassName=(s,x,y,d,w)=>{
  art.plate(s,188,37,(c,W,H)=>{
   ink(c,s,W/2+1.6,20,32,W-6,'#55351c','600 32px Georgia')
   ink(c,s,W/2,18.3,32,W-6,'#cf9446','600 32px Georgia')
   ink(c,s,W/2-.57,17.5,32,W-6,'#e3bd7d','600 32px Georgia')
  })(f,x,y,d,w,.272,0xffffff,1.122)
 }
 for(let k=0;k<names.length;k++){
  const s=k<22?-1:1,t=k<22?21-k:k-22
  const row=t<7?0:t<14?1:t<21?2:3
  const q=t-row*7
  const [x,d,w]=[[1.236,4.771,2.334],[3.722,4.771,2.295],[7.962,2.356,1.401],[9.548,2.356,1.435],[11.092,2.356,1.422],[13.094,1.278,2.126],[15.316,1.278,2.049]][q]
  if(row<3)brassName(names[k],s*x,1.488-.411*row,d,w)
  else brassName(names[k],s*14.15,2.158,1.279,2.346)
 }
}
// Fibrous flag fabric with the hoist held straight and a curved fly.
export function banner(B,f,x,z,H,scale=1){
 const w=2.485*scale,h=1.31*scale
 f.lathe(x,z,[[.155,0],[.152,.186],[.103,.213],[.079,1.62],[.046,H],[.061,H+.167]],0xb9b5aa,10)
 f.lathe(x,z,[[.031,H+.15],[.095,H+.237],[.076,H+.302],[.014,H+.347]],brass,9)
 function v(u,t){
  return [x+u*w,H-.15-h*t-.24*u+.126*u*sin(7*u+.786*t),z+u*.255*sin(9*u+1.32*t)]
 }
 for(let j=0;j<13;j++)for(let i=0;i<20;i++){
  const a=i/20,b=(i+1)/20,c=j/13,d=(j+1)/13
  B.poly([v(a,c),v(b,c),v(b,d),v(a,d)].map(q=>f.p(...q)),j<7&&i<8?0x213250:j%2?0xfff3db:0xbb2b31)
 }
 for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
  const [a,b,c]=v(.029+i*.066+j%2*.033,.048+j*.055)
  f.block(a,b,c,.031,.027,.058,0xffedcf)
 }
}
export function hatchShell(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),S=site(B,g,...origin,angle),f=S.F(0,0,1,0,base)
 const art=panelAtlas(1024,{lit:true}),wood=panelAtlas(1024,{lit:true})
 S.clear((x,z)=>abs(x)<24&&z> -19.9&&z<23.2||hypot(x,(z-60)*.783)<34)
 const piazza=[]
 for(let j=0;j<=36;j++)piazza.push([24.09*cos(j*PI/36),-24.09*sin(j*PI/36)])
 S.surface([...piazza,[-24.09,8.812],[24.09,8.812]],0xb2aaa0,5,.023,4.7)
 canopy(scene,B,f,wood);rear(B,f,S);stage(scene,B,f,S,art);face(f,art)
 for(const s of [-1,1]){
  banner(B,S.ground(19.411*s,.096),0,0,10.575,1.026)
  S.post(19.411*s,.096,.134)
  // Granite wing benches on the edge of the semicircular forecourt.
  for(let j=0;j<13;j++){
   const t=(j+.5)*.112,x=20.531*s*cos(t),z=-20.531*sin(t)
   const q=S.ground(x,z,sin(t),s*cos(t))
   q.block(0,-.249,0,2.323,.591,2.393,0x99938c,4)
   q.block(0,.345,0,2.311,.186,2.456,stone,4)
   q.block(0,.531,-.584*s,2.296,.178,1.212,stone,4)
  }
 }
 group.add(B.mesh('Hatch Shell · terrazzo dome, towers, stage and granite terraces'))
 art.finish(group,'Hatch Shell · bronze lettering')
 for(const m of wood.finish(group,'Hatch Shell · matched wood reflector panels')){
  m.material.onBeforeCompile=s=>{
   s.uniforms.shellNight=nightMix
   s.fragmentShader='uniform float shellNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.96,.72,.56)*(.113+shellNight*.782);
    #include <opaque_fragment>`)
  }
 }
 areaDetail(scene,'Edward A. Hatch Memorial Shell',...origin,1073,group)
}
