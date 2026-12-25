import * as T from 'three'
import {batch,dice} from './architectural.js'
import {areaDetail,site,shrub} from './publicWorks.js'
import {ink,rect,panelAtlas} from './panels.js'
import {craigie} from './northPoint.js'
import {basinLight} from './craigieBridge.js'
import {dock} from './bicycles.js'
import {dinosaur} from './dinosaur.js'
import {lamp} from './spans.js'

const {sin,cos,PI,abs,min,max,hypot}=Math
const brick=0x935246,body=0x874a3e,pale=0xeee5d0,edge=0xc5bbab,red=0xb62325
const inkBlack=0x251e1b,brass=0x8c724a,iron=0x222c31,glass=0x36505c,grey=0x68696a
function words(art,name,f,x,y,z,w,h,col='#fff7e8',align='center',font='500'){
 art.plate(name,571,56,(c,W,H)=>ink(c,name,align==='left'?4:W/2,29,53,W-5,col,font,align))(f,x,y,z,w,h)
}
function sky(art){
 return art.plate('omni',488,488,(c,w,h)=>{
  const r=dice(3567),g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#050e27');g.addColorStop(.38,'#30274e');g.addColorStop(.74,'#cc5d46')
  g.addColorStop(.9,'#edb875');g.addColorStop(1,'#181b24')
  c.beginPath();c.arc(244,244,243,0,2*PI);c.clip()
  rect(c,0,0,w,h,g)
  for(let i=0;i<310;i++){
   const t=.57+r()**3*1.92
   rect(c,r()*w,r()*.705*h,t,t,i%3===0?'#ead6a3':'#eee8df')
  }
  const planet=c.createRadialGradient(240,6,3,281,187,139)
  planet.addColorStop(0,'#ffc889');planet.addColorStop(.388,'#ef8b54');planet.addColorStop(1,'#331833')
  c.beginPath();c.arc(309,217,86,0,PI*2);c.fillStyle=planet;c.fill()
  c.beginPath();c.ellipse(309,217,125,18,-.34,0,PI*2)
  c.strokeStyle='#d0976a';c.lineWidth=7;c.stroke()
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(0,501)
   for(let i=0;i<49;i++)c.lineTo(i*11,370+38*j+21*sin(i*.313+j)-r()*14)
   c.lineTo(w,h);c.fillStyle=['#683345','#49263d','#131725'][j];c.fill()
  }
  for(let i=0;i<32;i++)rect(c,0,382+i*4,w,1,'#e5937044')
  ink(c,'EXPLORE',205,179,17,207,'#f9eacb')
  ink(c,'BEYOND',212,229,66,310,'#fffbeb','bold 68px Georgia')
  ink(c,'O U R   S K I E S',204,273,21,263,'#fff0d1')
  ink(c,'MUGAR OMNI THEATER',244,359,16,240,'#f9eacb')
 })
}
function optics(art){
 return art.plate('perception',763,317,(c,w,h)=>{
  const blue='#1a2545',yellow='#f7d145',white='#eeeae1'
  rect(c,0,0,w,h,blue)
  // Original optical experiments for the exhibition banner.
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
   const x=i*95.375,y=j*105.67
   c.save();c.beginPath();c.rect(x,y,95.375,105.67);c.clip()
   const r=i+8*j
   if(r%3===1)rect(c,x,y,96,106,yellow)
   c.translate(x+47.67,y+52.833);c.rotate(.229*r)
   for(let k=0;k<7;k++){
    const a=(r%4===2?88:71)-8.8*k,c0=k%2?blue:yellow
    c.rotate(.095)
    if(r%3===1){
     c.beginPath();c.arc(1,4,a*.478,0,2*PI);c.fillStyle=k%2?yellow:blue;c.fill()
    }else if(r%3===0)rect(c,-a*.5,-a*.5,a,a,c0)
    else rect(c,k*12.33-39,-115,6.1+k,198,c0)
   }
   c.restore()
  }
  rect(c,0,0,234,h,white)
  c.beginPath();c.arc(117,154,104,0,PI*2);c.fillStyle=yellow;c.fill()
  ink(c,'Perception',118,135,34,187,blue,'800')
  ink(c,'Playground',118,175,33,189,blue,'800')
  rect(c,570,210,w,108,white)
  ink(c,'Now on',658,251,24,174,blue)
  ink(c,'Exhibit',658,279,24,174,blue)
 })
}
function wall(B,f,x,z,w,y,h,c=body){
 f.block(x,y,z+1.108,w,h-y,2.216,c,2)
 f.block(x,h-.26,z-.026,w+.06,.372,.22,edge,4)
}
function theater(scene,B,S,art){
 const f=S.F(0,0)
 // Cylindrical theater custom skin, retaining the lobby wing to the south.
 f.lathe(-51.914,45.57,[[14.86,-.35],[14.86,24.969],[14.907,25.257,edge],[0,25.267,edge]],brick,60,2)
 f.block(-51.931,.206,52.668,29.62,24.887,14.322,body,2)
 f.block(-51.931,24.977,52.668,29.811,.331,14.522,edge,4)
 const title='MUGAR OMNI THEATER'
 for(let j=0;j<title.length;j++){
  const t=.878+(j-title.length/2)*.049
  const q=S.F(-51.914+14.89*sin(t),45.57-14.89*cos(t),-cos(t),-sin(t))
  const ch=title[title.length-j-1]
  if(ch===' ')continue
  art.plate('theater'+ch,57,83,(c,w,h)=>ink(c,ch,w/2,42,78,55,'#eee6dc','500'))(q,0,19.66,.081,.677,.981)
 }
 for(let [x,z,w,h,l] of [[-116.059,51.372,102.66,17.952,40.438],[-136.664,68.923,24.156,30.507,40.34],[-128.98,56.45,11.816,32.838,14.568],
  [-127.227,57.076,8.224,37.799,11.379],[-104.614,51.853,76.701,21.116,24.274],[-118.864,75.399,65.11,17.661,19.894],
  [-62.866,62.939,52.183,10.214,6.512],[-106.493,62.341,36.117,12.117,4.121]]){
  f.block(x,.078,z,w,h,l,h>33?edge:body,h>33?4:2)
  f.block(x,h,z,w+.294,.28,l+.271,edge,4)
 }
 // A fluted steel finial and the small crystal radio antenna.
 f.lathe(-127,55,[[2.418,37.982],[2.378,38.952],[.389,39.299],[.094,45.581],[0,46.132]],grey,10)
 for(let j=0;j<5;j++){
  const a=j*2*PI/5
  B.poly([f.p(-127+1.677*cos(a),38.411,55+1.677*sin(a)),f.p(-127,38.883,55),f.p(-127+2.23*cos(a+.541),43.011,55+2.23*sin(a+.541))],0xe0ddd1,4)
 }
 f.beam([-129.7,44.862,55],[-124.3,44.862,55],.052,grey)
 const q=S.F(-84,30.71,-1)
 wall(B,f,-106,30.877,108.389,5.981,18.412)
 f.block(-105.9,5.84,30.998,108.69,.663,.622,0xb1a596,4)
 words(art,'CHARLES HAYDEN',q,-22.466,12.783,.179,11.414,1.118,'#fff8ef','left')
 words(art,'PLANETARIUM',q,-23.833,11.513,.179,8.699,1.114,'#fff8ef','left')
 f.block(-104.04,2.091,31.53,102.677,.765,2.064,brick,2)
 for(let i=0;i<14;i++){
  const x=-55.714-i*7.714
  if(x>-62||abs(x+84)<8)continue
  f.lathe(x,30.71,[[.352,1.907],[.338,6.052]],edge,9)
 }
 for(let j=0;j<24;j++){
  const x=-156.591+j*3.956
  f.block(x,2.633,31.122,3.942,3.213,.067,glass,8)
  for(const a of [-1,1])f.block(x+a*1.933,2.616,31.041,.067,3.329,.113,iron)
  f.block(x,3.651,31.02,3.971,.071,.122,iron)
 }
 const copy=['THE','FUTURE','IS','YOURS','TO','DISCOVER']
 for(let j=0;j<copy.length;j++){
  const x=-107.557-j*6.572
  art.plate('discover'+j,298,116,(c,w,h)=>{
   const bg=['#17314b','#265795','#117b9d','#148e9c','#279672','#82ae62'][j]
   rect(c,0,0,w,h,bg)
   ink(c,copy[j],w/2,61,43,254,'#d4efdf','italic 800 49px Arial')
   for(let d=0;d<2;d++){
    c.beginPath();c.moveTo(w-31+d*19,1);c.lineTo(w-9+d*19,h/2);c.lineTo(w-31+d*19,h)
    c.strokeStyle='#fdda4d77';c.lineWidth=14;c.stroke()
   }
  })(q,-x-84,3.193,-.297,6.571,2.625)
 }
 // Circular glazing and the two recessed brick reveals at the box office.
 const X=-84.138,Y=8.231,r=6.442
 for(let j=0;j<52;j++){
  const arch=(a,l,d)=>f.p(X+l*cos(a),Y+l*sin(a),30.571-d)
  const t=2*PI*j/52,u=t+2*PI/52
  B.poly([arch(t,r,0),arch(u,r,0),arch(u,r+.48,0),arch(t,r+.48,0)],body,2)
  B.poly([arch(t,r-.131,.118),arch(u,r-.131,.118),arch(u,r,.126),arch(t,r,.126)],iron)
  B.poly([arch(t,r+.49,0),arch(u,r+.49,0),arch(u,r+.49,-.415),arch(t,r+.49,-.415)],brick,2)
 }
 sky(art)(q,.138,Y-r,.207,r*2,r*2)
 for(const i of [-2,-1,0,1,2]){
  const x=i*2.164,h=(r*r-x*x)**.5
  q.block(.138+x,Y-h,.239,.067,h*2,.073,iron)
  q.block(.138,Y+x,.246,2*h,.059,.069,iron)
 }
 const z=30.502
 for(const X of [-68.816,-95.202]){
  const w=X>-74?14.172:7.672
  f.block(X,2.231,z+.253,w,3.631,.377,brick,2)
  for(let j=0;j<9;j++){
   const a=j*PI/18,b=a+PI/18
   const pt=(i,t)=>f.p(X+i*w/2,4.387+.952*cos(t),z-1.539*sin(t))
   B.poly([pt(-1,a),pt(1,a),pt(1,b),pt(-1,b)],red)
   for(let i of [-1,1])B.poly([pt(i,a),pt(i,b),f.p(X+i*w/2,4.387,z)],0x912324)
  }
  f.block(X,4.199,z-1.51,w,.242,.126,red)
  for(let k=-1;k<=1;k++){
   f.block(X+k*w/3,3.241,z-.127,w/3-.38,1.19,.145,inkBlack)
   f.block(X+k*w/3,3.281,z-.215,w/3-.516,1.08,.067,glass,11)
   f.block(X+k*w/3,3.081,z-.332,w/3-.176,.156,.719,edge,4)
  }
  lamp(scene,f.p(X,4.031,z-1.104),.94,0xffdc96,2.112)
 }
 const sign=art.plate('tours',216,186,(c,w,h)=>{
  rect(c,0,0,w,h,'#f9f5ec')
  c.fillStyle='#ffc42b';c.beginPath();c.arc(108,72,64,0,2*PI);c.fill()
  ink(c,'BOSTON',108,41,20,122,'#142154','800')
  ink(c,'DUCK',108,75,39,181,'#142154','900')
  ink(c,'TOURS',108,107,22,127,'#142154','800')
  rect(c,0,142,w,44,'#162453')
  ink(c,'TICKETS  →',108,164,24,197)
 })
 sign(q,-13.782,5.353,.334,1.617,1.385)
 const tile=art.plate('line',255,74,(c,w,h)=>{
  rect(c,0,0,w,h,'#163b68')
  ink(c,'DUCK TOURS',128,24,28,229)
  rect(c,0,42,w,32,'#efba3d')
  ink(c,'BOARD HERE',128,59,19,198,'#173653')
 })
 const waiting=S.ground(-81.527,27.348,-1)
 waiting.block(0,0,0,.084,2.358,.111,iron)
 waiting.block(0,1.95,0,1.703,.497,.039,iron)
 tile(waiting,0,1.953,.023,1.694,.491)
 tile(S.ground(-81.527,27.348),0,1.953,.023,1.694,.491)
 for(let k=0;k<7;k++){
  const b=S.ground(-79.3-k*1.566,26.972)
  b.lathe(0,0,[[.199,.081],[.195,.117],[.034,.167],[.037,1.135],[.068,1.189],[0,1.235]],iron,8)
  if(k<6)b.block(-.78,1.018,0,1.578,.087,.021,red)
 }
}

function lobby(scene,B,S,art,g){
 const f=S.F(0,0),q=S.F(-168.992,26.739,-1)
 f.block(-168.992,.381,44.955,22.926,17.905,32.162,body,2)
 f.block(-208.119,3.289,56.147,38.837,14.485,16.366,body,2)
 f.block(-208.119,17.701,56.147,39.076,.326,16.526,edge,4)
 for(let j=-5;j<=5;j++){
  const x=-209.068+j*3.205
  f.block(x,2.917,47.941,3.214,3.91,.139,glass,8)
  f.block(x-1.563,3.002,47.798,.082,3.906,.112,iron)
  if(j%2===0)f.lathe(x,47.291,[[.343,2.55],[.355,7.286]],edge,9)
 }
 f.block(-203,7.11,47.749,48.381,.768,1.944,edge,4)
 const m=S.F(-200.8,47.905,-1)
 words(art,'M U S E U M   O F   S C I E N C E',m,2.6,14.519,.109,22.395,1.121)
 words(art,'B O S T O N',m,2.619,13.212,.109,6.444,.653)
 for(let i of [-1,1]){
  q.block(i*10.115,.621,-1.084,3.184,17.462,4.514,brick,2)
  q.block(i*9.673,2.901,-6.582,3.411,11.175,9.942,body,2)
 }
 q.block(0,15.671,-.683,20.434,2.413,4.156,brick,2)
 q.block(0,15.51,-.64,17.044,.187,4.149,pale)
 q.block(0,18.019,-.624,23.484,.278,4.212,edge,4)
 q.block(0,3.193,-1.796,17.103,12.329,.861,iron)
 // Slightly recessed soffit, autumn display grid and revolving entrance.
 optics(art)(q,0,7.503,-1.328,17.059,7.922)
 for(let i=-4;i<=4;i++){
  q.block(i*2.117,7.425,-1.293,.057,8.11,.091,inkBlack)
  if(i%2===0){
   q.block(i*1.918,15.474,.193,.22,.056,.22,0xffe0ba,16)
   lamp(scene,q.p(i*1.918,14.928,.273),.329,0xffe3af,3.168)
  }
  if(abs(i)>1){
   q.block(i*1.787,3.26,-1.126,1.735,3.416,.138,glass,8)
   q.block(i*1.787+.847,3.181,-1.033,.063,3.498,.119,inkBlack)
   q.block(i*1.787+.622,3.99,-.884,.067,1.059,.098,grey)
  }
 }
 for(let j=0;j<4;j++)q.block(0,7.498+j*2.646,-1.265,17.118,.067,.11,inkBlack)
 for(const i of [-1,1]){
  const x=i*1.636
  q.lathe(x,-.831,[[1.574,6.427],[1.617,6.508],[1.617,7.414],[1.549,7.454],[0,7.454]],inkBlack,18)
  q.block(x,3.172,-.773,3.044,3.381,.088,glass,8)
  for(let j=0;j<4;j++){
   const d=j*.5*PI+i*.619
   q.beam([x,3.349,-.797],[x+1.412*cos(d),3.349,-.797+sin(d)*1.412],.065,iron)
   q.block(x+1.408*cos(d),3.162,-.797+sin(d)*1.408,.072,3.546,.078,iron)
  }
  q.block(x,3.174,-.797,.111,3.674,.111,tin)
 }
 words(art,'M U S E U M   O F   S C I E N C E',q,0,6.788,.868,7.077,.366)
 const d=S.ground(-176.813,25.207)
 d.block(0,.436,0,.721,.831,.621,0x21558a)
 d.beam([0,1.254,-.315],[0,1.251,.315],.359,0x194574,14)
 d.block(0,1.257,-.323,.526,.062,.06,iron)
 d.block(0,.89,-.353,.261,.212,.04,pale)
 for(let x of [-.303,.303])d.block(x,0,0,.069,.521,.47,iron)
 if(!g.dockNetwork)dock(B,S,art,-173.6,46.2,10,-1,10)
 const lot=S.ground(-210.753,36.817)
 for(let i=0;i<3;i++)lot.lathe(i*4.633,0,[[.301,-.287],[.209,.456],[.11,.606],[.069,15.312],[.184,15.495],[0,15.731]],0x939894,8)
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const t=S.ground(-184.421-i*4.513,41.327-j*3.861)
  t.lathe(0,0,[[.271,-.019],[.231,.095],[.049,.195],[.054,.701],[.593,.721],[.593,.789],[0,.799]],0xc6cac8,10)
  for(let v of [-1,1]){
   t.block(.856*v,.405,0,.453,.074,.413,zinc)
   t.block(1.065*v,.457,0,.062,.402,.391,iron)
   for(let u of [-1,1])t.block(.89*v,0,u*.17,.042,.431,.034,tin)
  }
 }
}
const tin=0xa1a5a4,zinc=0xc8c9c4
function garage(scene,B,S,art){
 const f=S.F(0,0),w=88.917,h=3.282
 for(let i=0;i<5;i++){
  const y=1.743+i*h
  f.block(-305.984,y-.432,57.187,w,.435,71.311,grey,4)
  f.block(-305.984,y+1.511,57.187,w-7.429,1.657,63.793,0x32302a)
  for(let j of [-1,1]){
   const x=-305.984+j*(w/2-.117),z=57.187+j*35.594
   f.block(-305.984,y-.667,z,w,1.875,.38,0xc6b9a5,5)
   f.block(-305.984,y+1.213,z,w,.101,.417,edge)
   if(i)f.block(x,y-.672,57.187,.41,1.882,71.414,0xb29d86,5)
   f.block(x,y+1.216,57.181,.446,.168,71.441,edge)
   for(let k=-5;k<=5;k++)f.block(-305.984+k*8.286,y+.22,z-j*.593,.526,h,1.079,shaft,4)
   for(let k=-4;k<=4;k++){
    const v=57.191+k*7.761
    f.block(x-j*.781,y-.432,v,1.077,h+.076,.549,shaft,4)
    f.block(x-j*1.093,y+2.274,v-1.509,.219,.088,1.918,0xffe7ab,16)
   }
  }
 }
 f.block(-305.984,17.971,57.187,w,.316,71.667,edge,4)
 for(let j=-3;j<=3;j++){
  const q=S.ground(-262.69,57.191+j*7.761)
  q.block(0,-.511,0,1.017,3.736,.544,shaft,4)
  q.block(0,.14,0,1.059,.58,.618,0xb98238)
 }
 const q=S.F(-261.299,54.204,0,-1)
 const P=art.plate('garage',491,74,(c,w,h)=>{
  rect(c,0,0,w,h,'#11659a')
  ink(c,'↙   Museum Parking',241,38,52,461)
 })
 P(q,0,4.328,.437,13.404,2.021)
 lamp(scene,q.p(0,4.295,1.868),1.17,0xbaddff,2.368)
}
const shaft=0xb1a998
function plaza(scene,B,S,art){
 const f=S.F(0,0)
 S.clear((d,v)=>d> -355&&d< -38&&v<63&&v> -13)
 S.surface([[-170,21.107],[-227,21.107],[-259,8.759],[-259,54],[-165,54]],0xaa6452,2,.067)
 S.surface([[-255,18.371],[-232,20.548],[-68,21.871],[-42,19.786],[-46,32.684],[-180,32.207],[-180,27.582],[-244,25.446]],0xe1d5c5,4,.074)
 S.surface([[-253,9.571],[-239,10.718],[-95,10.463],[-55,10.486],[-61,12.472],[-220,12.17]],0x85904f,4,.078)
 const noParking=art.plate('lane',376,82,(c,w,h)=>ink(c,'NO   PARKING',185,44,61,357,'#f2ead5','800'))
 for(let d=-233;d< -58;d+=4){
  const u=d< -107?0:(d+107)*.026
  const p=S.ground(d,11.737+u)
  p.block(0,-.135,0,4.041,.354,.326,edge,4)
  p.block(0,.116,.144,4.08,.084,.119,0xd9b14e)
  const m=S.ground(d,9.246)
  m.block(0,-.16,0,4.053,.561,.51,brick,2)
  m.block(0,.396,0,4.081,.081,.601,edge,4)
  if(d> -218&&d< -151&&d%20===-13){
   const X=d-1.216,v=20.067
   noParking.face([[2.581,0],[-2.581,0],[-2.581,-.817],[2.581,-.817]].map(([x,z])=>f.p(X+x,S.Y(X+x,v+z)+.095,v+z)))
  }
  if(abs(d+165)>3.931){
   const p=S.ground(d,21.289+u)
   p.block(0,-.158,0,4.05,.289,.239,edge,4)
   p.block(0,.069,-.07,4.047,.076,.166,0xe5bd63)
  }
 }
 for(let j=0;j<97;j++){
  const d=-221.143+j*1.684,l=12.048+max(0,(d+107)*.026)
  S.path(d,l,d+.38,l+1.155,.082,0xf6eccb,0,.088)
 }
 S.path(-221.411,13.17,-107,13.17,.112,0xf1e5c8,0,.087)
 S.path(-107,13.17,-58,14.441,.112,0xf1e5c8,0,.087)
 for(let j=0;j<13;j++)S.path(-169.23+j*.58,12.092,-169.23+j*.58,21.019,.26,0xf3eedc,0,.081)
 for(let j=0;j<22;j++){
  const d=-232.317+j*7.934
  S.tree(d,10.334,.494+.047*sin(j*31.37),0xa5b559,.282)
  S.post(d,10.334)
  if(j%3===1)basinLight(scene,S.ground(d+2.694,9.943),0,.281,0)
 }
 for(let j=0;j<6;j++){
  const d=-152+j*8.738,t=S.ground(d,28.177)
  t.block(0,.439,0,3.017,.169,.57,j%2?0x465462:edge,4)
  for(const i of [-1,1])t.block(i*.913,.061,0,.232,.418,.419,shaft)
 }
 for(let i=0;i<7;i++){
  const d=-192-i*8.89
  S.tree(d,31.878,.683,0xb1b96a)
  shrub(B,f,d,S.Y(d,31.878),31.878,4.761,1.399,0x93a557,i+164)
 }
 for(const [d,v] of [[-48,17],[-44,26],[-42,31],[-37,23],[-31,28],[-30,37],[-32,54]])S.tree(d,v,.697)
}
export function scienceMuseum(scene,g,mat){
 const B=batch(T,mat),group=new T.Group(),art=panelAtlas(1024,{lit:true})
 const S=site(B,g,craigie.x,craigie.z,Math.atan2(craigie.v,craigie.u))
 theater(scene,B,S,art)
 lobby(scene,B,S,art,g)
 garage(scene,B,S,art)
 plaza(scene,B,S,art)
 dinosaur(B,S,group)
 group.add(B.mesh('Science Park · Charles Hayden Planetarium, Omni Theater, galleries and plaza'))
 art.finish(group,'Science Park · admissions and exhibits')
 return areaDetail(scene,'Museum of Science',302,-1539,1211,group)
}
