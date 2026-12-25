import {fitout,finish as M} from './fitout.js'
import {seat,pedestal,benchSeat,shakers,pendant,canLight,rail,redExit,flatDoor,pint,cooler,terminal,taps,fireBottle} from './diner.js'
import {ink,rect} from '../panels.js'
import {passenger} from '../passengers.js'
import {chalkboard} from './chalk.js'
import {dinerCast} from './patrons.js'
import {type} from './redSign.js'
import {jukebox} from './stereo.js'
import {kitchen} from './ticket.js'
import {billiards} from './pool/index.js'
import {screens} from './sports.js'

export {prospect} from './prospect.js'

const {PI,cos,sin}=Math
const gray=0x9f9a92,steel=0xafa99d,wall=0xf8f1df,paint=0x991523,board=0x1e1d20,
 oak=0xb66e3c,railTop=0xbc7742,black=0x1e1f22,wood=0x77401f,white=0xfcfaf6
function ceiling({f,lamp,shadow}){
 // A pressed-tin canopy suspended below the exposed ceiling.
 f.block(-6.024,4.32,-11,12.174,.17,20.573,0xe4e1dc)
 for(let j=0;j<13;j++){
  const z=-1.37-1.61*j
  f.block(-5.972,4.132,z,12.206,.186,.189,0xd2cfcd)
  f.block(-5.972,4.104,z,12.206,.043,.258,0xe7e6df)
 }
 for(const x of [-10.826,-8.03,-3.999,-.614])f.block(x,4.011,-11.1,.224,.291,19.544,wall)
 function duct(x,y,z,X,Z,r,col){
  f.beam([x,y,z],[X,y,Z],r,col,18)
  const n=Math.ceil(Math.hypot(x-X,z-Z)/1.02)
  const pt=i=>[x+(X-x)*i/n,y,z+(Z-z)*i/n]
  for(let i=0;i<n;i++){
   f.beam(pt(i),pt(i+.038),r+.011,0x928e88,18)
   if(i%3===2){
    const [x,y,z]=pt(i+.24)
    f.beam([x-r,y,z],[x-r,4.38,z],.009,gray)
    f.beam([x+r,y,z],[x+r,4.38,z],.009,gray)
    f.block(x,y-r,z,r*2,.025,.053,steel,M.steel)
    f.block(x+r*.937,y-.111,z,r*.261,.227,.373,0xe2dfdb,M.steel)
    for(let j=0;j<7;j++)f.block(x+r*1.086,y-.083+.028*j,z,.027,.014,.347,board)
   }
  }
 }
 for(let i=0;i<5;i++){
  f.beam([-1.1-.171*i,4.026,-1.28],[-1.1-.171*i,4.026,-20.85],.034+.009*i,0xeae5da,9)
  f.beam([-9-.179*i,3.911,-1.28],[-9-.179*i,3.911,-20.85],.024+.01*i,0xeae5da,9)
 }
 duct(-6.43,3.756,-1.229,-6.43,-16,.233,0xb9b8b5)
 duct(-6.43,3.756,-16,-.291,-16,.232,0xb9b8b5)
 duct(-1.34,3.744,-18.01,-8.6,-18.01,.165,0xd8d4cc)
 duct(-1.49,3.69,-3.762,-11.9,-3.762,.183,0xdcdad4)
 const x=-3.961,z=-15.855,y=2.965
 f.block(x,y+.034,z,3.779,.221,6.154,wood,M.oak)
 f.block(x,y+.009,z,3.635,.132,6.02,0x43271c,M.oakZ)
 for(let i=0;i<6;i++){
  const a=x+(i-2.5)*.588
  for(let j=0;j<10;j++){
   const d=z+(j-4.5)*.595
   f.block(a,y,d,.587,.103,.594,0xf8f1db,M.tin)
   if(i%4===0&&j%3===1||i===5&&j===5)f.beam([a,y+.182,d],[a,4.257,d],.008,0x908e89)
   if((i===1||i===4)&&[0,2,4,6,8].includes(j))canLight(f,a,y,d,.064)
   if(i===3&&j===5){
    f.block(a,y-.019,d,.557,.048,.558,steel,M.steel)
    for(let k=0;k<5;k++)f.block(a,y-.027-.014*k,d,.491-.085*k,.007,.49-.085*k,wall)
   }
  }
 }
 shadow(x,15.8,3.711,5.921,.087,.82)
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)lamp(x+(i-.5)*1.816,2.83,14.012+j*1.857,1.198)
 for(let q=0;q<4;q++)for(let i=0;i<[8,7,10,5][q];i++){
  const a=[-1.052,-3.1,-5.217,-7.326][q],d=[2.558,2.15,6.991,13.95][q]+[2.361,1.654,.575,1.399][q]*i
  const y=[2.412,3.033,2.038,2.805][q]
  pendant(f,a,-d,y,4.223,q===3)
  if(i%3===1||q===3&&i===3)lamp(a,y-.091,d,q===2?1.44:1.625)
 }
 for(let i=0;i<6;i++)pendant(f,-10.326+1.27*i,-2.199,2.854,4.21,i<3)
 lamp(-8.517,2.753,2.678,1.721)
 lamp(-5.778,2.874,4.769,1.702)
 lamp(-3.18,2.48,2.22,.79)
 lamp(-6.84,2.622,18.391,1.051)
 lamp(-4.562,2.59,19.741,.998)
 lamp(-1.306,2.319,19.243,.899)
 lamp(-6.208,2.28,11.336,1.483)
 for(const a of [-8.57,-3.33]){
  f.block(a,3.783,-11.055,.42,.31,.792,0xd7d3c8)
  for(let j=0;j<12;j++)f.block(a,3.741+j*.022,-10.647,.38,.012,.029,gray)
 }
}


function walls(K){
 const {B,f,g,G,art,shadow}=K
 // The public floor and the service side share a level landing.
 f.block(-6.051,-.217,-11,12.178,.217,19.724,0xdad2c4,M.tile)
 f.block(-12.108,0,-11.1,.105,4.383,19.797,paint)
 function bead(q,x,z,w){
  q.block(x,0,z,w,1.054,.073,0xe9e5d9,M.bead)
  q.block(x,1.035,z+.021,w,.059,.113,railTop,M.oak)
  q.block(x,.001,z+.026,w,.133,.08,0x847d76,M.steel)
 }
 const side=B.frame(-8.192,0,0,-1)
 for(const [a,b,c] of [[6.203,13.348,board],[14.566,15.597,board],[15.597,21.057,paint]]){
  side.block((a+b)/2,0,0,b-a,4.34,.136,c)
  bead(side,(a+b)/2,.078,b-a)
  shadow(-8.035,(a+b)/2,.17,b-a,.56,.29)
 }
 side.block(13.957,2.264,0,1.222,2.12,.136,board)
 for(const x of [13.348,14.566]){
  side.block(x,0,-.777,.08,3.44,1.577,paint)
  side.block(x,0,.072,.063,2.296,.119,0x333032)
 }
 side.block(13.957,0,-1.514,1.202,4.336,.132,paint)
 flatDoor(side,13.988,-1.427,.84,0x918780)
 type(art,'RESTROOMS','#131318','bold',209,42,'#fffcef')(side,13.991,1.431,-1.322,.43,.081)
 type(art,'← RESTROOMS','#191919','bold',276,45,'#fffdf5')(side,15.12,2.167,.153,1.058,.165)
 flatDoor(side,19.637,.151,.98)
 type(art,'EMPLOYEES ONLY','#fff','bold',286,51,'#af1922')(side,19.64,1.451,.254,.437,.076)
 // Black anodized mullions and the high door to the loading court.
 g.panel(-6.14,0,-1.204,11.828,4.392,0xaecdd7)
 G.frame(-.198,0,0,-1).panel(11,.019,0,19.566,4.346,0xacccd4)
 const rear=B.frame(0,-20.801,-1,0)
 const out=B.frame(0,-1.222,-1,0)
 redExit(out,art,1.633,2.346,.064)
 g.panel(-3.344,.023,-20.798,6.504,4.361,0x9cadae)
 for(const x of [-.295,-1.018,-2.239,-3.711,-5.205,-6.532])f.block(x,.006,-20.808,.067,4.384,.143,black)
 f.block(-3.367,2.306,-20.791,6.383,.086,.132,black)
 for(const x of [-1.082,-2.171])f.block(x,.024,-20.766,.094,2.282,.142,black)
 f.block(-1.623,.018,-20.767,1.063,.208,.143,black)
 f.block(-1.623,.969,-20.686,1.102,.067,.092,0x928f89,M.steel)
 f.block(-1.623,2.174,-20.765,1.063,.121,.143,black)
 f.block(-7.361,0,-20.812,1.638,4.414,.156,paint)
 bead(f,-7.34,-20.681,1.598)
 redExit(f,art,-1.636,2.646,-20.674)
 fireBottle(B,f,-2.312,-20.671)
 f.block(-7.48,1.393,-20.705,.992,.704,.106,0x241a1a)
 art.plate('Print · bridge',281,182,(c,w,h)=>{
  const sk=c.createLinearGradient(0,0,0,h)
  sk.addColorStop(0,'#748da5');sk.addColorStop(.73,'#b8cdd0');sk.addColorStop(1,'#3f6254')
  rect(c,0,0,w,h,sk)
  for(let i=0;i<50;i++)rect(c,i*6,68+44*sin(i*4.147),6,117,['#736c58','#334048','#51616e'][i%3])
  for(let i=0;i<4;i++){
   rect(c,2+71*i,88,42,59,'#c3b29a')
   rect(c,4+71*i,93,39,12,'#746355')
  }
  rect(c,0,136,w,9,'#393a40')
  rect(c,0,146,w,31,'#58818b')
  for(let i=0;i<46;i++)rect(c,(i*19)%w,151+(i*7)%23,12,2,'#a5bfbc')
 })(f,-7.48,1.427,-20.639,.922,.636)
 // The delivery dock is visible through the end windows.
 f.block(-3.118,-.42,-23.964,7.637,.379,6.388,0x635f59)
 f.block(-3.242,3.054,-23.991,7.61,.431,6.268,0x67686a)
 f.block(-3.127,-.249,-27.203,7.341,3.366,.241,0x474a4d,M.brick)
 for(const x of [-.253,-6.557])f.block(x,0,-23.688,.316,3.315,.39,0x595857)
 rail(f,-6.684,-21.04,-2.27,-21.04,.97,steel)
 for(let i=0;i<3;i++)f.block(-3.493,2.961,-21.687-i*1.955,1.723,.1,.091,0xeee7d9,M.lit)
 // A neighbouring vacant bay falls outside the restaurant lease.
 f.block(-10.887,0,-6.152,2.751,4.33,.154,paint)
 f.block(-8.22,2.294,-6.152,2.605,2.054,.154,paint)
 f.block(-8.22,0,-6.152,2.622,1.161,.154,paint)
 f.block(-7.49,1.211,-6.586,1.284,1.095,.061,0xa1a4a5,M.steel)
 for(let i=0;i<8;i++){
  const a=-7.984+i*.133
  f.block(a,1.261,-6.514,.112,.399,.236,[steel,0x443e3e,0xa43621,0x384850][i%4],M.enamel)
  f.block(a,1.419,-6.388,.092,.108,.018,white)
 }
 f.block(-7.529,1.237,-6.519,1.154,.036,.286,steel,M.chrome)
 f.block(-8.22,1.153,-6.067,2.661,.058,.34,steel,M.chrome)
 f.block(-8.274,2.231,-6.078,2.613,.067,.273,steel,M.chrome)
 f.block(-8.27,2.207,-6.087,2.563,.035,.166,0xffe3b7,M.bulb)
 f.block(-10.136,0,-10.06,3.874,4.34,.183,0xebe7de,M.tile)
 f.block(-10.178,0,-8.838,3.561,1.003,1.031,0x888787,M.steel)
 f.block(-10.178,.98,-8.874,3.582,.071,1.16,0x363332,M.griddle)
 f.block(-10.188,1.807,-8.986,3.68,.548,1.476,0xababa5,M.steel)
 f.block(-10.188,1.753,-8.29,3.68,.114,.179,steel,M.chrome)
 f.block(-10.188,1.72,-8.641,3.56,.043,.126,0xffd592,M.bulb)
 for(let i=0;i<13;i++)f.block(-11.511+i*.201,1.321,-9.721,.176,.041,.118,[paint,railTop,black][i%3],M.enamel)
 for(let i=0;i<4;i++){
  f.block(-11.321+i*.84,.051,-8.289,.817,.844,.153,0x958777,M.steel)
  f.block(-11.321+i*.84,.792,-8.184,.569,.047,.114,steel,M.chrome)
 }
 for(let i=0;i<9;i++)f.block(-9+i*.049,1.181,-6.226,.229,.188,.222,0xf2e5ca)
 for(let i=0;i<3;i++)f.block(-7.865-i*.35,1.195,-6.266,.262,.161,.167,0xd3b799)
 bead(f,-9.17,-6.011,6.144)
 f.block(-5.676,0,-6.192,2.599,4.326,.113,paint)
 f.block(-4.414,0,-6.42,.127,4.326,.489,paint)
 f.block(-6.262,0,-6.643,3.765,4.319,.132,paint)
 const back=B.frame(-6.924,-6.732,-1,0)
 flatDoor(back,0,0,1.06,0xeee8de)
 back.panel(0,.188,.086,.943,1.858,0xcadbd7,M.lit)
 chalkboard(K)
 // Conceal floor-to-ceiling seams on either side of the opening.
 rear.block(8.188,0,0,.145,4.447,.18,paint)
}
function tables(K){
 const {B,f,shadow}=K
 // Side banquettes. End-to-end seat backs share a white end panel.
 const left=-1.057,start=4.264,pitch=1.944
 for(let i=0;i<6;i++){
  const d=start+i*pitch
  benchSeat(f,left,-d,1.442)
  const b=B.frame(left,-d-1.445,-1,0)
  benchSeat(b,0,0,1.442)
  pedestal(f,left,-d-.729,1.269,.724)
  shakers(f,-.586,-d-.762,.737,true,2)
  shadow(left,d+.724,1.41,1.851,.688,.19)
 }
 // End screen of the booth row and a highchair near the exit.
 f.block(-1.058,0,-15.735,1.394,1.227,.136,wall,M.bead)
 for(const x of [-1.707,-1.052,-.374])f.block(x,1.191,-15.734,.056,.384,.058,wood,M.oak)
 for(const y of [1.193,1.549])f.block(-1.048,y,-15.734,1.411,.051,.068,wood,M.oak)
 benchSeat(B.frame(-.557,-17.787,0,1),0,0,1.508)
 pedestal(f,-1.391,-17.757,.745,.81)
 shakers(f,-1.398,-18.029,.738)
 for(const i of [-1,1]){
  const x=-.69+i*.166
  f.beam([x,.011,-19.477],[x,.8,-19.322],.035,0xc59856)
  f.beam([x,.011,-18.894],[x,.687,-19.119],.029,0xc59856)
  f.block(x,.674,-19.211,.044,.082,.452,0xc59856)
 }
 f.block(-.69,.497,-19.211,.37,.042,.346,0xd2a762,M.oak)
 f.block(-.69,.731,-19.341,.366,.113,.041,0xd7a764,M.oak)
 shadow(-.92,18.364,1.318,2.858,.513,.267)
 benchSeat(f,-10.908,-1.735,1.712)
 pedestal(f,-10.949,-2.551,1.415,.721)
 benchSeat(B.frame(-10.908,-3.32,-1,0),0,0,1.712)
 shakers(f,-11.489,-2.559,.743,true,1)
 shadow(-10.91,2.536,1.713,2.297,.636,.334)
 f.block(-6.168,1.003,-1.529,7.19,.078,.471,wall,M.marble)
 for(let j=0;j<9;j++){
  const x=-9.102+j*.727
  seat(B.frame(x,-2.187,-1,0),0,0,{high:true,white:j<2})
  if(j%3===1)shakers(f,x-.207,-1.492,1.083)
  shadow(x,2.144,.422,.471,.466,.192)
 }
 for(const a of [-2.815,-6.244,-9.616]){
  f.block(a,0,-1.571,.066,1.05,.324,wall)
  shadow(a,1.6,.077,.331,.416)
 }
 // The rear banquettes turn the corner in the reference.
 benchSeat(B.frame(-4.379,-20.378,-1,0),0,0,3.84)
 for(let i=0;i<3;i++){
  const a=-5.73+i*1.344,d=19.638
  pedestal(f,a,-d,1.162,.696)
  seat(f,a-.264,-19.098,{white:true})
  seat(f,a+.231,-19.098,{white:true})
  shakers(f,a+.352,-19.785,.738,true,2)
 }
 shadow(-4.375,19.834,3.997,1.727,.681,.247)
 benchSeat(B.frame(-7.757,-17.391,0,-1),0,0,2.459)
 for(let i=0;i<2;i++){
  const d=16.809+1.182*i
  pedestal(f,-7.043,-d,.706,1.176)
  shakers(f,-7.158,-d-.417,.738,true,2)
  for(const s of [-1,1])seat(B.frame(-6.437,-d+s*.268,0,i===0&&s<0?1:-1),0,0,{white:true})
 }
 shadow(-7.183,17.37,1.655,2.344,.712,.252)
 passenger(B,f,-7.738,.493,-17.89,218,{turn:-PI/2,cap:0x872e35,coat:0xc1baa8,pose:'cup'})
 passenger(B,f,-4.391,.504,-20.372,119,{turn:PI,gaze:.38,coat:0x496357,pose:'phone'})
 passenger(B,f,-4.654,.494,-19.097,163,{turn:-.05,gaze:-.12,coat:0xaf6032})
 passenger(B,f,-5.486,.796,-2.166,263,{turn:PI,gaze:.01,coat:0x444960})
}


function bar(v,K){
 const {B,f,art,shadow}=K
 // The pass, order counter and stainless cooking line.
 f.block(-8.194,.016,-5.297,7.194,.961,.421,0xb3aaa1,M.steel)
 f.block(-8.16,.096,-5.081,7.194,.861,.097,white,M.bead)
 f.block(-8.145,.913,-5.144,7.337,.124,.636,0xc4bab1,M.steel)
 f.block(-8.145,1.016,-5.144,7.369,.059,.675,railTop,M.oak)
 f.block(-8.133,.002,-5.074,7.314,.107,.073,steel,M.steel)
 for(const [x,label] of [[-5.668,'ORDER HERE'],[-8.726,'PICKUP HERE']]){
  f.block(x,2.11,-5.214,1.418,.312,.055,0x26221e)
  type(art,label,'#181519','bold',338,68,'#fff5db')(f,x,2.127,-5.179,1.356,.263)
  for(const s of [-1,1])f.beam([x+s*.415,2.387,-5.213],[x+s*.415,4.21,-5.213],.0065,board,4)
 }
 terminal(f,-4.936,1.076,-5.066)
 f.block(-6.278,1.074,-5.24,.445,.205,.271,board)
 f.block(-6.664,1.075,-5.167,.154,.166,.221,steel,M.steel)
 for(let i=0;i<11;i++){
  const x=-6.642+.051*sin(i*4.792)
  f.beam([x,1.109,-5.137],[x+.018*sin(i*7.122),1.316+.037*cos(i*3.18),-5.076-i*.019],.008,i%4?white:paint)
 }
 shakers(f,-7.207,-5.021,1.076)
 f.block(-9.832,1.006,-5.555,1.015,1.237,.194,steel,M.steel)
 for(let i=0;i<4;i++){
  const x=-10.186+i*.215
  f.block(x,1.231,-5.405,.141,.327,.293,[0x343641,0xb42b21,0x366a9d,0x724f38][i],M.enamel)
  f.block(x,1.204,-5.126,.148,.079,.069,board)
 }
 cooler(f,-11.101,-5.482,1.231,2.226)
 shadow(-8.174,5.259,7.376,.789,.65,.487)
 const poster=art.plate('Counter menu · burgers',709,251,(c,w,h)=>{
  rect(c,0,0,w,h,'#251b19')
  for(const [i,[title,copy]]of [
   ['BURGERS',['BIG TASTY','RISE ’N SHINE','BACON CHEESE','DOUBLE CHEESE']],
   ['SIDES',['FRIES','ONION RINGS','TATER TOTS','CHILI CHEESE']],
   ['SHAKES',['VANILLA','CHOCOLATE','STRAWBERRY','GREEN MONSTER']]
  ].entries()){
   const x=115+i*234
   ink(c,title,x,43,42,211,'#ffce71','bold 42px Race, Impact, Arial')
   for(const [j,s] of copy.entries())ink(c,s,x,98+j*39,30,192,'#fff4da')
   if(i<2)rect(c,230+i*234,26,1,205,'#f7876b')
  }
 })
 f.block(-9.047,2.654,-5.692,4.93,1.546,.078,0x251f1f)
 poster(f,-9.054,2.694,-5.647,4.846,1.465)
 const ante=B.frame(-6.04,-13.239,-1,0)
 const bar=B.frame(-5.142,0,0,-1)
 bar.block(9.782,.035,0,6.314,.99,.571,0x958c77,M.steel)
 bar.block(9.782,.112,.292,6.288,.867,.041,wall,M.bead)
 bar.block(9.782,.015,.355,6.37,.092,.173,0x9c9790,M.steel)
 bar.block(9.782,.984,.035,6.364,.114,.876,0x86512b,M.oak)
 bar.block(9.782,1.074,.035,6.375,.034,.888,railTop,M.oak)
 bar.beam([6.821,.156,.446],[12.63,.156,.446],.033,steel,11)
 for(let i=0;i<10;i++){
  const d=7.093+i*.598
  seat(bar,d,.671,{high:true})
  if(i%3===0)shakers(f,-5.263,-d,1.112)
  shadow(-4.458,d,.43,.451,.314,.24)
 }
 f.block(-6.439,.006,-12.674,3.211,1,.575,wall,M.bead)
 f.block(-6.439,.98,-12.738,3.299,.097,.738,0x93592f,M.oak)
 f.block(-6.439,1.071,-12.738,3.351,.035,.759,railTop,M.oak)
 for(let j=0;j<4;j++)seat(ante,j*.632-.584,-.146,{high:true})
 shakers(f,-7.467,-12.694,1.112)
 shakers(f,-5.816,-12.706,1.112)
 shadow(-5.159,9.891,.901,6.646,.524,.487)
 shadow(-6.454,12.881,3.448,.836,.542,.298)
 const work=B.frame(-7.771,0,0,-1)
 work.block(9.63,0,0,5.855,1.016,.739,0x807e7b,M.steel)
 work.block(9.63,1.004,.012,5.846,.041,.768,0xaba5a2,M.chrome)
 taps(work,8.941,.246,1.046,6)
 terminal(work,10.717,1.047,.155)
 for(let i=0;i<4;i++)pint(work,11.207+i*.181,1.056,.134)
 work.block(7.288,1.045,0,.737,.451,.43,steel,M.chrome)
 work.block(7.293,1.16,.222,.611,.169,.085,board)
 const frames=[]
 for(let j=0;j<4;j++){
  const d=7.566+j*1.613,y=2.388
  work.block(d,y-.073,-.085,1.556,.912,.212,0x17171c)
  const p=(x,h,z)=>work.p(d+x,y+h,z)
  const face=[p(-.745,0,.056),p(.745,0,.056),p(.745,.824,.26),p(-.745,.824,.26)]
  const corners=[p(-.788,-.036,.025),p(.788,-.036,.025),p(.788,.862,.249),p(-.788,.862,.249)]
  B.poly(corners,0x16161a)
  for(let i=0;i<4;i++){
   const n=(i+1)%4,a=corners[i],b=corners[n]
   B.poly([a,b,[b[0]-.204,b[1],b[2]],[a[0]-.204,a[1],a[2]]],0x131319)
  }
  frames.push(face)
 }
 // Lead wires, cue sticks and the wall-mounted jukebox.
 const q=B.frame(-7.997,0,0,-1)
 q.block(15.149,.921,0,.588,1.103,.299,0x131417,M.enamel)
 q.block(15.149,1.423,.162,.489,.477,.044,steel,M.chrome)
 q.panel(15.149,1.439,.187,.446,.399,0x294870,M.lit)
 q.panel(15.149,1.073,.174,.389,.059,0x766c59,M.chrome)
 q.beam([15.161,.117,.014],[15.161,1.122,.014],.008,black)
 for(let j=0;j<4;j++){
  const d=14.818+j*.139,x=-7.54-j*.029
  f.lathe(x,-d,[[.017,.03],[.017,.613],[.015,.726,oak],[.01,1.309,wall],[.006,1.495,wall],[.006,1.515,0x365969]],black,9)
 }
 f.block(-7.631,.025,-15.023,.211,.068,.747,black)
 f.block(-7.631,.683,-15.023,.231,.036,.732,black)
 for(const s of [-1,1])f.block(-7.617,0,-15.023+s*.33,.127,.696,.036,0x17181a)
 f.block(-8.138,3.948,-15.446,.17,.306,.705,0xe4dfcf)
 for(let i=0;i<12;i++)f.block(-8.046,3.97+i*.022,-15.439,.02,.013,.647,gray)
 return {screen:screens(v,frames),box:jukebox(v,q)}
}
export function tastyInside(v){
 const K=fitout(v.group,[-12.11,-.18,1.19,20.81,4.335],{sheet:2048,windows:[.84,.73,.196,0],warm:0xffedda,probe:[-3.807,1.61,-13.093]})
 walls(K);ceiling(K);tables(K)
 const {screen,box}=bar(v,K),people=dinerCast(v,K),pool=billiards(v,K),food=kitchen(v,K)
 K.finishUp('Tasty Burger · Prospect Street dining room')
 return {
  action(id){
   if(id==='pool')return pool.open()
   if(id==='box')return box.open()
   if(id==='tv')return screen.watch()
   return food[id]?.()
  },
  get hint(){return food.hint},enter:food.enter,leave:food.leave,view:food.view,
  step(dt,t,d){screen.step(dt,t,d);box.step(dt,t,d);people(dt,t,d);pool.step(dt);food.step(dt,t)},
  capture:K.capture,dispose:K.dispose}
}
