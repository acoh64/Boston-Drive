import * as T from 'three'
import {batch} from './architectural.js'
import {sculpture,bronze} from './forms.js'
import {areaDetail,site,shrub} from './publicWorks.js'
import {panelAtlas,ink} from './panels.js'
import {jets} from './spray.js'
import {courser} from './courser.js'
import {bronzeFigure} from './common.js'
import {fountains} from './gardenSurvey.js'

const {sin,cos,PI}=Math
const patina=0x4a493a,coat=0x37372f,black=0x252421,brown=0x5b4939
const granite=0xaea8a1,edge=0xc3beb5,slate=0x858681
const a=1.2218,c=cos(a),s=sin(a)
function pedestal(B,f){
 // Carved stone in courses. The corner chamfers continue through the
 // stepped base, engaged columns and rolled cap.
 const ring=(y,w,l,d)=>[[-w+d,l],[w-d,l],[w,l-d],[w,-l+d],[w-d,-l],[-w+d,-l],[-w,-l+d],[-w,l-d]].map(([x,z])=>f.p(x,y,z))
 let prev
 for(const [y,w,l,d,color=granite] of [
  [-.37,1.966,3.114,.673],[.195,1.966,3.114,.673],[.195,1.777,2.937,.652,edge],
  [.377,1.777,2.937,.652],[.429,1.684,2.84,.624],[.571,1.684,2.84,.624],
  [.608,1.481,2.673,.607,edge],[1.283,1.481,2.673,.607],[1.379,1.353,2.556,.596],
  [1.514,1.307,2.508,.558],[1.61,1.307,2.508,.558],[1.64,1.268,2.466,.558,slate],
  [1.819,1.268,2.466,.558],[1.877,1.183,2.374,.52],[3.363,1.183,2.374,.52],[3.393,1.27,2.468,.559],
  [3.446,1.3,2.5,.549],[3.621,1.31,2.501,.549],[3.818,1.327,2.508,.549],[3.991,1.406,2.594,.585],
  [4.018,1.481,2.699,.597,slate],[4.164,1.481,2.699,.597],[4.232,1.367,2.566,.559,edge],
  [4.288,1.262,2.471,.538,slate],[4.606,1.262,2.471,.538],[4.683,1.209,2.416,.521,edge],
  [4.696,1.069,2.391,.52,slate],[4.834,1.069,2.391,.52,black],[4.891,1.01,2.354,.514,coat],[4.891,0,0,0,patina]
 ]){
  const next=ring(y,w,l,d)
  if(prev)for(let j=0;j<8;j++){
   const k=(j+1)%8
   B.poly([prev[j],prev[k],next[k],next[j]],color,4)
  }
  prev=next
 }
 for(const i of [-1,1])for(const j of [-1,1]){
  f.block(i*1.206,1.731,1.532*j,.209,1.749,.366,granite,4)
  for(const y of [1.517,3.288])for(let k=0;k<3;k++)f.block(i*1.22,y+k*.112,1.542*j,.233+.026*k,.101,.47+.061*k,k%2?granite:edge,4)
 }
}
function equestrian(scene,B,S,G,art){
 const x=333.4,z=16.9,f=S.ground(x,z,c,s)
 pedestal(B,f)
 for(const i of [-1,1]){
  const [X,Y,Z]=f.p(1.184*i,2.4,0)
  const face=B.frame(X,Z,s*i,-c*i,Y)
  art.plate('stone inscription',364,62,ctx=>ink(ctx,'W A S H I N G T O N',182,31,24,337,'#575752','23px Georgia'))(face,0,.113,.009,2.328,.343)
  for(const z0 of [-2.14,-.773,.79,2.142])S.post(x+i*c*.78-z0*s,z+i*s*.78+z0*c,1.126)
  for(const k of [-1,1]){
   const u=i*3.417,v=k*4.48,F=S.ground(x+c*u-s*v,z+s*u+c*v,c,s)
   F.block(0,0,0,.624,.237,.479,0x666455)
   F.beam([0,.184,0],[-i*.179,.296,-k*.176],.142,0x343434,10)
   F.lathe(0,0,[[.139,.231],[.081,.269],[0,.274]],0xffebc4,12,16)
   S.light(scene,x+c*u-s*v,z+s*u+c*v,.398,0xffd09c,.78)
  }
 }
 // Fixed bronze silhouette above the inscribed plinth.
 const k=2.082
 const F={p:(u,y,v)=>f.p(u*k,4.904+y*k,.151+v*k),beam:(u,v,r,col,l)=>f.beam(
  [u[0]*k,4.904+u[1]*k,.151+u[2]*k],[v[0]*k,4.904+v[1]*k,.151+v[2]*k],r*k,col,l)}
 courser(G,F,true)
 const {oval,loft}=sculpture(G,F)
 loft('y',[[0,1.639,-.232,.203,.211],[0,1.868,-.221,.197,.21],[0,1.996,-.241,.164,.126],
  [0,2.344,-.231,.261,.168],[0,2.488,-.269,.281,.151],[0,2.528,-.258,.123,.112]],coat,17)
 loft('y',[[0,2.403,-.254,.114,.097],[0,2.601,-.293,.089,.091],
  [0,2.634,-.251,.086,.105],[0,2.719,-.261,.117,.132],[0,2.821,-.279,.123,.138],[0,2.936,-.273,.053,.091]],brown,14)
 loft('y',[[0,2.834,-.282,.167,.215],[0,2.863,-.287,.241,.251],[0,2.964,-.274,.193,.236],[0,3.034,-.293,.128,.134],[0,3.046,-.284,0]],coat,12)
 for(const i of [-1,1]){
  loft('y',[[i*.419,1.127,.102,.082,.123],[i*.413,1.193,.059,.075,.094],[i*.39,1.353,.041,.088,.11],
   [i*.348,1.623,.014,.109,.119],[i*.261,1.746,-.044,.12,.176,patina],[i*.183,1.82,-.217,.111,.187,patina]],black,12)
  oval(i*.411,1.104,.129,.071,.061,.134,black)
  F.beam([i*.467,1.052,.117],[i*.465,1.72,-.113],.017,patina)
  F.beam([i*.461,1.039,.109],[i*.293,1.039,.109],.019,patina)
  for(let j=0;j<6;j++){
   const x=i*(.062+j*.044)
   F.beam([x,1.991,-.221],[x*1.16,1.619,-.566+j*.019],.079,coat,8)
  }
  oval(i*.212,2.448,-.262,.106,.086,.151,brown)
  const X=i*.27,Y=i<0?1.904:1.941,Z=i<0?.168:-.387
  const elbow=[i*.291,2.111,i<0?-.177:-.331],wrist=[X,Y,Z]
  F.beam([i*.219,2.444,-.234],elbow,.088,patina,9)
  oval(...elbow,.089,.091,.082,patina)
  F.beam(elbow,wrist,.068,coat,9);oval(...wrist,.067,.092,.059,brown)
  if(i<0)F.beam(wrist,[-.152,1.782,-.054],.018,black)
  else F.beam(wrist,[.358,1.27,-1.126],.018,brown,7)
 }
 for(let j=0;j<5;j++)oval(.05,2.044+j*.074,-.119+j*.009,.018,.021,.027,brown)
}

function pool(B,S,i,r,level){
 const p=fountains[i]
 const x=p.reduce((t,q)=>t+q[0],0)/p.length,z=p.reduce((t,q)=>t+q[1],0)/p.length
 const y=S.Y(x,z)+level
 const f=S.F(x,z,c,s,y)
 if(i===1||i===2){
  f.lathe(0,0,[[6.144,-.384],[6.144,-.069],[4.413,-.021],[4.227,.041],[4.043,.024],[3.993,-.146]],edge,68,4)
  f.lathe(0,0,[[4.003,-.057],[0,-.057]],0x699598,52)
  for(let j=0;j<14;j++){
   const h=j*PI/7
   f.beam([6.161*cos(h),-.066,6.161*sin(h)],[4.539*cos(h),-.021,4.539*sin(h)],.009,slate,5)
  }
 }else{
  const i=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])
  for(const tri of i)B.poly(tri.map(j=>[p[j][0],y-.083,p[j][1]]),0x58868a)
  for(let j=0;j<p.length;j++){
   const [X,Z]=p[j],[u,v]=p[(j+1)%p.length],d=Math.hypot(u-X,v-Z)
   S.F((X+u)/2,(Z+v)/2,(u-X)/d,(v-Z)/d,y).block(0,-.967,0,d+.134,.996,.291,granite,4)
  }
 }
 S.post(x,z,1.436)
 for(let j=0;j<18;j++){
  const u=cos(j*PI/9),v=sin(j*PI/9)
  S.post(x+u*r*.782,z+v*r*.782,.66+.09*r)
  if(r>3)S.post(x+u*1.944,z+v*1.944,.774)
 }
 return {x,z,y,f}
}
function apron(B,S,G,plumes){
 for(const i of [1,2,4,5]){
  const small=i<=2
  const {x,z,y,f}=pool(B,S,i,small?4.314:3.279,small?.169:.327)
  if(small){
   f.lathe(0,0,[[.672,-.09],[.672,.236],[.514,.238],[.509,.274],[0,.274]],granite,23,4)
   bronzeFigure(G,f,.294,i===1?3:2,.554)
   if(i===1){
    const b=sculpture(G,f)
    b.oval(.407,1.256,.112,.09,.046,.063,brown)
    b.oval(.471,1.302,.121,.048,.043,.041,patina)
    f.beam([.495,1.304,.133],[.567,1.289,.132],.014,brown)
   }
  }else{
   f.block(0,-.172,0,1.181,.541,1.238,granite,4)
   for(let j of [-1,1]){
    const u=a+j*.572
    const h=S.F(x+.204*j*c,z+.204*j*s,cos(u),sin(u),y+.363)
    bronzeFigure(G,h,0,j<0?3:2,i===4?.54:.617)
    if(i===5){
     for(let k=0;k<6;k++){
      const u=-.757-.109*k
      h.beam([j*.147,.919,-.044],[j*.491,.714+.073*k,u*.651],.083,patina,8)
     }
    }
   }
  }
  for(let j=0;j<7;j++){
   const h=j*2*PI/7
   plumes.push([x+cos(h)*.652,y,z+sin(h)*.652,small?.272:.753,.078,43,cos(h)*.913,sin(h)*.913])
  }
 }
 for(let j of [-1,1])for(let k of [18.4,38.56]){
  const x=333.4-k*s+j*c*15,z=16.9+k*c+j*s*15
  shrub(B,S.ground(x,z),0,0,0,3.22,3.187,0x48662f,k+j,14)
  S.post(x,z,1.167)
 }
 const seal=S.ground(292.3,31.8)
 seal.lathe(0,0,[[1.731,-.219],[1.717,.065],[1.56,.065,brown],[1.38,.077,0xaa8153],[0,.079,brown]],slate,50)
}
function ether(B,S,art,plumes){
 const red=0x975e50
 const {x,z,y,f}=pool(B,S,3,3.232,.403)
 function tower(Y,w,h,tone=granite){
  f.block(0,Y,0,w,h,w,tone,4)
 }
 tower(-.246,3.415,.493)
 tower(.216,3.022,.269)
 tower(.486,2.741,.556)
 tower(1.038,3.056,.132,edge)
 tower(1.16,2.467,1.807,slate)
 for(let i=0;i<4;i++){
  const h=a+i*PI*.5,C=cos(h),D=sin(h)
  const face=S.F(x-D*1.246,z+C*1.246,C,D,y)
  const {block,lathe,beam}=face
  block(0,1.334,.001,1.853,1.187,.05,granite,4)
  for(const j of [-1,1]){
   lathe(j*1.116,0,[[.196,1.146],[.188,1.294],[.126,1.373],[.122,2.232],[.193,2.312],[.198,2.38]],red,11,4)
   for(let n=0;n<8;n++){
    const pt=k=>[j*.981*cos(k*PI/16),2.362+.924*sin(k*PI/16),.049]
    beam(pt(n),pt(n+1),.117,granite,7)
   }
  }
  const bust=sculpture(B,face)
  bust.oval(0,.689,.142,.236,.289,.192,0x59543d)
  bust.oval(0,.659,.312,.126,.136,.172,patina)
  for(let t of [-1,1])bust.oval(t*.155,.847,.177,.077,.107,.093,brown)
  const xyz=face.p(0,.599,.452)
  plumes.push([...xyz,.196,.162,99,-.956*D,.956*C])
  art.plate('Ether inscription',285,136,(c,w)=>{
   for(const [j,t] of ['IN GRATITUDE','FOR THE RELIEF','OF HUMAN SUFFERING','MDCCCXLVI'].entries()){
    ink(c,t,w/2,21+31*j,16,242,'#524e4a','16px Georgia')
   }
  })(face,0,1.489,.032,1.591,.821)
 }
 tower(2.961,2.347,.198)
 tower(3.142,2.481,.151,edge)
 tower(3.289,2.179,.213)
 tower(3.491,1.817,.216)
 tower(3.696,1.477,.137,edge)
 for(const u of [-1,1])for(const v of [-1,1]){
  f.lathe(u*.314,v*.314,[[.361,3.799],[.338,3.997],[.277,4.084],[.246,6.472],[.347,6.685],[.371,6.743]],red,12,4)
 }
 tower(6.694,1.558,.192)
 tower(6.862,1.811,.152,edge)
 tower(7.008,1.53,.332)
 const stone={poly:p=>B.poly(p,0xc4beb2,4)}
 const F={...f,lathe:(x,z,p,col,l)=>f.lathe(x,z,p,0xb6afa4,l,4),beam:(a,b,r,color,l)=>f.beam(a,b,r,0xc0bcb4,l)}
 bronzeFigure(stone,F,7.296,0,.892)
 const fig=sculpture(B,f)
 fig.oval(.04,7.714,.371,.613,.215,.208,edge)
 fig.oval(-.548,7.908,.371,.183,.194,.221,edge)
 for(const j of [-1,1])f.beam([.455,7.795,.367+j*.107],[.653,7.212,.389+j*.126],.093,edge)
}
function beaconCorner(B,S,G,plumes){
 const {x,z,y}=pool(B,S,0,1.397,.284)
 const f=S.F(x-1.779*s,z+1.779*c,-c,-s,y)
 f.block(0,-.431,0,4.574,.733,1.329,granite,4)
 f.block(0,.275,0,2.873,.991,.866,granite,4)
 f.block(0,1.25,0,3.104,.239,1.124,edge,4)
 bronzeFigure(G,f,1.472,3,1.194)
 for(let i of [-1,1]){
  for(let k=0;k<8;k++)f.beam([i*.284,3.182,-.086],[i*(1.123+.041*k),2.742+k*.169,-.498],.144,patina,9)
  f.lathe(i*1.798,0,[[.264,.263],[.283,.576],[.174,.612],[.361,.821],[.263,1.189],[.295,1.329],[0,1.358]],patina,16)
 }
 plumes.push([x,y,z,.757,.543,151])
}
export function gardenMall(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),S=site(B,g,0,0),art=panelAtlas(512,{lit:true})
 const cast=bronze('Figures on the mall',group),G=cast.B
 const sprays=[]
 equestrian(scene,B,S,G,art)
 apron(B,S,G,sprays)
 ether(B,S,art,sprays)
 beaconCorner(B,S,G,sprays)
 const lamp=S.ground(387.7,-43.6)
 lamp.lathe(0,0,[[.314,-.129],[.331,.338],[.201,.425],[.187,1.271],[.341,1.379],[.355,1.488],[.256,1.511],[.261,1.908],[.536,1.902],[.139,2.19],[.086,2.386],[0,2.47]],granite,8,4)
 S.post(387.7,-43.6,.398)
 cast.finish()
 art.finish(group,'Granite inscriptions')
 group.add(B.mesh('Garden monuments'))
 jets(group,sprays,662)
 areaDetail(scene,'Arlington Mall',357,-12,441,group)
}
