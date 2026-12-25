import {rail,railY,gauge,stationFrame,platform} from '../redRoute.js'
import {ink,rect} from '../panels.js'
import {lamp} from '../spans.js'
import {bench} from '../publicWorks.js'
import {random} from '../roads.js'

const {PI}=Math
const copper=0x82a99b,stile=0x719789,lip=0xa3bdb2,bronze=0x705c4b
const silver=0xabb0ae,iron=0x313b3e,black=0x212428,signal=0xe3b528
const warm=0xfff3d9,level=1.2
const first=platform-65.82,joint=platform+66.36
// The new glass hallway sits at an angle to the longest straight section.
// Use the real track offset for its inside edge, rather than a line joining
// the endpoints through the train. Distances below refer to redRoute.rail().
export function hallEdge(site,x,side){
 let lo=305,hi=429
 for(let i=0;i<15;i++){
  const mid=(lo+hi)/2,[X,,Z]=rail(mid,side*(gauge(mid)+1.865))
  if(site.local(X,Z)[0]<x)lo=mid
  else hi=mid
 }
 const [X,,Z]=rail(lo,side*(gauge(lo)+1.865))
 return site.local(X,Z)[1]
}
function paint(art){
 const {plate}=art,uniform=random(4195)
 const grout='#373534',light='#fff9ed',red='#bd1c29'
 const dots=plate('charles tiles',352,79,(c,w,h)=>{
  const b=c.createLinearGradient(0,0,0,h)
  b.addColorStop(0,'#deb344');b.addColorStop(.58,'#efcb62');b.addColorStop(1,'#dfaf35')
  rect(c,0,0,w,h,b)
  for(let i=0;i<42;i++)for(let j=0;j<9;j++){
   const x=w*(i+.5)/42,y=h*(j+.5)/9
   for(const [r,a,b,color] of [[2.6,.5,.66,'#9a6818'],[2.39,0,0,'#ffe69f'],[1.95,0,.52,'#e9b53c']]){
    c.beginPath();c.arc(x+a,y+b,r,0,PI*2);c.fillStyle=color;c.fill()
   }
  }
  for(let j=0;j<540;j++)rect(c,uniform()*w,uniform()*h,1,1,uniform()<.5?'#823a0d77':'#fff9d06b')
  for(let j=0;j<=2;j++)rect(c,w*j/2-.6,0,1.27,h,'#64431d')
 })
 const edge=plate('step',218,27,(c,w,h)=>{
  rect(c,0,0,w,h,'#565349')
  ink(c,'WATCH YOUR STEP',w/2,14,20,w-8,'#f7c954','900')
  for(let i=0;i<329;i++)rect(c,w*uniform(),h*uniform(),1.3,1.1,'#4d452baa')
 })
 const bar=plate('charles stripe',352,36,(c,w,h)=>{
  rect(c,0,0,w,h,red);rect(c,0,0,w,2,'#d04143')
  ink(c,'CHARLES/MGH',w/2,19,28,w-6,light,'bold')
 })
 const strip=dir=>plate('charles branch '+dir,436,41,(c,w,h)=>{
  rect(c,0,0,w,h,'#e8e5d9');rect(c,0,h-2,w,2,'#88857e')
  ink(c,dir>0?'ASHMONT  /  BRAINTREE   →':'←   ALEWIFE',w/2,h/2,22,w-23,grout,'bold')
 })
 const warning=plate('high voltage',147,87,(c,w,h)=>{
  rect(c,0,0,w,h,light);rect(c,3,3,w-6,31,'#c9282b')
  ink(c,'DANGER',74,20,26,141,light)
  ink(c,'THIRD RAIL',74,50,20,138,grout)
  ink(c,'NO TRESPASSING',74,71,15,138,grout)
 })
 const toStreet=plate('charles exit',362,66,(c,w,h)=>{
  rect(c,0,0,w,h,'#17191b')
  rect(c,5,5,88,h-10,'#c92729',2)
  ink(c,'EXIT',49,34,33,80,light)
  ink(c,'Charles St   •   MGH    ↑',223,34,22,247,light)
 })
 const six=plate('6 car',89,89,(c,w,h)=>{
  rect(c,0,0,w,h,'#fffef3');rect(c,4,4,w-8,h-8,'#141819')
  ink(c,'6',w/2,h/2,78,w-10,light,'900')
 })
 return {bar,strip,edge,dots,toStreet,warning,six}
}
function lipWall(F,a,thick,clad){
 F.block(0,-1.39,a+.127,thick,1.285,.241,0x4b4c49,6)
 F.block(0,-.147,a+.373,thick,.147,.747,clad?0x8e8d85:0xaba69b,4)
 for(const x of [-.942,.425]){
  F.block(x,-1.388,a-.021,.121,1.263,.042,0x373d3e,6)
  for(let n=0;n<4;n++)F.panel(x,-1.237+n*.305,a-.043,.032,.037,0x8e8376)
 }
}
function openFence(F,back,l,i,art){
 const z=l-.082
 F.block(-1.299,-.09,z,.089,1.86,.082,black)
 for(let k=0;k<16;k++)F.block((k-7.5)*.1652,0,z,.04,1.641,.044,black)
 for(const y of [.098,1.49])F.block(0,y,z,2.66,.057,.083,black)
 F.block(0,1.142,z-.051,2.663,.223,.059,iron)
 art.bar(back,0,1.153,-z+.082,2.651,.198)
 if(i%4!==1)return
 F.block(-.41,0,z-.186,.108,3.135,.118,iron)
 F.block(-.41,3.104,z-.553,.142,.132,.842,black)
 F.block(-.41,2.975,z-.865,.522,.132,.452,iron)
 F.block(-.41,2.948,z-.873,.465,.037,.397,warm,16)
 F.block(-.507,2.59,z-.178,.213,.258,.31,black)
 F.beam([-.524,2.59,z-.211],[-.524,2.48,z-.489],.089,silver,7)
}
function shelter(F,back,G,l,a,i,h,art,s,scene,base,labels){
 const z=l-.091
 // Street side is aged copper. A warmer bronze panel and steel
 // mullions frame each of the paired windows on the platform side.
 F.block(0,-.284,z,2.664,1.875,.172,copper,6)
 F.block(0,1.36,z,2.664,.175,.204,stile,6)
 F.block(0,h-.598,z,2.672,.616,.19,copper,6)
 F.block(0,-.038,z-.088,2.675,1.51,.084,i%3===1?0x856e5c:bronze,6)
 const wood=0x654f42
 for(const sign of [-1,1]){
  F.block(sign*.963,1.421,z, .755,h-1.922,.173,copper,6)
  F.block(sign*.967,1.415,z-.092,.755,h-1.899,.097,wood,6)
 }
 F.block(0,h-.669,z-.113,2.66,.611,.064,wood,6)
 for(const x of [-1.31,1.31,0]){
  if(x!==0)F.block(x,-.251,z,.089,h+.31,.338,lip,6)
  else F.block(x,1.402,z,.043,h-1.871,.163,black,6)
 }
 G.panel(0,1.449,z,1.221,h-2.041,0xffffff)
 for(const x of [-.62,-.31,.31,.62])F.block(x,1.397,z,.039,h-1.943,.189,iron)
 for(let j=0;j<4;j++)F.block(0,1.414+j*(h-1.945)/3,z,1.275,.036,.203,iron)
 F.block(0,1.323,z-.034,1.42,.104,.337,silver,6)
 F.block(0,.668,z-.142,2.65,.536,.063,black)
 art.bar(back,0,.964,-z+.174,2.655,.219)
 art.strip(s)(back,0,.695,-z+.174,2.655,.241)
 if(i%3===1){
  F.block(1.236,-.05,z-.192,.223,h+.17,.28,0x9b9994,6)
  F.block(1.236,h-.814,z-.35,.229,.842,.429,0x87857a,6)
  F.block(1.236,h-.838,z-.381,.172,.036,.364,warm,16)
 }
 if(i===13){
  F.block(-s*1.16,0,z-.143,.315,h+.32,.48,stile,6)
  F.block(-s*1.16,.133,z-.375,.155,h+.137,.081,lip,6)
  F.beam([-s*1.16,h+.173,z-.33],[-s*1.16,h+.173,z+.021],.164,stile,10)
 }
 if(i%7===4&&i>13){
  const U=back
  bench(U,0,-z+.579,1.75,0x8b8b86,iron)
 }else if(i%9===5){
  F.block(0,.303,z-.238,1.481,2.089,.148,0x848581,6)
  labels.map(back,0,.361,-z+.32,1.369,1.965)
 }
 const span=l-a+.421,m=(a+l)*.5-.198
 F.block(0,h-.164,m,2.671,.204,span,0x61766f,6)
 F.block(0,h-.319,m,2.669,.163,span,0x505353,6)
 F.block(0,h-.35,a-.405,2.665,.353,.072,stile,6)
 F.block(0,h-.369,a-.389,2.659,.053,.101,lip,6)
 F.block(0,h-.334,m,2.623,.029,span-.096,0x898783,6)
 F.block(0,h-.344,a+.593,2.656,.043,.362,black)
 F.block(0,h-.363,a+.593,2.455,.028,.229,0xfff6c6,16)
 if(i%3===0)lamp(scene,F.p(0,h-.52,a+.744),.564,warm,base)
}

function hallEnd(B,glass,art,s,scene){
 // The unguarded platform ends here. The glass corridor descends to the
 // concourse by the rotary, separated from the tracks by a screen.
 for(let i=0;i<24;i++){
  const d=joint+i*2.38+.95,h=10.545-railY(d),a=gauge(d)+1.888
  const f=stationFrame(B,d,0,h,s),G=stationFrame(glass,d,0,h,s),v=d<371?3.833:5.691
  f.block(0,-.849,a+.13,2.438,.839,.401,0x7c8584,6)
  f.block(0,-1.64,a+.119,2.438,.867,.33,0x4f675e,6)
  f.block(0,-1.616,a-.031,2.42,.083,.241,0x759387)
  f.block(0,0,a+.08,2.41,.207,.183,iron)
  f.block(0,1.011,a+.08,2.412,.077,.113,silver,6)
  f.block(1.16,.071,a+.08,.096,v-.086,.146,0x586261,6)
  f.block(0,v-.356,a+.08,2.431,.396,.27,0x6d807e,6)
  for(const t of [.194,v*.7,v-.462])f.block(0,t,a+.067,2.41,.048,.166,0x7f908e,6)
  G.panel(0,.204,a+.08,2.402,v-.537,0xffffff)
  if(i%4===0){
   f.block(.972,-.115,a+.584,.244,v+.114,.254,0x78817d,6)
   f.block(.97,v-.558,a+1.785,.269,.187,2.602,iron,6)
   f.block(.97,v-.593,a+1.688,.166,.057,1.746,warm,16)
   lamp(scene,f.p(.97,v-.618,a+1.688),.51,0xfffadb,h+railY(d))
  }
 }
 const d=joint-.24,z=s*(gauge(d)+2.388),base=railY(d)+level,p=rail(d,z)
 const [u,,v]=rail(d+1,z)
 const h=Math.hypot(u-p[0],v-p[2])
 const f=B.frame(p[0],p[2],-(v-p[2])/h,(u-p[0])/h,base)
 f.block(.22*s,.031,.008,1.59,.087,.12,iron)
 for(const x of [-.519,.76])f.block(s*x,0,0,.083,1.313,.083,iron)
 for(const y of [.38,.746,1.245])f.block(.344*s,y,0,1.896,.055,.064,iron)
 f.block(.19*s,.524,0,.69,.418,.11,black)
 art.warning(f,.19*s,.536,.062,.661,.388)
 f.block(-.174*s,.046,-1.363,.073,2.099,.096,iron)
 f.block(-.174*s,1.786,-1.363,.472,.492,.12,black)
 art.six(f,-.174*s,1.805,-1.298,.428,.446)
 f.block(2.178*s,2.32,0,2.587,.552,.148,black)
 for(const i of [1.177,3.165])f.block(i*s,2.82,0,.061,1.053,.063,iron)
 art.toStreet(f,2.178*s,2.373,.079,2.513,.448)
}
export function upgradedPlatforms({B,glass,labels,scene,art:paper}){
 const art=paint(paper),step=(joint-first)/50
 for(const s of [1,-1]){
  const q=stationFrame(B,first,0,level,s)
  const base=railY(first)+level
  for(let i=0;i<50;i++){
   const d=first+(i+.5)*step
   const a=gauge(d)+1.648,l=i<32?6.682:7.615
   const F=stationFrame(B,d,0,level,s),back=stationFrame(B,d,0,level,-s)
   const G=stationFrame(glass,d,0,level,s)
   const exposed=i<13
   // Stagger the concrete seams. The warning strip wraps continuously
   // around the curve, including the two outer doors on a six-car train.
   const middle=(l+a)/2,width=l-a
   F.block(0,-1.34,middle,step+.052,1.304,width,0x696965,4)
   F.block(0,-.164,middle,step+.043,.163,width,exposed?0xb7b1a6:0x838381,4)
   F.block(0,-.012,a+.292,step+.026,.025,.591,signal)
   F.block(0,-1.699,l-.433,step+.04,.237,.56,0x465950)
   F.block(0,-.817,l-.17,step+.04,.326,.381,0x46534e)
   lipWall(F,a,step+.021,!exposed)
   F.block(1.304,.001,middle+.319,.014,.004,width-.622,0x555450)
   const T=(x,z,y=.016)=>F.p(x,y,a+z)
   art.dots.face([T(-1.328,.006),T(1.328,.006),T(1.328,.583),T(-1.328,.583)])
   if(i%4===1)art.edge.face([T(-.649,.639,.007),T(.649,.639,.007),T(.649,.793,.007),T(-.649,.793,.007)])
   if(exposed)openFence(F,back,l,i,art)
   else if(i<47)shelter(F,back,G,l,a,i,i<32?3.275:3.86,art,s,scene,railY(d)+level,labels)
   else{
    // Step under the taller glass canopy before the hall.
    F.block(0,3.831,middle,2.681,.117,width+.38,0x747976,6)
    F.block(0,3.742,a+.702,2.622,.116,.366,iron)
    F.block(0,3.719,a+.702,2.366,.035,.213,warm,16)
    F.block(0,.041,l-.1,2.652,.957,.1,0x606b67,6)
    F.block(0,1.014,l-.092,2.664,.065,.16,silver)
   }
   if(i%6===0&&i>3){
    const r=stationFrame(B,d,0,level,-s)
    r.block(0,-.398,-a+.028,.854,.176,.046,0x503b23)
    r.block(0,-.373,-a+.061,.772,.104,.024,0xc28f47)
   }
  }
  for(let i=0;i<19;i++)q.block(0,.007,3.497+.17*i,.044,1.612,.041,black)
  q.block(0,1.593,5.023,.084,.081,3.198,black)
  const p=rail(first,s*4.628),[u,,v]=rail(first+1,s*4.628),h=Math.hypot(u-p[0],v-p[2])
  const at=B.frame(p[0],p[2],(v-p[2])/h,-(u-p[0])/h,base)
  at.block(0,.826,0,.67,.442,.081,black)
  art.warning(at,0,.852,.046,.629,.39)
  at.block(.631*s,.042,.021,.112,2.354,.127,iron)
  at.block(.631*s,1.869,.021,.502,.486,.139,black)
  art.six(at,.631*s,1.894,.095,.439,.439)
  hallEnd(B,glass,art,s,scene)
 }
}
