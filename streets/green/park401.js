// The original Sears warehouse occupies a full block. Local X follows
// the Park Drive elevation. The central tower and end bays step outward.
import * as T from 'three'
import {batch} from '../../architectural.js'
import {atTable} from '../../shops/guests.js'
import {roomFinish,glazing} from '../../shops/showcases.js'
import {word} from './fixtures.js'
import {marketGreen} from './rink.js'

const {cos,sin,PI}=Math
const brass=0xc7a571,buff=0xe4c28d,pier=0xdabb8b,cap=0xf2d6ab,metal=0x26282a
const warm=0xffe2b5,window=0xbecfda,steel=0x64625a
const sides=[-1,1]

function opening(f,t,x,y,z,w,h,n=3,rows=3){
 f.panel(x,y,z,w,h,metal)
 f.panel(x,y+.082,z+.017,w-.145,h-.174,window,11)
 for(let j=1;j<n;j++)t.panel(x+w*(j/n-.5),y,z+.029,.066,h,metal)
 for(let j=1;j<rows;j++)t.panel(x,y+h*j/rows,z+.036,w,.039,metal)
 t.block(x,y-.055,z,w+.097,.092,.17,brass,4)
}
function endBay(kit,f,t,x,d,high,entry=false){
 const w=19.868
 f.block(x,entry?4.076:-1,d-.136,w,high-(entry?4.076:-1),.482,buff,2)
 f.block(x,high-.181,d+.071,w+.227,.268,.394,cap,4)
 for(const side of sides){
  f.block(x+side*8.436,-.534,d+.191,2.968,high+.748,.502,buff,2)
  t.block(x+side*8.436,high-1.38,d+.473,2.852,1.359,.142,brass,5)
  for(const j of [-1,0,1])t.block(x+side*8.436+j*.711,high-1.32,d+.543,.137,1.25,.106,pier)
 }
 for(const j of [-1,0,1]){
  const a=x+j*5.411,W=j?2.97:4.535
  if(!entry)opening(f,t,a,.171,d+.155,W,3.706,j?2:3)
  opening(f,t,a,6.027,d+.155,W,3.587,j?2:3)
 }
 for(const h of [4.266,5.06,9.98,10.135])f.block(x,h,d+.181,w+.162,.134,.452,cap,4)
 for(let j=-3;j<=3;j++){
  const a=x+j*1.622+(j< -1?-1.231:j>1?1.231:0)
  for(let n=0;n<6;n++){
   const y=10.722+n*3.432
   opening(f,t,a,y,d+.152,1.236,2.253,2)
   if(n===5){
    for(let k=0;k<8;k++){
     const at=k=>t.p(a+.607*cos(PI*k/8),y+2.228+.557*sin(PI*k/8),d+.154)
     kit.trim.poly([t.p(a,y+2.014,d+.154),at(k),at(k+1)],metal)
    }
   }
  }
  for(const s of sides)t.block(a+s*.696,10.248,d+.223,.168,high-10.09,.294,buff,2)
  t.block(a,30.784,d+.203,.586,high-30.781,.326,brass,4)
  t.block(a,high-.133,d+.267,.261,.714,.275,pier,5)
  if(j%2===0)t.block(a,30.185,d+.249,.144,.316,.188,warm,16)
 }
 if(entry){
  const title=word(kit.art,'TimeOut',null,'#f7e8d5','900 108px Arial',360,132)
  const mkt=word(kit.art,'M A R K E T',null,'#fffdf4','700 63px Arial',425,85)
  f.block(x,4.563,d+1.051,7.375,.948,.113,metal)
  title(t,x-2.073,4.588,d+1.141,3.11,.889)
  mkt(t,x+1.533,4.697,d+1.141,3.774,.568)
  for(const j of [-1,1]){
   f.block(x+j*4.83,.02,d+.182,1.202,4.015,.64,buff,2)
   f.block(x+j*8.347,.018,d+.24,2.719,4.018,.562,buff,2)
  }
 }
}
function wing(f,t,a,b,d,count){
 const w=b-a,x=(a+b)/2,p=w/count
 f.block(x,-1,d-.318,w+.21,32.762,.943,buff,2)
 f.block(x,31.314,d+.01,w+.282,.409,.73,pier,5)
 for(let i=0;i<count;i++){
  const q=a+(i+.5)*p
  opening(f,t,q,.212,d+.228,p*.688,3.633,3)
  opening(f,t,q,5.938,d+.228,p*.724,3.669,3)
  for(let n=0;n<6;n++)opening(f,t,q,10.608+3.437*n,d+.229,p*.738,2.397,6)
  t.block(q,30.514,d+.193,p*.667,.16,.187,cap)
  t.block(q-p/2,5.155,d+.2,.264,25.756,.295,pier,2)
 }
 f.block(x,9.996,d+.232,w,.19,.436,cap)
}
function tower(kit,f,t){
 const x=67.099
 f.block(x,-1,7.313,25.451,37.425,1.36,buff,2)
 f.block(x,-1,8.731,14.598,51.303,1.708,buff,2)
 f.block(x,36.411,7.949,14.761,13.972,3.377,buff,2)
 f.block(x,50.029,7.072,14.731,10.25,1.993,brass,2)
 for(const a of [-2,-1,0,1,2]){
  t.block(x+a*2.619,36.331,9.688,.62,14.116,.478,pier,2)
  for(let i=0;i<3;i++)opening(f,t,x+a*2.619,50.31+3.111*i,8.143,1.284,2.189,2)
  t.block(x+a*2.619,59.303,8.229,.287,1.395,.466,cap)
 }
 for(const s of sides){
  // Return windows face the market and Fenway station, respectively.
  const begin=f.p(x+s*12.773,0,s>0?7.92:.322),finish=f.p(x+s*12.773,0,s>0?.322:7.92)
  const {f:r,t:rt}=kit.between([begin[0],begin[2]],[finish[0],finish[2]],3.271)
  r.block(0,-1,-.287,7.779,37.399,.83,buff,2)
  for(const k of [-1,0,1])for(let i=0;i<9;i++)opening(r,rt,k*1.669,2.451+i*3.679,.174,1.107,2.4,2)
  for(const k of [7.16,11.098]){
   f.block(x+k*s,0,8.116,1.055,36.682,.432,pier,2)
   f.block(x+k*s,9.785,8.393,.393,.218,.334,warm,16)
  }
  for(let i=0;i<8;i++)opening(f,t,x+9.146*s,4.682+i*3.618,8.271,1.587,2.26,2)
  f.block(x+6.891*s,0,9.61,.973,50.777,.721,pier,2)
  for(const q of [3.867,4.432,6.311])t.block(x+s*q,7.109,9.843,.278,42.973,.517,pier,4)
 }
 for(let i=-2;i<=2;i++){
  for(let j=0;j<11;j++)opening(f,t,x+i*2.042,7.128+j*3.555,9.74,1.538,2.661,2)
  t.block(x+i*2.042,46.482,9.884,.573,3.312,.551,brass,5)
 }
 for(let j=-1;j<=1;j++){
  opening(f,t,x+2.521*j,.09,9.776,2.147,4.62,2,4)
  f.block(x+j*2.521,1.192,9.835,2.222,.085,.14,metal)
 }
 f.block(x,4.602,10.666,12.62,.319,2.617,metal)
 f.block(x,4.538,10.713,12.028,.079,2.373,warm,16)
 word(kit.art,'4 0 1    P A R K',null,'#ffeed2','bold 76px Arial',530,99)(f,x,5.038,10.002,6.297,.956)
 for(const k of [-1,0,1])kit.light(t,x+4.394*k,4.428,11.282,.793)
}


function hall(kit,f,t,glass,args){
 const roof=glass.frame(...args)
 const left=80.246,right=133.773
 for(const y of [4.002,4.147])t.block((left+right)/2,y,5.037,right-left,.078,.163,metal)
 for(let i=0;i<=32;i++){
  const a=left+(right-left)*i/32
  t.block(a,4.019,2.668,.074,.224,4.951,metal)
  if(i&&i%4===0){
   t.block(a,5.957,.753,.301,.361,1.023,steel)
   for(const k of sides)t.beam([a+k*.104,6.128,1.149],[a+k*.09,4.181,4.886],.022,metal,5)
   t.block(a,4.292,2.058,.256,.163,.336,metal)
   t.block(a,4.445,2.084,.218,.066,.265,warm,16)
  }
 }
 for(let j=0;j<2;j++){
  const p=(x,d)=>roof.p(x,4.141,d)
  glass.poly([p(left,.284+2.369*j),p(right,.284+2.369*j),p(right,2.65+2.369*j),p(left,2.65+2.369*j)],0xd5e3e9)
 }
 for(let j=0;j<9;j++){
  const a=82.224+j*6.211
  t.block(a,3.949,4.55,.147,.142,.154,warm,16)
  kit.light(t,a,3.941,4.572,.724)
 }
 for(const a of [99.702,107.835,117.552,125.395]){
  t.block(a,.096,7.307,2.832,.609,1.012,0x796d65,5)
  t.block(a,.691,7.307,2.97,.088,1.088,0xb6a690)
  for(let j=0;j<14;j++){
   const x=a+1.273*sin(j*1.725),d=7.307+.334*cos(j*2.49)
   t.lathe(x,d,[[.107,.717],[.157,.941],[.024,.965+.165*cos(7.574*j)]],j%3?0x627337:0x9da44b,6)
   if(j%4===0)t.block(x,.979,d,.138,.12,.146,j%8?0xffc76a:0xdb7155)
  }
 }
 for(const a of [97.765,101.614,105.453,119.852,123.813,127.608]){
  const x=f.p(a,0,6.63),datum=kit.level(x[0],x[2])+.025
  const q=kit.trim.frame(x[0],x[2],args[2],args[3],datum)
  q.lathe(0,0,[[.212,.027],[.054,.201],[.045,.732],[.424,.744],[.426,.779],[0,.78]],0x718650,12)
  for(const s of sides){
   const r=s*.66
   q.block(r,.407,0,.459,.055,.434,0x808e5b)
   q.block(r+.199*s,.582,0,.05,.257,.441,0x869566)
   for(const j of sides){
    q.beam([r+.181*s,.821,.202*j],[r+.152*s,.027,.186*j],.013,steel)
    q.beam([r-.158*s,.4,.207*j],[r-.194*s,.028,.194*j],.012,steel)
   }
   if((Math.round(a)+(s<0?1:0))%3)atTable(q,0,0,0,Math.round(a),s+2,s)
  }
 }
}

function pavilion(kit,glass,rooms){
 const {art,light}=kit
 const {f,t,w,args}=kit.face(8177,0,1,3.223)
 const h=4.469,center=-4.572
 f.block(0,-.531,center,w+.377,.59,9.584,0xc6b8a4,5)
 f.block(0,h,center,w+2.042,.281,11.172,metal)
 f.block(0,h-.119,center,w+.533,.116,9.874,0xd8c2a3)
 for(const i of [0,1,2,3]){
  const wall=kit.face(8177,i,(i+1)%4,3.223)
  const {f:G,t:H,w:W}=wall,v=glass.frame(...wall.args),count=i%2?4:8
  G.block(0,h-.187,.059,W+.448,.484,.382,metal)
  G.block(0,.044,.018,W,.099,.167,metal)
  for(let j=0;j<=count;j++){
   const a=W*(j/count-.5)
   G.block(a,.082,.054,j%2?.073:.226,h,.259,metal)
   if(j) v.panel(a-W/(2*count),.069,.062,W/count-.055,h-.089,0xffffff)
  }
  for(const k of [-1,1])H.block(k*W*.274,h-.147,.428,.077,.443,1.224,metal)
  if(i===0||i===3){
   const a=i===0?w*.264:0
   word(art,'trillium',null,'#f4f2e5','500 132px Arial',472,152)(H,a,3.883,.304,4.803,1.234)
   light(H,a,3.946,.544,.692,0xc7ebff)
  }
 }
 const m=rooms.frame(...args)
 m.block(0,.059,-6.852,9.803,.982,.683,0x542f20)
 m.block(0,1.019,-6.855,9.99,.101,1.014,0xca8b55)
 m.block(0,.057,-8.16,10.035,3.868,.425,metal)
 for(let j=0;j<5;j++){
  const a=1.867*(j-2)
  m.block(a,2.174,-7.884,1.813,1.148,.099,0x393637)
  for(let i=0;i<8;i++)m.panel(a,2.256+i*.136,-7.813,1.462,.023,0xf6ddac)
  m.block(a,4.103,-3,1.782,.115,.201,warm,16)
 }
 for(let i=0;i<18;i++){
  const a=(i-8.5)*.42
  m.block(a,1.384,-7.794,.085,.473,.124,steel)
  m.block(a,1.422,-7.604,.079,.122,.42,0xd5d4cf)
 }
 for(let j=-3;j<=3;j++){
  const x=j*2.312
  m.block(x,.831,-2.207,1.424,.088,1.143,0xb57739)
  m.block(x,.067,-2.207,.149,.781,.117,metal)
  for(const s of sides){
   m.lathe(x+.84*s,-2.161,[[.171,.055],[.058,.188],[.054,.473],[.215,.497],[.21,.527],[0,.527]],metal,8)
   if((j+s)%3)atTable(m,x,-2.161,.093,89+j,3+s,s)
  }
 }
 // A deep, open frame projects beyond the entrance.
 for(const j of [0,1,2])f.block(j*4.652-4.652,4.513,1.078,.112,.229,1.965,metal)
 f.block(0,4.523,1.935,w+2.111,.274,.123,metal)
}

export function landmarkCenter(kit,mat){
 const p=kit.lot(54589)
 const {args,w}=kit.between(p[3],p[20],3.271),{B,trim}=kit
 const axes=[...p[3],args[2],args[3],3.271],f=B.frame(...axes),t=trim.frame(...axes)
 const glass=batch(T,glazing()),rooms=batch(T,roomFinish())
 wing(f,t,0,11.646,.05,2)
 endBay(kit,f,t,21.388,1.68,33.618)
 wing(f,t,31.184,54.357,.617,4)
 tower(kit,f,t)
 wing(f,t,79.593,102.74,.634,4)
 endBay(kit,f,t,112.612,1.677,33.617,true)
 wing(f,t,122.531,w,.034,2)
 hall(kit,f,t,glass,axes)
 pavilion(kit,glass,rooms)
 const glazingMesh=glass.mesh('Trillium and food hall · glass')
 glazingMesh.castShadow=glazingMesh.receiveShadow=false
 const bar=rooms.mesh('Trillium · tasting room')
 bar.castShadow=bar.receiveShadow=false
 kit.detail.add(glazingMesh,bar)
 kit.g.marketGreen=marketGreen(kit,axes,mat)
}
