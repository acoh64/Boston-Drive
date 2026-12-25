import {ink,rect} from '../../panels.js'
import {sign} from '../eye/signs.js'
import {passenger} from '../../passengers.js'

const {cos,sin,PI,round}=Math
const cast=0xc9c1b1,cap=0xb6ad9e,graphite=0x373e48,navy=0x202f43
const enamel=0xe3ded0,metal=0xa4a6a3,rust=0x8f4e35,zinc=0x507170

// The large cylindrical returns sit astride the jogs in the survey.
// Thin vertical standing seams make the skin legible from the highway.
function drum(V,x,z,r,base=true){
 const {f}=V
 const y=base?2.544:13.162
 f.lathe(x,z,[[r*.961,y],[r*.961,13.201],[r,13.309],[r,40.296],[0,40.307]],graphite,42)
 if(base)f.lathe(x,z,[[r*1.01,y],[r*1.01,5.311],[r*.96,5.341]],rust,42,2)
 for(let j=0;j<42;j++){
  const a=j*PI/21
  const pole=(y,h,R)=>f.block(x+R*cos(a),y,z+R*sin(a),.022,h,.024,0x1d252c)
  pole(13.299,26.988,r)
  if(base)pole(5.281,7.947,r*.961)
 }
 for(const h of [21.123,29.257,36.764,40.273])f.lathe(x,z,[[r+.012,h],[r+.012,h+.062]],0x272b31,42)
}

function precast(V,q,first=3.041,end=false){
 const {w,f}=q
 function belt(y,h,work=false){
  const n=Math.max(1,round(w/2.151))
  for(let i=0;i<n;i++){
   const x=(i+.5)*w/n
   f.block(x,y,-.463,w/n-.008,h,.931,i%4===2?0xbeb8ad:cast,4)
   if(work)for(const k of [-1,1]){
    f.panel(x+k*w/n*.283,y+.317,.012,.036,.043,0x807c70)
    f.panel(x+k*w/n*.283,y+h-.315,.012,.036,.043,0x807c70)
   }
  }
  f.block(w/2,y-.058,-.085,w+.027,.056,.215,cap)
 }
 function panes(y,h,n,z=-.124){
  for(let j=0;j<n;j++){
   const x=(j+.5)*w/n
   V.windows.open(f,x,y,z,w/n+.024,h,1,1)
   f.block(x-.5*w/n,y,z+.047,.095,h,.097,navy)
   if((j+y*10|0)%5===0)f.panel(x,y+.063,z+.077,w/n-.117,h*.12,0xc8c5ac)
  }
 }
 function vent(y,h){
  f.block(w/2,y,-.216,w,h,.282,0x151c21)
  for(let x=.051;x<w;x+=.145)f.block(x,y,-.042,.035,h,.135,graphite)
 }
 if(first<10){
  f.block(w/2,1.031,-1.154,w,4.508,.559,rust,2)
  panes(5.487,7.794,Math.max(2,round(w/1.383)),-1.134)
  for(const y of [7.107,10.141])f.block(w/2,y,-1.024,w,.061,.155,metal)
  for(const s of [-1,1])f.block(w/2+s*(w/2-.211),2.756,-.689,.441,10.631,1.32,cast,4)
 }else f.block(w/2,first,-.452,w,13.423-first,.936,cast,4)
 const n=Math.max(1,round(w/2.882))
 for(let i=0;i<5;i++){
  const y=13.341+i*4.793
  belt(y,1.863,true)
  if(i===1)vent(y+1.842,2.973)
  else panes(y+1.854,2.941,n)
 }
 belt(37.296,3.148)
 if(!end&&w>5){
  for(const s of [-1,1]){
   const x=w/2+s*(w/2-.266)
   f.block(x,12.714,-.102,.477,27.746,.289,cast,4)
   for(let i=0;i<5;i++)f.block(x,13.177+4.793*i,.007,.543,2.157,.245,cast,4)
  }
 }
}

function blade(V,q){
 const {w,f}=q
 const sign=V.art.plate('Blossom flag',144,452,(c,w,h)=>{
  rect(c,0,0,w,h,'#f1f0e9')
  c.save();c.translate(w/2,157);c.rotate(-PI/2)
  ink(c,'Cox',0,0,70,219,'#192838')
  c.restore()
  rect(c,30,373,84,12,'#4684b0')
  for(let i=0;i<4;i++)rect(c,32+i*22,306,12,59,'#4684b0')
  rect(c,30,288,84,12,'#4684b0')
  c.fillStyle='#4684b0';c.beginPath();c.moveTo(27,278);c.lineTo(72,261);c.lineTo(117,278);c.fill()
 })
 const x=w-.45,y=8.811
 for(const h of [y,y+3.35])f.beam([x,h,-.79],[x,h,1.677],.047,navy)
 sign.face([f.p(x,y,1.562),f.p(x,y,.464),f.p(x,y+3.338,.464),f.p(x,y+3.338,1.562)])
}

function lowerWing(V){
 // splayed north-east corner under the drawn metal roof canopy
 const arc=[[-180.792,-5.22],[-180.562,-.455],[-164.313,-.089]]
 for(let i=1;i<=10;i++){
  const t=1.304*i/10
  arc.push([-164.313+6.722*sin(t),-4.916+4.827*cos(t)])
 }
 arc.push([-165.37,-45.16])
 for(let i=1;i<arc.length;i++){
  const q=V.along(...arc[i-1],...arc[i]),{f,w}=q
  f.block(w/2,.58,-.229,w+.07,8.823,.482,rust,2)
  f.block(w/2,9.353,-.12,w+.131,.135,.279,metal)
  const n=Math.max(1,round(w/1.624))
  if(i!==arc.length-1){
   V.windows.open(f,w/2,9.484,-.137,w+.104,2.772,1,1)
   for(let j=0;j<n;j++)f.block(w*j/n,9.487,-.061,.051,2.773,.111,metal)
  }else f.panel(w/2,9.476,-.144,w,2.79,0x6895ad,11)
  f.block(w/2,12.222,-.042,w+.17,1.211,.712,0x334748)
  f.block(w/2,12.998,.178,w+.319,.292,1.449,zinc,4)
  f.block(w/2,13.263,.284,w+.39,.145,1.586,0x597776)
  if(i===2){
   f.block(7.549,7.582,.106,14.796,.241,.351,0x415357)
   for(let j=0;j<14;j++)f.panel(.865+j*1.064,7.537,.277,.743,.041,0xdfe4cf,16)
   sign(V,f,1.107,6.114,.041,.629,.257,'AMBULANCE','#f7f5ed','#b82d14')
  }
 }
 const q=V.S.ground(-181.975,-.578)
 q.lathe(0,0,[[.334,-.238],[.335,1.421],[.242,1.447],[.246,9.682]],0xb6ae9f,16)
 q.lathe(0,0,[[.248,1.449],[.251,9.671]],zinc,16)
 V.f.block(-181.717,13.042,-2.288,3.07,.37,5.349,0x444e53)
}


function entrance(V){
 const {S}=V
 const path=[[-191.09,-53.1],[-194.445,-51.38],[-194.49,-47.27],
  [-193.5,-43.04],[-192.35,-39.85],[-190.85,-37.74]]
 for(let i=1;i<path.length;i++){
  const {f,w}=V.along(...path[i-1],...path[i])
  f.block(w/2,.969,-.429,w+.142,2.962,.888,cast,4)
  f.block(w/2,8.328,-.427,w+.329,1.22,1.544,zinc,4)
  f.block(w/2,9.418,-.368,w+.403,.18,1.966,0x62847d)
  f.block(w/2,8.314,-.117,w+.125,.128,1.089,0x313630)
  f.block(w/2,8.266,.189,.263,.072,.159,0xffe3bd,16)
  f.block(0,3.872,-.016,.112,4.538,.111,metal)
  if(i===2){
   V.windows.open(f,w/2,4.06,-.469,w,4.263,1,1)
   for(const t of [-1,1]){
    const a=w/2+t*.84
    for(const y of [3.909,5.014,6.536,8.19])f.block(a,y,-.178,1.663,.118,.074,metal)
    for(const x of [a-.774,a+.774])f.block(x,3.948,-.161,.078,2.596,.119,metal)
   }
   sign(V,f,w/2,7.013,-.096,2.487,.481,'100    BLOSSOM','#204469')
  }else{
   V.windows.open(f,w/2,4.951,-.294,w+.051,3.39,1,1)
   f.block(w/2,3.841,-.22,w+.183,1.14,.39,rust,2)
   for(let j=0;j<w;j+=1.046)f.block(j,4.861,-.23,.057,3.48,.184,enamel)
   f.block(w/2,7.094,-.203,w,.071,.155,enamel)
  }
  if(i===3){
   V.art.plate('Cox',480,128,(c,w,h)=>{
    ink(c,'COX  BUILDING',w*.5,46,61,458,'#c9b18f','bold 62px Georgia')
    ink(c,'MASSACHUSETTS GENERAL HOSPITAL',w*.5,99,27,466,'#dcc19b')
   })(f,w/2,4.217,.011,2.965,.66)
  }
 }
 S.light(V.scene,-194.744,-47.021,4.16)
 for(const [x,z]of [[-194.915,-50.443],[-194.771,-45.037],[-193.833,-41.882]]){
  const k=S.ground(x,z)
  k.lathe(0,0,[[.202,.044],[.202,.104],[.075,.126,0xed5a2b],[.071,.811,0xed5a2b],[.071,.914,0xe5e2ce],
   [.062,.984,0xed5a2b],[0,.994,0xe77846]],0x292729,10)
  S.post(x,z,.136)
 }
}

function ambulanceRow(V){
 const {S}=V
 for(const [x,z,n]of [[-179.324,.631,3],[-189.951,-10.712,5],[-190.922,-27.982,7]]){
  const f=S.ground(x,z,n===3?1:.06,n===3?0:.998)
  f.block(0,-.008,0,.043,2.3,.064,0x454648)
  f.block(0,1.732,0,.426,.605,.076,0x2a465d)
  V.art.plate('Bay '+n,178,259,(c,w,h)=>{
   rect(c,0,0,w,h,'#264362')
   ink(c,'MGH',24,36,43,114,'#fff','bold','left')
   ink(c,'Ambulance',21,74,31,142,'#fff','bold','left')
   ink(c,String(n),54,146,91,130)
   ink(c,n===3?'→':'←',51,217,53,145)
  })(f,0,1.735,.043,.423,.591)
 }
 // Park real vehicles in the wider pockets of the measured curb.
 // Both the body and the mirror clearance stay off the travel lane.
 S.park(-192.964,-34.119,.044,7,0xf1f1ee)
 S.park(-192.515,-21.074,.046,7,0xeff1f4)
 S.park(-192.004,-10.144,.041,0,0xe1e6e4)
 S.clear((x,z)=>x>-194.33&&x< -186&&z>-40.432&&z< -6.922)
 S.surface([[-194.484,-39.226],[-191.741,-39.344],[-190.219,-5.029],[-192.987,-4.823]],0x5f6162,4,.064)
 for(const z of [-39.078,-28.453,-15.576,-6.361]){
  const x=-192.946+(z+39)*.043
  S.path(x-1.369,z,x+1.352,z-.141,.077,0xd6d3c3,0,.091)
 }
 const q=S.ground(-187.939,-3.659)
 q.block(0,.03,0,1.81,.479,.665,rust,2)
 q.block(0,.46,0,1.876,.089,.71,0x998d7f,4)
 passenger(V.B,q,.08,.599,.245,2789,{pose:'phone',turn:PI*.837,coat:0x424458})
}

export function cox(V){
 const sides=[
  [-192.608,-61.78,-190.356,-48.942],[-190.356,-48.942,-192.028,-44.47],
  [-192.028,-44.47,-189.687,-31.14],[-189.687,-31.14,-190.994,-26.318],
  [-190.994,-26.318,-188.67,-13.17],[-188.67,-13.17,-188,-9.27],
  [-188,-9.27,-187.08,-4.1],[-187.08,-4.1,-173.93,-6.42],
  [-173.93,-6.42,-174.86,-11.79],[-174.86,-11.79,-169.8,-17.23],[-169.8,-17.23,-178.074,-64.34]
 ]
 for(const [i,line]of sides.entries()){
  const q=V.along(...line)
  precast(V,q,i>=8?13.16:i===1?9.44:3.03,i>6)
  if(i===4)blade(V,q)
 }
 for(const [x,z,r]of [[-190.337,-46.793,2.094],[-189.219,-28.623,1.931],[-188.276,-11.142,1.951],
  [-172.997,-13.527,3.164]])drum(V,x,z,r,z!==-13.527)
 V.along(-174.43,-43.57,-178.08,-64.34).f.block(10.584,1.211,-.229,21.227,12.23,.484,rust,2)
 lowerWing(V);entrance(V);ambulanceRow(V)
}
