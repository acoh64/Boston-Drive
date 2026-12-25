import {finish as M} from './fitout.js'
import {type} from './redSign.js'
import {terminal,redExit} from './diner.js'
import {rect,ink} from '../panels.js'
import {dice} from '../architectural.js'
import {post,colonnade} from './stalls.js'
import {signs} from './marketSigns.js'
import {length} from './marketPlan.js'

const steel=0xd8d6ce,grey=0x928e88,iron=0x515053,black=0x212125,white=0xfaf4db,navy=0x112344,red=0xce271b
const {PI,min,max,hypot,round,floor,cos,sin,abs}=Math
const shades=[0xf3c868,0xedbd9a,0x87af59,0xc2684e,0xc04926,0x804a2e,0x763026,0xdd9453,0xf4e9d0]
const toNumber=c=>parseInt(c.slice(1),16)
export const counterAt=2.584,surface=1.064
export const salesPoint=k=>-k.side*(k.z-k.d)

function drinkBox(f,g,art,x){
 const z=-3.107
 const pattern=art.plate('Cold drinks',165,264,(c,W,H)=>{
  const r=dice(317)
  rect(c,0,0,W,H,'#293234')
  for(let j=0;j<5;j++){
   const y=H-51*(j+1)
   rect(c,0,y,W,43,'#e2effe')
   rect(c,0,y+45,W,3,'#c5cbca')
   rect(c,0,y+41,W,2,'#e7cc82')
   for(let i=0;i<9;i++){
    const x=4+i*17.9
    const [base,label]=[['#432523','#cf2118'],['#35241c','#25262a'],['#b8d5e0','#2d609f'],['#409151','#4eb348'],['#ec812a','#ecae49']][(j+(i>5?1:0))%5]
    const g=c.createLinearGradient(x,0,x+14,0)
    g.addColorStop(0,'#272122');g.addColorStop(.3,base);g.addColorStop(.7,base);g.addColorStop(1,'#1b252d')
    rect(c,x+4,y+5,6,18,base,2)
    rect(c,x+3,y+3,8,5,label)
    rect(c,x,y+12,15,30,g,5)
    rect(c,x,y+19,15,13,label,3)
    rect(c,x+4,y+12,2,27,'#ffffff61')
    c.save();c.translate(x+7,y+26);c.rotate(r()*.392-.24)
    ink(c,j===2?'WATER':j===1?'ZERO':'Cola',0,0,7,13,'white','italic bold 7px Georgia');c.restore()
   }
  }
 })
 f.block(x,.042,z,1.09,2.109,.722,black)
 f.block(x,1.901,z+.047,1.037,.247,.689,red,M.enamel)
 type(art,'COLD DRINKS','#fff0d3','italic bold 37px Arial')(f,x,1.949,z+.409,.945,.151)
 pattern(f,x,.164,z+.372,.966,1.716)
 g.panel(x,.171,z+.417,.982,1.736,0xcddee3)
 f.block(x,.143,z+.414,.039,1.77,.108,black)
 for(const k of [-1,1])f.block(x+k*.056,.968,z+.462,.027,.381,.082,steel,M.steel)
}
function range(f,x,w,seed){
 f.block(x,.033,-2.878,w,.922,1.016,steel,M.steel)
 f.block(x,.953,-2.845,w,.082,1.009,0x343435,M.griddle)
 f.block(x,.217,-2.342,w*.877,.452,.051,iron,M.enamel)
 f.block(x,.684,-2.347,w*.895,.053,.071,black,M.enamel)
 for(let j=0;j<7;j++)f.block(x+w*(j-3)/9,.795,-2.32,.075,.067,.091,j===2?red:black,M.enamel)
 f.block(x,1.837,-2.986,w+.017,.307,1.156,steel,M.steel)
 f.block(x,1.831,-3.116,w-.16,.065,.629,0xffdb94,M.bulb)
 f.block(x,2.097,-3.265,w-.111,.731,.527,grey,M.steel)
 const p=seed%2
 for(let j=0;j<3;j++){
  const u=x+w*(j-1)*.274,h=p?.158:.036
  f.lathe(u,-2.76,[[.155,1.03],[.181,1.031+h],[.147,1.041+h],[0,1.04+h,0x915532]],p?grey:black,8,M.steel)
  f.beam([u,1.009+h,-2.622],[u+.16,1.047+h,-2.343],.027,black)
 }
}
function ovens(f,x){
 f.block(x,.023,-2.928,1.63,1.92,1.021,0x7f7770,M.steel)
 for(let i=0;i<3;i++){
  const y=.488+i*.471
  f.block(x,y,-2.366,1.551,.421,.12,iron,M.steel)
  f.block(x-.094,y+.029,-2.299,1.21,.219,.029,0x44221a,M.enamel)
  f.panel(x-.094,y+.056,-2.276,1.019,.043,0xea5815,M.lit)
  f.block(x-.071,y+.289,-2.244,1.19,.062,.208,black)
  f.block(x+.667,y+.157,-2.298,.106,.081,.052,red,M.lit)
 }
}
function stacks(f,x,y,z,boxes=false){
 if(boxes)for(let i=0;i<8;i++){
  f.block(x+sin(i)*.021,y+i*.041,z,.507,.039,.499,white)
  f.block(x+.01,y+.009+i*.041,z+.246,.503,.022,.015,red)
 }
 else for(let i=0;i<3;i++){
  const X=x+(i-1)*.146
  const h=.208+(i%2)*.123
  f.lathe(X,z,[[.044,y],[.064,y+h],[.058,y+h+.014],[0,y+h+.015,0xac9b83]],white,8)
  for(let j=0;j<5;j++)f.lathe(X,z,[[.065,y+h-j*.023],[.066,y+h+.007-j*.023]],i===2?red:grey,7)
 }
}
function divider(K,s,d){
 const b=K.B.frame(s*4.051,-d,0,s)
 b.block(0,.017,0,.261,3.896,3.989,0xefe8d4,M.tile)
 b.block(0,1.31,2.037,.417,.101,.181,steel,M.steel)
 b.block(0,2.018,1.988,.183,1.637,.072,0x976136,M.oak)
}
function mixing(K,f,g,x){
 f.block(x,0,-2.951,1.96,.911,1.126,steel,M.steel)
 for(let i=0;i<2;i++){
  const u=x+(i-.5)*.886
  f.block(u,.91,-3.143,.764,.844,.683,grey,M.steel)
  f.block(u,1.395,-2.718,.644,.444,.249,white,M.enamel)
  f.block(u,.928,-2.612,.694,.064,.454,iron,M.steel)
  f.block(u,1.694,-2.576,.421,.101,.063,0x407076,M.lit)
  for(let j=-1;j<2;j++){
   f.block(u+.172*j,1.34,-2.47,.067,.297,.064,black,M.enamel)
   f.block(u+.172*j,1.294,-2.533,.042,.115,.078,grey,M.steel)
  }
 }
}
function back(K,k,f,g,paint,si){
 const {span:w,id,type:t}=k
 const l=w*.5
 f.block(0,.018,-3.62,w,4.01,.182,white,M.tile)
 f.block(0,.042,-3.343,w-.494,.76,.39,iron,M.steel)
 f.block(0,1.376,-3.521,w,.182,.041,paint,M.tile)
 f.block(0,3.318,-3.064,w-.043,.116,.986,steel,M.steel)
 f.block(0,3.284,-2.667,w-.237,.038,.147,0xffe6bf,M.bulb)
 const accent=toNumber(k.accent)
 f.block(0,2.109,-3.109,w-.064,1.099,.254,paint,M.bead)
 const p=min(3.046,w*.444)
 for(const s of [-1,1]){
  f.block(s*p*.513,2.194,-2.904,p-.047,.944,.16,0x362721)
  if(s<0)si.panel(f,s*p*.513,2.22,-2.808,p-.13,.881)
  else{
   f.block(s*p*.513,2.221,-2.814,p-.174,.868,.025,k.id==='chowda'?navy:paint)
   si.stripe(f,s*p*.513,2.617,-2.787,p-.171,.451)
   type(K.art,k.dish.toUpperCase(),'#fef4dd','bold 27px Georgia',234,47)(f,s*p*.513,2.286,-2.783,p-.433,.21)
  }
  if(l-p>.818){
   f.block(s*(l+p)/2,2.106,-3.186,l-p-.11,1.166,.671,accent)
   si.ticket(f,s*(l+p)/2,2.311,-2.823,l-p-.188,.672)
  }
 }
 drinkBox(f,g,K.art,-l+.806)
 const hot=!['cream','smoothie','cookie','waffle','sushi','fruit','oyster','bun','cannoli'].includes(t)
 const at=l-1.329
 if(['pizza','bun','cookie','cannoli'].includes(t))ovens(f,at)
 else if(hot)range(f,at,2.097,k.a)
 else mixing(K,f,g,at)
 if(w>5.8){
  f.block(-.361,0,-2.968,w-4.247,.987,1.008,steel,M.steel)
  f.block(-.365,.952,-2.952,w-4.226,.067,1.028,white,M.enamel)
  for(let i=0;i<2;i++){
   const x=-.318+(i-.5)*.723
   stacks(f,x,1.018,-2.861,t==='pizza')
   f.block(x,1.47,-3.324,.635,.046,.44,grey,M.steel)
   stacks(f,x,1.517,-3.265)
  }
 }
}


function dishes(f,t,x,y,z,i,r){
 const c=shades[i%shades.length]
 if(t==='pizza'){
  f.lathe(x,z,[[.247,y],[.249,y+.029],[.219,y+.039],[.212,y+.029],[0,y+.029,0xffc461]],0xb35a18,15)
  for(let k=0;k<9;k++){
   const a=2*PI*k/9
   f.lathe(x+.157*cos(a),z+.157*sin(a),[[.032,y+.033],[0,y+.033]],i%2?0xbd2b0b:0x812110,6)
  }
 }else if(t==='chowder'){
  f.lathe(x,z,[[.16,y],[.171,y+.191],[.184,y+.21],[.166,y+.214],[.157,y+.198],[0,y+.199,i%2?0xd38242:0xffdc8e]],steel,10,M.steel)
  f.beam([x,y+.193,z],[x+.164,y+.379,z],.014,white)
 }else if(['cream','rice','fruit','pasta','sushi','smoothie','oyster'].includes(t)){
  f.block(x,y+.008,z,.364,.126,.501,steel,M.steel)
  f.block(x,y+.105,z,.321,.038,.46,t==='oyster'?0xb9daef:c,M.enamel)
  for(let j=0;j<6;j++){
   const a=x-.079+j%2*.148,b=z-.146+floor(j/2)*.135
   if(t==='sushi')f.lathe(a,b,[[.055,y+.139],[.053,y+.216],[0,y+.223,0xffb199]],0x312d22,7)
   else f.lathe(a,b,[[.072,y+.133],[.048,y+.183+r()*.026],[0,y+.211]],t==='oyster'?0x656366:t==='rice'?c:shades[(i+(t==='cream'?0:j))%9],6)
  }
 }else{
  f.block(x,y+.01,z,.464,.018,.514,white,M.enamel)
  for(let j=0;j<3;j++){
   const X=x+r()*.048-.024,Z=z+(j-1)*.143,Y=y+.028
   if(t==='burger')f.lathe(X,Z,[[.091,Y],[.1,Y+.041],[.102,Y+.069,0x643b26],[.115,Y+.083,0x90a42e],[.078,Y+.134],[0,Y+.149]],0xee943d,8)
   else if(t==='cookie'||t==='waffle'){
    for(let n=0;n<2;n++){
     f.lathe(X+(n-.5)*.158,Z,[[.069,Y],[.072,Y+.057],[0,Y+.061]],i%2?0x80442b:0xd9863c,8)
    }
   }else{
    const cannoli=t==='cannoli'
    f.block(X,Y+.007,Z,.326,.086,.124,cannoli?0x9f5729:0xf1bc7e)
    if(cannoli)f.beam([X-.193,Y+.056,Z],[X+.193,Y+.056,Z],.043,white,7)
    else{
     f.beam([X-.176,Y+.094,Z],[X+.176,Y+.095,Z],.048,t==='lobster'?0xd7452a:0x8d421d,6)
     f.block(X,Y+.093,Z,.229,.061,.032,i%2?0xb7c32f:0xfcbb49)
    }
   }
  }
 }
}
function showcase(K,f,g,k,labels,a,b,r,seed){
 const w=b-a,x=(a+b)*.5
 if(w<.519)return
 const bakery=['bun','waffle','cannoli','cookie','fruit'].includes(k.type)
 const base=bakery?.621:.897
 const h=base+(bakery?1.076:.726)
 const n=max(1,round((w-.24)/.565)),spacing=(w-.136)/n
 f.block(x,.133,0,w,base-.135,.849,k.base,bakery?M.tile:M.bead)
 f.block(x,base-.022,.003,w,.072,.899,steel,M.steel)
 f.block(x,h,.014,w,.061,.85,iron,M.steel)
 f.block(x,h-.024,.235,w-.076,.041,.036,0xffeeb4,M.bulb)
 f.block(x,h+.062,-.029,w,.012,.615,steel,M.steel)
 const split=max(1,ceilBy(w,1.741))
 for(let j=0;j<=split;j++){
  const u=a+.037+(w-.074)*j/split
  f.block(u,base,.421,.044,h-base,.06,steel,M.steel)
  f.block(u,h-.049,-.051,.064,.069,.89,steel,M.steel)
 }
 for(const u of [a+.014,b-.014]){
  f.block(u,base,-.391,.031,h-base,.034,grey,M.steel)
  K.G.poly([g.p(u,base,.411),g.p(u,base,-.38),g.p(u,h,-.38),g.p(u,h,.411)],0xf3fffd)
 }
 g.panel(x,base+.047,.414,w-.038,h-base-.059,0xd6ecff)
 const multi=bakery?3:1
 for(let j=0;j<multi;j++){
  const y=base+.051+j*.329
  if(j>0)f.block(x,y-.031,.026,w-.08,.031,.728,grey,M.steel)
  for(let i=0;i<n;i++){
   const u=a+.068+spacing*(i+.5)
   dishes(f,k.type,u,y,.064,Math.abs(seed)+i+j*2,r)
   if(!j&&i%2===0){
    f.block(u,y,.331,.193,.081,.046,black)
    labels.ticket(f,u,y,.36,.189,.081)
   }
  }
 }
 const u=x+(w*.5-.296)*(seed%2?1:-1)
 if(w>.815)stacks(f,u,h+.076,-.004,k.type==='pizza')
}
const ceilBy=(x,unit)=>Math.ceil(x/unit)
function counter(K,k){
 const {side:s,span:w,d,base,id,type:t}=k
 const f=K.B.frame(s*counterAt,-d,0,s),g=K.G.frame(s*counterAt,-d,0,s)
 const dark=['chowda','fish','cookies'].includes(id)?navy:base
 const labels=signs(K,k)
 const u=salesPoint(k),paint=toNumber(k.ink),r=dice(k.a*574+313)
 back(K,k,f,g,dark,labels)
 divider(K,s,post(k.a))
 if(!colonnade.some(o=>o.side===s&&o.a===k.b))divider(K,s,post(k.b))
 f.block(0,.003,-.013,w-.09,.188,.781,iron,M.steel)
 f.block(u,.079,.002,1.833,.944,.921,base,['wok','berry','fish','chowda'].includes(id)?M.tile:M.oak)
 f.block(u,.089,.466,1.814,.103,.012,paint)
 f.block(u,.921,.466,1.814,.043,.012,paint)
 f.block(u,surface-.083,.026,1.844,.083,.967,id==='chowda'?0xebd8bd:0xe8e1ce,M.granite)
 f.block(u,surface-.067,.513,1.847,.036,.032,steel,M.chrome)
 labels.stripe(f,u,.408,.468,1.572,.367)
 const side=u<0?-1:1
 terminal(f,u+.582*side,surface,.225)
 const X=u-.561*side
 f.block(X,surface,.183,.318,.2,.036,0x62462b)
 labels.ticket(f,X,surface+.014,.208,.311,.172)
 f.block(X,surface,-.142,.237,.182,.208,grey,M.steel)
 f.block(X,surface+.171,-.081,.203,.064,.081,white)
 for(const p of [[-w*.5+.167,u-.917],[u+.917,w*.5-.173]])showcase(K,f,g,k,labels,...p,r,k.a+round(10*p[1]))
 // Track lights, asymmetric opal pendants, overhead hand-lettered fascia.
 f.block(0,3.337,-.084,w,.077,.141,iron,M.steel)
 f.block(0,2.812,-.448,w-.114,.469,.367,dark,M.bead)
 f.block(0,2.747,-.427,w-.097,.067,.452,paint)
 f.block(0,2.737,-.364,w-.201,.018,.142,white,M.bulb)
 const m=min(w*.612,3.712)
 labels.stripe(f,u*.642,2.817,-.23,m,.445)
 for(let i=0;i<k.b-k.a;i++){
  const a=(i-(k.b-k.a-1)*.5)*2.611
  f.block(a,2.972,-.017,.027,.393,.037,iron)
  f.lathe(a,-.009,[[.057,3.215],[.097,3.067],[.124,2.956],[0,2.932,0xffde9c,M.lit]],id==='pizza'?0x9f261b:white,7)
  const q=a-.75
  f.block(q,2.672,-1.751,.018,1.449,.016,grey)
  f.lathe(q,-1.751,[[.071,2.81],[.087,2.7],[.197,2.556],[0,2.543,0xffdd9b,M.bulb]],white,8)
  if(i>0)f.block(a-1.305,1.148,-2.144,.047,2.953,.048,grey,M.steel)
 }
}


function crossWing(K,s,d,name,exit=false){
 const f=K.B.frame(s*5.546,-d,0,s)
 f.block(0,.02,0,2.58,3.977,.371,0xa14922,M.brick)
 f.block(0,.021,.301,1.852,2.731,.389,0x224037,M.oak)
 for(const l of [-.418,.418]){
  f.block(l,.133,.493,.747,1.907,.097,0x2d5346,M.bead)
  f.block(l*.31,.976,.599,.068,.44,.106,steel,M.steel)
 }
 if(exit)redExit(f,K.art,0,2.283,.531)
 type(K.art,name,'#f5d58c','bold 31px Georgia')(f,0,1.706,.582,1.391,.263)
 f.block(0,3.564,1.466,2.545,.419,3.349,0xdcccc0)
}
export function foodCases(K){
 for(const k of colonnade)counter(K,k)
 crossWing(K,-1,post(15.5),'NORTH MARKET',true)
 crossWing(K,1,post(15.5),'SOUTH MARKET',true)
 crossWing(K,-1,post(43.5),'NORTH MARKET',true)
 crossWing(K,1,post(43.5),'SOUTH MARKET',true)
 for(const s of [1,-1]){
  crossWing(K,s,post(24.5),'ROTUNDA')
  crossWing(K,s,post(33.5),'ROTUNDA')
 }
 crossWing(K,1,post(4.92),'SOUTH MARKET',true)
 crossWing(K,1,post(56.5),'SOUTH MARKET',true)
 {
  const f=K.B.frame(3.965,-post(53.974),0,1)
  f.block(0,0,0,9.781,3.763,1.617,0x203029,M.bead)
  for(let i=-4;i<5;i++){
   f.block(.895*i,.142,.844,.768,2.434,.138,0x335143,M.oak)
   f.block(.895*i,.973,.927,.049,.516,.039,steel,M.steel)
  }
  type(K.art,'NED DEVINE’S','#f7d78c','bold 43px Georgia')(f,0,2.649,.836,4.473,.691)
 }
 const f=K.B.frame(1.974,-post(20.5),0,1)
 f.block(0,.022,-.823,7.341,4.211,.227,0xebdac6,M.brick)
 f.block(0,.103,-.601,6.524,2.623,.246,grey,M.steel)
 for(let j=0;j<38;j++)f.block(0,.14+j*.068,-.453,6.322,.055,.088,steel,M.steel)
 type(K.art,'FANEUIL HALL MARKETPLACE','#2f4535','bold 51px Georgia',481,58)(f,0,2.941,-.673,6.222,.463)
}
