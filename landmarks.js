import {makeLocust} from './locust.js'
import {batch} from './architectural.js'
import {beacon} from './beacon.js'
const {cos,sin,PI,hypot,abs}=Math
const cream=0xeae0cd,light=0xf5edda,dark=0x383633,shadow=0x8a8378,bronze=0x424039,glass=0xbecbd0
export function court(B){
 // Building 10, Killian Court. Portico center is the survey datum.
 const yaw=.428296
 const W=B.frame(-1389.628,-606.982,cos(yaw),-sin(yaw))
 const {block,panel,lathe,p}=W
 const belt=(y,h,c,d=.32,w=44.15)=>block(0,y,-1.73+d*.5,w,h,3.46+d,c)
 // Keep the original silhouette. The first and third floors now have
 // uninterrupted sightlines between 3 and 4. Lobby 10 has real windows.
 block(.29,-.1,-36.837,38.12,25,36.006,cream,5)
 block(.29,16.674,-17.691,38.12,8.226,2.31,cream,5)
 block(.27,16.677,-10.67,51.04,8.213,14.31,cream,5)
 block(.27,11.871,-7.994,51.04,4.807,8.957,cream,5)
 block(.27,-.11,-8.023,51.04,1.619,9.029,cream,5)
 for(const s of [-1,1])block(.27+s*19.94,1.43,-8.024,11.161,10.484,9.03,cream,5)
 block(.27,21.45,-3.516,50.87,2.8,.18,cream,5)
 block(.27,24.42,-10.71,51.6,.5,15.04,light)
 const bay=(b,x,z,y,w,h)=>{
  b.panel(x,y,z,w+.28,h+.25,shadow)
  b.panel(x,y+.1,z+.045,w,h,glass,11)
  for(let k=-1;k<=1;k++)b.block(x+k*w*.24,y+.12,z+.083,.073,h-.04,.072,bronze)
  for(let k=1;k<4;k++)b.block(x,y+.1+k*h/4,z+.093,w,.058,.057,bronze)
  b.block(x,y,z+.11,w+.27,.114,.24,light)
 }
 for(let j=-4;j<=4;j++){
  const x=j*4.195
  const passage=abs(j)<=2
  if(passage){
   block(x,10.77,-3.49,3.65,5.3,.24,0xb5a990)
   block(x,.65,-3.551,3.65,.882,.257,shadow)
   for(const s of [-1,1])block(x+s*1.835,1.438,-3.822,.54,9.521,.68,light,5)
  }else block(x,.65,-3.49,3.65,15.42,.24,0xb5a990)
  for(let i=passage?2:0;i<3;i++){
   const y=1.13+i*5.11
   bay(W,x,-3.32,y,2.91,4.02)
  }
 }
 for(let k=0;k<5;k++)block(.32,-.021,1.75-k*.448,47.06,.18+.165*k,.454,0xcfc9bc,4)
 block(.32,0,-1.93,47,.819,3.42,cream,4)
 for(const s of [-1,1]){
  block(s*20.56,.5,-1.79,2.57,16.23,3.58,cream,5)
  block(s*20.56,15.31,-1.71,2.86,.79,3.96,light)
  block(s*20.56,.73,-1.79,2.9,.59,3.94,light)
 }
 // Ionic shafts, bases, torus moldings, capitals and scrolls.
 for(let j=0;j<10;j++){
  const x=(j-4.5)*4.195,z=-.898
  block(x,.72,z,2.18,.28,2.18,cream)
  lathe(x,z,[[1.04,1],[1.04,1.14],[.98,1.21],[.934,1.28],[.964,1.36],[.95,1.44],[.862,1.56],[.823,6.7],[.735,14.93],[.765,15.04],[.845,15.11],[.89,15.18],[.867,15.31],[.987,15.43],[1.01,15.67]],light,32)
  block(x,15.65,z,2.24,.34,2.03,light)
  block(x,15.975,z,2.37,.18,2.164,cream)
  for(const s of [-1,1]){
   const d=x+s*.836
   for(let k=0;k<11;k++){
    const a=k*PI/6,b=(k+1)*PI/6
    W.beam([d+.238*cos(a),15.57+.238*sin(a),.189],[d+.238*cos(b),15.57+.238*sin(b),.189],.066,cream)
   }
   block(d,15.45,.111,.215,.214,.22,light)
  }
 }
 belt(16.13,.35,shadow,.14);belt(16.46,.35,light,.21);belt(16.79,.13,bronze,.08)
 belt(16.92,1.89,cream,.15);panel(0,17.211,.161,39.72,1.37,cream,14)
 belt(18.81,.146,shadow,.24);belt(18.95,.436,light,.34);belt(19.39,.235,cream,.534)
 belt(19.62,1.193,0x575653,-.026)
 for(let j=-5;j<=5;j++)block(j*4.038,19.59,.04,.38,1.32,.45,cream)
 belt(20.806,.38,cream,.11);belt(21.18,.17,light,.26)
 for(let i=0;i<76;i++)block(i*.574-21.55,18.7,.258,.202,.199,.18,light)
 drum(B,W)
 // Parallel paved walks enclose the long central lawn.
 for(const s of [-1,1])for(let j=0;j<44;j++){
  block(s*21.5,-.035,4+j*3.66,3.48,.103,3.63,0xc7bfac,4)
 }
 block(0,-.03,4,48,.1,4.66,0xc7bfac,4)
 // Continue the window spacing into both wings along the courtyard.
 for(const s of [-1,1]){
  block(s*39.26,.01,-3.83,28.3,19.1,2.37,cream,5)
  block(s*39.26,18.78,-3.36,28.6,.516,2.56,light)
  block(s*39.26,15.76,-3.13,28.6,.64,2.31,cream)
  for(let j=0;j<7;j++)for(let k=0;k<3;k++)bay(W,s*(26.98+j*4.01),-2.542,1+k*5.07,2.37,3.99)
  const origin=p(52.18*s,0,s<0?85:0)
  const side=B.frame(origin[0],origin[2],s*sin(yaw),s*cos(yaw))
  side.block(42.5,0,-.6,88,19.01,1.54,cream,5)
  side.block(42.5,16.12,.31,88,.465,1.3,cream)
  side.block(42.5,18.78,.12,88,.514,1.18,light)
  for(let j=0;j<20;j++){
   for(let i=0;i<3;i++)bay(side,1.46+j*4.24,.195,1+i*5.07,2.71,4.11)
   side.block(j*4.24-.59,0,.33,.68,16.18,.66,light)
  }
 }
}
export function drum(B,W){
 const {lathe,p}=W,yaw=.428296
 // Curved drum, corbels, stepped stone courses and the restored skylight.
 const X=.294,Z=-35.756
 const rings=[[19.01,24.2],[19.01,25.31],[19.38,25.32],[19.38,25.69],[18.94,25.91],
  [18.94,32.04],[19.24,32.13],[19.24,32.38],[19.02,32.48],[19.02,33.36],[19.26,33.43],
  [19.26,33.93],[19.67,34.05],[19.67,34.44],[19.82,34.52],[19.82,34.74],[19.04,34.81,0x606059],
  [19.04,35.3],[18.91,35.35],[18.91,35.63],[18.34,35.63,shadow],[18.34,36.36],[17.85,36.36,shadow],
  [17.85,37.04],[17.33,37.04,shadow],[17.33,37.68],[16.91,37.68,shadow],[16.91,38.2]]
 lathe(X,Z,rings,cream,96,5)
 for(let j=0;j<100;j++){
  const a=j*PI*2/100,P=p(X+19.16*sin(a),0,Z+19.16*cos(a))
  B.frame(P[0],P[2],cos(yaw+a),-sin(yaw+a),P[1]).block(0,32.59,0,.42,.78,.369,light)
 }
 const profile=[]
 for(let i=0;i<=24;i++){
  const r=16.92-i*(16.92-5.25)/24
  profile.push([r,22.79+Math.sqrt(22.88**2-r*r)])
 }
 lathe(X,Z,profile,0xe9dcc2,112,5)
 lathe(X,Z,[[5.31,44.9],[5.31,45.44],[5.45,45.48],[5.45,45.67],[5.13,45.7],[.03,45.84,0x889599]],bronze,72)
 for(let i=0;i<16;i++)W.beam([X,45.89,Z],[X+5.18*sin(i*PI/8),45.72,Z+5.18*cos(i*PI/8)],.043,bronze)
}
function landau(B){
 const yaw=.4265835,F=B.frame(-1136.403,-760.51,cos(yaw),-sin(yaw))
 const {block,p,panel}=F
 const concrete=0xd2c4b0,edge=0xe2d4bf,frame=0x302d2a,glaze=0xb6eeec
 // Three elevations on the 30-60-90 survey grid. Pier spacing changes at
 // the hollow southeast end, where only the two outer blades meet.
 function prism(pts,bottom,h,c,t=6){
  const top=pts.map(([a,b])=>p(a,h,b))
  for(let j=0;j<pts.length;j++){
   const [a,b]=pts[j],[x,z]=pts[(j+1)%pts.length],L=hypot(x-a,z-b)
   B.poly([p(a,bottom,b),p(x,bottom,z),p(x,h,z),p(a,h,b)],c,t,[0,0,L/5,0,L/5,(h-bottom)/5,0,(h-bottom)/5])
  }
  for(let i=1;i<top.length-1;i++)B.poly([top[0],top[i],top[i+1]],0x8c8981,4)
 }
 // The entrance apron continues around the sharp end to Ames Street.
 for(let i=0;i<32;i++)for(let j=0;j<(i>21?4:2);j++){
  const x=-37.51+2.407*i,z=1.117+2.236*j
  block(x,-.025,z,2.388,.092,2.212,0xc3beb5,4)
 }
 for(let j=0;j<9;j++)block(15.31-j*4.4,.04,3.93,.081,.81,.081,0x5d5e5d)
 const outline=[[-38.62,-.77],[30.6,-.77],[-38.48,-43.78]]
 prism(outline,19.73,20.47,concrete)
 prism([[-37.8,-.83],[19.93,-.83],[-37.75,-34.97]],0,19.92,0x605c56)
 prism([[-29.27,-8.32],[10.02,-8.2],[-29.29,-31.06]],20.48,22.74,0x99958b)
 for(const a of [-26,-22,-17,-7,4])F.lathe(a,-9.53,[[.327,22.71],[.315,24.45],[.421,24.47],[.421,24.62],[0,24.65]],0xa4a5a4,10)
 function elevation(E,len,n,before,after,taper){
  const {panel,block}=E
  const stride=(len-before-after)/n
  const start=before,stop=len-after
  const H=20.49
  block(before*.5,0,-.5,before,H,1.01,concrete,6)
  if(!taper)block(len-after/2,0,-.5,after,H,1,concrete,6)
  block(len*.5,H-2.68,-.524,len,2.68,1.05,concrete,6)
  for(let j=0;j<5;j++){
   const y=.47+j*3.69
   const span=j<2?stop:len
   const height=j===4?2.59:2.73
   block((span+start)*.5,y-.45,-.56,span-start,.65,1.12,concrete,6)
   block((span+start)*.5,y+.176,-.236,span-start,.107,.499,frame)
   for(let i=0;i<n;i++){
    const x=start+i*stride
    block(x,y+.14,-.469,.318,height+.32,.964,concrete,6)
    panel(x+stride/2,y+.14,-.526,stride-.246,height+.35,glaze,11)
    block(x+stride/2,y+.2,-.441,.055,height+.22,.107,frame)
    block(x+stride/2,y+.214,-.45,stride-.28,.43,.079,0x384448)
    block(x+stride/2,y+height+.32,-.451,stride,.102,.85,shadow)
   }
   if(j<4&&(!taper||j>0))block(span/2,y+height+.396,-.515,span,.512,1.023,concrete,6)
  }
  block(stop,0,-.61,.41,H,1.227,concrete,6)
 }
 const turn=(x,z,u,v)=>{
  const a=p(x,0,z),b=p(u,0,v),l=hypot(u-x,v-z)
  return B.frame(a[0],a[2],(b[0]-a[0])/l,(b[2]-a[2])/l)
 }
 const back=turn(30.44,-4.69,-38.48,-44.3)
 const end=turn(-38.48,-44.3,-38.64,0)
 const front=turn(-38.64,0,38.64,0)
 elevation(front,69.12,20,1.54,12.21,true)
 elevation(back,79.48,19,7.54,16.52,false)
 elevation(end,44.3,11,5.1,4.31,false)
 prism([[30.43,0],[38.64,0],[30.43,-4.73]],0,21.39,edge)
 // Deep reveal around the two-storey entrance and upper ribbon windows.
 block(18.33,0,-2.43,.45,20.46,4.84,concrete,6)
 block(24.41,7.11,-2.33,12.3,.92,4.72,edge,6)
 block(24.41,19.21,-2.33,12.3,1.29,4.72,edge,6)
 block(24.41,0,-4.13,12.32,7.69,.165,frame)
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
  const x=19.36+i*1.702,y=.05+j*2.28
  panel(x,y,-4.019,1.631,2.197,glaze,11)
  if(j===0&&i>=2&&i<=4)block(x-.693,.82,-3.93,.042,.803,.088,light)
 }
 for(let j=0;j<3;j++){
  const y=8.04+j*3.69
  block(24.48,y-.373,-.616,12.08,.775,1.245,edge,6)
  for(let i=0;i<6;i++){
   const x=19.55+i*1.979
   panel(x,y+.388,-.737,1.954,3.072,glaze,11)
   block(x,y+.388,-.704,1.938,j===0?1.255:.436,.08,0x364857)
  }
 }
 block(24.42,.012,-.75,12.1,.15,6.92,0xbcb8ad)
 for(let i=0;i<4;i++)F.lathe(19.47+i*3.09,2.25,[[.33,.04],[.77,.88],[.78,.96],[.653,.98],[.53,.79],[.01,.79,0x646046]],stoneTone,8)
 // Enclosed footbridge to the laboratory block across the walk.
 const sky=B.frame(-1120.4,-778.65,.998,-.066)
 sky.block(0,8.17,-7.34,2.77,.489,15.09,0x837f74)
 sky.block(0,11.79,-7.34,2.79,.445,15.09,0x777572)
 for(const s of [-1,1]){
  const t=B.frame(-1120.4+s*1.27,-778.65,.066,.998)
  for(let i=0;i<8;i++){
   t.panel(-.93-i*1.86,8.53,0,1.824,3.29,glaze,11)
   t.block(-i*1.86,8.52,0,.094,3.36,.131,frame)
  }
 }
}
const stoneTone=0xc9c4ba

function allees(T,parent){
 const source=makeLocust(T)
 const o=new T.Object3D(),a=.428296
 const parts=source.children.map(m=>{
  const mesh=new T.InstancedMesh(m.geometry,m.material,14)
  mesh.name='Killian Court trees'
  parent.add(mesh);return mesh
 })
 let j=0
 for(let s of [-1,1])for(let i=0;i<7;i++){
  const x=s*(32+sin(i*3.35+s)*1.6),z=13+i*21.4
  o.position.set(-1389.628+cos(a)*x+sin(a)*z,0,-606.982-sin(a)*x+cos(a)*z)
  o.rotation.y=i*4.78+s*2.1;o.scale.setScalar(1.46+.18*sin(i*5+s))
  o.updateMatrix()
  for(const mesh of parts)mesh.setMatrixAt(j,o.matrix)
  parts[1].setColorAt(j,new T.Color([0x76d585,0xd2bd68,0xffd685,0xbfe298,0x94c684,0xebae70][j%6]))
  j++
 }
}
export function landmarks(T,parent,mat,data,killian=false){
 if(!killian)allees(T,parent)
 for(const [name,make] of [['Great Dome',court],['Landau Building',landau],['Beacon Hill',b=>beacon(T,b,data.row)]]){
  if(killian&&make===court)continue
  const b=batch(T,mat);make(b);parent.add(b.mesh(name))
 }
}
