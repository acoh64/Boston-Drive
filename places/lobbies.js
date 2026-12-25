import {ionic,skylight} from './rogers.js'
import {finish as M} from './fitout.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'
import {redExit} from './diner.js'
import {dice} from '../architectural.js'

const {cos,sin,PI,hypot,sqrt,min,max,round}=Math
const C=skylight
const stone=0xd9cbb1,pale=0xf6efdd,gold=0xab8656,warm=0xffe1a8,sepia=0xc3b49d,wood=0x684027
const shadow=0xb0a48e,marble=0xf1e6ce,border=0xbb9d7c,bronze=0x2f3934,hand=0x384845
const level=5.106
function frieze(f,x,z,w,y,text,art){
 f.block(x,y,z,w,1.464,.26,stone)
 for(const [h,a,t,c]of [[-.311,.133,.216,pale],[-.196,.148,.14,shadow],[-.056,.086,.228,pale],
  [1.363,.129,.142,shadow],[1.423,.148,.245,pale],[1.584,.216,.156,sepia],[1.804,.113,.384,pale],
  [1.927,.296,.433,stone],[2.198,.062,.481,warm]]){
  f.block(x,y+h,z+t*.5,w,a,t,c,h>2?M.lit:M.paint)
 }
 const n=round(w/.233)
 for(let i=0;i<n;i++)f.block(x+((i+.5)/n-.5)*w,y+1.603,z+.208,.137,.201,.118,pale)
 if(text)type(art,text,'#877761','normal 50px Georgia, serif',891,71)(f,x,y+.317,z+.134,w-.222,.809)
}
// Octagonal coffers taper with the vault. The molding and the face use
// independent colors to keep the relief visible at the edge of the glass.
function dome7(K){
 const {f,B}=K
 const point=(i,a,r,t=0)=>{
  const c=cos(i*PI/4),s=sin(i*PI/4)
  const depth=9.879*r,across=(a-.5)*2*depth*Math.tan(PI/8)
  return [depth*s+across*c,17.412+6.916*sqrt(max(0,1-r*r))+t,-C+depth*c-across*s]
 }
 for(let i=0;i<8;i++){
  const count=[9,8,7,6,5,4,3,2]
  for(let j=0;j<count.length;j++){
   const r=k=>cos(.091+(j+k)*.158)
   const L=r(0),R=r(1)
   for(let k=0;k<count[j];k++){
    const at=(u,v,t)=>point(i,(k+u)/count[j],L+v*(R-L),t)
    // Inset beveled octagons in an otherwise continuous shell.
    const corners=[[0,.269],[.251,0],[.749,0],[1,.269],[1,.731],[.749,1],[.251,1],[0,.731]]
    B.poly([at(0,0,.079),at(1,0,.079),at(1,1,.079),at(0,1,.079)],0xe9d4ae)
    let last=null
    for(const [q,t,c]of [[1,.088],[.972,-.041,sepia],[.864,-.061,pale],[.812,.021,shadow],[.722,-.019,0xe0c39e],[.684,.048,sepia]]){
     const next=corners.map(([a,b])=>at(.5+(a-.5)*q,.5+(b-.5)*q,t))
     if(last)for(let n=0;n<8;n++)B.poly([last[n],last[(n+1)%8],next[(n+1)%8],next[n]],c)
     last=next
    }
   }
  }
  const r=cos(.091+8*.158)
  B.poly([point(i,0,r),point(i,1,r),point(i,1,.16),point(i,0,.16)],warm)
  const u=(a,r,t)=>point(i,a,r,t)
  B.poly([u(0,.203,-.008),u(1,.203,-.008),u(1,.153,.047),u(0,.153,.047)],pale,M.lit)
  B.poly([u(0,.155),u(1,.155),[0,24.581,-C]],0xd0f6ff,M.bulb)
  for(let j=0;j<5;j++){
   const p=u(j/5,.161,.013),b=u(j/5,.027,-.021)
   f.beam(p,b,.018,0x989479)
  }
  for(const r of [.022,.056,.093,.128,.162,.204])f.beam(u(0,r,-.031),u(1,r,-.031),.019,0xa39c78)
 }
}
function rail(f,w,y,z=.628){
 f.block(0,y+.036,z,w,.144,.086,hand,M.steel)
 f.block(0,y+1.047,z,w,.114,.087,hand,M.steel)
 f.block(0,y+1.152,z,w,.041,.101,gold)
 const n=round(w/.372)
 for(let j=0;j<n;j++){
  const a=w*(j/n-.5),b=a+w/n
  f.block(a,y+.129,z,.029,.995,.034,bronze)
  for(const i of [-1,1]){
   const x=i<0?a:b,X=i<0?b:a
   f.beam([x,y+.18,z],[X,y+.615,z],.017,hand,5)
   f.beam([X,y+.615,z],[x,y+1.066,z],.017,hand,5)
  }
 }
}
function banner(K,i){
 const {art}=K
 return art.plate('Lobby banner '+i,223,767,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,w,h)
  const colors=i%2?['#ed6742','#a12651','#30264c']:['#452b59','#0175a0','#09354f']
  colors.forEach((s,k)=>gradient.addColorStop(k/2,s))
  rect(c,0,0,w,h,gradient)
  c.save();c.translate(112,372);c.rotate(-1.008-i*.024)
  for(let j=0;j<21;j++){
   c.strokeStyle=j%4===0?'#fff5c7':'#f8ede9bb';c.lineWidth=j%4===0?4:1.6
   c.beginPath()
   for(let u=-271;u<276;u+=6)c.lineTo(u,4.478*j-49+104*sin(.017*u+.356*j))
   c.stroke()
  }
  c.restore()
  ink(c,'M I T',112,53,57,179,'#fffbef','900')
  ink(c,i?'MENS':'MANVS',112,635,43,183,'#fffbea','bold')
  ink(c,'77  MASS AVE',112,708,22,175,'#fffbea','bold')
 })
}
function lobbyFrame(K,i){
 const {art,B}=K
 const c=cos(i*PI/2),s=sin(i*PI/2)
 const f=B.frame(-s*10.222,-C-c*10.222,c,-s)
 const entrance=i===2,east=i===0
 if(!entrance){
  f.block(0,14.779,-.071,20.486,3.381,.119,stone,M.marble)
  if(east){
   for(let j=0;j<3;j++){
    const y=j*level
    for(let u of [-1,1]){
     const side=u<0&&j===0
     f.block(u*(side?4.111:5.747),y,-.325,side?4.864:7.996,5.143,.702,stone)
     f.block(u*(side?4.111:5.749),y+.088,.031,side?4.876:8.063,.16,.217,sepia,M.marble)
     if(side){
      f.block(-9.427,0,-.322,1.43,5.163,.669,stone)
      f.block(-7.652,3.515,-.322,2.21,1.613,.677,stone)
      type(art,'3    ↑', '#684527','bold',153,89)(f,-7.646,3.777,.113,1.018,.516)
     }
     f.block(u*1.679,y,.047,.142,3.573,.188,shadow)
     f.block(u*1.694,y,.137,.058,3.456,.189,bronze)
    }
    if(j===1)f.block(0,y,-.192,3.367,3.801,.218,0x998369)
    f.block(0,y+3.51,-.068,3.448,1.72,.461,stone)
    f.block(0,y+3.428,.129,3.656,.118,.254,sepia)
    if(j!==1)type(art,'INFINITE   CORRIDOR','#8c7150','normal 43px Georgia',407,61)(f,0,y+3.776,.169,3.174,.397)
   }
  }else{
   // Left access to the stair is on the rear wall.
   f.block(0,-.042,-.118,20.695,15.294,.229,stone)
   for(let k=0;k<3;k++){
    const y=k*level
    for(let n=-1;n<=1;n++){
     const x=n*4.127
     f.block(x,y+.217,.012,3.162,3.453,.044,0xbfad93,M.marble)
     if(k||n!==0){
      f.block(x,y+.143,.034,2.404,3.091,.04,0x5d4d3b)
      f.block(x,y+.155,.078,2.094,2.971,.072,wood,M.oakZ)
      for(let j of [-1,1]){
       f.panel(x+j*.523,y+1.163,.117,.769,1.748,0x887d68,M.enamel)
       f.block(x+j*.133,y+.828,.155,.071,.492,.089,gold,M.chrome)
      }
     }else{
      f.block(x,y+.042,.061,2.549,3.111,.097,bronze,M.steel)
      for(let j of [-1,1])f.block(x+j*.524,y+.064,.122,1.036,2.879,.044,0x847059,M.steel)
      type(art,'ELEVATOR', '#615237','bold',149,45)(f,x,y+3.472,.153,1.411,.327)
     }
    }
   }
  }
 }
 // The full-height window fills the opening on the avenue side.
 if(entrance){
  for(let j of [-1,1])f.block(j*8.205,0,-.031,3.754,15.741,.263,stone)
  f.block(0,13.834,0,20.596,3.435,.291,stone)
 }else for(const k of [1,2]){
  const y=k*level
  f.block(0,y-.382,1.431,20.447,.382,3.138,sepia,M.marble)
  f.block(0,y-.28,2.985,20.413,.265,.138,pale)
  f.block(0,y-.471,2.689,19.966,.103,.117,warm,M.lit)
  rail(f,13.209,y,2.992)
 }
 const scripts=['ESTABLISHED FOR ADVANCEMENT AND','DEVELOPMENT OF SCIENCE AND ITS','APPLICATION TO INDUSTRY ARTS','AGRICULTURE AND COMMERCE']
 frieze(f,0,.252,20.342,15.028,scripts[(4-i)%4],art)
 for(let j of [-1,1]){
  const x=(east?2.564:2.086)*j
  if(!entrance){
   ionic(B,f,x,east?1.524:1.065,1.094,0,true)
   K.shadow(...(east?[x,C+8.598,2.347,2.243,.659,.383]:[s*-9.113,C+x*s,2.379,2.211,.652,.384]))
  }else{
   f.block(x,-.021,.188,1.044,14.936,.597,stone)
   f.block(x,14.481,.219,1.531,.55,.988,pale)
  }
 }
 for(const n of [-1,1]){
  const byStair=east&&n<0
  f.block(7.54*n,byStair?3.633:.098,.398,2.064,byStair?11.383:14.918,1.049,marble,M.marble)
  if(east||entrance){
   banner(K,n>0?0:1)(f,7.495*n,byStair?3.754:2.274,.981,1.918,byStair?10.198:11.678)
   f.block(7.495*n,13.858,1.017,2.177,.122,.097,bronze)
  }
 }
}

export function seventh(K){
 const {B,f,art}=K
 f.block(0,-.313,-C,21.013,.313,20.799,marble,M.marble)
 for(let j=-1;j<=1;j++){
  f.block(j*4.158,.002,-8.686,2.446,.006,3.656,0x4a4140,M.felt)
  for(const s of [-1,1])f.block(j*4.158+s*1.197,.008,-8.686,.055,.003,3.655,gold)
 }
 for(let k=0;k<4;k++){
  const p=k*PI/2
  const a=B.frame(0,-C,cos(p),-sin(p))
  a.block(0,.004,-6.342,12.744,.005,.276,border,M.marble)
  a.block(0,.005,-5.966,12.171,.005,.136,border,M.marble)
  a.block(0,.005,-2.273,4.692,.006,.175,0x93533c,M.marble)
  a.block(0,.006,-2.134,4.298,.005,.041,gold)
  lobbyFrame(K,k)
 }
 for(const x of [-6.962,6.962])for(const d of [C-7.113,C+7.113]){
  f.block(x,.032,-d,1.853,.343,1.853,sepia,M.marble)
  f.block(x,.33,-d,1.728,.11,1.728,pale)
  f.block(x,.422,-d,1.543,1.463,1.543,stone,M.marble)
  f.block(x,1.825,-d,1.711,.212,1.711,pale)
  f.block(x,2.008,-d,1.844,.156,1.844,stone)
  f.block(x,2.127,-d,1.766,.109,1.766,pale)
  K.shadow(x,d,2.248,2.31,.597,.241)
 }
 // The chamfered walls above the square piers carry the octagonal soffit.
 for(let j=0;j<8;j++){
  const a=PI*.25*j,q=B.frame(-sin(a)*9.881,-C-cos(a)*9.881,cos(a),-sin(a))
  q.block(0,17.002,-.064,8.474,1.178,.172,stone)
  if(j%2===1){
   q.block(0,14.493,-.189,8.412,3.339,.291,marble,M.marble)
   frieze(q,0,.039,8.393,15.011,'',art)
  }
 }
 // Warm wash on the gallery edges and the polished entry tiles.
 for(let j=-1;j<=1;j+=2){
  K.lamp(4.416*j,4.463,C-4.122,3.263)
  K.lamp(5.462*j,5.251,C+3.492,4.764)
  K.lamp(3.651*j,13.812,C,5.341)
 }
 K.lamp(.235,19.391,C,4.932)
 dome7(K)
}

function wheel(f,x,y,z,roof){
 const brass=0x98805d,r=1.063
 f.beam([x,y+.272,z],[x,roof,z],.053,bronze)
 f.lathe(x,z,[[.049,y-.243],[.122,y-.159],[.514,y-.096],[.698,y+.017],[.723,y+.107],[.721,y+.214],[.022,y+.201]],brass,24,M.steel)
 f.lathe(x,z,[[0,y-.101],[.591,y-.102,warm,M.bulb],[.748,y+.014,warm,M.lit]],warm,24)
 for(let i=0;i<24;i++){
  const a=i*PI/12,b=(i+1)*PI/12
  const at=(t,v,l=r)=>[x+sin(t)*l,y+v,z+cos(t)*l]
  for(let k of [.04,.264])f.beam(at(a,k),at(b,k),.047,brass,7)
  if(i%2===0){
   f.beam(at(a,.111,.714),at(a,.211),.026,bronze)
   f.beam(at(a,.264),at(a,.466),.042,brass)
   f.lathe(x+sin(a)*r,z+cos(a)*r,[[.061,y+.428],[.101,y+.479],[.121,y+.61],[.106,y+.748],[.042,y+.816],[0,y+.839]],0xffe9b6,9,M.bulb)
  }
  if(i%6===0)f.beam(at(a,.277),[x,y+2.035,z],.019,brass)
 }
}

export function tenth(K){
 const {f,B,art}=K
 const C=124.595
 f.block(6.761,-.43,-C,10.579,.43,27.514,0xe1d7c4,M.marble)
 f.block(7.325,9.429,-C,11.602,.533,27.669,pale)
 for(const x of [3.372,10.787])f.block(x,.002,-C,.194,.009,27.27,0xb1a28a,M.marble)
 for(const u of [-1,1]){
  const d=C+u*13.486,a=B.frame(7.28,-d,u,0)
  a.block(0,.001,0,11.308,9.587,.216,marble,M.marble)
  // Relief doors and the inset upper windows overlooking the lobby.
  a.block(.177,.063,.11,3.705,4.738,.391,sepia,M.marble)
  a.block(.166,.055,.328,2.804,4.125,.076,wood)
  for(const s of [-1,1]){
   a.panel(.166+s*.65,.973,.383,1.023,2.713,0x4e4d43,M.enamel)
   a.block(.166+s*.19,.971,.416,.697,.087,.073,bronze)
  }
  a.block(.156,5.222,.09,3.65,3.48,.183,bronze)
  for(let j=-1;j<=1;j++)a.panel(.164+j*1.065,5.422,.202,.883,3.018,0x86785e,M.enamel)
  redExit(a,art,.154,4.391,.364)
  f.block(2.091,0,-C-u*8.599,1.193,9.738,9.587,0xe2d5bd,M.marble)
  f.block(2.109,0,-C-u*8.599,1.353,.497,9.561,sepia,M.marble)
  f.block(2.109,4.503,-C-u*8.599,1.407,.24,9.607,pale)
  f.block(2.109,4.876,-C-u*8.599,1.457,.153,9.663,sepia)
  if(u>0){
   f.block(2.063,4.102,-C,1.291,5.49,7.718,stone,M.marble)
   f.block(2.116,4.033,-C,1.475,.226,7.957,pale)
   f.block(2.116,4.816,-C,1.539,.197,7.965,pale)
  }
  const memorial=B.frame(2.714,-C-u*8.613,0,-1)
  type(art,'IN MEMORY OF', '#937d5a','normal 47px Georgia',465,62)(memorial,0,3.76,.033,4.284,.516)
  // Low relief suggests the many columns of small inscriptions. Avoid
  // inventing names or attaching game objectives to the memorial wall.
  const lettering=art.plate('Memorial texture',644,402,(c,w,h)=>{
   const r=dice(737318)
   for(let j=0;j<5;j++)for(let i=0;i<37;i++){
    let x=j*127+8
    const end=x+56+r()*46
    while(x<end){
     const len=min(7+r()*33,end-x)
     rect(c,x,7+i*10.548,len,3.881,'#68543f6e');x+=len+4.24
    }
   }
  })
  for(const x of [-1.924,1.924])lettering(memorial,x,1.023,.036,3.769,2.531)
  const q=C+u*10.559
  f.block(9.966,.008,-q,1.219,.111,3.731,0x5b4c39,M.oak)
  f.block(9.958,.114,-q,1.038,.328,3.554,0x766041,M.bead)
  f.block(9.96,.407,-q,1.131,.103,3.574,boardColor,M.oakZ)
  for(let k of [-1,1])f.block(10.474,.484,-q+1.729*k,.051,.154,.057,bronze)
 }
 for(let i=-2;i<=2;i++){
  const z=-C-i*4.195
  if(i> -2)f.block(11.613,.028,z+2.097,.869,9.94,1.119,marble,M.marble)
  for(let k of [-1,1])f.block(11.624,.034,z+k*1.529,.283,9.386,.147,bronze)
  if(Math.abs(i)===2)continue
  f.block(10.771,.007,z,2.832,.008,3.212,0x403533,M.felt)
  f.block(11.54,2.902,z,.877,.267,3.017,bronze,M.steel)
 }
 for(let j=-1;j<=1;j++){
  const d=C+8.64*j
  wheel(f,7.753,5.917,-d,9.422)
  K.lamp(7.741,4.816,d,4.426)
  K.lamp(10.991,2.659,d,3.384)
 }
 for(let j=0;j<8;j++)for(let i=0;i<3;i++){
  const x=4.226+i*3.104,z=-(C+(j-3.5)*3.366)
  f.block(x,9.291,z,3.164,.156,3.426,stone)
  f.block(x,9.196,z,2.887,.111,3.149,shadow)
  f.block(x,9.134,z,2.668,.121,2.959,pale)
  f.block(x,9.119,z,2.511,.043,2.762,0xcdbba3)
 }
}
const boardColor=0x8b643c
