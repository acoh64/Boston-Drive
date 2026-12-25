import {ink,rect,panelAtlas} from '../../panels.js'
import {ring,dressed,raised,black} from './ashlar.js'
import {bars} from './windows.js'
import {banner} from './pennants.js'

const {PI,cos,sin}=Math
const gold=0xbf964c,coal=0x1b1b1f,wood=0x543729
function lamp(V,q,x){
 const {f}=q
 f.block(x,1.985,.154,.234,.615,.181,coal)
 f.block(x,2.506,.332,.087,.101,.414,coal)
 f.beam([x,2.136,.225],[x,2.562,.573],.063,black)
 const H=.486
 f.lathe(x,H,[[.014,2.316],[.058,2.381],[.092,2.523],[.171,2.557],[.189,2.606],[.116,2.671],
  [.152,2.703],[.152,3.315,0xffd987,16],[.196,3.351],[.205,3.46],[.106,3.504],[.061,3.579],[.018,3.767]],coal,8)
 for(let i=0;i<8;i++){
  const u=.158*cos(i*.785398),v=.158*sin(i*.785398)
  f.beam([x+u,2.666,H+v],[x+u,3.391,H+v],.026,black)
  f.beam([x+u,3.36,H+v],[x+u*1.513,3.66,H+v*1.513],.023,coal)
 }
 V.S.light(V.scene,x-9.81,.542,3.277,0xffbe71,.496)
}
function stoneHead(q,x,y,w){
 const {B,f}=q,r=w*.5
 ring(q,x,y,r,r,.104,.355,dressed,42)
 ring(q,x,y,r+.291,r+.291,.137,.134,raised,42)
 for(let i=0;i<13;i++){
  const a=i*PI/13+.0038,b=(i+1)*PI/13-.0038
  const isKey=i===6,R=r+(isKey?1.89:1.43)-.639*Math.abs(i-6)/6
  const depth=isKey?.263:.159
  const vertex=(t,R,z)=>f.p(x+R*cos(t),y+R*sin(t),z)
  const front=[vertex(a,r+.453,depth),vertex(a,R,depth),vertex(b,R,depth),vertex(b,r+.453,depth)]
  B.poly(front,i%2?raised:dressed,116,null,[.87,1,1,.87])
  for(let k=0;k<4;k++){
   const A=front[k],C=front[(k+1)%4]
   const q0=[a,a,b,b],q1=[r+.453,R,R,r+.453]
   const j=(k+1)%4
   B.poly([A,vertex(q0[k],q1[k],-.018),vertex(q0[j],q1[j],-.018),C],raised,116,null,.77)
  }
 }
 const center=y+r+1.318
 for(const [d,a,h,c] of [[.29,.351,.659,raised],[.33,.29,.632,dressed],[.36,.253,.577,0xb3aa94]]){
  ring(q,x,center,a,h,d,.058,c,32,0,PI*2,.06,d-.09)
 }
 f.block(x,center-.488,.303,.48,.969,.105,raised,116)
 for(let j=0;j<3;j++)f.block(x,center-.263+j*.232,.36,.309,.056,.077,dressed,116)
}
// Charles Street entrance. The old doors have fixed outer panels and
// a divided hardwood transom below the steel fanlight.
export function portal(V,q,x,p){
 const {f}=q,b=p.base
 f.block(x,-.633,.466,4.604,.404,1.412,0x96918a,4)
 f.block(x,-.366,.272,4.464,.232,1.077,0xbeb6a8,116)
 f.block(x,-.224,.194,4.036,.191,.876,0xafa798,116)
 for(const k of [-1,1]){
  f.block(x+k*1.889,-.441,-.02,.391,b+.542,.284,dressed,116)
  f.block(x+k*2.06,-.433,.049,.119,b+.479,.192,raised,116)
  lamp(V,q,x+k*2.688)
 }
 f.block(x,b-.311,-.059,p.w,.311,.298,dressed,116)
 f.panel(x,b-.023,-.343,p.w,p.r+.033,0xa6a093,116)
 V.windows.open(f,x,b+.114,-.236,1.562,1.267,3,1)
 bars(q,{...p,y:b,h:p.r},17,-.073,7,.0145)
 stoneHead(q,x,b,p.w)
 f.block(x,-.103,-.274,p.w,b-.169,.182,wood)
 for(let j=0;j<4;j++){
  const a=x+(j-1.5)*.807
  const glazed=j===1||j===2
  for(const [y,H] of [[.11,.563],[.764,.91],[1.767,1.04],[2.975,.503]]){
   const glass=glazed&&y>1.7&&y<2.91
   f.block(a,y,-.166,.643,H,.076,0x321e19)
   f.block(a,y+.033,-.144,.592,H-.066,.066,0x795139)
   f.panel(a,y+.064,-.102,.519,H-.128,glass?0x665445:0x4f3424,0)
   for(const k of [-1,1])f.block(a+.319*k,y,-.12,.022,H,.048,0x82583e)
   if(glass)for(const k of [-1,1]){
    f.block(a+k*.084,y+.066,-.09,.025,H-.132,.035,wood)
    f.block(a,y+H*.5+k*.135,-.09,.55,.027,.031,wood)
   }
  }
 }
 for(let j=0;j<=4;j++)f.block(x+(j-2)*.807,0,-.161,.041,3.614,.104,0x382519)
 for(const k of [-1,1]){
  const a=x+k*.151
  f.block(a,1.092,-.117,.092,.273,.085,coal)
  f.beam([a,1.166,-.073],[a,1.166,.056],.027,gold,8)
  f.beam([a,1.166,.056],[a+.119*k,1.166,.056],.03,gold,8)
  banner(V,q,x+k*5.987,k)
 }
}

export function wordmark(V,f,x,y,z,w,h,tag){
 const type=V.letters??=panelAtlas(1024,{brightness:1.067})
 const a=type.plate(tag,928,79,(c,W,H)=>{
  const line='THE LIBERTY HOTEL'
  for(let j=0;j<line.length;j++){
   const p=29+j*(W-58)/(line.length-1)
   ink(c,line[j],p+3,H*.548,62,46,'#33312f','600')
   ink(c,line[j],p,H*.5,62,46,'#faf6eb','600')
  }
 })
 a(f,x,y,z,w,h)
 for(let i=0;i<8;i++)f.block(x+w*(i-3.5)/8,y-.063,z-.041,.024,.112,.072,coal)
}

export function entry(V,q){
 const {f}=q,c=q.w/2
 f.block(c,.04,-.43,4.904,3.984,.053,0x392619)
 const header=0x555554,plated=0x999890
 // The dark inner doors remain visible through the glazed vestibule.
 V.windows.open(f,c,.072,-.351,3.73,3.51,4,1)
 f.block(c,-.078,3.48,4.254,.137,7.383,0x90908e,4)
 f.block(c,3.78,3.425,4.41,.25,7.717,header)
 f.block(c,3.899,3.525,4.508,.112,7.76,plated)
 f.block(c,4.034,3.456,4.62,.07,7.863,0x403936)
 for(const k of [-1,1]){
  const X=c+k*1.83
  for(const d of [.223,2.688,5.336]){
   f.lathe(X,d,[[.206,-.126],[.198,.221],[.143,.287],[.143,3.455],[.212,3.539],[.211,3.774]],
    plated,14)
   for(const h of [.31,3.461])f.block(X,h,d,.288,.021,.283,header)
  }
  f.block(X,.014,2.84,.12,.213,5.49,header)
  f.block(X,3.451,2.84,.15,.31,5.522,plated)
  for(let j=0;j<6;j++)f.block(X,.103,.231+1.025*j,.103,3.4,.048,plated)
  V.G.poly([f.p(X,.127,.151),f.p(X,.127,5.31),f.p(X,3.557,5.31),f.p(X,3.557,.151)],0x9aa9ac)
  f.lathe(X,6.989,[[.21,.037],[.21,.152],[.141,.209],[.141,3.413],[.197,3.612],[.194,3.781]],header,16)
  f.block(c+k*.961,3.708,3.064,.071,.09,5.71,0xffebc2,16)
  for(let j=0;j<2;j++){
   const d=5.338-j*.108
   f.block(c+k*(j?.056:1.458),.051,d,.081,3.26,.068,plated)
   f.block(c+k*(j?.7:1.596),.022,d,.394,.13,.091,header)
  }
  f.block(c+k*.135,.634,5.489,.037,1.342,.037,plated)
  const pot=c+2.647*k
  f.lathe(pot,6.307,[[.193,-.19],[.209,.013],[.323,1.098],[.268,1.099],[.261,1.023],[0,1.021,0x564034]],dressed,5)
  for(let j=0;j<13;j++){
   const t=j*2.4,w=.172+.122*cos(j)
   const x=pot+w*cos(t),d=6.307+w*sin(t)
   f.beam([pot,.97,6.307],[x,1.242,d],.026,0x537c42)
   f.lathe(x,d,[[.048,1.134],[.116,1.236],[.052,1.317],[0,1.324]],[0x59689c,0xbccc8a,0xe9e3ca][j%3],5,15)
  }
 }
 f.block(c,2.961,5.321,3.713,.183,.092,plated)
 f.block(c,3.507,5.321,3.789,.212,.148,plated)
 q.glass.panel(c,.084,5.266,3.652,3.45,0x748191)
 wordmark(V,f,c,4.104,7.304,4.281,.232,'canopy')
 f.block(c-2.911,-.263,5.813,1.36,1.513,.742,0x49484a,4)
 f.block(c-2.911,1.18,5.813,1.493,.093,.792,0x29282c)
 V.art.plate('valet',282,96,(c,w,h)=>{
  rect(c,0,0,w,h,'#393634')
  ink(c,'VALET',w/2,h/2,36,240,'#e2d9c3')
 })(f,c-2.911,.753,6.196,.637)
 V.S.light(V.scene,15.648,-26.326,3.788,0xffd088,1.346)
}
