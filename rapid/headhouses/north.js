import {word,countdown,roundel} from '../entrances/wayfinding.js'
import {descent,doors,rail,bright,metal,led,stone,sides} from '../entrances/kit.js'
import {fascia,pylon,routePanel} from './signs.js'
import {lobby,brick,slate,green,orange,granite} from './lobby.js'

const {PI}=Math
const buff=0xcdaf88,steel=0xa9b5bb,bronze=0x60483a,dark=0x222929,iron=0x4c5558
function wayfinder(K,p,onRight){
 // On Causeway the main station artwork already supplies tall T discs.
 // One route board flanks each public concourse portal, leaving the
 // existing bollards and the doors to the Garden undisturbed.
 const q=K.plane(p),w=1.729
 q.block(0,-.192,0,w,.424,.447,0x837d74,4)
 q.block(0,.196,0,w-.094,2.56,.228,slate)
 q.block(0,2.739,0,w+.011,.107,.277,bright)
 q.block(0,2.683,.071,w-.152,.048,.167,led,16)
 q.block(0,.189,0,w-.017,.071,.276,bright)
 for(const a of [0,PI]){
  const b=K.plane(p,0,0,a)
  word(K,b,0,2.344,.15,w-.21,.27,onRight?'←   North Station':'North Station    →')
  for(const s of sides)b.block(s*.371,2.27,.119,.746,.047,.057,s<0?orange:green)
  routePanel(K,b,0,.807,.156,.893)
  countdown(K,b,0,.318,.198,1.482)
 }
 for(const x of [-.553,0,.553])K.post(p,x,0,.175)
}
function subway(K,p,side){
 const {t}=K.pair(p)
 lobby(K,p,{piers:side>0?0xc8b9a5:0x984b31,top:dark,shade:.706,label:side>0?3.496:5.936,tile:side>0?4:2,side,span:p.w-1.337})
 // The painted metalwork carries the Orange and Green Line stripe
 // around the return, with an illuminated white strip underneath.
 for(let i=0;i<2;i++)t.block(0,3.659+i*.139,.094,p.w+.131,.128,.069,i?green:orange)
 for(const x of [p.w/2-.209,.201-p.w/2]){
  for(const y of [1.095,1.782,2.13])t.block(x,y,.144,.389,.038,.049,0xdad4c1)
  t.block(x,1.351,.168,.269,.357,.066,0x327db3)
  word(K,t,x,1.387,.212,.241,.27,'⇅','#195584')
 }
}
function railHead(K,p,west=false){
 lobby(K,p,{piers:0xb69578,tile:4,top:0x45484b,rail:true,
  span:p.w-1.316,shade:west?.571:.994,code:'COMMUTER RAIL   /   SUBWAY',way:'Tickets   •   Platforms   ↑'})
 const {b,t}=K.pair(p)
 for(const s of sides){
  const x=s*(p.w/2-.246)
  b.block(x,.568,.119,.37,2.392,.126,0x786d62,4)
  t.block(x,.747,.242,.22,1.79,.088,0xb2b2ad)
  t.block(x,.772,.295,.13,1.721,.031,led,16)
 }
 b.block(0,3.84,.082,p.w+.501,.275,.409,0x4c4e51)
 b.block(0,3.902,.258,p.w+.541,.098,.165,0x813979)
}
export function north(K,E){
 subway(K,E.causewaye,1)
 subway(K,E.causeways,-1)
 lobby(K,E.valenti,{piers:brick,tile:2,top:0x595d5f,side:-1,way:'Trains    ↓'})
 railHead(K,E.crcauseway)
 railHead(K,E.crcausewayw,true)
 railHead(K,E.crnashua,true)
 wayfinder(K,E.crcanal,true)
 wayfinder(K,E.tdgarden,false)
 const p=E.causewaye,f=K.plane(p)
 // Thin distinction between a glazed entrance and a service exit.
 for(const s of sides)f.block(0,4.108+s*.044,-.157,p.w+.072,.054,.886,buff,4)
}
function market(K,p){
 // Arcaded Boston Public Market frontage. Glazed upper panes sit behind
 // the lintels, and the granite sills return to the same brick surface.
 const {b,t}=K.pair(p)
 lobby(K,p,{piers:brick,tile:2,shade:.886,side:1,span:5.806,top:0x26453f,way:'Orange & Green    ↓'})
 for(let j=-2;j<3;j++){
  const x=2.089*j
  b.block(x,4.083,-.599,2.084,2.447,.376,brick,2)
  b.panel(x,4.463,-.376,1.673,1.703,0x899da2,8)
  for(const k of [-1,0,1])t.block(x+k*.808,4.446,-.348,.077,1.762,.137,0x324441)
  t.block(x,5.626,-.331,1.638,.084,.146,0x423d37)
  t.block(x,4.309,-.316,1.793,.167,.311,stone,4)
  t.block(x,6.067,-.358,1.772,.137,.236,stone,4)
  b.block(x+1.046,3.939,-.387,.341,2.762,.517,brick,2)
 }
 b.block(-5.225,3.939,-.392,.337,2.762,.527,brick,2)
 b.block(0,6.251,-.468,10.684,.379,.817,brick,2)
 b.block(0,6.617,-.413,10.899,.206,1.017,stone,4)
 b.block(0,6.79,-.417,10.942,.092,1.113,bronze)
 b.block(0,4.053,.124,10.592,.069,.239,metal)
 word(K,t,0,3.728,.296,8.771,.458,'BOSTON  PUBLIC  MARKET','#252d2b','#fff6da')
 roundel(K,p,-5.234,4.116,1.595,1.334,-.553)
}
function temporary(K,p){
 // The Green Line side has a temporary plywood-lined lobby. The old
 // garage no longer spans Sudbury Street. Retain its visible concrete
 // columns, fence off the busway and keep a signed path to Congress.
 const {w,d}=p,{b,t,gl}=K.pair(p)
 const [l,r,back,front]=p.well
 const plywood=0xcc9f68,band=0x1f332e
 for(const [a,c]of [[-w/2,l],[r,w/2]])b.block((a+c)/2,-.518,-d/2,c-a,.621,d,0xa29789,4)
 b.block(0,-.528,front/2,r-l,.619,-front,stone,4)
 b.block(0,-.528,(back-d)/2,r-l,.619,d+back,stone,4)
 b.block(0,-.277,-d+.121,w,4.68,.256,0x46565b)
 descent(K,p,{band:green,belt:-1,split:true,sign:'Green Line   ↓'})
 rail(t,l-.121,back,front);rail(t,r+.121,back,front)
 for(const s of sides){
  b.block(s*(w/2-.08),-.372,-d/2,.211,4.544,d,0xa29a90,4)
  b.block(4.047*s,-.154,-6.186,.462,4.481,7.987,0x6f7775)
  for(let j=0;j<4;j++){
   const x=s*(3.728+1.118*j)
   t.block(x,.078,-.473,1.111,3.804,.157,j%2===0?0xc9a073:plywood)
   t.block(x-.55,.129,-.366,.044,3.651,.079,buff)
   for(const y of [.201,1.587,2.682])t.block(x-.541,y,-.303,.018,.027,.021,iron)
  }
  for(const x of [5.785,7.227]){
   b.block(x*s,-.34,-.004,.747,5.796,1.018,granite,4)
   b.block(x*s,.059,.061,.853,.571,1.094,0x59534b,4)
   b.block(x*s,4.026,.143,.881,.286,1.456,steel)
  }
  b.block(s*4.503,1.561,-.356,2.386,.241,.127,green)
  b.block(s*4.503,1.29,-.356,2.386,.234,.126,orange)
 }
 doors(K,p,0,-.394,6.462,6,{open:2,color:metal})
 b.block(0,2.365,-.412,6.712,1.776,.206,plywood)
 fascia(K,t,0,2.606,-.242,6.434,.864)
 for(let i=-1;i<2;i++){
  b.block(i*6.171,3.786,-4.056,.619,.523,12.025,granite,4)
  t.block(i*6.171,3.707,-3.281,.249,.084,8.749,led,16)
 }
 b.block(0,4.231,-4.111,w+.39,.657,d+2.291,boardColor,4)
 b.block(0,4.861,-4.104,w+.612,.171,d+2.539,0x91897c,4)
 b.block(0,5.032,-4.104,w+.516,.051,d+2.505,slate)
 const shade=K.plane(p,0,2.011)
 shade.block(0,3.929,0,w+.232,.377,.121,band)
 word(K,shade,0,3.935,.081,6.704,.394,'H A Y M A R K E T','#1c3830')
 pylon(K,p,-4.036,.506,{angle:.133})
 word(K,t,4.354,1.853,-.246,1.786,.551,'BUSWAY CLOSED','#44412f','#ffbe58')
 roundel(K,p,5.028,3.423,1.859,1.137,.126)
 // Temporary protective rail and striped water-filled barriers.
 for(const s of sides){
  const q=K.plane(p,8.721*s,-d*.443,-s*PI/2)
  for(let i=-2;i<3;i++){
   const x=i*1.881
   q.block(x,.013,0,1.849,.279,.514,i%2===0?0xbc551f:0xd9d4ca)
   q.block(x,.27,0,1.834,.513,.316,i%2===0?0xdb5f21:0xf4f0da)
   for(const k of [-1,1])q.block(x+.454*k,.579,.163,.341,.131,.036,led,16)
   q.block(x-.92,.237,0,.071,2.128,.072,bright)
   for(let j=0;j<8;j++)q.block(x,.923+j*.176,0,1.939,.019,.023,steel)
   K.post(p,8.721*s,-d*.443-x*s,.354)
  }
 }
 const S=K.plaza(p)
 S.path(-7.018,1.352,7.752,1.352,.16,0xe0cb9c,4,.094)
 K.light(p,0,3.393,.661,.591)
}
const boardColor=0xa3988b
export function haymarket(K,E){
 market(K,E.congress)
 temporary(K,E.busway)
}
