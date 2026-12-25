import {linkCourt} from './killian/plan.js'
import {lee,leeStair} from './lee.js'
import {duplex} from './duplex.js'
import {frontage} from './frontage.js'
import {addStore,cutFront,host} from './entry.js'
import {type} from './redSign.js'
import {bicycle} from '../bicycles.js'
import {ink,rect} from '../panels.js'
import {acorn} from '../parks.js'
import {shrub} from '../publicWorks.js'
import {clamp} from '../roads.js'

const {sin,cos,PI,abs,max,min,hypot,round}=Math
const stone=0xd9cdb6,pale=0xeee5cf,shade=0xc2b49b,edge=0xaaa18b,metal=0x394139,bronze=0x39443f
const glass=0xa8bcc2,iron=0x2c2b2b,leaf=0x426232,cement=0xc2baaa,brass=0x96805a
const H=5.264,h=10.212,Y=2.517,run=6.31,offset=2.193,span=4.163
export const east=245.703
export const skylight=17.388
const court=124.583
export const steps7=d=>-Y*clamp((-d-offset)/run,0,1)
// The measured MIThenge alignment is 245.81° looking back to Mass Ave.
// Use a single longitudinal station for the survey cuts, both walking
// surfaces, student flows and the observation at the far end of Building 8.
const flight={x:-7.66,d:26.326,run:17.628,rise:h,span:.808}
const walls=[
 [-16,-1.362,46.593,248],[1.378,15,46.596,109.427],[1.378,15,139.488,248]
]
const posts=[]
for(const u of [-1,1]){
 for(const x of [-1,1]){
  const a=x*6.962,d=skylight+u*7.113
  posts.push([a-.987,a+.987,d-.961,d+.979])
 }
 for(let j=-1;j<=1;j+=2){
  const x=u*9.231,d=skylight+j*2.087
  posts.push([x-.723,x+.722,d-.743,d+.748])
 }
}
const lower={
 limits:[-9.677,11.171,-9.13,east],
 fixtures:[...walls,...posts,
  [-16,-.938,-12,8.335],[1.028,16,-12,8.434],[-.37,.37,-12,-2.162],
  [9.701,16,7.57,25.91],[-12,-8.736,24.641,45.786],
  [1.383,14,25.216,47.036],[-6.611,-1.382,25.616,46.832],
  [-6.526,-1.301,24.1,26.774],[1.317,6.612,24.1,26.774],
  [1.362,11.34,109.336,111.33],[1.364,11.274,137.642,139.637],
  [1.379,3.151,111.154,121.232],[1.345,3.159,128.004,138.107],
  [8.975,11.346,112.433,117.088,1],[8.977,11.363,132.011,136.598,1]
 ],
 stations:[
  ['lobby','Lobby 7',.041,17.175,.127,7.243,'look'],
  ['clubs','Club fair',.492,37.054,1.721,37.038,'star'],
  ['memorial','Lobby 10',6.986,court,12.937,court,'look'],
  ['eight','Building 8',-.492,244.616,-.137,223.101,'look']
 ],
 via:[[.776,.364],[.173,11.588],[.159,23.991],[.209,27.719],[.082,47.463],[-8.419,22.346],[-8.394,25.891],[-4.882,22.064],
  [.128,court],[4.293,court],[.118,213.71]]
}
const upper={
 limits:[-9.612,9.592,8.91,east],
 fixtures:[[-6.427,6.445,8.875,24.218],[-6.534,-1.361,26.004,43.543],
  [1.099,17,26.036,244.083],[.92,17,75.73,76.811],[.93,17,123.762,124.732],[-11,-1.36,46.256,244.083],
  [-12,-8.867,23.769,47.964],[1.436,16,243,east+3],[-12,-1.432,241.521,east+3],
  ...posts.filter(q=>Math.abs(q[0])>8.11)],
 stations:[
  ['gallery','Third floor',-.563,25.298,.302,9.921,'look'],
  ['planets','Space walk',.376,32.454,1.61,32.449,'star'],
  ['henge','MIThenge',-.103,244.96,.079,13.28,'look']
 ],
 via:[[-7.81,44.627],[-.12,44.939],[-.071,25.16],[-7.85,25.186]]
}
export const corridor=duplex({
 id:'infinite',name:'MIT Infinite Corridor',street:'Massachusetts Avenue',short:'Mass Ave',address:'77 Massachusetts Ave',
 district:'MIT',color:'#ff987d',x:-1509.65,z:-570.076,yaw:-65.81*PI/180,y:H,pace:3.686,longWalk:true,
 radius:6.93,range:82,upstairs:'MIT · Level 3',outside:[1.358,-9.543],exit:[.868,-8.976],start:[.861,-8.992,.073,12.792],pitch:.394,
 threshold(a,d){if(a<-50)return leeStair(a,d)-H;if(abs(a)<11.132&&d<.36&&d>=-8.642)return steps7(d)}
},lower,upper,flight)
const floor=corridor.floor
corridor.floor=(x,z,level=0)=>{
 const {d}=corridor.local(x,z)
 return d<0?H+steps7(d):floor(x,z,level)
}
corridor.slope=(a,d)=>d<-.349
linkCourt(corridor)
export function openCampus(data,stores,blocks){
 addStore(stores,data,72179,corridor,-11.97,11.914,'university',0)
 const nine=host(blocks,72477)
 if(nine){
  nine.trimmed=(x,z)=>corridor.local(x,z).d<9.01
  cutFront(nine,corridor,-90.841,-56.059,1.79,1.251,11.14,0,-4.157)
 }
 const cut=(id,l,r,top,deep,start=0,b=-.139)=>{
  const m=host(blocks,id)
  if(!m)return
  cutFront(m,corridor,l,r,top,deep,1.646,start,b)
 }
 cut(72179,-12.71,12.277,20.7,27.226,0,-3.565)
 // Slice a suspended survey floor at 20.86 m inside the drum.
 cut(72179,-9.731,9.731,21.114,19.384,7.741,20.332)
 // Floors one and three share the alignment. No survey faces through
 // the walking axis or stair, including the party walls between hosts.
 for(const id of [72179,72049,72050,72443])cut(id,-1.974,1.987,14.491,east+.276)
 cut(72179,-9.677,.018,14.682,48.127)
 for(const id of [72179,72284]){
  const p=host(blocks,id)
  if(p)p.trimmed=(x,z)=>corridor.local(x,z).d<5.365
 }
}

export function ionic(B,f,x,z,r=1,b=0,inside=false){
 // Attic base, shallow entasis, 24 flutes, echinus and two opposed volutes.
 const profile=[[1.111,0],[1.111,.147],[1.037,.188],[1.072,.225],[1.016,.298],
  [.902,.349],[.892,.401],[.974,.45],[.969,.503],[.892,.551],[.869,.606],[.88,.656],[.824,.731]]
 const q=(u,y,d)=>f.p(x+r*u,b+r*y,z+r*d)
 const rings=rows=>rows.map(([w,y])=>[r*w,b+r*y])
 const tile=inside?0:4
 f.block(x,b,z,2.328*r,.162*r,2.328*r,pale,tile)
 f.lathe(x,z,rings(profile),stone,32,tile)
 const n=inside?32:96,loc=(i,y,w)=>{
  const a=i*2*PI/n,k=inside?w:w-[0,.028,.051,.028][i%4]
  return q(k*sin(a),y,k*cos(a))
 }
 const rows=[[.65,.821],[1.046,.818],[5.214,.804],[12.666,.713],[12.819,.728]]
 for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
  const u=rows[j-1],v=rows[j]
  const t=inside?1:[.872,.938,1,.949][i%4]
  B.poly([loc(i,...u),loc(i+1,...u),loc(i+1,...v),loc(i,...v)],pale,tile,[0,0,.063,0,.063,2.42,0,2.42],t)
 }
 f.lathe(x,z,rings([[.732,12.79],[.777,12.89],[.745,12.928],[.778,13.013],[.856,13.049],[.933,13.169],[.979,13.231],[1.026,13.372],[1.046,13.439]]),pale,40,tile)
 f.block(x,b+13.352*r,z,2.309*r,.194*r,2.07*r,stone,tile)
 f.block(x,b+13.522*r,z,2.39*r,.139*r,2.119*r,pale,tile)
 for(let s of [-1,1]){
  const a=.846*s,y=13.187
  f.beam([x+a*r,b+y*r,z-.924*r],[x+a*r,b+y*r,z+.924*r],.295*r,stone,16)
  for(const side of [1,-1]){
   let last
   for(let i=0;i<=21;i++){
    const w=.279-.012*i,A=(i-1)*PI/6
    const now=[x+r*(a+s*w*sin(A)),b+r*(y+w*cos(A)),z+.933*r*side]
    if(last)f.beam(last,now,(.056-.0011*i)*r,pale,5)
    last=now
   }
  }
 }
}
export function stoneText(art,text,w=1141,color='#8f826e'){
 return art.plate('intaglio '+text,w,94,(c,w,h)=>{
  const gap=(w-34)/text.length
  for(let i=0;i<text.length;i++){
   const u=17+gap*(i+.5)
   ink(c,text[i],u+1.1,h*.511+2,64,gap*1.03,'#fff9e6','normal 66px Georgia,serif')
   ink(c,text[i],u,h*.511,64,gap*1.03,color,'normal 66px Georgia,serif')
  }
 })
}
function architrave(f,x,y,z,w,c=stone){
 for(const [dy,h,t,color]of [[0,.123,.286,shade],[.117,.316,.373,c],[.431,.051,.438,edge],[.494,.163,.546,pale],
  [.651,.086,.372,c],[.736,.161,.11,edge],[.893,.105,.21,pale]])f.block(x,y+dy,z+t*.5,w+.171*t,h,t,color)
}
function pediment(V){
 const {f,art,B}=V
 for(const s of [-1.5,-.5,.5,1.5])ionic(B,f,s*span,1.036,1.029)
 for(const s of [-1,1]){
  const u=11.176*s
  f.block(u,-.067,-3.621,2.886,14.678,6.71,stone,5)
  f.block(u,.287,.574,1.71,13.729,2.241,pale,4)
  for(const [y,w,d,h]of [[-.034,2.249,2.63,.386],[.353,2.029,2.496,.161],[.502,1.864,2.442,.146],[13.39,1.943,2.362,.152],[13.547,2.196,2.556,.227],[13.779,2.548,2.687,.301]])f.block(u,y,.565,w,h,d,pale)
  for(let j=0;j<7;j++)f.block(u,1.148+j*1.79,1.704,1.715,.012,.014,shade)
  f.block(s*12.402,-2.768,-1.014,.662,22.612,4.141,stone,5)
  f.block(s*10.804,-2.686,-1.094,4.049,2.636,3.058,shade,4)
 }
 f.block(0,14.035,-2.652,24.863,6.719,9.391,stone,5)
 architrave(f,0,14.04,1.929,24.816)
 f.block(0,14.921,2.121,24.639,1.632,.324,pale,4)
 stoneText(art,'WILLIAM BARTON ROGERS FOVNDER',1131)(f,0,15.058,2.302,19.772,1.347)
 for(const x of [-10.641,10.641]){
  for(let j=0;j<16;j++){
   const a=j*PI/8,k=(j+1)*PI/8
   f.beam([x+.553*cos(a),15.71+.553*sin(a),2.297],[x+.553*cos(k),15.71+.553*sin(k),2.306],.088,shade,7)
   f.block(x+.528*cos(a),15.696+.523*sin(a),2.405,.111,.117,.023,pale)
  }
 }
 f.block(0,16.431,2.118,24.916,.158,.659,shade)
 f.block(0,16.581,2.187,25.101,.174,.842,pale)
 f.block(0,16.732,2.039,25.014,.36,.414,edge)
 for(let i=0;i<78;i++)f.block(-12.316+i*.32,16.731,2.329,.167,.389,.312,stone)
 f.block(0,17.084,2.152,25.413,.199,.979,pale)
 f.block(0,17.278,2.169,25.631,.119,1.341,stone)
 f.block(0,17.393,2.174,25.961,.252,1.715,pale)
 f.block(0,17.64,2.068,25.81,.106,1.014,edge)
 for(let j=0;j<44;j++)f.block(-12.623+.587*j,17.212,2.582,.254,.196,.677,shade)
 f.block(0,17.714,1.876,24.664,2.971,.653,stone,4)
 f.block(0,20.609,1.695,24.984,.272,1.241,pale)
 f.block(0,20.881,-2.467,25.205,.165,9.395,edge)
 for(const s of [-1,1])f.block(s*11.416,18.168,2.221,.137,2.134,.119,pale)
 for(const y of [18.139,20.133])f.block(0,y,2.239,22.864,.112,.094,pale)
 stoneText(art,'MASSACHVSETTS INSTITVTE OF TECHNOLOGY',1619,'#807562')(f,0,18.273,2.235,22.172,1.723)
 for(let j=0;j<5;j++){
  const x=span*(j-2)
  f.block(x,13.952,-2.454,.382,.247,8.884,pale)
  for(let i=0;i<3;i++){
   const z=-.188-i*2.615
   f.block(x,13.978,z,3.727,.147,2.432,shade)
   f.block(x,13.952,z,3.24,.134,1.886,stone)
   if(j<4)f.block(x+span*.5,13.788,z-1.273,span,.28,.332,pale)
  }
 }
}
function doors(V){
 const {B,f,art,glass:G}=V
 // Dark bronze transoms with alternating X braces and narrow reveals.
 for(let i=-2;i<=2;i++){
  const x=i*span,side=abs(i)===2,z=side?-2.485:-6.902,y=side?.546:2.822
  const top=side?9.71:13.866,w=side?2.126:4.041,n=side?2:4
  const row=round((top-y)/.954)
  if(side){
   f.block(x,0,z-.874,3.285,14.073,1.629,stone,5)
   f.block(x,10.911,z,1.977,2.672,.12,shade)
   f.panel(x,11.056,z+.084,1.779,2.363,glass,11)
   for(let j=-1;j<=1;j++)f.block(x+j*.46,11.013,z+.133,.067,2.391,.093,metal)
   f.panel(x,y,z,w,top-y,glass,11)
   f.block(x,9.706,z+.101,2.356,.156,.164,pale)
   for(const s of [-1,1]){
    f.block(x+s*1.196,0,z+.046,.196,9.817,.223,pale)
    for(let j=0;j<6;j++)f.block(x+s*(1.067-j*.156),10.256+.22*cos(j*.863),z+.099,.183,.139,.143,shade)
   }
  }else G.panel(x,y,z,w,top-y,glass)
  for(let j=0;j<=n;j++)f.block(x+w*(j/n-.5),y,z+.079,.061,top-y,.092,metal)
  for(let j=0;j<=row;j++){
   const b=y+(top-y)*j/row
   f.block(x,b,z+.071,w,j%3===2?.124:.065,.104,metal)
   if(j===row)continue
   for(let k=0;k<n;k++)for(const s of [-1,1]){
    const a=x+w*((k+.5)/n-.5)
    f.beam([a+s*w/(2*n),b,z+.093],[a-s*w/(2*n),b+(top-y)/row,z+.093],.018,bronze,4)
   }
  }
  if(side)continue
  for(const s of [-1,1]){
   f.block(x+1.996*s,-.006,z,.189,14.054,.309,metal)
   f.block(x+1.359*s,.008,z,.116,2.947,.26,bronze)
   G.panel(x+1.658*s,.122,z,.505,2.704,glass)
   f.block(x+s*1.684,.019,z,.571,.209,.219,metal)
   const q=i?V.frame(x+s*.647,z,1,0):V.frame(x+s*1.295,z,.108,-s*.994)
   const a=i?0:-s*.615
   q.glass.panel(a,.126,.014,1.199,2.354,glass)
   q.f.block(a,.014,0,1.249,.343,.122,bronze)
   q.f.block(a,2.39,0,1.247,.268,.127,bronze)
   for(const j of [-1,1])q.f.block(a+j*.598,.052,0,.115,2.503,.131,bronze)
   q.f.block(a,.91,.077,1.161,.084,.095,brass)
   q.f.block(a-s*.469,.795,.123,.034,.507,.076,brass)
   q.f.block(a-s*.476,2.177,.12,.103,.122,.114,brass)
  }
  f.block(x,2.651,z,4.095,.396,.463,bronze)
  f.block(x,2.995,z,4.194,.106,.684,metal)
  for(let j=-1;j<=1;j++)f.block(x+j*.918,2.683,z+.264,.286,.216,.052,brass)
 }
 type(art,'77', '#b3ae87','bold',132,82)(f,.032,3.685,-6.679,.733,.507)
 // Back of the recess, with stone returns to the lobby.
 for(const s of [-1,1]){
  f.block(s*6.518,.08,-5.277,.495,13.944,3.571,pale,5)
  f.block(s*6.29,.012,-3.531,1.491,14.041,.914,stone)
  f.block(s*6.29,.007,-3.508,1.705,.421,1.064,pale)
  f.block(s*6.29,13.307,-3.529,1.79,.653,1.167,pale)
 }
 f.block(0,-.321,-3.856,24.196,.321,6.687,cement,4)
}

function stairs(V){
 const {f,S,art,scene}=V
 const n=16,step=Y/n,t=run/n,z=offset+run
 f.block(0,-2.946,-.675,24.634,2.946,5.746,shade,4)
 for(let i=0;i<n;i++){
  const a=z-t*(i+.5),y=-Y+step*i
  const w=i<4?24.416-i*.774:21.582
  f.block(0,-2.917,a,w,2.886+y+step,t+.004,i%3?0xc8bba3:0xc4b69e,4)
  f.block(0,y+step-.042,a+.023,w,.042,t+.026,pale,4)
  for(let j=-6;j<=6;j++)f.block(j*1.731+(i%2)*.641,y+step,a,.012,.004,t+.016,edge)
 }
 for(const s of [-1,1]){
  f.block(11.776*s,-2.862,4.389,1.997,2.888,5.015,shade,4)
  f.block(11.776*s,.009,4.389,2.029,.099,5.048,pale,4)
  f.block(11.788*s,-.156,6.942,2.037,.277,.137,stone)
  f.block(11.786*s,-.051,.976,2.13,.084,2.101,pale)
  for(let i=0;i<4;i++)f.block(11.767*s,-.627-i*.569,6.892,1.983,.015,.012,edge)
  S.light(scene,s*5.025,-3.493,7.822,0xffe7c7,1.637)
  S.light(scene,s*7.483,4.268,5.344,0xffe7bb,.982)
 }
 for(const x of [-10.341,-.163,.163,10.341]){
  const side=abs(x)>1,T=side?11.539:16.214,Z=offset+t*T,h1=steps7(-Z)
  f.beam([x,1.043,offset-.156],[x,h1+1.043,Z-.156],.035,metal,9)
  f.beam([x,.452,offset-.156],[x,h1+.452,Z-.156],.019,metal,7)
  const count=side?4:6
  for(let j=0;j<=count;j++){
   const d=offset-.156+t*T*j/count,y=steps7(-d)
   f.block(x,y-.161,d,.048,1.14,.053,bronze)
   f.block(x,y+.797,d,.078,.051,.067,brass)
  }
  f.beam([x,h1+.998,Z-.158],[x,h1+1.015,Z+.14],.036,metal)
  f.beam([x,h1+1.012,Z+.137],[x,h1+.792,Z+.169],.032,metal)
 }
 const a=S.ground(.056,z+.241)
 a.block(0,0,0,.561,.943,.036,metal)
 a.block(0,.106,.024,.522,.794,.022,pale)
 type(art,'CAMPUS\u2002TOURS','#1e2329','bold',211,58)(a,0,.667,.069,.493,.166)
 type(art,'↑','#23262b','bold',114,128)(a,0,.189,.061,.352,.409)
 for(let s of [-1,1])a.beam([s*.229,.814,0],[s*.227,0,-.364],.024,metal)
}
function limestone(V){
 const {art}=V
 for(const [left,right,z,Z,n]of [[-49.796,-12.41,-3.175,-2.638,9],[12.042,96.545,-2.69,-2.079,20]]){
  const {f,w}=V.along(left,z+.319,right,Z+.319)
  const pitch=w/n
  f.block(w/2,-3.178,-.192,w,22.016,.453,stone,5)
  f.block(w/2,-2.677,.171,w,2.572,.544,shade,5)
  f.block(w/2,-.103,.196,w,.378,.753,pale)
  for(let j=0;j<n;j++){
   const x=pitch*(j+.5),doorway=left>0&&j===18
   for(const [y,h,c]of [[-2.376,1.821,iron],[.551,4.151,glass],[5.692,4.026,glass],[10.726,2.939,glass]]){
    if(doorway&&y<0)continue
    const w=y<0?2.32:2.828,d=y<0?.481:.112
    f.panel(x,y-.068,d,w+.192,h+.193,0x8d826f)
    f.panel(x,y,d+.032,w,h,c,y<0?8:11)
    for(let k=-2;k<=2;k++)f.block(x+k*w*.25,y,d+.08,.059,h,.071,y<0?metal:0x807b67)
    for(let k=1;k<=3;k++)f.block(x,y+k*h/4,d+.083,w,.046,.071,0x968f74)
    f.block(x,y-.124,d+.141,w+.246,.122,.338,pale,4)
   }
   if(doorway){
    f.block(x,-2.625,.491,2.84,3.069,.117,metal)
    for(let s of [-1,1]){
     f.panel(x+s*.606,-2.171,.567,1.032,2.239,glass,8)
     f.block(x+s*.137,-1.555,.626,.043,.761,.06,brass)
    }
   }
   f.block(x-pitch/2,.272,.301,.889,13.59,.588,pale,5)
   f.block(x-pitch/2,.233,.312,1.135,.466,.705,stone)
   f.block(x-pitch/2,13.437,.32,1.327,.503,.785,stone)
   f.block(x-pitch/2,13.745,.405,1.607,.196,.969,pale)
  }
  architrave(f,w/2,13.894,.362,w,stone)
  f.block(w/2,14.861,.357,w,1.565,.791,stone)
  f.block(w/2,16.426,.581,w,.343,.725,pale)
  for(let i=0;i<n*7;i++)f.block((i+.5)*pitch/7,16.762,.606,.218,.228,.355,shade)
  f.block(w/2,16.973,.383,w,.432,1.428,pale)
  f.block(w/2,17.373,.128,w,1.785,.533,stone)
  f.block(w/2,19.096,.033,w,.239,1.246,pale)
  const value=left>0?'SCHOOL OF ENGINEERING':'SCHOOL OF ARCHITECTVRE'
  stoneText(art,value,964,'#9e917a')(f,left>0?11.461:22.641,15.063,.776,value.length*.671,1.163)
 }
}
function plaza(V,g){
 const {S,f,scene,B,art}=V
 const curb=a=>11.372+max(-.962,min(4.613,-a*.096))+(a>45?.045*(a-45):0)
 S.clear((a,z)=>a> -47&&a<94&&z> -2.47&&z<curb(a)+.46)
 const prior=g.sidewalkClaim
 g.sidewalkClaim=(x,z)=>{
  if(prior?.(x,z))return true
  if(x< -1541||x> -1462||z< -614||z> -473)return false
  const [a,d]=S.local(x,z)
  return a> -47&&a<94&&d> -2.135&&d<curb(a)+.461
 }
 for(const [l,r]of [[-48,-14.262],[-14.262,13.423],[13.423,45],[45,95]]){
  const tall=l===-14.262
  S.surface([[l,tall?.306:5.884],[r,tall?.318:5.884],[r,curb(r)],[l,curb(l)]],cement,4,.061)
  if(!tall)S.surface([[l,5.266],[r,5.266],[r,curb(r)-1.119],[l,curb(l)-1.125]],0x9f5a48,2,.074)
  for(let i=l;i<r;i+=2.332)S.path(i,tall?7.528:curb(i)-1.115,i,curb(i),.018,0x837e72,0,.087)
  S.path(l,curb(l)-.148,r,curb(r)-.148,.266,0xc1bcb2,4,.081)
 }
 const banner=art.plate('Exhibitions at MIT',193,349,(c,w,h)=>{
  rect(c,0,0,w,h,'#fcf9ec')
  ink(c,'MIT',w*.5,39,66,154,'#211e24','900')
  rect(c,21,76,w-42,193,'#18202c')
  for(let j=0;j<51;j++){
   const r=74-j*1.441
   c.strokeStyle=j%3?'#98dbdc':'#ffca52'
   c.lineWidth=1.716;c.beginPath();c.ellipse(w*.49,172+j*.474,r,r*.316,.127*j,0,PI*2);c.stroke()
  }
  ink(c,'MUSEUM',w*.5,295,37,164,'#22252a','900')
  ink(c,'CAMBRIDGE',w*.5,326,16,161,'#57293e','bold')
 })
 for(const a of [-53.981,-12.675,13.522,35.414,59.487,85.041]){
  const z=curb(a)-.736,p=S.ground(a,z)
  acorn(S,scene,a,z,1.82)
  for(let y of [4.043,6.337])p.block(.569,y,0,1.166,.06,.062,iron)
  banner(p,.628,4.062,.011,1.045,2.284)
 }
 for(const a of [-40.8,-32.483,-21.031,-15.788,16.439,25.102,32.714,42.147,51.893,62.426,72.612,80.469,90.245]){
  const z=4.165+(sin(a)*1.025)
  S.tree(a,z,1.523+.257*sin(a),a<0?0x9eb853:0x8fab42)
  for(let j=-1;j<=1;j++){
   const q=S.ground(a+j*1.439,z)
   shrub(B,q,0,0,0,2.042,.921,j?leaf:0x395439,427+round(a*3+j))
  }
 }
 for(const [x,z]of [[-34.057,3.561],[17.873,6.803],[67.539,6.718]]){
  for(let i=0;i<5;i++){
   const u=x+.884*i,t=S.ground(u,z,.301,.954)
   for(const side of [-1,1])t.block(side*.371,0,0,.057,.795,.07,bronze)
   t.block(0,.747,0,.786,.069,.069,bronze)
   if(i!==3)bicycle(B,t,0,.077,.126,[iron,0x7a3031,0x505f75,iron,0x517255][i])
  }
 }
 for(let i=0;i<4;i++){
  const a=-14.236-i*2.587,q=S.ground(a,1.993)
  q.block(0,.394,0,2.461,.141,.566,cement,4)
  for(let s of [-1,1])q.block(s*.81,-.074,0,.207,.473,.394,edge)
 }
}
export function massAve(scene,g,mat){
 const V=frontage(scene,g,mat,corridor,2048)
 limestone(V);stairs(V);pediment(V);doors(V);plaza(V,g);lee(V,g)
 V.finish('77 Massachusetts Avenue · Rogers Building and west portico',376,18,-4)
}

export function memorialWindows(scene,g,mat){
 const y=.428296,x=-1389.628,z=-606.982
 const base={x,z,yaw:y,y:H}
 const V=frontage(scene,g,mat,base,512)
 const {f,glass:G}=V
 for(let j=-2;j<=2;j++){
  const a=j*4.195,w=3.218
  const d=-3.506
  f.block(a,-.909,d-.069,4.263,.941,1.036,shade,4)
  G.panel(a,.086,d,w,9.198,0xbdc6c9)
  f.block(a,9.024,d,4.252,.921,.936,stone)
  for(let k=0;k<=4;k++)f.block(a+w*(k/4-.5),.045,d,k===0||k===4?.118:.058,9.044,.154,bronze)
  for(let k=0;k<8;k++)f.block(a,2.763+.891*k,d,w,.088,.172,bronze)
  if(abs(j)===2){
   f.block(a,-.063,d,w,.742,.226,bronze)
   f.block(a,1.446,d,w,.079,.191,bronze)
   continue
  }
  for(const s of [-1,1]){
   const x=a+.771*s
   f.block(x,.027,d,1.579,.453,.252,bronze)
   f.block(x,2.27,d,1.579,.547,.248,bronze)
   f.block(x,1.123,d,1.615,.106,.259,metal)
   f.block(x,1.061,d-.157,1.336,.104,.082,brass)
   f.block(x,1.056,d+.156,1.336,.141,.084,brass)
   for(let i of [-1,1])f.block(x+i*.711,0,d,.157,2.636,.203,bronze)
   f.block(a+s*1.451,2.803,d,.269,.282,.292,metal)
  }
  if(g.killian)continue
  // A short stone transition from the original Killian Court landing.
  for(let i=0;i<5;i++)f.block(a,-1.174,-1.608-i*.342,3.074,.512+.167*i,.347,cement,4)
 }
 V.finish('MIT · Memorial Lobby bronze doors',398)
}
