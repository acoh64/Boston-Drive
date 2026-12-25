// Beacon Street, opposite the State House. A bronze relief study in
// several planes, from the rear ranks through the horse and its rider.
import {site} from '../publicWorks.js'
import {ink,rect} from '../panels.js'
import {turn,sweep,oval,pavement,limestone,granite} from './masonry.js'

const {PI,sin,cos}=Math
const deep=0x414b41,cast=0x746e5c,bright=0x96866c,green=0x687664
const dark=0x383a32,shadow=0x4e5348,marble=0xe2d9c2
export const shaw=[946.24,-386.87,2.727]

function soldier(B,f,shade,k){
 const y=.917+.018*sin(k),stride=.199+.075*cos(k*4.311)
 const face=shade?shadow:0x726752,cloth=shade?deep:green
 // The silhouettes and weight of the coats are visible even when
 // the distant ranks are reduced to a thin layer of relief.
 for(const s of [-1,1]){
  const ankle=[s*stride,.091,.035*s]
  const knee=[s*stride*.59+.032,.411,.037*s]
  f.beam([0,.713,.019*s],knee,.067,cloth,5)
  f.beam(knee,ankle,.053,cloth,5)
  f.beam(ankle,[s*stride+.102,.064,.036*s],.041,face,5)
 }
 sweep(B,f,[[0,.569,0,.164,.079],[-.023,.774,0,.129,.072],[0,y+.076,0,.133,.076],[.015,y+.132,0,.059,.053]],cloth,7)
 oval(B,f,.043,y+.218,.011,.08,.128,.077,face,7,4)
 f.beam([.103,y+.222,.069],[.141,y+.203,.058],.021,face,4)
 f.block(.047,y+.294,.027,.192,.074,.142,cloth)
 f.block(.109,y+.289,.038,.167,.02,.153,shade?dark:cast)
 f.block(-.152,y-.161,.007,.132,.24,.134,cloth)
 f.beam([-.163,y+.096,-.075],[-.163,y+.096,.081],.056,face,6)
 f.beam([-.089,y+.069,.067],[.109,y-.198,.076],.016,bright)
 f.beam([-.123,y-.176,.071],[.127,y-.176,.078],.021,shadow)
 oval(B,f,-.092,y-.244,.074,.061,.068,.04,face,6,4)
 f.beam([-.053,y+.072,.077],[.078,y-.151,.106],.053,cloth)
 f.beam([.078,y-.151,.106],[.166,y-.061,.108],.046,face)
 f.beam([.203,y-.148,.11],[-.218,1.533,.046],.019,shade?shadow:bright)
 f.beam([-.214,1.529,.047],[-.344,1.792,.042],.009,shade?shadow:bright,4)
}

function horse(B,f){
 // Each pair of legs occupies a distinct depth in the real bronze.
 for(const s of [-1,1]){
  const c=s===1?cast:deep,z=s*.116
  const ankle=s===1?[-.535,.129,z]:[-.901,.107,z]
  sweep(B,f,[[-.521,.937,z,.136,.06],[-.354,.649,z,.1,.058],[-.596,.418,z,.055,.044],[...ankle,.04]],c,7)
  f.beam(ankle,[ankle[0]+.057,.055,z],.054,dark)
  const hoof=s===1?[.273,.091,z]:[.709,.368,z]
  sweep(B,f,[[.299,.916,z,.126],[.263,.676,z,.077],[s===1?.23:.735,.569,z,.058],[...hoof,.038]],c,7)
  f.beam(hoof,[hoof[0]+.056,hoof[1]-.055,z],.047,dark)
 }
 sweep(B,f,[[-.773,.994,0,.055],[-.683,.979,0,.197,.139],[-.534,.953,0,.267,.199],
  [-.324,.969,0,.243,.154],[-.053,.927,0,.284,.163],[.186,.941,0,.273,.192],[.347,1.026,0,.209,.142],
  [.488,1.342,0,.149,.12],[.551,1.49,0,.136,.085],[.664,1.49,0,.091,.084]],cast,9)
 sweep(B,f,[[.51,1.564,.01,.061],[.637,1.516,.01,.136,.094],[.732,1.392,.031,.073],[.827,1.315,.054,.068],[.852,1.296,.048,.034]],bright,8)
 f.beam([.557,1.559,.023],[.57,1.724,.03],.028,cast)
 f.beam([.616,1.526,.007],[.639,1.696,.005],.026,cast)
 oval(B,f,.657,1.529,.101,.016,.016,.018,dark,6,3)
 for(const u of [.019,.129]){
  f.beam([.802,1.312,u],[.652,1.514,u],.017,shadow)
  f.beam([.802,1.312,u],[.159,1.378,u],.015,green)
 }
 sweep(B,f,[[-.654,1.08,.01,.069],[-.84,1,.031,.086],[-.914,.688,.006,.083],
  [-1.059,.449,.026,.058],[-1.194,.413,.023,.011]],shadow,6)
 // The mounted officer sits over the front of the saddle.
 sweep(B,f,[[-.24,1.043,.071,.213,.169],[-.192,1.297,.069,.124,.095],
  [-.166,1.634,.072,.126,.11],[-.142,1.72,.068,.094,.082],[-.14,1.752,.071,.061]],deep,8)
 f.beam([-.183,1.232,.177],[.084,1.013,.208],.077,green,6)
 f.beam([.084,1.013,.208],[-.007,.671,.213],.056,dark,6)
 f.beam([-.007,.671,.213],[.122,.642,.217],.052,dark,6)
 f.beam([-.139,1.657,.156],[-.224,1.361,.178],.069,green)
 f.beam([-.224,1.361,.178],[.125,1.391,.208],.054,cast)
 f.beam([.108,1.453,.23],[-.72,1.017,.234],.014,bright)
 f.beam([.013,1.481,.231],[.091,1.344,.237],.013,bright)
 oval(B,f,-.119,1.838,.078,.099,.134,.089,bright,8,5)
 f.beam([-.063,1.857,.111],[.006,1.819,.107],.023,bright)
 f.beam([-.059,1.772,.109],[-.036,1.698,.102],.036,shadow)
 f.block(-.119,1.915,.077,.243,.076,.196,green)
 f.block(-.047,1.906,.093,.241,.019,.172,cast)
}

function relief(B,f){
 // The panel is 14 by 11 feet. Flags and the hovering allegorical
 // figure sit farther back than either the horse or the front rank.
 f.block(0,0,0,4.272,2.514,.137,deep)
 const arch=(i,r,h,z)=>f.p(r*cos(PI*i/28),2.512+h*sin(PI*i/28),z)
 for(let j=0;j<28;j++){
  B.poly([arch(j,2.14,.842,.064),arch(j+1,2.14,.842,.064),f.p(0,2.483,.064)],shadow)
  B.poly([arch(j,2.14,.842,.074),arch(j,2.373,1.096,.074),
   arch(j+1,2.373,1.096,.074),arch(j+1,2.14,.842,.074)],marble)
 }
 for(const x of [-1.367,-.791,1.813]){
  f.beam([x,.629,.087],[x-.117,2.821,.088],.02,cast)
  const w=x>0?.69:.54
  B.poly([f.p(x-.084,1.84,.094),f.p(x-.111,2.744,.097),
   f.p(x-w,2.542,.137),f.p(x-w*.663,1.434,.112)],0x656956)
  f.beam([x-.081,2.642,.124],[x-w*.733,1.624,.123],.037,shadow)
 }
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const x=-1.824+i*.493+(j?.169:0),y=j?.079:.157
  soldier(B,turn(B,f,x,.145+j*.166,0,y),j===0,j*13+i)
 }
 horse(B,turn(B,f,.046,.459,0,.041))
 const q=turn(B,f,.064,.186,0,2.411)
 sweep(B,q,[[-.969,-.159,0,.022],[-.65,.088,0,.111,.041],[-.469,.169,0,.169,.067],[-.193,.25,0,.103,.064],
  [.009,.416,0,.122,.069],[.123,.432,0,.073]],green,6)
 oval(B,q,.213,.457,0,.091,.118,.068,bright)
 for(let k=0;k<4;k++){
  sweep(B,q,[[.014,.452,.052,.073],[-.25,.578,.041,.048],
   [-.578,.575-.054*k,.019,.047],[-1.002+.094*k,.488-.092*k,.014,.004]],cast,5)
  sweep(B,q,[[.067,.477,.069,.058],[.361,.563,.079,.065],
   [.57,.476-.029*k,.065,.04],[.809+.138*k,.27-.015*k,.051,.005]],green,5)
 }
 q.beam([.064,.356,.039],[.48,.134,.075],.039,cast)
 q.beam([.473,.106,.073],[.868,.142,.058],.018,bright)
}

export function memorial({B,g,art}){
 const C=site(B,g,...shaw),f=C.ground(0,0)
 const apron=[[-8.527,-3.279],[6.778,-3.279],[6.778,7.311],[-8.527,7.311]]
 C.surface(apron,0xb7b19d,5,.019,2.387)
 pavement(g,apron.map(p=>C.world(...p)))
 for(const [w,h,d,y,c] of [[6.386,.321,2.31,-.102,granite],[6.011,.179,1.947,.219,limestone],
  [5.663,.393,1.557,.396,granite],[5.849,.153,1.789,.78,marble],
  [5.383,3.873,1.283,.928,limestone],[5.596,.159,1.537,4.771,marble],
  [5.793,.168,1.732,4.923,granite],[5.598,.124,1.527,5.074,limestone]]){
  f.block(0,y,0,w,h,d,c,4)
 }
 for(const s of [-1,1]){
  f.block(2.417*s,.897,.649,.48,3.743,.214,marble,4)
  for(const y of [1.063,3.498,4.414])f.block(2.413*s,y,.689,.535,.109,.301,limestone,4)
  for(let i=0;i<12;i++)f.beam([2.391*s,3.911,.774],
   [(2.391+.183*cos(i*PI/6))*s,3.911+.183*sin(i*PI/6),.774],.019,granite,4)
 }
 const facing=turn(B,f,0,.814,0,1.072)
 relief(B,facing)
 const back=turn(B,f,0,0,PI)
 back.block(0,1.064,.667,4.131,3.373,.124,0xaaa797,4)
 art.plate('Beacon • 54th Regiment',572,67,(c,w,h)=>{
  rect(c,0,0,w,h,'#bcb4a0')
  ink(c,'ROBERT   GOULD   SHAW',w/2,h*.337,0,w-26,'#484739','bold 25px Georgia')
  ink(c,'COLONEL OF THE FIFTY FOURTH REGIMENT OF MASSACHUSETTS INFANTRY',w/2,h*.744,0,w-36,'#494837','bold 16px Georgia')
 })(f,0,.476,.802,4.082,.289)
 art.plate('Beacon • reverse',396,246,(c,w,h)=>{
  rect(c,0,0,w,h,'#ada793')
  const lines=['TO THE FIFTY FOURTH','OF MASSACHUSETTS','REGIMENT INFANTRY']
  for(const [i,t] of lines.entries())ink(c,t,w*.5,21+i*26,0,w-51,'#555245','bold 21px Georgia')
  // Each fine incision represents a line in the 1982 roll of honor.
  for(let j=0;j<62;j++){
   const x=67+87*Math.floor(j/16),l=48+13*sin(j*7.773)
   rect(c,x-l/2,96+(j%16)*7.488,l,1.515,'#766e60')
  }
  ink(c,'MCMLXXXII',w*.5,h-16,0,120,'#555245','bold 13px Georgia')
 })(back,0,1.659,.741,3.259,2.096)
 for(const [x,d] of [[-8.09,4.478],[6.39,4.881]]){
  f.block(x,-.46,(d-1.106)/2,.473,1.516,d+1.12,granite,4)
  f.block(x,1.027,(d-1.106)/2,.593,.139,d+1.235,limestone,4)
  f.block(x,-.263,d,.898,1.56,.898,granite,4)
  f.block(x,1.219,d,1.052,.216,1.052,marble,4)
  f.lathe(x,d,[[.323,1.417],[.333,1.513],[.194,1.557],[.158,1.641],[.289,1.722],[.429,1.974],
   [.493,2.016],[.492,2.102],[.431,2.133],[.302,2.044],[.059,1.931]],granite,16)
 }
 for(const [x,w] of [[-5.326,5.337],[4.503,3.746]]){
  f.block(x,-.451,-.975,w,1.401,.46,granite,4)
  f.block(x,.931,-.975,w+.027,.134,.544,limestone,4)
 }
}
