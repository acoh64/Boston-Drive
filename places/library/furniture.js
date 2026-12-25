import * as T from 'three'
import {passenger} from '../../passengers.js'
import {ink,rect} from '../../panels.js'
import {axis,desks,floorY as Y} from './plan.js'
import {archivolt,bookcase,spandrel} from './details.js'
import {M,bronze,gold,oak,honey,ebony,iron} from './finishes.js'
const {PI,cos,sin}=Math

// Turned stretchers, a bowed crest rail and five splayed back spindles.
// A single chair is drawn 256 times from the same vertex buffer.
function windsor(B,f){
 const black=0x271b14,polish=0x4c3020
 f.block(0,.431,0,.433,.049,.407,black,M.oak)
 for(const i of [-1,1]){
  for(const s of [-1,1])f.beam([s*.209,.006,i*.193],[s*.142,.442,i*.148],.024,black,5)
  f.beam([i*.184,.196,-.179],[i*.184,.196,.178],.018,polish,5)
  f.beam([i*.192,.458,-.113],[i*.21,.688,-.119],.022,black,5)
  f.beam([i*.21,.688,-.119],[i*.224,.699,.173],.025,black,5)
 }
 f.beam([-.19,.193,0],[.19,.193,0],.017,black,5)
 let last
 for(let j=-3;j<=3;j++){
  const x=j*.079
  const crest=[x,.982-.0155*j*j,.271-.008*j*j]
  f.beam([x*.776,.476,.18],crest,.017,black,5)
  if(last)f.beam(last,crest,.036,black,6)
  last=crest
 }
}
function trestle(B,f){
 f.block(0,.72,0,1.105,.071,3.252,0xac6e37,M.desk)
 f.block(0,.656,0,1.074,.068,3.222,oak,M.oak)
 for(const i of [-1,1]){
  f.block(.441*i,.594,0,.06,.069,3.092,ebony,M.oakZ)
  f.block(.549*i,.745,0,.011,.013,3.234,honey,M.oakZ)
  f.block(0,.127,1.23*i,.885,.083,.093,oak,M.oak)
  for(const s of [-1,1])f.lathe(s*.372,i*1.23,
   [[.061,0],[.078,.059],[.067,.136],[.068,.217],[.039,.37],[.079,.513],[.068,.576],[.078,.692]],oak,7,M.oak)
 }
 f.block(0,.136,0,.074,.106,2.531,oak,M.oakZ)
}
function lamp(B,f){
 f.lathe(0,0,[[.119,.791],[.116,.803],[.078,.821],[.059,.823],[.018,.876],
  [.016,1.27],[.034,1.304],[.023,1.34],[.003,1.36]],gold,10,M.brass)
 for(const side of [-1,1]){
  f.beam([0,1.281,0],[side*.183,1.312,0],.016,gold,8)
  f.beam([side*.183,1.312,-.18],[side*.183,1.312,.18],.013,gold,7)
  const x=side*.183
  const point=(j,z)=>f.p(x+.112*cos(j*PI/10),1.169+.116*sin(j*PI/10),z)
  for(let j=0;j<10;j++){
   const a=point(j,-.177),b=point(j,.177),c=point(j+1,.177),d=point(j+1,-.177)
   B.poly([a,b,c,d],0x169c57,M.shade,[0,j/10,1,j/10,1,(j+1)/10,0,(j+1)/10])
   B.poly([a,d,f.p(x,1.169,-.177)],0x097044,M.shade)
   B.poly([b,c,f.p(x,1.169,.177)],0x116845,M.shade)
  }
  for(const s of [-1,1]){
   f.beam([x,1.314,.179*s],[x,1.206,.183*s],.009,gold,5)
   f.block(x+s*.108,1.151,0,.012,.022,.359,0x094933)
  }
  f.block(x,1.161,0,.21,.011,.344,0xffeb96,M.globe)
 }
}
function volume(f,x,y,z,w,d,h,col=0x3d5443){
 f.block(x,y,z,w,.008,d,col)
 f.block(x,y+.008,z,w-.015,h-.016,d-.021,0xe8d0a8)
 f.block(x,y+h-.008,z,w,.008,d,col)
 f.block(x-w*.5,y,z,.013,h,d,col)
}
function study(B,art){
 const page=art.plate('Student journal',171,114,(c,w,h)=>{
  rect(c,0,0,w,h,'#e5d6b9')
  for(let i=0;i<2;i++)for(let j=0;j<18;j++){
   const len=47+((j*31+i*4)%19)
   rect(c,10+i*85,9+j*5.52,len,1.2,'#84715a')
  }
  rect(c,83,0,4,h,'#cfb999')
  rect(c,88,0,3,67,'#942b16')
 })
 for(const desk of desks){
  const {x,d,n}=desk
  const f=B.frame(x,-d,1,0,Y)
  const sign=art.plate('Reading desk '+n,62,34,(c,w,h)=>{
   rect(c,0,0,w,h,'#4a2918')
   rect(c,2,2,w-4,h-4,'#deb970')
   ink(c,n,w/2,h/2+1,0,w-7,'#26170d','bold 28px Georgia')
  })
  const side=desk.row
  const label=B.frame(x,-d+side*1.628,side,0,Y)
  sign(label,0,.669,.004,.165,.107)
  if(n%6===0&&n!==18){
   volume(f,-.265,.792,.612,.228,.284,.061)
   volume(f,-.278,.853,.609,.203,.261,.054,0x762f23)
  }
  if(n%3===1||n%7===0){
   const a=n%2?-1:1,z=(n%4-1.5)*.782
   passenger(B,f,a*.815,.457,z,62+n*7,{turn:a*PI/2,indoor:true,shorts:false,lean:.058,size:.981,cap:false})
   const g=B.frame(x+a*.302,z-d,0,a,Y+.793)
   g.block(0,0,0,.384,.011,.245,0x783729)
   page.face([g.p(-.188,.013,.12),g.p(.188,.013,.12),g.p(.188,.013,-.12),g.p(-.188,.013,-.12)])
   g.beam([.206,.019,.082],[.263,.019,-.102],.005,0xffcc52,6)
  }
 }
}
export function readingTables(kit,art){
 const chairs=[],lamps=[],tables=[]
 for(const {x,d} of desks){
  tables.push([x,Y,-d])
  for(const s of [-1,1]){
   lamps.push([x,Y,-d+s*.815])
   for(let i=-1.5;i<=1.5;i++)chairs.push([x+s*.806,Y,-d+i*.782,s*PI/2])
  }
 }
 kit.section('McKim · 32 oak tables',trestle,tables)
 kit.section('Black Windsor armchairs',windsor,chairs)
 kit.section('Bates Hall · paired green shades',lamp,lamps)
 kit.section('Bates Hall · readers and desk numbers',B=>study(B,art))
}

function divider(B,f,art,reverse){
 for(const s of [-1,1]){
  const a=s*3.438
  bookcase(f,art,a,0,4.334,reverse?42:17,2.84)
  f.block(s*1.227,0,.222,.122,2.89,.456,ebony,M.oak)
  f.block(s*1.197,.165,.452,.137,2.269,.1,honey,M.oak)
  f.block(s*1.22,2.461,.426,.197,.077,.17,ebony,M.oak)
  for(let i=0;i<2;i++){
   const x=(1.52+3.786*i)*s
   f.lathe(x,.212,[[.108,2.839],[.141,2.962],[.069,3.051],[.058,3.284],[.154,3.319],
    [.25,3.391,0xffe7a3,M.globe],[.277,3.579,0xffedb8,M.globe],[.187,3.731,0xffefc7,M.globe],
    [.035,3.813,0xffe9b5,M.globe],[.01,3.899]],gold,12,M.brass)
  }
 }
 spandrel(B,f,0,2.117,1.163,.193,3.529,oak,M.oak)
 archivolt(B,f,0,2.117,1.163,.205,.437,.437,honey,M.oak)
 archivolt(B,f,0,2.117,1.218,.052,.446,.023,ebony)
 for(const [h,w,c] of [[3.421,2.436,ebony],[3.51,2.667,honey],[3.581,1.571,ebony]])
  f.block(0,h,.21,w,.096,.444,c,M.oak)
 for(const s of [-1,1]){
  f.block(.722*s,3.612,.21,.118,.732,.391,oak,M.oak)
  f.block(s*.7,4.21,.21,.101,.167,.307,oak,M.oak)
 }
 const face=art.plate('Clock dial',298,298,(c,w,h)=>{
  c.translate(w/2,h/2)
  function disk(r,color){c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill()}
  disk(148,'#2a170d');disk(142,'#9a5b2d');disk(134,'#dcb365');disk(129,'#342317');disk(124,'#ffd997')
  for(let j=0;j<60;j++){
   c.rotate(PI/30)
   rect(c,-1.1,-119,2.2,j%5===4?8:4,'#372316')
  }
  for(let i=1;i<=12;i++){
   const a=PI*i/6
   ink(c,i,95*sin(a),-95*cos(a),0,39,'#37251c','bold 33px Georgia')
  }
  disk(11,'#35210d')
 })
 face(f,0,3.533,.517,1.421,1.421)
 archivolt(B,f,0,4.243,.748,.154,.487,.412,oak,M.oak)
 archivolt(B,f,0,4.243,.915,.05,.475,.361,ebony)
 f.block(0,4.251,.235,1.261,.443,.274,ebony,M.oak)
}
export function clocks(v,kit,art){
 const clocks=[]
 kit.section('Bates Hall · clock screens',B=>{
  for(const side of [-1,1])for(const direction of [-1,1]){
   const x=side*26.416
   divider(B,B.frame(x,-axis,0,direction,Y),art,side!==direction)
   clocks.push([x-direction*.532,Y+4.243,-axis,-direction*PI/2])
  }
 })
 const narrow=kit.section('Clock · minutes',(B,f)=>f.block(0,-.052,0,.036,.557,.019,iron),clocks)
 const thick=kit.section('Clock · hours',(B,f)=>f.block(0,-.061,.025,.053,.409,.022,bronze),clocks)
 const rotate=new T.Matrix4(),base=new T.Matrix4()
 let previous
 return ()=>{
  const hour=v.g.weather?.hour??14.75
  if(hour===previous)return
  previous=hour
  for(const [i,[x,y,z,a]] of clocks.entries()){
   for(const mesh of [narrow,thick]){
    rotate.makeRotationZ(-hour*PI*(mesh===narrow?2:1/6))
    base.makeRotationY(a).multiply(rotate).setPosition(x,y,z)
    mesh.setMatrixAt(i,base)
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
}
