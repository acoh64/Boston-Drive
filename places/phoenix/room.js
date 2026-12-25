import {finish as M} from '../fitout.js'
import {room,bar,tables,opening,projector} from './plan.js'
import {gallery,label,scarf} from './relics.js'
import {backbar,longBar,molding} from '../saloon.js'
import {canLight,redExit,pint,taps,terminal,shakers,flatDoor,fireBottle} from '../diner.js'
import {ink,rect} from '../../panels.js'

const {sin,cos,PI}=Math
const oak=0x764326,wood=0x592d20,bead=0x49261b,cask=0x291b18,cream=0xffd69d,steel=0xadaaa3,
 coal=0x191820,iron=0x2d282b,glass=0x55504f,gold=0xe3ac57,wine=0x902923,rust=0x873926
const [l,r,,depth,H]=room

// All the screens share a broadcast. Keep the pitch of the cabinets so
// the crowd below them can see the whole picture from the nearest table.
function screen(K,q,a,y,d,w,angle=.151){
 const h=w*9/16
 const p=(u,v,z)=>q.p(a+u,y+v*cos(angle)-z*sin(angle),d+z*cos(angle)+v*sin(angle))
 const sheet=(x,Y,z)=>[p(-x,-Y,z),p(x,-Y,z),p(x,Y,z),p(-x,Y,z)]
 const stand=sheet(w*.5+.027,h*.5+.032,0),back=sheet(w*.5+.027,h*.5+.032,-.084)
 K.B.poly(stand,0x18171a,M.enamel)
 K.B.poly([...back].reverse(),coal)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  K.B.poly([stand[i],stand[j],back[j],back[i]],coal,M.enamel)
 }
 K.B.poly([p(.416*w,-h/2-.016,.002),p(.427*w,-h/2-.016,.002),
  p(.427*w,-h/2-.01,.002),p(.416*w,-h/2-.01,.002)],0x63e649,M.lit)
 K.screens.push(sheet(w*.5,h*.5,.014))
}
function shell(K){
 const {f,B,art}=K
 // Smaller bays keep the long floor and tin ceiling clear at the
 // camera’s near plane. Room-space finishes continue across seams.
 for(let i=0;i<10;i++){
  const z=-1.007-2.081*i
  f.block(-.043,-.134,z,7.811,.134,2.081,0xb07340,M.plank)
  f.block(-.041,H,z,7.758,.097,2.081,0x392e2d,M.tin)
  f.block(l-.067,0,-.0245-(i+.5)*2.0749,.137,H+.081,2.0749,rust,M.brick)
  f.block(r+.067,0,-2.73-(i+.5)*1.791,.146,H+.084,1.791,0x752925)
 }
 // The first return beside the street door is wider than the bench wall.
 f.block(3.74,0,-1.436,.128,H+.064,2.847,wine,M.paint)
 f.block(3.471,0,-2.756,.576,H+.061,.189,wine,M.paint)
 f.block(-.24,0,-depth-.06,7.091,H+.078,.142,0x47291d,M.bead)
 for(const edge of [l+.02,r-.04])K.shadow(edge,10.3,.251,20.677,.784,.415)
 K.shadow(-.24,depth,6.915,.287,.755,.319)
 for(let i=0;i<11;i++){
  const z=-.412-1.915*i
  f.block(-.219,H-.131,z,7.062,.163,.111,iron,M.steel)
  f.block(-.219,H-.139,z,7.066,.029,.159,coal,M.steel)
 }
 for(const x of [-.666,.801]){
  const radius=x<0?.154:.064
  f.beam([x,3.194,-.173],[x,3.194,-16.187],radius,glass,14)
  for(let j=0;j<14;j++){
   const z=-.385-j*1.196
   f.beam([x,3.194,z],[x,3.194,z-.041],radius+.017,iron,14)
   f.block(x,3.195+radius,z,.024,.296,.036,iron)
  }
 }
 for(const x of [-2.831,2.513])for(const d of [1.541,5.33,9.281,13.08,17.063]){
  canLight(f,x,H,-d,.113)
 }
 for(const x of [-.11,2.496])K.lamp(x,3.123,1.236,.839)
 const front=B.frame(0,-.121,-1,0)
 front.block(1.179,0,.046,4.953,.641,.183,wood,M.bead)
 front.block(1.179,.596,.141,4.962,.083,.189,oak,M.oak)
 front.block(1.179,2.178,.03,4.996,1.334,.177,wine,M.bead)
 for(const x of [-1.194,.435,2.097,3.641])front.block(x,.576,.049,.1,1.774,.162,cask,M.oakZ)
 front.block(-opening,2.591,.44,2.372,.887,.748,wine)
 redExit(front,art,-opening,2.742,.836)
 front.block(-opening,.001,1.193,1.68,.014,1.128,0x3a2724,M.felt)
 screen(K,front,-.111,2.692,.359,1.599,.205)
 scarf(K,front,1.971,2.671,.156,2.236,'BOSTON REDS')
 front.block(1.293,.919,.247,4.677,.071,.58,oak,M.oak)
 front.block(1.293,.865,.432,4.654,.068,.132,bead,M.oak)
 for(const a of [-.21,.339,2.561,3.02])pint(front,a,.993,.361,0x592f16)
 K.shadow(-1.302,.497,4.633,.917,.545,.317)
}
function stool(K,x,d,y,high){
 const {f}=K,z=-d,tint=high?0x45291b:0x853123
 for(const s of [-1,1])for(const k of [-1,1]){
  const a=x+s*.204,b=z+k*.204
  f.beam([a,.016,b],[x+s*.117,y-.067,z+k*.117],.019,iron,6)
  f.beam([a,.022,b],[a,.059,b],.023,coal,6)
 }
 f.lathe(x,z,[[.221,y-.115],[.215,y-.081],[.182,y-.074]],iron,12,M.steel)
 f.lathe(x,z,[[.21,y-.091],[.226,y-.072],[.224,y-.018],[.195,y],[0,y]],tint,16,high?M.oak:M.leather)
 for(let i=0;i<12;i++){
  const at=j=>[x+.204*sin(j*PI/6),y-.444,z+.204*cos(j*PI/6)]
  f.beam(at(i),at(i+1),.012,steel,4)
 }
 K.shadow(x,d,.412,.41,.539,.182)
}
function electric(K,q,x,z,w,y){
 const n=Math.round(w/.139)
 for(let i=0;i<n;i++){
  const a=x+(i+.5)*w/n
  const Y=y+.044*cos(i*.492)
  q.beam([a-w/n*.5,Y,z],[a+w/n*.5,y+.044*cos((i+1)*.492),z],.008,coal,4)
  q.block(a,Y-.029,z,.012,.028,.019,iron)
  q.lathe(a,z,[[0,Y-.063],[.016,Y-.047],[.013,Y-.024],[0,Y-.01]],i%6===1?0xffecd6:0xffae51,6,M.bulb)
 }
}
function lantern(K,x,d,bronze){
 const {f}=K,z=-d,tone=bronze?0xb47d32:0x8e2526
 f.beam([x,2.421,z],[x,H,z],.008,coal)
 f.lathe(x,z,[[0,2.29],[.066,2.312],[.075,2.377],[.209,2.409],[.225,2.423,gold,M.chrome],
  [.216,2.471,tone,M.enamel],[.098,2.559,tone,M.enamel],[.047,2.627,tone,M.chrome],[.026,2.711,coal,M.steel],[0,2.711]],cream,16,M.bulb)
 K.lamp(x,2.301,d,bronze?1.256:.913)
}
function counter(K){
 const {B,G,art}=K
 const left=B.frame(l+.012,0,0,-1),behind=G.frame(l+.012,0,0,-1)
 const offs=bar.x-l-.012
 backbar(K,left,behind,bar.d,0,11.137,.943,2.271,bead,6,512)
 longBar(left,bar.d,offs,bar.length,{h:bar.height,c:wood,top:oak})
 const lip=bar.height
 const step=(bar.length+.143)/10
 for(let i=0;i<10;i++)left.block(bar.d+(i-4.5)*step,lip-.006,offs+.052,step,.007,.821,oak,M.oak)
 for(const d of [6.467,11.459,15.119]){
  taps(left,d,offs-.127,lip,6)
  left.block(d,lip,offs+.061,.914,.014,.167,0x666564,M.steel)
  for(let i=0;i<27;i++)left.block(d-.425+i*.032,lip+.014,offs+.061,.01,.003,.137,coal)
 }
 for(let i=0;i<13;i++){
  const d=5.743+i*.871
  if(i!==3)stool(K,-.881,d,.756,true)
  if(i%3===0||i===1)continue
  left.block(d,lip,offs+.298,.243,.004,.166,i%2?wine:coal,M.felt)
  pint(left,d-.013,lip+.005,offs+.302,i%2?0x392623:0x8b511e)
 }
 // A spare stool leaves a clear approach to the spot where the plate lands.
 K.shadow(-2.49,bar.d,2.541,bar.length+.033,.812,.398)
 terminal(B.frame(bar.x,-9.25,0,1),0,lip,0)
 for(const d of [5.37,8.36,11.23,14.26,16.26])lantern(K,-1.685,d,true)
 left.block(bar.d,2.409,.355,11.849,.111,.727,wood,M.oak)
 left.block(bar.d,2.389,.677,11.983,.058,.137,oak,M.oak)
 left.block(bar.d,2.351,.714,11.781,.031,.036,gold,M.chrome)
 electric(K,left,5.01,.781,11.688,2.358)
 for(const d of [6.126,8.448,10.931,13.396,15.732])screen(K,left,d,2.887,.629,1.338)
 const edge=B.frame(-1.407,0,0,-1)
 // The garnet Guinness pier at the window end.
 left.block(4.775,.005,offs-.118,.334,H,1.051,wine,M.bead)
 left.block(4.775,2.314,offs+.051,.411,1.163,.677,wine)
 left.block(4.775,.987,offs+.445,.388,.075,.112,oak,M.oak)
 const plaque=art.plate('Draught',201,315,(c,w,h)=>{
  rect(c,0,0,w,h,'#1a181b')
  c.strokeStyle='#cfab6b';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)
  ink(c,'1759',w/2,51,19,131,'#efd79a')
  c.strokeStyle='#d8ad54';c.lineWidth=3
  for(let k=0;k<8;k++){
   c.beginPath();c.moveTo(72+k*9,109+k%4*3);c.lineTo(56+k*9,173-k*4);c.stroke()
  }
  c.lineWidth=9;c.beginPath();c.moveTo(54,91);c.bezierCurveTo(93,81,104,119,151,94);c.lineTo(122,159);c.quadraticCurveTo(52,219,54,91);c.stroke()
  ink(c,'GUINNESS',w/2,223,37,172,'#fff8ec','bold 38px Georgia')
  ink(c,'D R A U G H T',w/2,266,23,149,'#e8c483')
 })
 left.block(4.775,1.453,offs+.432,.333,.696,.046,coal)
 plaque(edge,4.775,1.485,.003,.314,.618)
 plaque(K.f,-1.925,1.297,-4.595,.405,.797)
 fireBottle(B,left,5.131,.203)
}

function benchWall(K){
 const {B,G,art}=K
 const right=B.frame(r-.026,0,0,1),mirror=G.frame(r-.026,0,0,1)
 molding(right,-10.056,.014,14.364,1.194,bead)
 right.block(-10.056,.036,.319,14.181,.328,.491,cask,M.bead)
 right.block(-10.056,1.123,.104,14.381,.053,.146,oak,M.oak)
 for(const [i,d] of tables.entries()){
  const x=-d
  right.block(x,.332,.342,2.264,.164,.572,0x882522,M.leather)
  right.block(x,.453,.183,2.266,.603,.142,0x932923,M.leather)
  for(let j=0;j<8;j++){
   const a=x+(j-3.5)*.281
   right.block(a,.513,.246,.265,.508,.037,0x8e2423,M.leather)
   for(const y of [.644,.891])right.block(a,y,.277,.016,.017,.023,brassButton)
  }
  right.block(x,.474,.613,2.232,.012,.032,0xde9153,M.leather)
  const u=2.094,z=-d,top=.793
  K.f.lathe(u,z,[[.284,.009],[.291,.041],[.094,.085],[.07,.12],[.069,.677],[.223,.737]],coal,16,M.steel)
  K.f.block(u,top-.078,z,.795,.067,1.084,cask,M.oakZ)
  K.f.block(u,top-.049,z,.824,.052,1.132,oak,M.oakZ)
  K.f.block(u-.406,top-.049,z,.017,.012,1.114,gold,M.chrome)
  stool(K,u,d+.793,.537,false);stool(K,u,d-.793,.537,false)
  K.shadow(u,d,.886,1.181,.655,.231)
  shakers(K.f,u+.1,z,top+.003,true,18+i)
  for(const a of [-1,1]){
   const b=u+(i%2?.151:-.156)*a
   K.f.block(b,top+.003,z+a*.363,.159,.004,.135,0xf6ddb3)
   pint(K.f,b,top+.007,z+a*.363,i%3?0x462815:0xaf692b)
  }
  if(i%2===1){
   screen(K,right,x,2.171,.426,1.595,.181)
   right.block(x,1.202,.163,1.683,.184,.338,wood,M.oak)
   scarf(K,right,x,1.314,.289,1.693,['','ANFIELD','','LFC   BOSTON','','THE REDS'][i])
  }else{
   right.block(x,1.305,.055,1.686,1.551,.124,0x352524,M.oak)
   right.panel(x,1.392,.131,1.511,1.391,0x666451,M.enamel)
   for(let j=0;j<13;j++){
    const y=1.412+j*.106
    right.panel(x,y,.136,1.493,.091,j%3?0x705242:0x4b3734)
    right.block(x,y+.088,.151,1.503,.011,.049,oak,M.oak)
   }
   mirror.panel(x,1.394,.173,1.476,1.363,0x626160)
   for(const a of [-.743,0,.743])right.block(x+a,1.391,.183,.053,1.407,.057,bead,M.oak)
   right.block(x,1.337,.219,1.872,.071,.517,oak,M.oak)
   right.block(x,2.815,.172,1.902,.114,.346,wood,M.oak)
   const text=['C A M B R I D G E','C E N T R A L   S Q','1 9 9 5'][i/2]
   label(art,text,230,49,'#591720','#f5c570')(right,x,2.268,.279,1.015,.21)
   right.block(x,2.248,.237,1.064,.259,.066,0x351f21)
  }
  lantern(K,2.139,d,false)
 }
 K.shadow(2.92,10.106,.637,14.325,.836,.246)
 electric(K,right,-17.165,.247,14.384,3.055)
 // A small monitor over the near bench, visible from the bar rail.
 const q=B.frame(3.387,-2.88,-1,0)
 screen(K,q,.439,2.407,.24,.866,.21)
}
const brassButton=0xd8aa64

function cabinet(f,x,y,z,w,h){
 f.block(x,y,z,w,h,.461,coal,M.felt)
 f.panel(x,y+.031,z+.233,w-.079,h-.062,0x373338,M.felt)
 for(const a of [-1,1]){
  for(const yy of [y+.123,y+h-.129])f.block(x+a*(w/2-.041),yy,z+.253,.019,.021,.029,steel,M.chrome)
 }
 for(let k=0;k<18;k++)f.block(x,y+.06+k*(h-.125)/17,z+.244,w-.137,.011,.02,coal,M.steel)
 f.panel(x,y+.037,z+.272,.082,.047,0xe3bd76)
}
// The screen hangs above a white-faced booth. Leave a real return aisle
// behind it for the deck operator and keep a shoulder-wide route in front.
function booth(K){
 const {f,B,art}=K
 const {x,y,d,width}=projector
 f.block(x,1.286,-d-.072,width+.215,2.051,.118,0x201e21,M.enamel)
 screen(K,f,x,y,-d,width,0)
 f.block(0,.029,-19.687,3.118,.156,1.746,cask,M.oak)
 f.block(0,.174,-19.447,2.956,.872,.441,0xe1dace,M.enamel)
 f.block(0,.987,-19.47,3.038,.132,.685,coal,M.enamel)
 for(const j of [-1,1]){
  const a=j*1.464
  f.block(a,.121,-19.18,.073,.857,.096,iron,M.steel)
  f.block(j*1.248,.311,-19.202,.007,.608,.016,0xb9ad9b,M.chrome)
  f.block(j*1.346,.266,-19.179,.025,.671,.037,0xffb76f,M.lit)
  f.block(j*1.473,0,-19.829,.117,1.026,1.311,0xc7bba9,M.enamel)
  const c=j*.758
  f.block(c,1.112,-19.439,.65,.092,.454,0x2d292a,M.enamel)
  f.lathe(c,-19.441,[[.189,1.199],[.184,1.224],[.171,1.225],[.026,1.231,coal],[0,1.232,0x80cbd3]],steel,18,M.chrome)
  for(let t=0;t<4;t++)f.block(c+.066*t-.118,1.192,-19.231,.044,.023,.052,t===0?0x5acfff:0xefd06f,M.lit)
 }
 f.block(.005,1.111,-19.439,.512,.111,.473,coal,M.steel)
 for(let k=-3;k<=3;k++)for(let j=0;j<5;j++){
  const a=k*.063,z=-19.63+j*.077
  f.lathe(a,z,[[.016,1.217],[.018,1.254],[0,1.258]],j===4?0xa4d0de:k===0?0xc52424:iron,6,M.enamel)
 }
 const logo=label(art,'elements',262,98,'#23313c','#fbe7ce','italic bold 79px Georgia')
 logo(f,0,.4,-19.216,1.154,.443)
 for(const j of [-1,1]){
  const a=j*2.123
  cabinet(f,a,.012,-18.498,.721,1.407)
  cabinet(f,a,1.419,-18.491,.644,.987)
  flatDoor(f,j*2.81,-20.564,.962,bead)
  redExit(f,art,j*2.81,2.25,-20.477)
  K.shadow(a,18.51,.884,.829,.752,.329)
  f.block(j*2.157,2.486,-18.529,.047,.931,.047,iron,M.steel)
  f.block(j*2.157,3.289,-18.529,.143,.163,.152,iron,M.steel)
  K.lamp(a,2.808,18.083,.809)
 }
 K.shadow(0,19.562,3.373,1.095,.698,.25)
 const post=B.frame(-3.62,0,0,-1)
 molding(post,18.84,.044,3.579,1.134,wood)
 screen(K,post,18.419,2.316,.483,1.49,.135)
}
function ceiling(K){
 const {f,B}=K
 for(const d of [4.108,10.92,16.887]){
  f.block(-.217,3.036,-d,6.94,.232,.211,coal,M.enamel)
  for(const a of [-1.405,.967]){
   f.block(a,2.949,-d,.069,.101,.102,iron,M.steel)
   f.block(a,2.691,-d,.141,.286,.122,coal,M.steel)
   f.panel(a,2.725,-d+.067,.09,.128,0xe3ae56,M.lit)
  }
 }
 const back=B.frame(0,-4.227,-1,0)
 scarf(K,f,.078,2.721,-4.001,2.411,'L I V E R P O O L')
 scarf(K,back,-.078,2.719,0,2.406,'THE   KOP')
 scarf(K,f,-.223,2.746,-10.804,3.106,'B O S T O N   R E D S',1)
 scarf(K,B.frame(0,-11.037,-1,0),.223,2.745,0,3.109,'C E N T R A L   S Q',2)
 electric(K,f,-2.709,-10.749,4.978,3.029)
 K.lamp(.464,2.973,4.679,.784)
 K.lamp(.267,2.928,11.543,.765)
 K.lamp(.046,2.88,16.727,.561)
}
export function roomShell(K){
 K.screens=[]
 shell(K)
 gallery(K)
 counter(K)
 benchWall(K)
 ceiling(K)
 booth(K)
 return K.screens
}
