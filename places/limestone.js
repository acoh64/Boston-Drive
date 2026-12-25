import {sidewalkClock} from './sidewalkClock.js'
import {pediment} from '../shops/elevations.js'

// The two classical entrances flanking Temple Street. Retain the
// surveyed roofs, parapets, chimneys and lower rear service buildings.
import {frontage} from './frontage.js'
import {centralPlaza} from './tower.js'
import {glassEntry,glassWall} from '../shops/flagships.js'
import {panes} from './massCorner.js'
import {sculpture} from '../forms.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'

const {PI,sin,cos}=Math
const bath=0xe0d1b8,cement=0xb8ac97,shadow=0xad9d88,sand=0xe8dac8,bright=0xf3e5d1
const rust=0x64534a,lime=0xc8b99e,brass=0xb99254,dark=0x2a2624,aged=0x66543b
const portico=5.182,capital=14.433
const cornice=[[.123,.214,.506,lime],[.061,.336,.581,sand],[.033,.395,.553,shadow],[.101,.425,.637,bright]]
function bands(f,x,w,y,z,rows){
 for(const [h,d,l,c] of rows)f.block(x,y+d,z,w,h,l,c,4)
}
function roll(f,x,y,z,points,r,c,n=6){
 let prev
 for(const [a,b,d=0] of points){
  const q=[a+x,b+y,d+z]
  if(prev)f.beam(prev,q,r,c,n)
  prev=q
 }
}
function circlet(f,x,y,z,r,color=bright,rr=.042){
 const p=[]
 for(let i=0;i<=18;i++)p.push([r*cos(i*PI/9),r*sin(i*PI/9)])
 roll(f,x,y,z,p,rr,color,5)
}
function pilaster(f,x,y,z,w,h){
 f.block(x,y,z-.201,w,h,.421,bath,4)
 const n=Math.round(h/.551)
 for(let i=0;i<n;i++){
  const a=y+h*i/n
  f.block(x,a+.009,z,w,h/n-.018,.136,i%4===1?0xdacbb2:bath,4)
  f.panel(x,a,z+.024,w,.019,shadow)
 }
}
function column(A,x,d){
 const {f}=A
 const h=capital
 const {oval}=sculpture(A.B,f)
 f.block(x,-.434,d-.54,1.524,2.827,2.276,0xd1c6b1,5)
 for(const [y,w,l,r]of [[1.987,1.641,1.771,.103],[2.09,1.732,1.802,.063],[2.328,1.561,1.686,.132]]){
  f.block(x,y,d-.364,w,r,l,cement,4)
 }
 const rings=[[.717,2.412],[.713,2.467],[.757,2.494],[.754,2.581],[.67,2.628],
  [.671,2.717],[.624,2.751],[.672,2.791],[.676,2.875],[.583,2.921],[.578,3.035]]
 for(let i=1;i<12;i++){
  const y=3.035+i*.926,r=.578-.061*i/11+.013*sin(PI*i/11)
  rings.push([r,y-.024,bright,4],[r-.004,y-.012,cement],[r,y,cement])
 }
 rings.push([.522,h-.899],[.562,h-.882],[.562,h-.781],[.534,h-.768],[.609,h-.434],[.742,h-.21],[.756,h-.143])
 f.lathe(x,d,rings,sand,22,4)
 f.block(x,h-.179,d,1.565,.132,1.504,bath,4)
 f.block(x,h-.067,d,1.694,.108,1.536,bright,4)
 for(let j=-3;j<=3;j++){
  const a=j*.483
  for(const [r,y]of [[.578,h-.659],[.619,h-.447]]){
   const u=x+sin(a)*r,l=d+cos(a)*r
   oval(u,y,l,.133,.246,.121,lime,6,4)
   f.beam([u,y-.156,l],[u+.059*sin(a),y+.16,l+.131*cos(a)],.047,bright,5)
  }
 }
 for(const s of [-1,1]){
  const a=x+s*.612,y=h-.292,z=d+.523
  oval(a,y,z,.247,.263,.231,cement,12,5)
  const spiral=[]
  for(let i=0;i<23;i++){
   const turn=i*.388,r=.255-.231*i/22
   spiral.push([s*cos(turn)*r,sin(turn)*r,.149+i*.004])
  }
  roll(f,a,y,z,spiral,.046,bright)
 }
 oval(x,h-.104,d+.754,.159,.176,.16,bright,8,5)
}


function boxWindow(f,x,y,d,w,h,count=1,base=false){
 const pitch=w/count
 f.block(x,y-.082,d-.204,w+.224,h+.231,.479,shadow,4)
 f.block(x,y-.013,d-.066,w+.069,h+.076,.371,dark)
 for(let j=0;j<count;j++){
  const a=x+pitch*(j+.5-count/2)
  f.panel(a,y+.049,d+.122,pitch-.119,h-.079,base?0xd2d1ce:0x939aa0,11)
  f.block(a,y+h*.498,d+.139,pitch-.081,.064,.097,dark)
  if(base){
   f.block(a,y+h-.72,d+.117,pitch-.031,.115,.141,dark)
   f.panel(a,y+h-.593,d+.169,pitch-.141,.47,0x6a625f,11)
   f.block(a,y+h-.577,d+.172,.046,.471,.043,dark)
  }
 }
 f.block(x,y-.114,d-.097,w+.349,.145,.743,sand,4)
 if(base)return
 f.block(x,y+h+.035,d+.073,w+.303,.137,.32,sand,4)
 for(const a of [x-w/2-.137,x+w/2+.137])f.block(a,y-.111,d+.079,.094,h+.231,.253,sand,4)
}

function vestibule(A,center){
 const {f,art}=A
 const width=3.137
 // Faux brass entrance and the tall mullioned transom with medallion.
 f.block(center,.005,-3.162,3.87,7.139,.225,0x54443a)
 f.block(center,-.292,-1.319,3.777,.305,3.366,0x8e8984,4)
 for(const s of [-1,1]){
  f.block(center+s*1.78,0,-1.706,.43,7.144,3.269,lime,4)
  f.block(center+s*1.669,0,-.224,.232,7.029,.197,0x453e32)
 }
 glassEntry(A,center,.022,-.352,2,1.974,2.321,brass)
 for(const s of [-1,1])glassWall(A,center+s*1.287,.022,-.352,.569,2.301,1,1,aged)
 glassWall(A,center,2.388,-.352,width,4.671,3,3,aged)
 f.block(center,3.421,-.285,width,.609,.149,0x987239)
 circlet(f,center,5.873,-.216,.764,brass,.059)
 circlet(f,center,5.873,-.208,.622,aged,.026)
 type(art,'689','#e7c379','bold 75px Georgia',144,111)(f,center,5.443,-.123,1.093,.877)
 for(const s of [-1,1]){
  const a=center+s*2.047,y=5.332,z=1.134
  f.beam([a,y+.393,.51],[a,y+.296,z],.039,dark,8)
  f.beam([a,y+.296,z],[a,y-.069,z],.022,dark,6)
  f.lathe(a,z,[[.033,y-1.021],[.194,y-.891],[.244,y-.309,0xffdeab,16],
   [.289,y-.247],[.081,y-.074],[.036,y+.017]],dark,6)
  for(let j=0;j<6;j++){
   const b=j*PI/3
   f.beam([a+.194*sin(b),y-.897,z+.194*cos(b)],[a+.244*sin(b),y-.295,z+.244*cos(b)],.014,dark)
  }
  f.block(center+s*2.04,1.163,.491,.493,.574,.081,aged)
 }
}

function savings(V){
 const A=V.frame(-30.361,0,1,0,portico),f=A.f
 const W=30.371,h=W/2,span=4.094
 // The center is recessed behind the rusticated corner pavilions.
 for(const s of [-1,1]){
  const x=h+s*(h+1.77)/2,w=h-1.756
  f.block(x,-.629,-1.341,w,17.156,1.97,bath,4)
  f.block(x,-.327,-.478,w,2.326,.617,0xb9ae9e,5)
  f.block(x,2.069,-.49,w,.167,.837,sand,4)
  f.block(x,2.263,-.571,w,.126,.898,lime,4)
  f.block(x,2.355,-.467,w,.049,.917,cement)
 }
 f.block(h,7.076,-1.343,3.796,9.528,1.973,bath,4)
 for(let j=-2;j<=2;j++){
  const x=h+span*j
  if(j){
   boxWindow(f,x,2.414,-.347,2.25,4.497,2,true)
   f.block(x,7.008,-.125,2.87,.193,.519,lime,4)
  }
  const col=Math.abs(j),w=col?1.612:2.274
  for(const y of [8.378,11.907])boxWindow(f,x,y,-.347,w,2.254,j===0?2:1)
  for(const a of [x-1.461,x+1.461])f.block(a,2.422,-.304,.212,11.897,.35,sand,4)
  for(const y of [7.164,10.909]){
   f.block(x,y,-.138,3.304,.412,.548,sand,4)
   bands(f,x,3.245,y,-.074,cornice)
   if(j===0)f.block(x,y+.387,.061,2.627,.373,.593,bath,4)
  }
 }
 for(const x of [2.474,W-2.546]){
  pilaster(f,x,-.348,.009,4.938,14.778)
  f.block(x,-.446,-.411,4.937,2.446,1.224,0xc8bdb0,5)
  bands(f,x,4.995,1.921,.031,cornice)
  boxWindow(f,x,2.377,.028,1.519,3.88,1,true)
  for(const y of [8.429,11.898])boxWindow(f,x,y,.041,1.555,2.166)
  for(const s of [-1,1]){
   f.block(x+s*.677,6.954,.193,.435,.239,.237,lime,4)
   circlet(f,x+s*.589,7.159,.302,.171,sand,.055)
   roll(f,x,7.045,.232,[[.649*s,.019],[.341*s,-.226],[.189*s,-.372],[0,-.27]],.097,sand)
  }
  circlet(f,x,7.016,.22,.253,sand,.092)
  f.block(x,6.483,.206,.219,.388,.181,lime,4)
 }
 f.block(2.445,.052,.293,1.409,2.302,.11,0xe0dcd5,4)
 for(const a of [-1.5,-.5,.5,1.5])column(A,h+a*span,.112)
 vestibule(A,h)
 // Retain the postwar cap and the two end blocks above the string course.
 for(const [x,w,d] of [[2.476,5.077,.249],[h,20.356,-.047],[W-2.519,5.071,.211]]){
  bands(f,x,w,14.216,d,[[.233,.149,.866,lime],[.518,.36,1.158,bath],[.186,.83,1.371,bright],
   [.709,1.016,.741,bath],[.084,1.722,.932,sand],[.092,1.792,.758,shadow],[.498,1.883,.849,bath],
   [.096,2.336,.922,sand],[1.177,2.414,.678,0xcec1b0]])
  const N=Math.round(w/.154)
  for(let j=0;j<N;j++)f.block(x+w*((j+.5)/N-.5),14.618,d+.587,.092,.377,.096,bright)
  const Q=Math.round(w/.814)
  for(let j=0;j<Q;j++)f.block(x+w*((j+.5)/Q-.5),16.217,d+.42,.471,.302,.1,lime)
  for(const s of [-1,1]){
   circlet(f,x+s*(w*.5-.826),15.582,d+.448,.233,bright,.049)
   circlet(f,x+s*(w*.5-.826),15.582,d+.466,.174,lime,.038)
  }
 }
 type(V.art,'S A V I N G S   B A N K   B U I L D I N G','#665c4a','500 42px Georgia',886,71)(f,h,15.283,.354,11.693,.611)
 temple(V.frame(-30.332,.059,-.0061,-.999981,portico).f)
}

function temple(f){
 const L=23.019,x=L/2
 f.block(x,-.477,-.49,L,18.161,.993,bath,4)
 f.block(x,-.446,-.298,L,2.584,.832,cement,5)
 bands(f,x,L,1.941,0,cornice)
 for(const a of [2.294,20.525])pilaster(f,a,2.347,.013,4.41,12.009)
 for(let j=0;j<5;j++){
  const a=2.239+j*4.611
  boxWindow(f,a,2.445,.084,j&&j<4?2.221:1.469,4.501,j&&j<4?2:1,true)
  for(const y of [8.411,11.908])boxWindow(f,a,y,.087,1.544,2.186)
 }
 bands(f,x,L,14.004,.017,[[.428,.249,.671,lime],[.161,.665,.784,sand],[.254,.817,.946,bath],[.161,1.019,1.113,bright],
  [.843,1.173,.674,bath],[.276,1.971,.813,lime],[.163,2.223,.907,bath],[.42,2.351,.656,sand]])
}


export function templeRow(stores){
 const {x,z,yaw}=centralPlaza
 function at(t){
  const a=-78.42+37.02*t,d=.92-.51*t
  return [x+cos(yaw)*a+sin(yaw)*d,z-sin(yaw)*a+cos(yaw)*d]
 }
 const row=stores.rows.find(q=>q[3]===3318&&q[0]==='Bank of America')
 if(!row)return
 row.splice(4,4,...at(.581),...at(.96))
 row[10]='custom'
}

function rise(A,x,h,r){
 const {B,f}=A
 const pt=(a,r,z)=>f.p(x+r*cos(a),h+r*sin(a),z)
 const top=(a,r)=>f.p(x+r*cos(a),6.702,.04)
 const R=r+.273
 const N=24
 for(let i=0;i<N;i++){
  const a=PI*i/N,b=PI*(i+1)/N
  B.poly([pt(a,R,.04),pt(b,R,.04),top(b,R),top(a,R)],bath)
  B.poly([pt(a,r,.16),pt(a,R,.16),pt(b,R,.16),pt(b,r,.16)],sand)
  B.poly([pt(b,r,.16),pt(a,r,.16),pt(a,r,-.439),pt(b,r,-.439)],lime)
  B.poly([pt(a,R,.155),pt(a,R,.036),pt(b,R,.036),pt(b,R,.155)],cement)
  for(const [z,s,c] of [[.204,.045,bright],[.182,.226,bath]]){
   f.beam([x+(r+s)*cos(a),h+(r+s)*sin(a),z],[x+(r+s)*cos(b),h+(r+s)*sin(b),z],.049,c,6)
  }
 }
 f.panel(x,h-.032,-.438,r*2+.013,r+.189,0x7b6f63,11)
 f.block(x,h-.017,-.342,.093,r,.134,dark)
 f.block(x,h-.061,-.343,2*r+.158,.102,.24,dark)
}

function officeTop(A,x,rounded){
 const {f,B}=A
 boxWindow(f,x,8.768,.082,1.392,2.261)
 if(rounded){
  f.block(x,11.218,.132,2.409,.125,.578,bath,4)
  f.block(x,11.328,.076,1.931,.213,.273,sand,4)
  for(const [y,c,r]of [[11.303,lime,.071],[11.457,bright,.089]]){
   const p=[]
   for(let j=-6;j<=6;j++)p.push([1.157*j/6,.342*(1-(j/6)**2)])
   roll(f,x,y,.341,p,r,c)
  }
 }else pediment(B,f,x,11.271,.231,2.343,.48,sand)
}

function gas(A,count,side=false){
 const {f,w:L}=A
 const pitch=(L-(side?3.656:1.666))/count
 const margin=side?1.836:.833
 const r=1.847,height=4.221
 const x=L/2
 // Seven large arches face the avenue. The three Temple Street bays
 // share the courses, sill and alternating round and triangular caps.
 f.block(x,6.667,-.479,L,7.871,1.034,bath,4)
 f.block(x,-.64,-5.991,L,7.514,.736,0x7f744f,5)
 f.block(x,-.496,-2.993,L,.53,5.991,0xb1a592,4)
 bands(f,x,L,6.61,0,[[.169,.004,.171,lime],[.127,.164,.346,bright],[.324,1.309,.226,bath],[.103,1.664,.421,cement],
  [.169,1.745,.58,sand],[.119,5.932,.546,sand],[.146,6.044,.317,shadow],[.219,6.139,.487,bath],
  [.229,6.341,.79,bright],[.285,6.549,.899,sand],[.194,6.829,1.037,bath],[.146,7.022,1.201,0x665f4d],
  [.435,7.146,.698,lime],[.101,7.583,.92,bath],[.298,7.681,.605,0x726853]])
 const pieces=Math.round(L/.313)
 for(let i=0;i<pieces;i++){
  const a=L*(i+.5)/pieces
  f.block(a,6.513,.073,.163,.216,.216,sand)
  if(i%3===1)f.block(a,12.612,.229,.28,.345,.212,sand)
 }
 for(let j=0;j<=count;j++){
  const a=margin+j*pitch,w=pitch-2*r
  const b=j===0?(a+w/2)/2:j===count?(a-w/2+L)/2:a
  const d=j&&j<count?w:2*Math.min(b,L-b)
  f.block(b,-.541,-.496,d,4.767,1.129,bath,4)
  f.block(b,height,-.479,d-.544,6.694-height,1.039,bath,4)
  f.block(b,-.51,-.406,d+.064,.741,1.121,0xbcaf9d,4)
  bands(f,b,d+.078,3.809,.012,cornice)
  if(!side)gasOrnament(A,a,[0,3,4,7].includes(j),[3,4].includes(j))
  f.block(a,8.343,.034,.573,4.091,.132,sand,4)
  f.block(a,12.317,.143,.714,.317,.206,lime,4)
  for(let k=-1;k<=1;k++)circlet(f,a+k*.186,12.521,.236,.089,sand,.034)
 }
 for(let j=0;j<count;j++){
  const a=margin+(j+.5)*pitch
  rise(A,a,height,r)
  officeTop(A,a,j%2===1)
  if(side){
   f.block(a,0,-.528,3.738,4.329,.25,dark)
   f.panel(a,.356,-.385,3.511,3.645,0x7b7872,11)
   f.block(a,.454,-.319,.089,3.66,.187,dark)
   f.block(a,2.711,-.312,3.638,.084,.18,dark)
  }else entrance(A,a,j)
 }
}


function entrance(A,x,j){
 const {f,art}=A
 if(j>=4){
  const entry=j===6
  if(entry){
   glassEntry(A,x,.041,-.337,2,2.171,2.467,dark)
   glassWall(A,x,2.553,-.337,3.687,1.665,4,1,dark)
   for(const s of [-1,1])glassWall(A,x+s*1.469,.048,-.337,.758,2.511,1,1,dark)
   for(let i=-11;i<=11;i++){
    const a=x+.159*i,y=Math.abs(i)<7?2.492:.037
    f.block(a,y,-.143,.029,4.242-y,.044,dark)
   }
   f.block(x,3.945,-.127,3.69,.134,.097,dark)
  }else{
   glassWall(A,x,.332,-.368,3.687,3.887,2,2,0x312f2d,.091)
   f.block(x,-.153,-.311,3.738,.541,.314,dark)
   f.block(x,1.711,-.517,3.613,1.237,.096,0x44413b)
   if(j===4){
    type(art,'WELCOME','#fff','bold',219,52)(f,x,1.937,-.379,2.053,.419)
   }
  }
  const mark=art.plate('Bank of America',481,66,(c,w,h)=>{
   rect(c,0,0,w,h,'#f2eee8')
   ink(c,'B A N K  O F  A M E R I C A',194,34,28,365,'#153561','900')
   for(let i=0;i<3;i++){
    c.fillStyle=i<1?'#16316c':'#b62625'
    c.beginPath();c.moveTo(392+15*i,47)
    c.lineTo(421+15*i,14);c.lineTo(441+15*i,16)
    c.lineTo(409+15*i,49);c.closePath();c.fill()
   }
  })
  if(j!==5){
   f.block(x,entry?2.646:2.894,-.124,3.633,.568,.244,0x942932)
   mark(f,x,entry?2.677:2.928,.009,3.593,.503)
  }
  for(const u of [x-.982,x+.982]){
   f.block(u,.012,-4.564,1.762,1.194,1.237,0x645442)
   f.block(u,1.202,-4.547,1.786,.068,1.233,0xd5cabe)
   f.block(u,1.289,-4.342,.496,.349,.164,dark)
   f.block(u,3.673,-4.419,1.091,.066,.261,0xffdeb6,16)
  }
 }else if(j===3||j===0){
  f.block(x,0,-.538,3.807,4.295,.341,dark)
  glassEntry(A,x,.026,-.117,2,2.099,2.418,0x222e29)
  glassWall(A,x,2.529,-.228,3.628,1.682,3,1,dark)
  for(const s of [-1,1])f.panel(x+s*1.405,.139,-.289,.649,2.843,0x8a8080,11)
  f.block(x,2.681,-.004,2.704,.259,.526,dark)
  if(j===3){
   pediment(A.B,f,x,2.966,.021,2.81,.422,rust)
   circlet(f,x,3.478,.113,.331,rust,.063)
   type(art,'G','#c5b18e','bold 38px Georgia',62,57)(f,x,3.198,.142,.475,.5)
  }
 }else{
  f.block(x,-.301,-.416,3.719,4.588,.392,0x211e26)
  f.panel(x,.336,-.217,3.512,3.117,0x564f5b,11)
  const plate=art.plate('Vacant space',249,195,(c,w,h)=>{
   rect(c,0,0,w,h,'#202139')
   ink(c,'For Lease',124,71,42,221,'#ebedea','400')
   ink(c,'RETAIL SPACE AVAILABLE',124,114,16,214,'#dddedb')
   rect(c,27,144,196,1,'#a49f94')
  })
  plate(f,x,.474,-.159,3.392,2.338)
  const text=art.plate('Former storefront',452,74,(c,w,h)=>{
   rect(c,0,0,w,h,'#bd483a')
   rect(c,0,0,w*.712,h,'#e9d6a8')
   ink(c,'CONVENIENCE',161,38,49,303,'#ad342c','900')
   ink(c,'Plus',386,37,46,112,'#ebd49f','italic 48px Georgia')
  })
  f.block(x,2.811,-.199,3.673,.791,.337,dark)
  text(f,x,2.909,-.024,3.533,.629)
 }
}
export function oldBanks(scene,g,mat){
 const V=frontage(scene,g,mat,centralPlaza,1536)
 savings(V)
 gas(V.along(-78.42,.92,-41.4,.41,5.608),7)
 gas(V.along(-41.4,.41,-41.7,-18.74,5.608),3,true)
 V.S.surface([[-78.484,.227],[-41.084,-.011],[-41.109,1.42],[-78.543,1.975]],0xafa693,4,.079)
 V.S.surface([[-41.413,-18.831],[-40.868,-18.767],[-40.363,1.219],[-42.543,1.162]],0xafa693,4,.078)
 panes(V.film)
 // Leave street furniture intact. Only two of the old survey's larger
 // trees still flank the Savings Bank doors, with a third at Temple.
 const previous=g.skipTree
 g.skipTree=(tree)=>{
  if(previous?.(tree))return true
  const {x,z}=tree
  if(x< -2476||x> -2393||z< -1383||z> -1306)return false
  const [a,b]=V.S.local(x,z)
  if(a< -1&&a>-76&&b>1.207&&b<7.091){
   tree.limit=a<-30?.641:.527
  }
  return a>-28.966&&a<7.684&&b>1.227&&b<7.079&&
    !(a>-19.751&&a< -17.982&&b<5.405||a>-6.591&&a< -5.302)
 }
 V.S.tree(-29.311,5.719,.575,0x729742)
 const tick=sidewalkClock(V,g,-14.294,4.151,centralPlaza.yaw)
 const root=V.finish('Temple Street · Cambridgeport Savings Bank and Gas Light Building',1087,-39,-3)
 const update=root.update
 root.update=cam=>{update(cam);tick(cam)}
 return root
}


// Hanging iron sconces on the Gas Light piers and the shallow fruit
// garlands tucked between the arcade and string course.
function gasOrnament({f,B,art},x,lantern,garland){
 if(lantern){
  for(const [j,s] of ['CAMBRIDGE','GAS LIGHT','COMPANY'].entries()){
   type(art,s,'#776852','bold 22px Georgia',184,39)(f,x,2.161-j*.195,.079,.883,.156)
  }
  f.block(x,2.568,.086,.171,.934,.119,0x282728,4)
  roll(f,x,0,0,[[0,2.653,.109],[0,2.943,.266],[0,3.086,.502],[0,3.126,.73]],.034,dark)
  f.beam([x,3.172,.081],[x,3.172,.827],.041,dark)
  f.lathe(x,.741,[[.011,3.014],[.149,3.157],[.207,3.244],[.218,3.61,0xfff5d1,16],[.249,3.702],[.128,3.773],[.049,3.883]],dark,8)
  for(let i=0;i<8;i++){
   const a=PI*i/4
   f.beam([x+.209*cos(a),3.151,.741+.209*sin(a)],[x+.238*cos(a),3.849,.741+.238*sin(a)],.021,dark,5)
  }
  circlet(f,x,3.022,.29,.133,dark,.017)
 }
 if(garland){
  const {oval}=sculpture(B,f)
  circlet(f,x,5.997,.131,.36,lime,.091)
  circlet(f,x,5.997,.238,.317,sand,.042)
  for(const sign of [-1,1]){
   for(let i=0;i<10;i++){
    const a=x+sign*(.295+i*.139),y=6.29+.199*Math.sin(i*.737)
    oval(a,y,.119,.133,.113,.153,i%3===1?bright:bath,6,4)
   }
   for(let i=0;i<6;i++){
    const a=x+sign*(.351-i*.056)
    oval(a,5.932-.161*i,.104,.129,.152,.101,i%2?bath:bright,5,4)
   }
  }
 }
}
