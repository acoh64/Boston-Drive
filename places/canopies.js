
import {frontage} from './frontage.js'
import {quincy,center,vestibuleY} from './marketPlan.js'
import {stalls} from './pushcarts.js'
import {type} from './redSign.js'
import {bistro} from '../shops/showcases.js'
import {atTable} from '../shops/guests.js'
import {passenger} from '../passengers.js'
import {westBay,eastBay} from './lanes.js'

const {abs,cos,sin,round,max,min,PI}=Math
const black=0x262224,iron=0x343338,warm=0xffe5b0,cream=0xeee7d7
const green=0x255346,glass=0xb5c6c6,brass=0xdab979,wood=0x93542d
const clay=0xa76350,dark=0x231f1c,floor=0x775f50
const step=(a,b,c)=>a+(b-a)*c
function drop(f,x,y,z){
 let last
 for(let i=0;i<=9;i++){
  const t=i*PI/9,p=[x,y+.557*sin(t),z-.418*cos(t)]
  if(last)f.beam(last,p,.023,iron)
  else f.beam([x,y-.408,p[2]],p,.026,iron)
  last=p
 }
 f.lathe(x,last[2],[[.049,y+.048],[.092,y-.063],[.208,y-.158],[.244,y-.233],[.201,y-.244,warm,16],[.038,y-.3,warm,16]],cream,9)
}
function arcade(V,s,y){
 const {B,G,S}=V,Z=-center
 const {f,glass:panes}=V.frame(15.696*s,Z,0,-s,y)
 const half=43.371,w=half/20
 const pitch=[[.033,3.264],[-1.144,4.134],[-2.174,4.494],[-7.942,5.006]]
 const beams=[[-.177,3.14],[-1.889,3.793],[-4.161,3.826],[-6.596,4.292],[-7.942,4.246]]
 f.block(0,2.769,.061,2*half,.247,.287,black)
 f.block(0,2.982,.093,2*half,.302,.344,iron)
 f.block(0,3.284,.141,2*half,.088,.353,black)
 for(const [z,h]of pitch)f.block(0,h,z,2*half,.091,.104,iron)
 for(let i=0;i<40;i++){
  const x=-half+i*w
  for(let j=1;j<pitch.length;j++){
   const [a,h]=pitch[j-1],[b,H]=pitch[j]
   G.poly([panes.p(x,h,a),panes.p(x+w,h,a),panes.p(x+w,H,b),panes.p(x,H,b)],glass)
   f.beam([x,h,a],[x,H,b],.053,iron,4)
   if(j===3)f.beam([x+w*.5,h,a],[x+w*.5,H,b],.031,iron,4)
  }
  f.block(x+w*.5,2.948,-.683,1.46,.047,.171,0xffeacc,16)
 }
 for(let i=-10;i<=10;i++){
  const x=2*w*i,d=center+x*s
  if(i){
   f.block(x,-.249,0,.196,3.482,.224,iron)
   f.block(x,-.3,.022,.324,.693,.296,black)
  }
  for(let j=1;j<beams.length;j++){
   const [a,h]=beams[j-1],[b,H]=beams[j]
   f.beam([x,h,a],[x,H,b],.076,iron,4)
  }
  for(let j=0;j<=10;j++){
   const a=-.255-j*.693,t=4.307-.102*a+.579*min(0,-a-1.774)
   const low=min(4.118,3.134-a*.17)
   f.beam([x,low,a],[x,t,a-.387],.032,iron,4)
   f.beam([x,t,a-.387],[x,low+.051,a-.74],.027,iron,4)
  }
  if(i&&i%2===0)drop(f,x,3.422,.516)
  if(i)S.post(15.694*s,-d,.162)
 }
 // Rollable gate along the glass doors of the central pavilion.
 for(const j of [-1,1]){
  const x=11.069*j
  f.block(x,-.263,-3.327,.157,4.443,.183,iron)
  f.block(x,.152,-3.327,.201,.478,.233,black)
  S.post(s*12.369,-(center+s*x),.169)
 }
 for(let i=0;i<4;i++){
  const x=i-1.5
  panes.panel(x,.213,-.216,.958,2.374,glass)
  f.block(x-.493,.097,-.201,.062,2.609,.083,cream)
  for(const y of [.136,1.219,2.491])f.block(x,y,-.177,1,.107,.086,cream)
  f.block(x,.038,-.211,1,.536,.082,cream)
  f.block(x+Math.sign(x)*.341,1.033,-.104,.038,.334,.04,brass)
 }
 f.block(1.998,.086,-.179,.088,2.624,.098,cream)
 f.block(0,2.628,-.131,4.231,.497,.856,0xd4c5a6)
 type(V.art,'QUINCY  MARKET','#463629','bold 44px Georgia',502,57)(f,0,2.687,.311,3.988,.381)
 vestibule(V,s)
 f.block(0,3.311,-.219,4.757,.863,.044,green)
 type(V.art,'FOOD COLONNADE   •   ROTUNDA','#fff5dc','bold',653,62)(f,0,3.505,-.176,4.633,.413)
}
function menu(V,f,x,y,z,col,heading){
 const front=V.art.plate('cafe '+heading,173,233,(c,w,h)=>{
  c.fillStyle=col;c.fillRect(0,0,w,h)
  c.strokeStyle='#e6cf95';c.lineWidth=2;c.strokeRect(7,7,w-14,h-14)
  c.textAlign='center';c.font='italic bold 21px Georgia';c.fillStyle='#ffedc6'
  c.fillText(heading,w*.5,34,156)
  c.font='bold 15px Arial'
  for(const [j,a]of ['LUNCH','Harbor Platter','Lobster Roll','FISH & CHIPS','Clam Chowder','Oysters'].entries()){
   c.fillText(a,w*.5,68+j*26,144)
  }
 })
 f.block(x,y,z,.83,1.109,.078,wood)
 front(f,x,y+.027,z+.044,.789,1.056)
}
function inn(V,s,l,r,extent,color,title){
 const {B,S}=V,w=r-l,d=(l+r)*.5,X=extent*s,y=S.Y(X,-d)
 const {f,glass:g}=V.frame(X,-d,0,-s,y)
 const n=round(w/1.412),bay=w/n,back=extent-7.601
 // Summer restaurant pavilions. Leave the trading floor visible even
 // through the returns on the ends of the canopy.
 f.block(0,-.467,-back*.5,w,.6,back,floor,4)
 for(const k of [-1,1]){
  const t=V.frame((extent-back*.5)*s,-d-k*s*w*.5,-s*k,0,y)
  t.glass.panel(0,.379,.044,back,2.671,glass)
  t.f.block(0,-.122,0,back,.606,.143,dark)
  t.f.block(0,2.918,.151,back,.741,.289,color)
  for(let i=0;i<=7;i++)t.f.block((i/7-.5)*back,.336,.086,.091,2.603,.101,iron)
  if(title)type(V.art,title,'#fff0d4','bold 59px Georgia',516,71)(t.f,0,3.016,.313,5.667,.57)
 }
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  f.block(x,3.226,-back*.5,bay+.014,.109,back+.103,dark)
  B.poly([f.p(x-bay*.5,3.584,.149),f.p(x+bay*.5,3.584,.149),f.p(x+bay*.5,4.692,-back),f.p(x-bay*.5,4.692,-back)],0x505152,4)
  f.beam([x+bay*.5,3.627,.149],[x+bay*.5,4.738,-back],.038,iron,4)
  f.block(x+bay*.5,.069,-.16,.121,3.17,.151,iron)
  g.panel(x,.294,-.181,bay,2.592,glass)
  f.block(x,.082,-.192,bay,.263,.148,dark)
  f.block(x,2.357,-.177,bay,.067,.176,black)
  if(i%2===0){
   f.block(x,2.531,-1.349,.049,.743,.051,black)
   f.lathe(x,-1.349,[[.035,2.599],[.269,2.426],[.255,2.355],[0,2.326,0xffdfa2,16]],color,9)
  }
 }
 f.block(0,2.763,.006,w,.983,.465,color)
 f.block(0,3.634,.173,w+.073,.093,.392,iron)
 for(let j=-1;j<2;j++){
  const u=w*.323*j
  if(title)type(V.art,title,'#ffedcf','bold 62px Georgia',514,72)(f,u,2.988,.249,w*.27,.651)
  else{
   f.block(u,3.128,-.352,w*.28,.252,.193,cream)
   type(V.art,'F A N E U I L   H A L L','#f7ebca','bold 29px Georgia',421,44)(f,u,3.056,.299,w*.221,.361)
  }
 }
 const bar=title?0x6d402e:0x595854
 if(!title){
  for(let j=0;j<14;j++){
   const a=w*((j+.5)/14-.5)
   f.block(a,.111,-.353,w/14,2.686,.053,j%3===0?0x476874:0x4b5663)
   f.block(a,1.095,-.292,.834,1.109,.071,cream)
   f.panel(a,1.157,-.241,.741,.964,color,4)
  }
  return
 }
 const z=-back+1.945
 f.block(0,.081,z,w-.839,1.187,1.071,bar,1)
 f.block(0,1.161,z,w-.775,.094,1.187,cream,4)
 f.block(0,.108,z-1.329,w-.683,3.105,.162,bar)
 for(let j=0;j<5;j++){
  const u=3.362*(j-2)
  f.block(u,1.632,z-1.169,2.925,.849,.081,0x51312f)
  for(let k=0;k<14;k++){
   const x=u+.193*(k-6.5)
   f.block(x,1.662,z-1.116,.118,.31+.061*sin(j*k),.094,[brass,0x87512e,green][(j+k)%3])
  }
  f.block(u,1.596,z-1.151,2.972,.052,.266,wood)
  f.block(u,2.427,z-1.117,2.975,.024,.174,warm,16)
 }
 for(let j=0;j<9;j++){
  const u=(j-4)*2.083
  if(j===4)continue
  bistro(f,u,-1.633,black,j%2?0x8f553a:0xd9bf87,.157,j)
  if(j%3)for(const k of [-1,1])atTable(f,u,-1.633,.159,531+j,k+1,k)
  if(j%2===1)passenger(B,f,u,1.034,z-.913,5892+j,{turn:PI,standing:true,pose:'cup',indoor:true})
 }
 for(const k of [-1,1]){
  f.block(k*.355,.973,-.047,.037,.548,.087,brass)
  f.block(k*1.073,.079,-.036,.117,2.652,.159,dark)
 }
 if(title.includes('Salty'))menu(V,f,w*.334,.821,.106,'#273558','Salty Dog')
}


function vestibule(V,s){
 const y=vestibuleY(s),H=quincy.y-y
 const {f}=V.frame(s*8.395,-center,0,-s,y)
 f.block(0,H-.44,-.361,2.866,.441,.836,0xc1b5a8,4)
 f.block(0,-.238,4.426,3.25,.24,5.789,0xb08266,2)
 f.block(0,.007,6.783,2.985,.017,.849,dark,4)
 for(let i=0;i<4;i++){
  const top=H*(.875-.25*i),z=(i+.5)*1.531/4
  f.block(0,-.272,z,2.89,.273+top,.383,0x8e8377,4)
  f.block(0,top-.036,z+.025,2.921,.054,.407,0xccc6ba,4)
 }
 for(const k of [-1,1]){
  f.beam([k*1.221,H+.929,0],[k*1.221,.929,1.621],.039,iron,8)
  for(const h of [0,.25,.5,.75,1])f.beam([k*1.221,H*(1-h),1.579*h],[k*1.221,H*(1-h)+.929,1.579*h],.021,iron)
  const {f:t,glass:g}=V.frame(11.956*s,-center-1.627*k,1,0,y)
  g.panel(0,.433,0,7.451,2.472,glass)
  t.block(0,-.174,0,7.449,.63,.129,green)
  t.block(0,2.693,0,7.516,.272,.144,green)
  t.block(0,1.34,0,7.483,.115,.122,cream)
  for(let j=-2;j<=2;j++)t.block(j*1.788,0,0,.099,2.791,.129,green)
 }
 f.block(0,2.904,4.061,3.266,.274,6.417,0x455348)
 for(let j=0;j<4;j++)f.block(0,2.846,1.351+j*1.583,1.024,.082,.163,warm,16)
}
function devine(V){
 const S=V.S,y=S.Y(15.66,-151.04)
 const {f,glass:g}=V.frame(15.66,-151.04,0,-1,y)
 f.block(0,-.266,-3.703,5.468,.591,7.604,clay,2)
 f.block(0,2.947,-3.588,5.609,.27,7.92,iron)
 for(const s of [-1,1]){
  const q=V.frame(11.874,-151.04+s*2.721,s,0,y)
  q.f.block(0,.017,0,7.639,.675,.168,green)
  q.glass.panel(0,.643,0,7.637,2.499,glass)
  for(let j=-3;j<4;j++)q.f.block(1.228*j,0,0,.099,3.151,.114,green)
  q.f.block(0,2.881,0,7.817,.478,.226,green)
  type(V.art,'NED DEVINE’S','#f6d890','bold 57px Georgia',427,71)(q.f,0,2.903,.12,3.446,.429)
 }
 for(let j=-2;j<=2;j++){
  f.block(j*1.178,.093,-.023,.121,2.971,.146,green)
  f.block(j*1.178,.213,.015,.257,.656,.211,green)
 }
 g.panel(0,.387,-.029,4.664,2.404,glass)
 f.block(0,2.61,.134,5.015,.092,.242,brass)
 f.block(0,2.724,0,5.624,.761,.581,green)
 f.block(0,3.428,.081,5.789,.101,.66,brass)
 type(V.art,'NED DEVINE’S','#ffe3ac','bold 68px Georgia',503,78)(f,0,2.846,.303,4.042,.543)
 for(const k of [-1,1]){
  f.block(k*2.512,.067,.04,.395,2.746,.312,green)
  drop(f,k*2.492,2.309,.711)
 }
 menu(V,f,1.735,.854,.126,'#1d3830','Ned Devine’s')
 for(let i=0;i<6;i++)f.block(0,.167+i*.362,-1.948-.769*i,4.344,.383,.787,wood)
}
export function canopies(scene,g,mat){
 const V=frontage(scene,g,mat,quincy,2048)
 for(const s of [-1,1])arcade(V,s,vestibuleY(s)-.078)
 stalls(V)
 inn(V,-1,...westBay,18.653,0x224780,'SALTY DOG')
 inn(V,1,...westBay,15.865,0x2b3627,'TREE HOUSE')
 inn(V,-1,...eastBay,18.913,0x824134,'')
 inn(V,1,...eastBay,17.989,0x4c4c4d,'')
 devine(V)
 V.finish('Quincy Market · canopies and seasonal pavilions',259,0,-center)
}
