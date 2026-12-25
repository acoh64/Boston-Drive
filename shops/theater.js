import {ink,rect} from '../panels.js'
import {stonework} from '../stonework.js'
import {doorTree} from './sidewalk.js'
import {upper,gilded,windowUnit,cornice,fanlight,balustrade,insetFrame} from './elevations.js'

const {PI,cos,sin,round,min,max}=Math
const iron=0x302d2c,slate=0x59534c,teal=0x18524a,gold=0xc69d56,brass=0xa47a3f,bronze=0x6b482b
const limestone=0xd1c0a9,cream=0xe6d6be,red=0xa35645,brick=0x894134,patina=0x55796a,putty=0xbca58c
const taupe=0xb39d85,night=0x272223,white=0xf6eddd,light=0xffdfae
export function downtownLobby(ctx,q,entry,wall){
 switch(q.opt.design){
  case 'seasons':fourSeasons(ctx,q,entry,wall);return true
  case 'steinert':steinert(ctx,q,entry,wall);return true
  case 'colonial':colonial(ctx,q,entry,wall);return true
 }
 return false
}
// Patterned brick paving, inset lamps, a covered drop-off running the
// width of the open arcade and set-back brass-and-glass hotel doors.
function fourSeasons(ctx,q,entry,wall){
 const {B,f,r,glass,signs,outside}=ctx
 const {p,block,lathe,beam}=f
 const w=q.width,h=6.233,trim=0xc78268,D=-q.depth
 const d=D*.5
 block(0,-.443,d,w,.522,-D+.322,0x8a5040,2)
 block(0,h,d,w,1.221,-D+.471,red,2)
 block(0,h-.064,d,w,.099,-D+.084,cream)
 block(0,h-.183,.145,w+.918,.254,.749,trim,5)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=(i-2)*5.206,z=d+(j-1)*3.481
  lathe(x,z,[[.294,h-.179],[.311,h-.148],[.339,h-.06]],brass,12)
  block(x,h-.184,z,.307,.03,.307,white,16)
 }
 // Square brick piers have a dressed stone foot and a fluted band.
 for(let j=0;j<=3;j++){
  const x=(w-1.188)*(j/3-.5)
  block(x,-.171,0,1.229,h+.277,1.156,brick,2)
  block(x,.058,.043,1.268,.603,1.231,0x9b7866,5)
  block(x,.633,.058,1.359,.117,1.34,trim)
  for(let k=-3;k<=3;k++)block(x+k*.149,5.286,.587,.097,.786,.076,0xaf6754)
  block(x,5.12,0,1.284,.175,1.287,red)
  block(x,5.886,.025,1.413,.177,1.366,trim)
  const wallX=x+(j===0?.352:j===3?-.352:0)
  block(wallX,-.069,D+1.201,1.331,h+.167,1.732,red,2)
  for(const y of [1.702,2.452])block(x,y,.765,.237,.106,.42,bronze)
  block(x,1.801,.893,.167,.662,.113,light,16)
  for(const s of [-.098,.098])block(x+s,1.788,.937,.017,.715,.026,bronze)
  if(j===0||j===3)block(x,-.22,d-.376,1.233,h+.29,-D-.433,red,2)
 }
 r.block(0,-.233,D-.171,w,h+.523,.237,0x2e2019)
 for(const s of [-1,1]){
  wall(ctx,s*8.285,.37,D+1.334,6.899,4.106,4,2,brass)
  for(const x of [s*11.083,s*4.22])doorTree(outside,x,D+2.504)
  r.block(s*8.68,.253,D+.567,5.479,.94,.669,0x935139)
  r.block(s*8.68,1.189,D+.567,5.582,.05,.745,0xe1d2b3)
  for(let j=0;j<6;j++){
   const x=s*(5.949+j*.918)
   r.block(x,1.331,D+.371,.172,.712,.138,light,16)
  }
 }
 entry(ctx,0,.141,D+1.611,6,6.801,3.118,brass)
 wall(ctx,0,3.327,D+1.612,6.965,1.291,6,1,brass)
 for(const z of [D+2.512,-.258])block(0,.074,z,w-.723,.024,.261,0xc3a08c)
 block(0,.076,D+2.291,3.918,.039,2.874,0x372422)
 block(0,4.676,D+1.152,w-1.059,h-4.659,2.464,0xab8a67,5)
 block(0,4.333,D+2.689,9.452,.377,3.119,0x3b342c)
 block(0,4.366,D+4.188,9.544,.062,.168,gold)
 gilded(ctx,f,'F O U R   S E A S O N S   H O T E L',0,4.395,D+4.265,6.913,.279,'#f3d297','bold 52px Georgia')
 // Letters above the roadway and an avenue of flags.
 block(0,6.258,.141,w,.078,.417,0xc6825c)
 gilded(ctx,f,'F O U R   S E A S O N S   H O T E L',0,6.456,.309,12.813,.624,'#ecc883','bold 60px Georgia')
 const flag=(k,x,top)=>{
  const art=signs.plate('hotel-flag'+k,170,110,(c,W,H)=>{
   rect(c,0,0,W,H,k===1?'#13253c':'#fffef8')
   if(!k){
    for(let i=0;i<7;i++)rect(c,0,i*2*H/13,W,H/13,'#b51d30')
    rect(c,0,0,W*.441,H*7/13,'#182b5a')
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)rect(c,4+12.2*i+j%2*6,4+j*6.36,2.96,2.7,'#fff')
   }else if(k===2){
    for(const a of [0,W-39])rect(c,a,0,39,H,'#d1182c')
    c.beginPath();c.moveTo(82,78)
    for(const [a,b] of [[52,52],[63,53],[61,42],[74,48],[69,24],[79,34],[86,12],[93,34],[102,24],[98,49],[113,42],[110,55],[121,52],[91,78]])c.lineTo(a,b)
    c.closePath();c.fillStyle='#d1182c';c.fill();rect(c,84,70,3,28,'#d1182c')
   }else{
    for(let j=0;j<23;j++){
     const a=.52+j*2.4
     rect(c,83+24*cos(a),32+21*sin(a),7,6,'#e5d5b0',3)
    }
    rect(c,84,21,3,42,'#e5d5b0')
    ink(c,'FOUR SEASONS',85,82,19,144,'#f2ebd4','19px Georgia')
   }
  })
  const a=[x,6.117,.593],b=[x,top,2.998]
  beam(a,b,.038,gold,8)
  const pt=(i,Y)=>p(x-1.88*i+.04*sin(i*9),top-.113-i*.429-.845*Y,2.974+.088*sin(i*12+Y)-i*.48)
  // The entire flag is double sided.
  const points=[pt(0,1.616),pt(1,1.616),pt(1,0),pt(0,0)]
  art.face(points)
 }
 flag(0,-9.174,8.768);flag(1,0,9.09);flag(2,9.174,8.783)
 upper(ctx,q,{start:7.373,top:38.77,levels:10,body:red,shade:trim,frame:0x654136,n:6,size:.79,lit:.702,sashes:2,division:.238,pier:red,depth:.077})
}

function gallery(ctx,q,body=limestone){
 const {f,r}=ctx,w=q.width,z=-q.depth-.076
 r.block(0,-.146,z/2,w,.217,-z+.752,0xb1926c,5)
 r.block(0,q.height-.33,z/2,w,.467,-z+.549,body)
 r.block(0,0,z,w,q.height,.198,0x332620)
 for(const s of [-1,1])f.block(s*(w/2-.153),-.136,z*.5,.354,q.height,-z+.303,body,5)
}
function steinert(ctx,q,entry,wall){
 gallery(ctx,q)
 const {B,f,r,outside}=ctx
 const {column,ring}=stonework(B)
 const {block,panel,beam}=f,w=q.width
 const arch=1.893
 for(const t of [-1,0,1]){
  const x=t*w/3
  wall(ctx,x,.37,-.457,3.879,3.018,4,1,bronze)
  fanlight(B,f,x,3.398,.131,arch,limestone,{rib:bronze,bays:6,trim:cream,lip:.157})
  block(x,5.263,.163,.539,.346,.576,cream)
  block(x,5.473,.061,4.672,.619,.754,limestone,5)
  block(x,3.292,.261,4.534,.217,.498,cream)
  for(let i=0;i<9;i++){
   const a=PI*i/8
   beam([x+arch*cos(a),3.398+arch*sin(a),.492],[x+(arch+.27)*cos(a),3.398+(arch+.27)*sin(a),.49],.022,taupe,4)
  }
  if(!t)entry(ctx,x,.094,-.228,4,3.586,2.734,bronze)
  else block(x,-.129,-.187,4.004,.542,.668,taupe,4)
 }
 for(const s of [-1,1]){
  const x=s*w/6
  column(f,x,.211,.09,3.337,.294,taupe,cream)
  block(x,3.397,.011,.914,2.225,.655,limestone,5)
  block(w*.476*s,-.201,0,.746,6.303,.739,limestone,4)
  for(let j=0;j<9;j++)block(w*.471*s,j*.574,.331,.806,.541,.189,taupe,5)
  for(const a of [w*.164,w*.451]){
   ring(f,s*a,5.036,.52,.313,.061,0xb57456)
   ring(f,s*a,5.036,.537,.146,.13,0xa76043)
  }
 }
 gilded(ctx,f,'S T E I N E R T    B U I L D I N G',0,5.565,.476,8.293,.483,'#69523e','bold 59px Georgia')
 cornice(f,0,6.426,.329,w,limestone,cream,43)
 upper(ctx,q,{start:6.375,n:3,levels:5,top:27.764,body:limestone,shade:cream,pier:putty,grain:5,header:true,sashes:3,size:.712,lit:.633,frame:bronze,band:putty,dentils:true,cap:patina})
 for(let k=0;k<3;k++)for(let j=0;j<3;j++){
  const x=(j-1)*4.646,y=10.645+k*4.197
  const path=i=>[x+1.481*(i*.2-1),y-.253-.367*sin(i*.31416),.514]
  for(let t=0;t<10;t++)outside.beam(path(t),path(t+1),.066,taupe,5)
  ring(f,x,y-.418,.557,.139,.086,cream)
 }
}
function colonial(ctx,q,entry,wall){
 gallery(ctx,q,0xd4ab75)
 const {f,B,r,detail,signs,outside}=ctx
 const {ring,column}=stonework(B)
 const {p,block,panel,beam,lathe}=f
 const w=q.width,h=3.869,d=3.658,a=w*.5-.325
 const inked=0x271c19,lip=0xf6c773
 for(const s of [-1,1]){
  block(s*(a-.574),-.175,-.661,2.033,6.211,2.041,limestone,5)
  for(let j=0;j<12;j++)block(s*(a-.579),.09+j*.471,.182,2.069,.463,.419,j%3?limestone:putty,5)
  block(s*(a-1.395),.114,-.589,.446,3.732,1.604,limestone)
  block(s*(a-1.415),.14,-.492,.503,.372,1.861,putty)
  column(f,s*a,.143,.051,3.786,.281,putty,cream)
 }
 r.block(0,.075,-4.121,6.074,3.774,1.612,0x802622)
 for(let j=-2;j<=2;j++){
  r.block(1.147*j,.741,-3.295,.617,1.853,.099,brass)
  r.block(1.147*j,.835,-3.228,.515,1.648,.115,0x59281e)
  for(let i=0;i<4;i++)detail.block(1.147*j+.049*(i-1.5),.839,-3.162,.012,1.64,.034,0x391613)
 }
 const n=6,W=6.126
 for(let j=0;j<n;j++){
  const x=(j-2.5)*W/n
  block(x,.022,-1.191,.992,2.566,.177,0x70432d)
  panel(x,.431,-1.093,.761,1.89,0x484646,11)
  ctx.glass.panel(x,.456,-1.084,.747,1.866,white)
  block(x,.056,-1.067,.998,.253,.078,gold)
  block(x,.394,-1.063,.788,.043,.082,brass)
  block(x,2.275,-1.063,.788,.054,.082,gold)
  const dx=x+(j%2?-.411:.411)
  block(dx,.844,-.987,.068,.484,.095,gold)
  block(dx,.91,-.896,.036,.341,.123,brass)
 }
 wall(ctx,0,2.622,-1.19,6.293,1.23,6,1,gold,.097)
 for(let i=-29;i<=29;i++)block(i*.102,2.684,-1.093,.021,1.066,.079,brass)
 // Restored bronze and fluted glass poster cases.
 for(const s of [-1,1]){
  const x=s*(a-.858)
  lathe(x,.349,[[.079,.152],[.271,.352],[.518,.591],[.49,.651],[.405,.707],[.419,3.21],[.55,3.26],[.482,3.34],[.433,3.525],[.154,3.73]],brass,18)
  for(const y of [.612,3.226])lathe(x,.349,[[.502,y],[.528,y+.021],[.534,y+.055]],gold,18)
  for(let j=-3;j<=3;j++){
   const th=j*.372
   block(x+.429*sin(th),.737,.349+.429*cos(th),.031,2.466,.029,lip)
  }
  const poster=playbill(ctx,s)
  poster(f,x,.711,.809,.844,2.496)
  outside.beam([x-.443,.618,.794],[x-.441,3.172,.794],.032,brass,7)
  outside.beam([x+.443,.618,.794],[x+.441,3.172,.794],.032,brass,7)
 }
 block(0,h,d*.5-.336,w-.373,.895,d+.811,brass)
 block(0,h-.075,d*.5-.159,w-.163,.123,d+.778,inked)
 block(0,h+.793,d*.5,w-.134,.169,d+.375,gold)
 for(let i=-10;i<=10;i++)for(let j=0;j<6;j++){
  const x=i*.441,z=.098+j*.631
  lathe(x,z,[[.063,h-.147],[.083,h-.069]],0x815831,8)
  block(x,h-.154,z,.082,.068,.082,0xffe6af,16)
 }
 // The listing is for the game's own revue, rather than a real booking.
 const board=signs.plate('colonial-listing',912,101,(c,w,h)=>{
  rect(c,0,0,w,h,'#261912')
  for(const x of [12,w-12])rect(c,x,4,2,h-8,'#9b6028')
  for(const y of [4,96])rect(c,10,y,w-20,1,'#f2cd70')
  rect(c,23,10,w-46,h-20,'#ffe2a3')
  for(let i=0;i<17;i++)rect(c,24,12+4.66*i,w-48,1,'#e1b97d')
  ink(c,'N I G H T   O N   T H E   T O W N',w/2,53,61,w-97,'#941720','900 64px Georgia')
 })
 const label=signs.plate('colonial-name',973,86,(c,w,h)=>{
  rect(c,0,0,w,h,'#2e1a10')
  for(let j=0;j<2;j++)rect(c,0,j?82:0,w,4,'#c69950')
  c.shadowBlur=8;c.shadowColor='#df8731'
  ink(c,'E M E R S O N',171,47,39,288,'#ffefd0')
  ink(c,'Colonial',484,46,0,315,'#fff4db','italic bold 86px Georgia')
  ink(c,'T H E A T R E',801,47,39,296,'#fff1d1')
 })
 const arr=[[-a-.184,-.128,-a-.184,d+.105],[-a-.183,d+.156,a+.184,d+.156],[a+.184,d+.105,a+.184,-.128]]
 for(let j=0;j<3;j++){
  const [g,w]=insetFrame(B,f,...arr[j])
  g.block(0,h,0,w,.969,.116,night)
  board(g,0,h+.052,.069,w-.081,.873)
  g.block(0,h+.973,-.053,w,.693,.186,bronze)
  label(g,0,h+.988,.078,w-.044,.648)
  const N=round(w/.146)
  for(let i=0;i<N;i++)for(const y of [h+.006,h+.958,h+1.645]){
   const X=((i+.5)/N-.5)*w
   g.block(X,y,.083,.057,.053,.046,0xffdfa5,16)
  }
  for(let i=0;i<N/2;i++)ring(g,((i+.449)/N*2-.5)*w,h-.074,.056,.089,.031,gold,8)
 }
 block(0,4.285,-.04,w,1.988,1.013,limestone,5)
 block(0,5.982,.335,w,.276,.514,cream)
 cornice(f,0,6.529,.365,w,cream,limestone,31)
 theaterUpper(ctx,q,6.509)
}

function playbill({signs},side){
 return signs.plate('stage'+side,173,445,(c,w,h)=>{
  const words=side<0?['NIGHT','ON THE','TOWN']:['CURTAIN','UP AT','EIGHT']
  rect(c,0,0,w,h,'#33111a')
  for(let i=0;i<18;i++){
   c.beginPath();c.moveTo(w/2,162)
   c.lineTo(w/2+500*cos(.349*i),162+500*sin(.349*i))
   c.lineTo(w/2+500*cos(.349*i+.164),162+500*sin(.349*i+.164))
   c.fillStyle='#8a1a29';c.fill()
  }
  c.beginPath();c.arc(w/2,158,69,0,2*PI);c.fillStyle='#f7cf7f';c.fill()
  for(let j=0;j<19;j++){
   const H=23+(j*43)%114
   rect(c,j*10-10,229-H,13,H+12,'#221117')
   for(let k=3;k<H;k+=11)rect(c,j*10-7,229-H+k,3,4,'#ffbc51')
  }
  rect(c,0,231,w,h,'#221117')
  ink(c,'C O L O N I A L',86,27,17,148,'#ffd99b')
  for(let j=0;j<3;j++)ink(c,words[j],86,260+j*51,0,158,j===1?'#f2a660':'#fff9d7',j===1?'italic bold 41px Georgia':'bold 52px Georgia')
  for(let k=0;k<30;k++)for(const x of [4,w-4])rect(c,x,6+k*15,3,4,'#ffe997')
  ink(c,'B O S T O N',86,412,21,143,'#fdb76a')
 })
}
function theaterUpper(ctx,q,start){
 const {f}=ctx
 const w=q.width
 upper(ctx,q,{start,top:28.86,levels:6,body:0xcabeaa,grain:5,shade:0xe6d5bc,n:3,size:.754,sashes:2,header:true,pier:putty,division:.62,band:0xb6a48a,dentils:true,apron:0x9f8768})
 const {ring}=stonework(ctx.B)
 for(const x of [-.45*w,-.174*w,.174*w,.45*w]){
  f.block(x,start-.376,.461,.427,.281,.457,limestone,5)
  ring(f,x,start-.188,.752,.121,.047,taupe,12)
 }
}
function heritage(ctx,q){
 if(q.street!=='Boylston Street')return
 const {B,f,signs,outside}=ctx,{block,panel,beam,p,lathe}=f,w=q.width
 const n=round(w/3.364),top=q.axis>107?24.954:q.axis>72&&q.axis<89||q.axis>35&&q.axis<53?20.479:25.881
 const Z=q.axis<33?-.798:q.axis>52&&q.axis<59||q.axis>65&&q.axis<69?-1.083:.083
 const d=q.axis>36&&q.axis<52||q.axis>74&&q.axis<89?-1.026:Z
 upper(ctx,q,{start:5.662,grain:2,body:red,shade:cream,frame:cream,n:Math.max(1,n),size:.74,
  levels:round((top-5.455)/3.384),top,header:false,sashes:w/n<3.699?2:3,band:limestone,division:.295,depth:d,recess:.738})
 block(0,4.58,d*.5-.479,w,1.161,1.484-d,limestone,5)
 block(0,4.748,.194,w,.152,.421,cream)
 block(0,5.448,.266,w,.216,.615,cream)
 for(const s of [-1,1]){
  const x=s*(w*.5-.096)
  block(x,-.146,.29,.256,4.951,.328,putty,5)
  for(let j=0;j<9;j++)block(x,.132+j*.486,.461,.262,.465,.054,limestone,5)
  block(x,4.314,.449,.368,.267,.277,cream)
 }
 if(q.number==='300'&&q.name.startsWith('The Heritage')){
  block(0,3.753,.07,w,1.767,.83,limestone,5)
  gilded(ctx,f,'T H E   H E R I T A G E',0,4.773,.467,4.42,.526,'#443626','bold 52px Georgia')
  const bow=3.643
  const at=(i,d)=>[bow*.5*cos(i*PI/16),3.002+1.564*sin(i*PI/16),d]
  for(let j=0;j<16;j++){
   const a=at(j,4.444),b=at(j+1,4.444)
   B.poly([p(...a),p(...b),p(...at(j+1,.113)),p(...at(j,.113))],teal)
   B.poly([p(...a),p(...b),p(0,3.001,4.444)],teal)
   beam(a,b,.041,0x98b7a6,6)
   if(!(j%2))beam(a,at(j,.06),.014,0x35776d,5)
  }
  panel(0,2.73,4.442,bow,.281,teal)
  for(const s of [-1,1]){
   const x=s*bow*.5
   for(const d of [.451,4.242]){
    lathe(x,d,[[.108,.061],[.108,.274],[.061,.433],[.053,2.612],[.096,2.749],[.087,2.973]],brass,10)
   }
   block(x,2.727,2.243,.073,.292,4.409,teal)
   doorTree(outside,s*2.241,1.072)
  }
  gilded(ctx,f,'300',0,3.057,4.462,1.496,.851,'#fae6b8','bold 64px Georgia')
 }
 if(q.number==='272'&&!q.name){
  for(let a=-1;a<=1;a++){
   const x=a*5.753
   lathe(x,2.944,[[.046,.036],[.034,3.569]],iron,6)
   doorTree(outside,x,2.957)
  }
  for(let j=0;j<2;j++){
   const pt=i=>[-5.753+5.753*(j+i/20),3.549-.372*sin(i*PI/20),2.959]
   for(let i=0;i<20;i++){
    beam(pt(i),pt(i+1),.009,iron,4)
    const [x,y,z]=pt(i)
    outside.block(x,y-.08,z,.058,.071,.054,0xffd68f,16)
   }
  }
 }
}
function hotelWindows(ctx,q){
 const {f}=ctx,w=q.width,n=round(w/4.375)
 upper(ctx,q,{start:7.373,top:38.811,levels:10,body:red,shade:0xad6550,frame:0x654136,n,size:.789,lit:.701,sashes:2,division:.236,pier:red,depth:.129})
 f.block(0,4.777,-.032,w,2.672,.747,red,2)
 f.block(0,6.158,.246,w,.183,.227,0xcc8b6f,5)
 for(let j=0;j<=n;j++){
  const x=w*(j/n-.5)
  f.block(x,-.181,.149,.562,5.295,.649,red,2)
  f.block(x,.067,.22,.655,.61,.636,0x9a6651,5)
  f.block(x,4.866,.308,.696,.139,.671,0xc08370,5)
 }
 if(q.name)gilded(ctx,f,'C O T E R I E',0,5.39,.374,4.674,.583,'#ffe2b3','48px Georgia')
}

function piano(ctx,q){
 const {B,f,signs,outside}=ctx
 const {column,ring}=stonework(B)
 const w=q.width,L=-w*.5,R=-L,num=q.number
 const {block,beam,panel}=f
 switch(num){
  case '2':case '176':
   upper(ctx,q,{n:3,levels:5,top:25.743,body:0x994835,shade:0xd1b497,quoin:true,arch:16,dentils:true,frame:0x563024,cap:patina,sill:.125,lit:.575})
   break
  case '158':
   upper(ctx,q,{n:3,levels:4,top:19.114,body:0xa95941,shade:putty,header:true,division:.511,apron:0xaf7b66})
   break
  case '150':
   upper(ctx,q,{levels:11,n:round(w/3.053),top:41.228,body:0xebdec8,grain:5,frame:0x6f7976,division:.708,shade:0xd7d1bf,size:.709,sashes:2,pier:0xe1dac9})
   for(const x of [L+.263,R-.212])block(x,0,.248,.613,7.824,.616,limestone,5)
   if(q.kind==='lobby'){
    block(0,3.892,1.234,w,.241,2.81,0x6b6765)
    for(let j=0;j<7;j++)beam([w*(j/7-.425),4.043,2.515],[w*(j/7-.425),5.372,.252],.028,iron,5)
   }else{
    block(0,4.398,.276,w,.812,.433,limestone,5)
    gilded(ctx,f,'BROWN   •   PLOFKER',0,4.51,.512,6.082,.571,'#44354c')
   }
   break
  case '140':
   upper(ctx,q,{levels:2,n:3,top:11.61,body:putty,shade:cream,grain:5,quoin:true,frame:0x412e27,band:limestone,header:true,keys:true})
   upper(ctx,q,{levels:4,n:3,top:27.759,start:11.697,body:brick,shade:putty,frame:iron,keys:true,dentils:true,cap:patina})
   cornice(f,0,23.821,.29,w,limestone,cream,16)
   break
  case '134':
   upper(ctx,q,{levels:3,n:3,top:17.969,body:red,shade:putty,pier:0x934d3a,sashes:2,keys:true,dentils:true})
   for(let i=0;i<4;i++)column(f,(i-1.5)*2.274,.478,4.139,4.053,.147,0x5f5142,0xb8a080)
   for(let i=0;i<13;i++)ring(f,w*((i+.5)/13-.5),17.461,.412,.163,.112,0xaf6b4b,8)
   break
  case '130':
   upper(ctx,q,{levels:6,n:3,top:26.919,body:0x904833,shade:limestone,frame:0x593a32,dentils:true,sashes:1,size:.78,lintel:.217,keys:true})
   break
  case '120':case '122':case '116':case '114':{
   const west=q.axis<148
   const n=round(w/2.577)
   upper(ctx,q,{top:west?41.568:28.592,levels:west?9:6,n,body:0xc8b69c,shade:0xe2d0b1,frame:0x594639,grain:5,header:true,quoin:true,arch:west?256:32,band:0xbc9f80,pier:0xc9ad89,sill:.111,lit:.562,cap:patina,dentils:true,muntins:true})
   if(num==='120'){
    const a=1.92
    block(0,3.096,.12,w,1.914,.614,limestone,5)
    fanlight(B,f,0,3.064,.455,a,putty,{alt:cream,trim:limestone,bays:8})
    for(const s of [-1,1]){
     for(let i=0;i<7;i++)block(s*2.263,i*.462,.25,.67,.429,.719,limestone,5)
     block(s*2.316,3.085,.259,.884,.128,.915,cream)
     column(f,s*2.748,.268,.096,5.177,.214,putty,cream)
    }
    ring(f,0,5.112,.831,.308,.148,cream)
    gilded(ctx,f,'120',0,4.927,.994,.597,.455,'#55483b')
   }
   break
  }
  case '98':case '106':
   theaterUpper(ctx,q,6.476)
   block(0,4.334,.09,w,2.155,.632,0x39322a)
   for(let i=0;i<6;i++){
    const x=w*((i+.5)/6-.5)
    block(x,4.479,.414,w/6-.079,1.651,.109,0x5e4c3d)
    panel(x,4.576,.476,w/6-.226,1.451,0x42352b)
    block(x+w/12,.149,.425,.124,6.051,.191,0x6b533b)
   }
   cornice(f,0,6.464,.31,w,limestone,cream,24)
   if(num==='98'){
    block(0,3.622,.324,w,1.053,.286,0x211c1b)
    gilded(ctx,f,'104     E M E R S O N   C O L L E G E',0,3.84,.486,8.326,.603,'#e0bc76')
   }else for(const s of [-1,1])playbill(ctx,s)(f,s*2.694,1.064,.576,1.169,2.567)
   break
  case '80':{
   const top=44.919,n=max(1,round(w/4.225))
   upper(ctx,q,{start:9.167,top,levels:10,n,body:0xb2a490,shade:0xccbda4,grain:5,frame:iron,size:.841,header:true,apron:0x978770,division:.604,sashes:3,dentils:true,pier:0xb8a991})
   const height=q.height
   block(0,height-.087,.023,w,9.203-height,.588,limestone,5)
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),r=min(1.599,w/n*.381)
    windowUnit(f,x,height+.109,.443,r*2,7.197-height,cream,{frame:iron,sashes:3,muntins:true})
    fanlight(B,f,x,7.163,.596,r,limestone,{bays:7,trim:cream})
   }
   for(let j=0;j<=n;j++){
    const x=w*(j/n-.5)
    column(f,x,.291,.059,9.234,.173,0xb1a28b,limestone)
    block(x,9.019,.262,.664,.207,.812,cream)
    for(const y of [9.337,39.823,44.97])ring(f,x,y,.45,.188,.119,limestone,10)
   }
   cornice(f,0,9.258,.337,w,limestone,cream,round(w/.332))
   if(q.name==='Little Building'){
    fanlight(B,f,0,3.161,.419,2.049,putty,{trim:cream,bays:9})
    panel(0,3.297,.707,1.316,.681,night)
    gilded(ctx,f,'8 0',0,3.312,.751,1.224,.64,'#e7c88e','bold 70px Georgia')
   }
   break
  }
 }
}
function mason(ctx,q){
 const {f,B}=ctx,w=q.width,{block,beam}=f
 const {ring,column}=stonework(B)
 const gray=0xb1a99c,stone=0xd2cbbd
 upper(ctx,q,{top:39.444,levels:8,n:round(w/3.178),body:gray,grain:5,shade:stone,sashes:2,frame:iron,arch:130,lit:.58,sill:.128,header:true,band:0x9d9486,keys:true,dentils:true})
 cornice(f,0,13.944,.262,w,gray,stone,round(w/.322))
 block(0,4.274,.071,w,1.553,.574,gray,5)
 const n=q.name?1:round(w/4.19)
 for(let j=0;j<=n;j++){
  const x=(w-.533)*(j/n-.5)
  for(let k=0;k<10;k++)block(x,k*.481,.317,.473,.45,.603,gray,4)
 }
 if(q.name){
  gilded(ctx,f,'M A S O N I C   B U I L D I N G',0,4.62,.458,w-1.472,.553,'#4a423b','bold 60px Georgia')
  for(const s of [-1,1]){
   column(f,s*2.668,.392,.113,4.436,.346,gray,stone)
   // Gold compasses on the actual door leaves.
   for(const j of [-1,1]){
    const x=s*.224+j*.176
    beam([s*.224,1.369,.447],[x,.94,.447],.018,gold,6)
    beam([s*.224,.956,.453],[x,1.144,.453],.028,gold,6)
   }
   ring(f,s*.224,1.382,.439,.046,.037,brass,10)
   block(s*3.224,2.138,.861,.368,.639,.341,light,16)
   for(const y of [1.98,2.766])block(s*3.224,y,.799,.458,.142,.583,bronze)
  }
  cornice(f,0,5.631,.341,w,stone,gray,24)
  balustrade(ctx.outside,0,5.813,.949,w-.98,.853,iron)
 }
}
function arcade(ctx,q){
 const {f,B}=ctx,w=q.width
 const n=round(w/3.117),s=0x92705b
 upper(ctx,q,{start:4.711,n,levels:5,top:22.174,grain:2,body:0x99604a,frame:0x655148,shade:0xb68c70,arch:19,header:false,band:s,pier:0x855443,size:.635,division:.516,lit:.55,sill:.112,sashes:2,dentils:true,depth:.449})
 for(let j=0;j<=n;j++)f.block(w*(j/n-.5),-.123,.216,.296,3.746,.876,0x7c5245,4)
 cornice(f,0,4.988,.412,w,s,0x9a6554)
}
export function downtown(ctx,q){
 switch(q.id){
  case 58444:return heritage(ctx,q)
  case 58474:return hotelWindows(ctx,q)
  case 58186:case 58799:return piano(ctx,q)
  case 59220:return mason(ctx,q)
  case 1672:return arcade(ctx,q)
  case 59267:
   return upper(ctx,q,{levels:10,top:40.553,body:0x956756,shade:0xc5ad8c,n:round(q.width/2.667),sashes:2,division:.615,size:.791,pier:0x9b715a,band:putty})
  case 59261:
   return upper(ctx,q,{levels:5,n:round(q.width/2.558),top:q.axis<290?24.892:23.042,body:0xab604d,shade:0xd1b790,keys:true,dentils:true,band:0x915040,header:true})
  case 58233:{
   const body=q.axis>340?0xbfa896:0x945243
   return upper(ctx,q,{levels:5,n:round(q.width/4.118),top:28.211,body,shade:0xb99877,size:.642,sashes:2,band:0xad7456,pier:body,sill:.181,lit:.616})
  }
 }
}
