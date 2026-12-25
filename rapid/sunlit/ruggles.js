import {paint as p} from './kit.js'
import {wings,viaductWalls} from './southwest.js'
import {bench,furniture} from './platform.js'
import {stairs,entrance,curtain,lift,flag,vault,faregates} from './structures.js'
import {busway} from './rugglesLoop.js'

const {sin,cos,PI,hypot}=Math
const steel=0x405658,teal=0x486b69,warm=0xdcc7a0,clay=0xa45936
const sides=[-1,1],level=4.731

// New art, not a reproduction of the commissioned murals. A skyline,
// railway ribbons and bubbles run across the high wall at Forsyth Circle.
function paints(k){
 return k.art.plate('interchange',714,176,(c,w,h)=>{
  c.fillStyle='#2a656e';c.fillRect(0,0,w,h)
  c.fillStyle='#68c8cd';c.fillRect(0,0,w,93)
  c.fillStyle='#ecd8ac'
  c.beginPath();c.arc(171,98,66,0,2*PI);c.fill()
  for(let i=0;i<38;i++){
   c.fillStyle=i%3?'#2d6072':'#266480'
   const x=i*19+11,H=39+15*sin(i*3.87)+35*(i%9===3)
   c.fillRect(x,123-H,16,H)
   c.fillStyle='#80d5c1'
   for(let j=0;j<3;j++)c.fillRect(x+4+j*4,128-H,1.84,H*.723)
  }
  const colors=['#265f9b','#e45359','#f88653','#ffd26c','#e1ebc0','#30bfc7','#09618e']
  for(let j=0;j<colors.length;j++){
   c.beginPath()
   const y=11.34*j
   c.moveTo(-20,49+y)
   c.bezierCurveTo(192,243+y,231,17+y,394,79+y)
   c.bezierCurveTo(612,162+y,546,8+y,754,18+y)
   c.strokeStyle=colors[j];c.lineWidth=12;c.stroke()
  }
  for(let i=0;i<32;i++){
   const x=(i*74.7+13)%w,y=28+104*(1+sin(i*7.427))*.5,r=4+(i*41)%20
   c.lineWidth=1.791;c.strokeStyle='#ffffdea4'
   c.beginPath();c.arc(x,y,r,0,PI*2);c.stroke()
   c.beginPath();c.arc(x,y,r*.78,PI*1.021,PI*1.439);c.stroke()
  }
 })
}

function muralGate(k){
 const g=k.gate('forsyth')
 entrance(k,'forsyth',{width:12.566,height:4.436,top:4.002,doors:6,metal:steel,
  board:k.art.face,address:'FORSYTH STREET',shade:.296})
 g.block(0,4.448,-.236,19.893,5.348,.473,teal,6)
 paints(k)(g,0,4.506,.016,19.727,5.207)
 g.block(0,9.771,-.124,20.116,.192,.663,steel)
 g.block(0,4.374,.113,19.912,.119,.726,p.alum)
 k.strip(g,0,4.277,.313,17.881,.11,.138,.552)
 for(const t of sides){
  const x=8.109*t
  g.block(x,-.314,-1.132,3.672,4.835,2.235,0x938773,3)
  g.panel(x,.326,.067,2.842,3.284,p.steel,7)
  g.detail.block(t*6.456,-.114,.027,.341,4.594,.433,p.putty)
  g.detail.block(t*9.857,-.183,-.21,.291,9.981,.457,p.pewter)
  const side=g.move(t*6.388,0,-5.837,t,0)
  curtain(side,11.446,5.933,{rail:teal,tint:0x7d8f8e,bottom:.81})
  g.detail.block(2.863*t,5.042,-5.696,.282,.141,10.249,p.glow,16)
 }
 vault(g.move(0,5.846,-5.791,1,0),10.773,12.924,3.767,{sky:.58,color:0x9bada8,step:3.401,rib:teal})
 flag(k,g.move(-5.886,0,.502),4.688)
 g.block(0,-.876,-5.92,13.106,.896,11.661,p.concrete,5)
 const marker=g.move(8.142,0,.431)
 marker.block(0,-.131,0,1.882,2.847,.27,p.coal)
 k.art.directory(marker,-.338,.49,.144,.937,1.772)
 k.art.subway(marker,.473,1.719,.156,.584)
 k.art.label('Rail','TRACKS 1–3',k.art.mauve,'#ffffff',152)(marker,.458,1.037,.152,.653,.497)
}

// A series of original open-ended folded kites travels the upper hall.
// Orientation and hanging height vary down the axis of the roof.
function mobiles(f,n,span,high){
 const colors=[0x417a9a,0xb25732,0xce9652,0x529088,0x845a75]
 for(let j=0;j<n;j++){
  const x=((j+.5)/n-.5)*span
  const a=sin(3.181*j+.7),b=cos(4.777*j)
  const g=f.move(x,high+.552*b,a*1.773,sin(a*.86),cos(a*.86))
  g.detail.beam([0,.43,0],[0,3.856,0],.019,p.steel)
  const points=[g.p(-1.461,.94,.131),g.p(1.655,0,0),g.p(-1.421,-.311,.772),g.p(-.89,.139,0)]
  g.detail.poly([points[0],points[1],points[3]],colors[j%colors.length])
  g.detail.poly([points[1],points[2],points[3]],colors[(j+1)%colors.length])
  g.detail.beam([-1.453,.94,.144],[1.655,0,0],.026,p.alum)
 }
}
function westHall(k){
 const f=k.frame(-26.279,13.642,4.222)
 f.block(0,-1.14,0,64.641,1.151,7.277,p.putty,5)
 vault(f.move(0,5.066,0),64.682,8.165,3.878,{color:p.rail,rib:p.enamel,sky:.591,step:5.591})
 curtain(f.move(0,0,-3.681,0,-1),64.459,5.066,{rail:steel,bottom:1.166})
 for(const [x,w] of [[-18.715,7.104],[13.386,37.631]])curtain(f.move(x,0,3.533),w,5.07,{rail:teal,bottom:.484})
 for(let j=0;j<=12;j++){
  const x=(j-6)*5.318
  for(const t of sides){
   if(t>0&&(x< -17.869||x>=-15.75&&x<=-5.478))continue
   f.block(x,-.193,3.583*t,.421,5.429,.411,p.alum,6)
   f.block(x,.015,3.584*t,.629,.667,.619,clay,2)
  }
 }
 entrance(k,'upper',{width:9.689,height:5.013,metal:teal,address:'UPPER BUSWAY',doors:4})
 mobiles(f,11,58.644,5.189)
 f.block(-32.229,0,0,.261,5.192,7.342,clay,2)
 for(let j=0;j<8;j++){
  const g=f.move(-28.29+8.22*j,0,0,1,0)
  g.block(0,3.242,0,3.422,.749,.171,p.coal)
  const title=['Orange Line','Commuter Rail','Buses','Exit   •   Forsyth'][j%4]
  const color=[k.art.line,k.art.mauve,'#ffbd32','#9d3634'][j%4]
  const label=k.art.label(title,'',color,j%2?'#fff':'#202328',249)
  for(const t of sides)label(g.move(0,0,0,0,t),0,3.291,.092,3.314,.646)
  for(const t of sides)g.detail.beam([1.317*t,3.938,0],[1.317*t,8.451,0],.031,p.steel)
 }
}

function cylinder(k,x){
 const f=k.frame(x,-4.954,level)
 f.lathe(0,0,[[1.062,-.048],[1.044,3.991],[.955,7.941,steel],[.953,8.061,p.iron],
 [1.043,8.298,p.enamel],[1.172,8.586,p.alum]],warm,11,6)
 for(const t of sides){
  const g=f.move(0,0,.992*t,0,t)
  k.art.directory(g,0,.533,.081,.996,1.971)
  k.art.label('Buses')(g,0,2.611,.084,1.129,.374)
 }
}

const upper=9.526,spring=13.347
function underpass(k,lo,hi){
 const {cross}=k
 const f=cross(.558,(lo+hi)*.5,upper,1)
 const width=hi-lo
 // A shallow segmental concrete arch at each end of the underpass.
 for(const t of sides){
  const g=f.move(0,0,t*6.841,0,t)
  const arc=(j,n)=>[-width*.5+width*j/n,-.886-.687*(2*j/n-1)**2]
  for(let j=0;j<12;j++){
   const [a,h]=arc(j,12),[b,y]=arc(j+1,12)
   g.poly([g.p(a,h,.278),g.p(b,y,.278),g.p(b,.076,.278),g.p(a,.076,.278)],p.putty,4)
   g.poly([g.p(a,h,.279),g.p(b,y,.279),g.p(b,y,-1.162),g.p(a,h,-1.162)],p.granite,4)
   g.beam([a,h,.286],[b,y,.286],.08,p.alum,4)
  }
  g.block(0,-.503,.34,2.86,.425,.102,p.iron)
  k.art.label('BUSES ONLY','','#232426','#ffcd4e',151)(g,0,-.458,.412,2.744,.354)
 }
 for(const t of sides){
  const g=f.move(t*width*.5,0,0,-t,0)
  g.block(0,-6.321,-.236,13.967,5.801,.48,clay,2)
  g.block(0,-6.328,.037,14.071,1.803,.189,p.granite,4)
  g.block(0,-2.038,-.011,14.067,.326,.188,teal)
  for(const x of [-6.426,-1.97,1.97,6.426]){
   g.block(x,-6.32,.053,.377,5.692,.246,p.concrete,4)
   g.detail.block(x,-4.449,.182,.232,1.783,.059,p.ochre)
   for(const h of [-4.132,-3.622,-3.112])g.detail.block(x,h,.212,.241,.115,.018,p.iron)
  }
  f.detail.block(0,-.831,t*2.536,width*.556,.132,.27,p.glow,16)
  k.lamp(f,0,-.831,t*2.536,.621,p.glow,k.ground(.558,(lo+hi)*.5)-upper)
 }
}

function transverse(k){
 // The west side is level with Forsyth Street. The concourse steps up
 // within one barrel vault to clear both bus lanes at the lower lobby.
 const center=.558,depth=83.811,length=13.808,z=-27.409,hy=upper-level,cap=spring-level
 const f=k.cross(center,z,level,1),roof=f.move(0,cap,0)
 f.block(-26.312,-.545,0,31.19,.565,length,p.putty,5)
 f.block(-6.254,-.545,0,8.946,.558,length,p.smoke,4)
 f.block(-6.305,-1.687,0,8.944,1.148,length,p.granite,4)
 stairs(f.move(-10.717,.021,1.13),7.451,hy,8.958,{moving:true,trim:steel})
 for(const t of sides){
  const panel=f.move(-6.224,0,1.13+t*3.779,0,t)
  panel.poly([panel.p(-4.496,0,0),panel.p(4.496,0,0),panel.p(4.496,hy,0)],p.granite,4)
 }
 lift(k,k.cross(-3.819,-21.959,level,1),2.847,hy,{metal:steel})
 // A cut-out in the high deck leaves room above the steps at the
 // Columbus Avenue bus entrance, on the curb just before the first lane.
 f.block(20.068,hy-.716,-5.071,43.675,.724,3.673,p.putty,5)
 for(const [a,b] of [[-1.77,5.846],[11.228,41.908]]){
  f.block((a+b)*.5,hy-.716,1.808,b-a,.724,10.163,p.putty,5)
 }
 vault(roof,depth+1.118,length+.746,6.544,{color:0xc6c7c2,rib:0xb8bcb5,step:6.268,sky:.56})
 mobiles(roof,15,78.194,2.021)
 for(const t of sides){
  const a=f.move(0,0,6.849*t,0,t)
  curtain(a.move(t*-18.137,0,0),32.776,cap,{rail:steel,tint:0x8ca09c,bottom:.948,step:2.193})
  // Openings in the north wall meet the two busway galleries.
  const sections=t>0?[[-1.746,41.908]]:[[-1.746,1.064],[5.814,21.27],[26.16,41.908]]
  for(const [l,r] of sections)curtain(a.move(t*(l+r)*.5,hy,0),r-l,cap-hy,{rail:steel,tint:0x8ca09c,bottom:.635})
  for(let j=0;j<=14;j++){
   const x=depth*(j/14-.5),h=x> -1.746?hy:0
   if(t<0&&(x>1&&x<5.9||x>21&&x<26.2))continue
   f.lathe(x,6.641*t,[[.398,h],[.382,h+.619],[.256,h+.783,p.rail],[.248,cap-.443],[.474,cap+.026,p.alum]],p.concrete,8)
   if(j===14)continue
   f.detail.block(x+2.756,cap-.424,4.683*t,3.81,.143,.385,p.glow,16)
  }
  // Ground-level walls beside the two tunnels. The solid footprints
  // also leave both corridors clear for pedestrians and vehicles.
  for(const [l,r] of [[-69.278,-66.394],[-57.69,-48.161],[-40.66,-25.558]]){
   const L=t>0&&l===-40.66?-31.675:l
   a.block(t*(z-(L+r)*.5),-1.735,0,r-L,hy+1.723,.341,p.concrete,4)
   a.block(t*(z-(L+r)*.5),-1.782,.164,r-L,1.778,.244,clay,2)
  }
 }
 underpass(k,-48.161,-40.66)
 underpass(k,-66.394,-57.69)
 const g=k.gate('buses')
 const high=upper-k.ground(7.65,-35.953)
 entrance(k,'buses',{width:8.577,height:high-.686,doors:6,metal:teal,
  board:k.art.sign,address:'LOWER BUSWAY',gates:false})
 g.block(0,-.241,-1.844,8.593,.25,3.632,p.concrete,4)
 g.block(0,high-.661,-.061,8.579,.667,.392,p.concrete,4)
 for(const t of sides){
  g.block(t*4.337,-.334,-.23,.358,high+.34,.714,p.granite,4)
  g.block(t*4.341,-.391,-.116,.454,1.481,.716,clay,2)
 }
 stairs(g.move(0,.01,-1.031,1,0),5.229,high,9.39)
 flag(k,g.move(-3.865,0,1.197))
 // Exposed tile, broad column capitals and pendant luminaires at
 // different drop heights above the two landings.
 for(let j=-6;j<=6;j++){
  const x=j*5.843,h=x> -8?hy+3.075:4.306
  for(const t of sides){
   const z=3.636*t
   f.detail.beam([x,h+.194,z],[x,cap+5.837,z],.023,p.steel)
   f.detail.lathe(x,z,[[.06,h+.534],[.411,h+.153],[.413,h+.08,p.alum],
    [.306,h+.013,p.glow,16],[0,h,p.glow,16]],steel,9)
   if(j%2===0)k.lamp(f,x,h,z,.442,p.glow,x> -8?hy:0)
  }
 }
 for(const a of [-3.49,4.189])cylinder(k,a)
 for(let i=0;i<3;i++){
  const x=[-31.462,-13.285,24.56][i],h=i===2?hy:0
  const g=f.move(x,h,0,1,0)
  g.block(0,2.857,0,6.878,.838,.146,p.coal)
  for(const t of sides){
   const front=g.move(0,0,0,0,t)
   k.art.label('Orange Line','All trains',k.art.line,'#191c1c',263)(front,-1.791,2.895,.081,3.019,.747)
   k.art.label('Commuter Rail','Tracks 1 • 2 • 3',k.art.mauve,'#ffffff',278)(front,1.599,2.895,.081,3.466,.747)
   front.detail.beam([2.989,3.666,0],[2.989,cap+2.973-h,0],.031,p.rail)
  }
 }
 faregates(k.frame(.61,-9.218,level),7)
}

function terminal(k){
 const f=k.gate('columbus')
 const x=3.773,z=-78.692
 const hall=k.facing(x,z,5.073,.893,.452)
 hall.block(0,-1.71,0,22.651,1.713,10.76,p.granite,4)
 for(const t of sides){
  curtain(hall.move(0,0,t*5.198,0,t),22.617,4.837,{rail:steel,tint:p.sky,bottom:.981})
  hall.block(0,4.69,5.174*t,22.628,.474,.381,steel,6)
 }
 vault(hall.move(0,5.05,0),22.757,10.659,4.545,{color:p.rail,rib:p.alum,sky:.73})
 entrance(k,'columbus',{width:11.143,height:5.243,doors:6,metal:steel,shade:1.377,
  address:'COLUMBUS AVENUE',board:k.art.sign})
 vault(f.move(0,4.993,-2.159,1,0),4.351,11.356,4.68,{color:teal,rib:teal,sky:1,n:16,step:1.91})
 f.block(0,-.798,-2.096,11.328,.813,4.406,p.granite,4)
 for(const t of sides){
  f.block(t*5.756,-.596,-1.024,.674,5.676,2.381,clay,2)
  f.block(t*5.739,4.804,-1.127,.783,.319,2.551,warm)
  f.detail.block(t*2.45,4.686,-2.476,.232,.176,3.624,p.glow,16)
 }
 flag(k,f.move(5.322,0,1.716))
}


function atTrackTwo(k){
 const g=k.gate('track2')
 const commuter=k.art.label('Ruggles','COMMUTER RAIL   •   TRACK 2',k.art.mauve,'#ffffff',349)
 entrance(k,'track2',{width:5.951,height:4.133,top:3.607,doors:2,board:commuter,metal:p.rail,gates:false,disc:false})
 g.block(0,-.544,-3.144,6.123,.571,6.381,p.granite,4)
 g.block(0,4.092,-3.166,6.409,.233,6.973,p.alum,6)
 g.block(0,4.303,-3.166,6.531,.193,7.113,p.steel,6)
 g.block(0,-.383,-6.136,5.977,4.593,.421,clay,2)
 for(const t of sides){
  const side=g.move(2.911*t,0,-3.118,t,0)
  curtain(side,6.176,4.117,{rail:p.steel,bottom:.961,tint:p.sky})
  g.detail.block(t*1.635,3.988,-2.873,.15,.113,4.83,p.glow,16)
 }
 flag(k,g.move(-3.236,0,1.174))
 // Extend the shelter along the old Track 2 waiting area, where the
 // separate survey used to leave a featureless 29 metre-long block.
 const roof=k.frame(-277.217,-29.656,k.ground(-282.48,-32.56))
 roof.block(0,3.468,.137,30.124,.298,5.277,p.rail,6)
 roof.block(0,3.648,.112,30.264,.172,5.373,steel)
 roof.block(0,3.39,-2.42,30.222,.183,.123,p.purple)
 for(const x of [-14.556,-9.353,-1.381,2.571,6.517,10.463,14.409]){
  roof.block(x,-.429,.33,.183,3.968,.209,p.rail)
  for(const q of sides)roof.beam([x,2.642,.33],[x,3.361,q*1.857],.087,steel,4)
 }
 for(const [a,w] of [[-11.619,6.187],[6.108,16.332]]){
  const back=roof.move(a,0,2.466,0,-1)
  curtain(back,w,3.503,{rail:p.rail,bottom:.372})
  bench(back.move(0,.026,.844),3.121,p.rail)
  commuter(back,0,1.753,.136,3.77,.775)
  k.strip(back,0,3.277,1.891,w*.917,.096,.183,.729)
 }
}

// The Ruggles Street gate is exit-only in GTFS. This covered stair and
// landing face away from the station. No new street boarding point.
function southExit(k){
 const center=-.541,start=65.066,run=10.928,end=start+run,door=88.964
 const height=k.ground(door,center)+.163,eave=3.247
 const foot=k.frame(start,center)
 foot.block(-.568,-1.339,0,1.152,1.338,4.477,p.granite,4)
 stairs(foot,3.984,height,run,{trim:p.alum})
 const length=door-end
 const top=k.frame(end+length*.5,center,height)
 top.block(0,-.723,0,length+.135,.722,4.546,p.concrete,4)
 top.block(0,-.22,0,length+.199,.216,4.639,steel)
 vault(top.move(0,eave,0),length+.53,4.56,1.262,{rib:steel,sky:.661,n:10,step:6.764})
 for(const t of sides){
  const side=top.move(0,0,t*2.178,0,t)
  curtain(side,length,eave,{rail:steel,bottom:1.01,step:1.599})
  k.strip(top,0,eave-.126,t*1.284,length*.897,.123,.161,.618)
  for(const a of [-.371,.184,.358]){
   top.block(a*length,-height-1.366,t*1.722,.386,height+.836,.461,p.granite,4)
  }
  const z=t*2.173
  foot.block(-.541,.01,z,1.196,.985,.127,p.granite,4)
  foot.block(-.541,.99,z,1.196,.079,.154,p.alum)
  const quad=(y,Y)=>[foot.p(0,y,z),foot.p(run,height+y,z),foot.p(run,height+Y,z),foot.p(0,Y,z)]
  foot.poly(quad(-.421,1.057),p.granite,4)
  foot.detail.glaze(quad(1.057,eave),p.sky)
  for(let j=0;j<=6;j++)foot.block(j*run/6,j*height/6,z,.104,eave+.059,.13,steel)
  for(const h of [1.063,2.304,eave]){
   foot.beam([0,h,z],[run,height+h,z],.066,steel,4)
  }
 }
 foot.poly([foot.p(0,eave,-2.211),foot.p(run,eave+height,-2.211),
  foot.p(run,eave+height,2.211),foot.p(0,eave,2.211)],p.rail,6)
 for(let j=1;j<5;j++){
  const f=foot.move(run*j/5,height*j/5,0)
  k.strip(f,0,eave-.129,0,.144,.087,2.982,.622)
 }
 const gate=k.cross(door,center,height,1)
 curtain(gate,4.415,eave,{rail:steel,bottom:0,step:1.138})
 const label=k.art.label('Exit only','Ruggles Street','#8c302b','#fff',192)
 for(const t of sides){
  gate.detail.block(.582*t,.089,.092,.097,2.301,.076,p.rail)
  gate.detail.block(.582*t,1.018,.119,1.079,.113,.067,p.alum)
 }
 gate.block(0,2.345,.077,3.177,.739,.193,p.iron)
 label(gate,0,2.381,.184,3.061,.657)
 const sign=k.cross(start,center,0,-1)
 sign.block(0,2.417,0,3.178,.722,.213,p.iron)
 label(sign,0,2.443,.117,3.082,.657)
}

function platforms(k){
 viaductWalls(k)
 wings(k,-62.102,-16.883)
 wings(k,17.247,58.462)
 lift(k,k.cross(-.131,0,0,1),3.094,level,{metal:p.alum,outer:p.sky})
 for(const t of sides){
  const a=t<0?-16.926:17.253
  stairs(k.frame(a,0,0,-t),4.212,level,10.311,{moving:true,trim:p.alum})
  const f=k.cross(a,0,0,t)
  f.block(0,2.586,0,4.761,.661,.167,p.iron)
  k.art.label('Exit   •   Ruggles','Buses   •   Commuter Rail')(f,0,2.629,.091,4.587,.556)
  for(const q of sides){
   f.block(2.266*q,0,0,.174,4.216,.197,p.rail)
   f.block(1.757*q,3.243,0,.072,.944,.089,p.rail)
   const wall=k.frame(a-t*5.127,q*2.306,0,q)
   curtain(wall,10.282,4.348,{bottom:.243,rail:p.rail,tint:p.sky})
   wall.block(0,3.892,0,10.366,.264,.258,p.alum)
   k.strip(wall,0,3.239,1.211,11.357,.124,.213,.84)
  }
  f.block(0,4.152,-5.246,4.946,.268,10.601,p.alum,6)
  const kiosk=k.curve(t*24.36,0,0,t)
  curtain(kiosk,6.44,2.834,{bottom:.336,rail:steel})
  kiosk.block(0,2.736,0,6.711,.151,2.361,p.rail,6)
  for(const q of sides){
   const glass=kiosk.move(0,0,q*.137,0,q)
   bench(glass.move(0,.041,.399),3.534,p.rail)
   k.art.blade(glass,0,1.965,.029,4.828,.632)
   k.art.directory(glass,2.582,.515,.033,.871,1.879)
  }
 }
 furniture(k,{height:3.625,names:[-48.442,-32.823,32.178,46.491],
  sets:[-55.116,-39.761,38.394,52.576],board:[-51.98,-30.628,30.351,50.382],finish:p.rail})
}
export function ruggles(k){
 platforms(k)
 transverse(k)
 westHall(k)
 terminal(k)
 muralGate(k)
 busway(k,upper)
 southExit(k)
 atTrackTwo(k)
}
