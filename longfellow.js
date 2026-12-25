import * as T from 'three'
import {batch} from './architectural.js'
import {sculpture} from './forms.js'
import {lamp,granite,lintel,iron,brass,green} from './spans.js'
import {nightMix} from './nightState.js'

const {abs,min,max,PI,sin,cos}=Math
const stone=0xb7afa6,soot=0x867f77,bead=0xd6c7b2
export const longPiers=[-351,-311.07,-269.48,-228.4,-184.3,-131.19,-70.82,2.66,63.01,115.05,159.9,201.33,241.51,283.61]
const piers=longPiers
const anchor=[-70.82,2.66]
function lampPost({B,scene,frame,b,y},d,s,street=false){
 const base=street?b.edges(d,s)[1]+2.46:b.edges(d,s)[0]-.133
 const g=frame(d,s*base,s)
 const z=street?-3.99:3.624,v=street?7.94:9.78
 g.lathe(0,0,[[.181,.15],[.178,.69],[.141,.8],[.147,1.28],[.11,1.4],[.084,1.62],[.061,v+1.512],[.103,v+1.57],[.042,v+1.728],[0,v+1.79]],iron,8)
 g.beam([0,v+.633,0],[0,v+.32,z],.057,iron,6)
 g.beam([0,v+1.381,0],[0,v+.315,.931*z],.018,iron,4)
 for(const k of [-1,1]){
  const w=street?-1:1
  for(let j=0;j<7;j++){
   const point=a=>[0,v+.42+(k>0?.9:.84)*k*(1-sin(a)),w*1.15*(1-cos(a))]
   g.beam(point(j*PI/14),point((j+1)*PI/14),.021,iron,4)
  }
 }
 g.lathe(0,z,[[0,v-.486],[.146,v-.403,0xfff1ce,16],[.169,v-.2,0xffdda7,16],[.244,v-.198],[.233,v-.097],[.149,v-.028],[.107,v+.19],[.054,v+.28],[.04,v+.534],[0,v+.575]],iron,10)
 lamp(scene,g.p(0,v-.291,z),1.21,0xffdab0,y(d,s*base))
}
function lantern({scene},f,x,z,top=4.28,stem=true){
 const c=0x66512e
 if(stem){
  f.lathe(x,z,[[.175,.013],[.152,.26],[.139,.33],[.11,.879],[.113,1.063],[.076,1.2],[.05,top-.494],[.083,top-.429],[.043,top-.361]],brass,8)
  f.block(x,top-.36,z,.374,.058,.374,c)
  f.block(x,top+.284,z,.51,.065,.51,c)
  f.lathe(x,z,[[.279,top+.306],[.093,top+.442],[.053,top+.51],[0,top+.583]],c,6)
  for(const a of [-1,1])for(const b of [-1,1]){
   f.beam([x+.152*a,top-.35,z+.151*b],[x+.197*a,top+.286,z+.194*b],.025,c,4)
  }
  f.block(x,top-.302,z,.29,.58,.29,0xffeec8,16)
 }else{
  f.lathe(x,z,[[.047,top-.222],[.157,top-.142,0xffdda4,16],[.187,top+.019,0xffefc4,16],[.168,top+.113,0xffefca,16],[.199,top+.106],[.119,top+.206],[.063,top+.256],[0,top+.311]],iron,8)
  f.block(x,top-.046,z,.401,.028,.366,iron)
  f.block(x,top-.172,z,.041,.302,.353,iron)
  f.beam([x,top-.224,z],[x,top-.482,z-.321],.052,iron)
  f.beam([x,top-.482,z-.321],[x,top-.482,z-.879],.064,iron)
 }
 lamp(scene,f.p(x,top,z),.743,0xffdab0,f.p(0,0,0)[1])
}
function tower(kit,d,s){
 const {B,b,scene,frame,f,y}=kit
 const z=s*(s>0?19.93:20.24),base=y(d,z)
 const t=frame(d,z,s)
 // Clipped corners, stone belt courses, ashlar shaft and recessed
 // lantern. Keep the fins and crown in silhouette from both banks.
 const oct=[
  [3.09,-.51],[3.11,.512],[2.995,.69],[2.835,3.241],[2.93,3.28],[2.965,3.422],
  [2.81,3.563],[2.66,11.638],[2.742,11.686],[2.783,11.805],[2.936,11.85],
  [3.008,12.073],[2.704,12.174],[2.698,12.39],[2.54,12.41],[2.504,14.67],
  [2.629,14.71],[2.623,14.824],[2.733,14.861],[2.738,15.021],[2.409,15.119]
 ]
 t.lathe(0,0,[[2.372,15.04],[2.385,15.21],[2.311,15.419],[2.148,15.792],[1.886,16.21],[1.558,16.57],[.977,16.89],[.55,17.047],[.576,17.12],[.407,17.245],[.4,17.41],[.268,17.557],[.308,17.681],[.168,17.79],[0,17.927]],stone,24,2)
 for(let j=0;j<8;j++){
  const a=j*PI/4,h=cos(a),k=sin(a),odd=j%2
  const g=B.frame(...b.point(d,z),h*b.u+k*b.v,h*b.v-k*b.u,base)
  const cut=([r,v],q)=>g.p(r*(odd?.370524:.476)*q,v,odd?r*1.0437:r)
  for(let i=1;i<oct.length;i++){
   const m=oct[i-1],M=oct[i]
   const points=[cut(m,-1),cut(m,1),cut(M,1),cut(M,-1)]
   B.poly(points,i===7?(odd?0xb2aaa4:0xbfb8b2):stone,2,[0,m[1]/3,.91,m[1]/3,.91,M[1]/3,0,M[1]/3],i===7?[.81,.81,1,1]:.932)
  }
  const r=odd?2.742:2.573
  for(const e of [-1,1]){
   g.block(e*(odd?.896:1.031),12.224,r,.19,2.402,.211,lintel)
   g.block(e*(odd?.896:1.031),14.372,r,.274,.19,.27,stone)
  }
  if(odd){
   g.block(0,12.9,2.637,1.04,1.173,.143,stone,2)
   g.lathe(0,2.795,[[.104,11.2],[.378,11.44],[.397,11.71],[.455,11.75]],stone,8)
   lantern(kit,g,0,3.61,4.054,false)
   continue
  }
  const window=(v,l,w,H,pale=false)=>{
   const c=pale?lintel:stone
   for(let i=0;i<3;i++){
    const width=w+.318-i*.102,at=l+.044+i*.039
    g.panel(0,v-.163+i*.06,at,width,H+.34-i*.118,i===1?soot:c,2)
   }
   g.panel(0,v,l+.148,w,H,0x221e1e)
   g.block(0,v+.049,l+.152,w-.082,H-.104,.021,0xf5b76f,32)
   for(const q of [-1,1])g.block(q*(w+.137)/2,v-.091,l+.162,.137,H+.18,.127,granite)
   g.block(0,v+H+.079,l+.126,w+.494,.168,.237,lintel)
   g.block(0,v-.138,l+.149,w+.38,.101,.273,lintel)
  }
  window(12.858,2.519,.741,1.19,true)
  const v=j%4===0?10.018:5.204
  g.panel(0,v,2.823-(v-4)*.017,.318,1.267,0x302c29)
  g.block(0,v+.115,2.843-(v-4)*.017,.193,1.063,.01,0xdd9c59,32)
  if(Math.round(h)===-s){
   window(.199,3.054,1.126,2.058)
   g.block(0,.161,3.224,1.146,2.102,.05,0x282729)
   for(let n=-2;n<=2;n++)g.block(n*.193,.195,3.259,.028,2.036,.027,0x766657)
   for(let n=1;n<9;n++)g.block(0,n*.226+.161,3.261,1.085,.029,.031,0x74614a)
  }else window(.967,3.014,.74,1.372)
  g.block(0,2.769,2.921,2.277,.522,.142,granite,4)
  g.block(0,3.263,2.943,2.656,.174,.219,lintel)
 }
 const walk=b.edges(d,s)[1]+2.56
 for(const j of [-1,1]){
  const start=walk-s*z
  t.block(j*5.621,-.19,start*.5, .493,1.36,abs(start)+.21,stone,2)
  t.block(j*5.621,1.17,start*.5,.575,.184,abs(start)+.34,lintel,4)
  t.block(j*3.993,-.019,.241,3.021,1.29,.534,stone,2)
  t.block(j*3.993,1.266,.241,3.018,.176,.687,granite)
  lantern(kit,t,j*5.426,start+.337)
 }
 lamp(scene,f.p(d,base+2.6,z),1.04,0xffe7bd,base)
}

function pier({B,f,b,y},d,big,shore){
 const w=big?8.11:shore?2.47:3.39
 const W=big?26.91:shore?15.36:15.83
 const h=big?y(d)-.57:y(d)-1.31
 const stone=big?0xafa9a1:0x9e9990
 // A tapered breakwater with battered ends and a distinct tide line.
 const shape=(w,W)=>[[-w,W-3.1],[-w*.63,W-.41],[0,W],[w*.63,W-.41],[w,W-3.1],[w,3.1-W],[w*.63,.41-W],[0,-W],[-w*.63,.41-W],[-w,3.1-W]]
 const profile=[[w+.36,W+.21,-.69],[w+.29,W+.13,.28],[w+.21,W+.09,.46],[w,W,.576],[w-.61,W-.53,h-1.25],[w-.53,W-.43,h-.858],[w-.28,W-.14,h-.711],[w-.223,W,h+.188]]
 let prev
 for(const [i,[a,l,v]]of profile.entries()){
  const row=shape(a,l)
  if(prev)for(let j=0;j<row.length;j++){
   const k=(j+1)%row.length,[p,q]=prev[j],[P,Q]=prev[k],[r,s]=row[j],[R,S]=row[k],t=profile[i-1][2]
   const u=Math.hypot(p-P,q-Q)/4
   B.poly([f.p(d+p,t,q),f.p(d+P,t,Q),f.p(d+R,v,S),f.p(d+r,v,s)],i<2?0x696057:i===6?granite:stone,2,[0,0,u,0,u,(v-t)/4,0,(v-t)/4],i===4?[.64,.64,.942,.942]:1)
  }
  prev=row
 }
 for(let j=0;j<prev.length;j++){
  const k=(j+1)%prev.length
  B.poly([f.p(d+prev[j][0],h+.188,prev[j][1]),f.p(d+prev[k][0],h+.188,prev[k][1]),f.p(d,h+.188,0)],granite,4)
 }
 if(!big)return
 for(const s of [-1,1]){
  const u=B.frame(...b.point(d,s*(W-.586)),s*b.u,s*b.v,0)
  f.block(d,h-.089,s*19.754,14.331,.774,8.917,stone,4)
  u.block(0,h-.121,-3.05,9.219,1.316,.547,stone,2)
  u.block(0,h+1.153,-3.05,9.446,.186,.646,lintel)
  for(const e of [-1,1]){
   u.block(e*4.632,h-2.496,-3.247,.906,3.842,1.067,granite,2)
   u.block(e*4.632,h+1.346,-3.247,1.032,.152,1.261,lintel)
   u.lathe(e*4.632,-3.247,[[.342,h+1.49],[.348,h+1.566],[.303,h+1.673],[0,h+1.866]],granite,8)
  }
  const {loft,oval}=sculpture(B,u)
  // Carved Viking ship prows flank the round city seal.
  const rock=0xbfbab4
  oval(0,6.952,.199,1.874,1.835,.524,soot,20)
  oval(0,6.952,.359,1.706,1.705,.524,rock,20)
  oval(0,6.952,.503,1.52,1.51,.463,0x776f64,20)
  for(let i=0;i<24;i++)oval(1.535*sin(i*PI/12),6.952+1.535*cos(i*PI/12),.769,.064,.061,.079,bead,6,4)
  for(let i=-3;i<=3;i++){
   const v=.57+1.16*abs(cos(i*1.284))
   u.block(i*.262,6.174,.943,.211,v,.126,granite)
  }
  for(const j of [-1,1]){
   loft('y',[[1.33*j,2.671,.423,.618,.38],[1.67*j,3.19,.961,.911,.687],[2.12*j,4.15,.936,.832,.624],[2.26*j,5.04,.62,.429,.496],[2.41*j,7.562,.334,.207,.424],[2.372*j,8.762,.37,.205,.31]],rock,8)
   oval(2.269*j,8.642,.631,.386,.553,.552,stone,9)
   oval(2.071*j,8.831,1.013,.392,.177,.318,granite,8)
   for(let i=0;i<3;i++)u.beam([.15*j,3.9+i*.41,.645],[2.292*j,4.32+i*.454,1.12],.115,rock)
   for(let i=0;i<5;i++)oval(j*(.346+i*.496),4.231+.066*i,1.246,.324,.329,.206,rock,9)
  }
 }
}
function arch({B,b,f,y,run},a,c,big,start,end,light){
 const l=a+(start?7.49:2.624),r=c-(end?7.49:2.624),length=r-l
 const n=big?28:16
 const m=(a+c)/2
 const land=a< -308||c>200
 const v=land?min(y(l),y(r))-.817:big?7.961:y(m)-2.057
 const depth=land?.594:big?1.222:.875
 const curve=t=>land?y(l+length*t)-.649-depth:v-(v-.706)*(2*t-1)**2
 for(const z of [-13.49,-7.67,-1.84,3.94,9.58,14.54]){
  const outside=abs(z)>12
  const N=outside?n:8
  for(let i=0;i<N;i++){
   const d=l+length*i/N,D=l+length*(i+1)/N,h=curve(i/N),H=curve((i+1)/N)
   const lower=h-y(d),upper=H-y(D)
   run(d,D,z,z,.483,lower,depth,green,upper)
   if(outside){
    run(d,D,z,z,.602,lower-.015,.103,0x244039,upper-.015)
    run(d,D,z,z,.623,lower+depth-.087,.103,0x30483d,upper+depth-.087)
    if(i%2===0)f.block(d,h+.101,z,.079,depth-.133,.534,0x3d4e45)
    if(big){
     const t=Math.sign(z),Z=z+t*.313
     light.poly([f.p(d,h+.065,Z),f.p(D,H+.065,Z),f.p(D,H+.378,Z),f.p(d,h+.378,Z)],0x009bff)
     B.poly([f.p(d,h+.018,Z),f.p(D,H+.018,Z),f.p(D,H+.086,Z),f.p(d,h+.086,Z)],0xb1c0bf,32)
    }
   }
   const rise=y(d)-.482-h-depth
   if(rise>0){
    f.block(d,h+depth-.044,z,.326,rise+.09,.39,0x38584c)
    if(outside){
     f.block(d,h+depth,z,.108,rise,.541,0x2d4d42)
     f.block(d,y(d)-.657,z,.717,.267,.674,green)
    }
   }
   if(outside)run(d,D,z,z,.753,-.831,.391,green)
   if(big&&Math.abs(i-N/2)<1&&outside){
    f.block(d,9.266,z,.371,.431,.853,0x282e32)
    f.block(d,9.31,z,.322,.327,.917,0x28ca97,16)
   }
  }
 }
 for(let i=0;i<length;i+=3.46){
  const d=l+i
  f.block(d,y(d)-.794,.43,.211,.343,28.421,green)
 }
}
export function longfellow(kit){
 const {scene,b,y,root,B,f,frame}=kit
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,vertexColors:true,side:T.DoubleSide,blending:T.AdditiveBlending})
 const light=batch(T,mat)
 for(let i=0;i<piers.length;i++){
  const t=piers[i],big=anchor.includes(t)
  pier(kit,t,big,i<2||i>10)
  if(big)for(const s of [-1,1])tower(kit,t,s)
  if(i+1<piers.length)arch(kit,t,piers[i+1],i===6,big,anchor.includes(piers[i+1]),light)
 }
 for(let d=-330;d<253;d+=28.61){
  for(const s of [-1,1]){
   if(d<197)lampPost(kit,d,s)
   else lampPost(kit,d,s,true)
   if(d<186&&!anchor.some(p=>abs(p-d)<12)){
    const t=frame(d,s*(b.edges(d,s)[1]+2.61),s)
    lantern(kit,t,0,0,4.167)
   }
  }
 }
 const mesh=light.mesh('Longfellow · blue after dark')
 mesh.castShadow=mesh.receiveShadow=false
 mesh.onBeforeRender=()=>{mat.opacity=nightMix.value*.997}
 root.add(mesh)
}
