import {site,bench,shrub} from '../../publicWorks.js'
import {ink,rect} from '../../panels.js'
import {bronze,word,doors} from './fixtures.js'
import {dice} from '../../architectural.js'

const {sin,cos,PI,atan2,abs}=Math
const stone=0xd4c8ba,lit=0xe1d5c5,granite=0xb5aa9d,shade=0x948679,brass=0x6a5943,metal=0x353632,glass=0xb5b1a3
const edge=0x9c9388
const d0=3.674
// Four fluted Ionic shafts above the tripartite door surround. The paired
// volutes, abacus, torus mouldings and reveals have real silhouette.
function ionic(kit,wall,x,z,y,H,r){
 const {f,t}=wall
 const base=y+.73*r,top=y+H-r*1.389
 f.block(x,y,z,2.46*r,.32*r,2.46*r,granite,5)
 f.lathe(x,z,[[r*1.246,y+.28*r],[r*1.317,y+.37*r],[r*1.313,y+.51*r],[r*1.167,y+.582*r],[r*1.082,y+.64*r],[r*1.112,y+.762*r],[r,base],[r*.875,top],[r*1.101,top+.055*r],[r*1.187,top+.216*r],[r*1.193,top+.388*r],[r*.929,top+.515*r]],stone,20,4)
 for(let j=0;j<24;j++){
  const a=j*PI/12
  const at=(y,R,b)=>t.p(x+R*sin(a+b),y,z+R*cos(a+b))
  const A=at(base,r*1.008,-.033),B=at(base,r*1.008,.033)
  const C=at(top,r*.894,.033),D=at(top,r*.894,-.033)
  kit.trim.poly([A,B,C,D],lit)
  kit.trim.poly([B,at(base,r*.993,.132),at(top,r*.866,.132),C],granite)
  kit.trim.poly([at(base,r*.993,-.132),A,D,at(top,r*.866,-.132)],stone)
 }
 f.block(x,top+.596*r,z,2.987*r,.587*r,2.084*r,stone,4)
 f.block(x,top+1.168*r,z,3.166*r,.225*r,2.257*r,lit)
 for(const s of [-1,1]){
  const X=x+s*1.174*r,Y=top+.589*r,Z=z+1.133*r
  t.beam([X,Y,z-.94*r],[X,Y,z+1.007*r],.558*r,lit,16)
  for(let j=0;j<28;j++){
   const a=j*PI/7,R=.562-j*.01711
   const P=(u,v,z)=>[X+s*cos(u)*v*r,Y+sin(u)*v*r,z]
   t.beam(P(a,R,Z),P(a+PI/7,R-.01711,Z),.049*r,shade,5)
   if(j<14)kit.trim.poly([t.p(X,Y,Z-.029),t.p(...P(a,.554,Z-.029)),t.p(...P(a+PI/7,.554,Z-.029))],lit)
  }
 }
}

function cornice(wall,y,rise=0){
 const {f,t,w}=wall
 for(const [h,width,d,depth,c] of [[-.44,.146,.2,.491,edge],[-.278,.164,.29,.587,stone],[.005,.822,.156,.357,lit],[.852,.144,.312,.736,granite],[1.23,.16,.407,.933,stone],[1.446,.278,.508,1.195,lit],[1.784,.27,.311,.712,granite],[2.054,.186,.276,.859,stone]]){
  f.block(0,h+y,d+rise,w+.156,width,depth,c,5)
 }
 const n=Math.ceil(w/.498)
 for(let j=0;j<n;j++)t.block(((j+.5)/n-.5)*w,y+.992,rise+.559,.245,.295,.505,lit)
}

function sideCourt(wall,cols){
 const {f,t,w}=wall
 f.block(0,-.581,-.32,w,17.284,1.162,stone,5)
 for(const [y,h,b] of [[.114,.407,.477],[4.279,.259,.589],[4.63,.567,.404],[5.308,.315,.761],[14.706,.216,.459]])f.block(0,y,.19,w+.086,h,b,lit,5)
 cornice(wall,14.828)
 for(let j=0;j<cols;j++){
  const x=w*((j+.5)/cols-.5),width=Math.min(2.759,w/cols*.644)
  t.block(x,1.061,.289,width*.876,2.567,.184,metal)
  t.panel(x,1.162,.411,width*.753,2.339,glass,11)
  t.block(x,6.485,.315,width+.27,6.619,.137,0x64594e)
  t.panel(x,6.624,.421,width,6.301,0xc3bfad,11)
  for(const r of [-1,1]){
   t.block(x+r*(width/2+.153),6.278,.429,.285,6.983,.308,lit,5)
   t.block(x+r*(width/2+.28),6.194,.504,.062,7.031,.245,stone)
   t.block(x+r*width*.166,6.623,.454,.044,6.321,.058,metal)
   t.block(x+r*width*.131,1.137,.437,.035,2.438,.075,metal)
   t.beam([x+r*(width/2+.226),12.612,.579],[x+r*(width/2+.211),13.379,.98],.102,granite,5)
  }
  for(let k=0;k<7;k++)t.block(x,6.67+k*1.042,.464,width,.036,.071,metal)
  for(let k=0;k<4;k++)t.block(x,1.161+k*.759,.452,width*.764,.042,.067,metal)
  t.block(x,6.195,.489,width+.83,.248,.527,lit,5)
  t.block(x,13.199,.431,width+.763,.441,.481,stone,5)
  t.block(x,13.679,.659,width+1.11,.187,.87,lit)
  t.block(x,1.015,.433,width,.137,.308,lit)
 }
}

function banners(art){
 // Exhibition graphics are original, evergreen illustrations.
 return [0,1].map(i=>art.plate('Collection '+i,238,842,(c,w,h)=>{
  const rng=dice(i+401)
  rect(c,0,0,w,h,i?'#742721':'#154952')
  if(i){
   for(let j=0;j<28;j++){
    c.fillStyle=['#cd5949','#d2914d','#fbd092','#982c25','#612726'][j%5]
    c.beginPath();c.arc(16+175*rng(),h*rng(),16+128*rng(),.41,4.214);c.fill()
   }
  }else{
   rect(c,0,0,w,413,'#579aab')
   for(let j=0;j<98;j++){
    const y=309+j*5.19
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<w+17;x+=12)c.lineTo(x,y+22*sin(x*.016+j*.148)+rng()*7)
    c.lineTo(w,h)
    c.fillStyle=['#407683','#a2c2bc','#122935','#174452','#3b776d'][j%5];c.fill()
   }
  }
  c.save();c.translate(w*.481,h*.44);c.rotate(-PI/2)
  c.shadowColor='#100b04ce';c.shadowBlur=11
  ink(c,i?'Art of Asia':'Americas',0,0,136,h*.796,'#fffefa','bold 128px Georgia')
  c.restore()
  rect(c,0,h-105,w,105,'#282b2d')
  ink(c,'mfa',w*.5,h-67,68,w*.63,'#fffefb','bold')
  ink(c,'B O S T O N',w*.5,h-21,19,w*.64)
 }))
}
function portico(kit,site,W){
 const {f,t}=W
 // Rusticated ground floor, three recessed bronze entrances, side plinths.
 f.block(0,-.37,-65.14,19.326,22.391,6.641,stone,5)
 f.block(0,1.287,-61.595,18.584,5.434,1.886,stone,5)
 f.block(0,1.403,-60.887,5.273,6.03,1.481,lit,5)
 for(let k=0;k<9;k++){
  f.block(0,1.793+k*.631,-60.643,18.673,.036,.031,shade)
  f.block(0,1.793+k*.631,-60.125,5.245,.036,.031,shade)
 }
 for(const j of [-1,0,1]){
  const x=5.284*j,w=j?2.463:3.312,h=j?3.911:4.746,z=j?-60.511:-60.107
  f.block(x,1.562,z,w+.276,h,.257,0x3b3935)
  t.panel(x,1.657,z+.183,w,h-.295,0x8b918a,11)
  doors(t,x,1.614,z+.212,2,w*.465,2.718,0x332f29)
  for(const a of [-1,1]){
   t.block(x+a*(w/2+.316),1.462,z+.141,.329,h+.31,.324,lit,5)
   t.block(x+a*w*.49,1.55,z+.294,.081,h+.1,.154,brass)
  }
  t.block(x,h+1.512,z+.149,w+.981,.283,.726,lit)
  t.block(x,h+1.819,z+.229,w+.611,.11,.678,granite)
  const plate=word(kit.art,j?'EXIT':'ENTRANCE','#282727','#fff8ef','bold 27px Arial',217,51)
  plate(t,x,4.416,z+.362,1.247,.292)
  kit.light(t,x,h+1.34,z+.695,.859)
 }
 for(let j=0;j<10;j++){
  const d=9.782-.427*j
  f.block(0,-.356+j*.158,-62.688+d/2,25.757,.544,d,granite,4)
  f.block(0,.108+j*.158,-62.722+d,25.83,.085,.197,lit,4)
 }
 for(const x of [-11.361,-6.838,-1.428,1.428,6.838,11.361]){
  for(let j=0;j<=3;j++)t.block(x,1.538-j*.492,-56.814+j*1.286,.062,1.056,.062,metal)
  t.beam([x,2.564,-56.921],[x,1.066,-52.801],.045,metal,7)
  t.beam([x,2.564,-56.921],[x,2.564,-57.717],.042,metal,7)
  t.beam([x,1.066,-52.801],[x,1.066,-52.451],.042,metal,7)
  site.post(x,-55.116,.244)
 }
 for(let j=-1;j<=1;j++){
  const x=j*5.16
  t.panel(x,7.227,-61.741,3.355,9.346,0xc6c5b6,11)
  for(let k=0;k<8;k++)t.block(x,7.273+1.258*k,-61.701,3.433,.079,.103,brass)
  for(const a of [-1,1])t.block(x+1.886*a,6.904,-61.688,.311,10.216,.365,lit)
  t.block(x,17.143,-61.584,4.51,.352,.519,lit)
 }
 f.block(0,6.754,-61.421,20.141,.491,4.864,lit,5)
 f.block(0,7.211,-61.427,19.861,.188,4.697,granite)
 const plaques=banners(kit.art)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*5.097
  ionic(kit,W,x,-60.365,7.383,11.697,.804)
  kit.light(t,x,7.454,-59.489,.98,0xffddac,6.515)
  t.block(x,18.943,-59.074,.146,.156,.536,metal)
  t.block(x,18.962,-58.781,.132,.112,.077,0xffd897,16)
  kit.light(t,x,19.016,-58.72,.765,0xffd99e,18.787)
 }
 for(const j of [-1,1]){
  const x=j*5.097
  plaques[(j+1)/2](f,x,8.326,-60.727,2.733,9.625)
  t.block(x,17.966,-60.742,3.476,.084,.105,brass)
  t.block(x,8.293,-60.742,2.799,.051,.119,metal)
 }
 f.block(0,19.007,-61.416,19.89,3.286,4.483,stone,5)
 const top=site.world(0,-59.164)
 cornice({f:kit.B.frame(...top,W.args[2],W.args[3],d0),t:kit.trim.frame(...top,W.args[2],W.args[3],d0),w:20.038},19.886)
 word(kit.art,'M U S E U M   O F   F I N E   A R T S',null,'#635644','bold 34px Georgia',993,56)(f,0,19.877,-58.768,17.517,.809)
 for(const j of [-1,1]){
  f.block(j*13.811,-.377,-57.413,2.738,3.179,6.648,stone,5)
  f.block(j*13.811,2.687,-57.381,2.923,.299,6.881,lit,5)
  f.block(j*13.811,2.973,-55.662,2.316,.247,2.704,granite,5)
  site.post(j*13.81,-56.166,1.24)
 }
}

function monument(kit,plan){
 const {trim}=kit
 const frame=plan.ground(-.825,-27.54)
 frame.block(0,-.25,0,2.381,.487,4.011,granite,4)
 frame.block(0,.195,0,2.222,.218,3.814,stone,4)
 frame.block(0,.397,0,2.066,2.083,3.711,0xb3a795,4)
 frame.block(0,2.414,0,1.862,.255,3.511,edge,4)
 frame.block(0,2.657,0,1.471,.113,3.281,0x625d4d)
 frame.block(0,1.858,1.878,.824,.387,.067,0x524d39)
 word(kit.art,'CYRUS E. DALLIN','#464436','#cab475','bold 18px Georgia',256,65)(frame,0,1.946,1.919,.753,.182)
 for(const b of [-28.69,-27.54,-26.39])plan.post(-.825,b,1.057)
 const angle=atan2(-.475561,.879683)+.208
 const t=trim.frame(...plan.world(-.825,-27.54),cos(angle),sin(angle),plan.Y(-.825,-27.54)+2.743)
 const {form,limb,head}=bronze(trim,t,1.248,[0x354b45,0x688272,0x4f6a5d])
 // A stationary bronze silhouette on the lawn. The horse's torso, raised
 // neck and four supporting legs are independent of the seated figure.
 const copper=0x4f6a5d,dark=0x354b45,hue=0x657e6a,pale=0x688272
 form([0,1.281,-1.084],[0,1.265,.978],.393,.445,copper,12,9)
 form([0,.995,-.726],[0,1.669,-.707],.378,.452,copper,12,8)
 form([0,1.078,.654],[0,1.723,.588],.342,.417,copper,10)
 form([0,1.2,.585],[-.058,2.236,1.014],.248,.351,copper,11,8)
 form([-.065,2.138,.96],[-.106,1.708,1.573],.139,.164,copper,10,7)
 form([-.106,1.766,1.422],[-.111,1.67,1.617],.106,.108,dark)
 for(const s of [-1,1]){
  limb([s*.057-.051,2.094,1.016],[s*.119-.069,2.289,1.005],.043,.057,dark)
  form([s*.126-.072,1.981,1.211],[s*.14-.071,2.031,1.212],.026,.038,dark)
  const x=s*.237
  for(const [z,j,k] of [[.626,.693,.73+s*.111],[-.704,-.876,-.798-s*.16]]){
   limb([x,1.343,z],[x,.695,j],.104,.184,copper)
   limb([x,.692,j],[x,.151,k-.028],.057,.064,pale)
   form([x,.052,k],[x,.195,k-.014],.076,.102,copper)
   t.block(x,.004,k,.183,.105,.224,dark)
  }
  limb([x,1.161,-.522],[x,.871,-.448],.112,.102,copper)
  limb([x,.857,-.441],[x,.701,-.87],.079,.08,copper)
 }
 for(let i=0;i<7;i++){
  const x=.033*(i-3)
  limb([x,1.47,-1.004],[x+.072,.668,-1.23],.055,.087,dark)
  limb([x+.072,.723,-1.23],[x+.064,.194,-1.104],.044,.054,copper)
 }
 for(let j=0;j<12;j++){
  const y=1.719+.0381*j,z=.357+.051*j
  limb([-.022,y-.144,z+.067],[-.135,y+.031,z-.085],.066,.042,dark)
 }
 form([0,1.481,-.067],[0,1.897,-.125],.211,.201,copper)
 form([0,1.662,-.068],[0,2.236,-.15],.228,.176,hue)
 head(0,2.376,-.098)
 form([0,2.462,-.171],[0,2.025,-.27],.125,.086,dark)
 for(const s of [-1,1]){
  limb([.113*s,1.695,-.078],[s*.434,1.399,.31],.122,.122,copper)
  limb([s*.434,1.392,.31],[s*.444,.91,.201],.071,.091,copper)
  form([s*.444,.889,.153],[s*.46,.846,.337],.055,.079,copper)
  limb([.146*s,2.108,-.146],[.531*s,2.022,-.124],.074,.092,hue)
  limb([.527*s,2.026,-.124],[.852*s,1.922,-.091],.058,.062,hue)
  form([.813*s,1.914,-.091],[1.009*s,1.901,-.048],.028,.068,hue)
  for(let i=0;i<4;i++)limb([s*.917,1.904,i*.023-.081],[s*(1.039+.015*i),1.926,i*.031-.09],.012,.014,pale)
 }
 kit.light(frame,1.35,.36,2.241,.931,0xffd49e)
}

export function museum(kit){
 const {B,trim,g}=kit
 const u=.8796825971,v=-.4755612772
 const x=-1641.6153+134.5*u,z=1784.0897+134.5*v
 const plan=site(B,g,x,z,atan2(v,u))
 function wall(a,d,b,e){
  return kit.between(plan.world(a,d),plan.world(b,e),d0)
 }
 const W=wall(-76,0,76,0)
 const {f,t}=W
 const old=g.skipTree
 g.skipTree=p=>{
  if(old?.(p))return true
  if(abs(p.x-x)>139||abs(p.z-z)>139)return false
  const [a,b]=plan.local(p.x,p.z)
  return abs(a)<32.6&&b> -74&&b< -15
 }
 // Two wings project toward Huntington. Each terminates in an Ionic
 // pavilion. Windows continue around the returns facing the front lawn.
 sideCourt(wall(-35,-71.25,-9.21,-71.25),5)
 sideCourt(wall(9.21,-71.25,35,-71.25),5)
 for(const s of [-1,1]){
  const wing=s===1?wall(45.672,-42.565,75.902,-42.565):wall(-75.483,-42.565,-45.672,-42.565)
  sideCourt(wing,5)
  const inside=s===1?wall(33.36,-71.48,33.36,-42.5):wall(-34.331,-42.5,-34.331,-71.48)
  sideCourt(inside,5)
  const a=s*40.153,end=wall(a-5.486,-39.28,a+5.486,-39.28)
  f.block(a,-.605,-41.991,11.647,17.533,5.817,stone,5)
  f.block(a,4.549,-39.631,11.904,1.023,3.475,lit,5)
  cornice(end,14.876,1.537)
  f.block(a,14.934,-38.687,11.073,2.23,2.786,stone,5)
  for(const side of [-1,1]){
   ionic(kit,W,a+side*3.553,-38.474,5.564,9.394,.635)
   t.panel(a+side*1.46,.847,-39.064,1.794,2.856,glass,11)
   t.panel(a+side*1.361,6.197,-39.061,2.113,6.582,glass,11)
   for(let j=0;j<8;j++)t.block(a+side*1.335,6.267+j*.889,-39.01,2.096,.046,.071,metal)
   t.block(a+side*1.35,6.306,-39.021,.065,6.471,.11,metal)
  }
  for(let j=-7;j<=7;j++)t.block(a+j*.369,5.515,-37.999,.171,.841,.269,stone)
  f.block(a,6.291,-37.999,5.713,.184,.386,lit)
  for(let j=0;j<4;j++){
   const X=s*(22.238+13.33*j)
   plan.tree(X,-29.931,1.424+j*.041,j%2?0xad6936:0xa59345)
  }
  for(let j=0;j<3;j++)bench(trim.frame(...plan.world(s*(23.3+j*16.12),-23.733),u,v,d0))
  for(let j=0;j<5;j++)shrub(trim,t,s*(19.913+j*2.39),.023,-48,2.6,1.219,0x476041,j,4)
  for(let j=0;j<4;j++)shrub(trim,t,s*(5.152+j*1.05),.021,-28.71,1.135,.637,0x587443,j,3)
  plan.path(9.994*s,-16,9.994*s,-46,4.478,0xbcafa0,5,.073)
  const a1=6.39*s
  plan.path(a1,-18.316,a1,-38,.166,0x988779,4,.1)
 }
 plan.path(-31,-47.331,31,-47.331,12.93,0xa39b90,4,.065)
 plan.path(-19.676,-52.884,19.676,-52.884,4.07,stone,5,.105)
 for(let j=-15;j<=15;j++)plan.path(1.222*j,-51.55,1.222*j,-53.43,.022,edge,0,.113)
 portico(kit,plan,W)
 monument(kit,plan)
}
