import {dice} from '../../../architectural.js'
import {M} from './light.js'
import {racks,displays,bay,pitch} from './plan.js'

const {PI,sin,cos}=Math
const steel=0x99978f,brass=0xc8984e,mahogany=0x6a3824,oak=0x885832
const jackets=[0x224a49,0x81352f,0x2b3746,0x163c45,0xc1a268,0x21312a,
 0x934038,0x864934,0x38454e,0xac6b34,0x346557,0x363048,0x97291b,0xccab76]

function card(f,paper,index,a,y,d,h=.246,antique=false){
 const w=h*.69
 f.block(a,y,d-.014,w,.98*h,.027,jackets[index%jackets.length],M.leather)
 const jacket=antique?paper.gilt:paper.book
 jacket(index)(f,a,y,d+.0007,w,h)
}
// The six covers at the reading stations match the same playable books.
function feature(f,paper,id,j,x,y,z,h){
 const w=h*.68
 f.block(x,y,z-.022,w,h,.044,0x3d2a1a,M.leather)
 f.block(x+.004,y+.004,z-.022,w-.003,h-.008,.037,0xf1e2c0,M.paper)
 paper.featured(id,j)(f,x,y,z+.001,w,h)
 f.block(x,y-.001,z+.005,w*1.07,.01,.013,brass,M.brass)
 f.beam([x,y+.138,z-.051],[x,y,z-.118],.006,brass)
}
function endcap(f,paper,r,k,old){
 const w=r.w+.008
 f.block(0,.028,0,w,2.243,.025,0x443529,M.steel)
 for(const x of [-1,1])f.block(x*w*.49,.025,.056,.02,2.234,.13,steel,M.steel)
 for(let n=0;n<6;n++){
  const h=.087+n*.318
  f.block(0,h,.061,w,.029,.151,steel,M.steel)
  const id=k*5+2*n
  card(f,paper,id,-.119,h+.03,.117,n%2?.251:.276,old&&n%3!==0)
  card(f,paper,id+1,.109,h+.03,.087,n%3?.233:.259,old&&n%2!==0)
 }
 f.block(0,1.996,.063,w,.026,.156,steel,M.steel)
 f.block(0,2.036,.073,.59,.226,.066,0x29251d,M.steel)
 paper.sign(r.section)(f,0,2.056,.111,.559,.182)
}
export function cases(b,paper,i){
 const f=b.frame(0,0,1,0,i*pitch)
 const tint=i===2?0x62503c:steel,back=i===2?0x2b201b:0x342d23
 let k=23*i
 for(const r of racks[i]){
  const {a,d,w,b:length,n,face}=r
  f.block(a,.005,-d,w-.03,.082,length,0x38332b,M.steel)
  f.block(a-(face?.124*face:0),.074,-d,.029,2.159,length,back)
  for(let row=0;row<=7;row++){
   const h=.088+.309*row
   f.block(a,h,-d,w,.021,length,tint,M.steel)
   if(row===7)continue
   for(const dir of face?[face]:[-1,1]){
    f.block(a+dir*(w/2+.003),h-.022,-d,.017,.041,length,0x76756d,M.steel)
   }
  }
  for(let j=0;j<=n;j++){
   const z=-d-length*.5+j*bay
   f.block(a,.03,z,w-.02,2.241,.026,back)
   for(const dir of face?[face]:[-1,1]){
    f.block(a+dir*w*.5,.017,z,.037,2.296,.041,tint,M.channel)
    f.block(a+dir*(w*.5+.017),.024,z+.019,.012,2.276,.006,0xb7b8ae,M.steel)
   }
  }
  if(!face){
   endcap(b.frame(a,-d+length*.5,1,0,i*pitch),paper,r,k++,i===2)
   endcap(b.frame(a,-d-length*.5,-1,0,i*pitch),paper,r,k++,i===2)
  }
 }
}

function pile(b,paper,rng,n,a,h,d,k,yaw=0,w=.18){
 const u=w*1.42
 let y=h
 for(let j=0;j<n;j++){
  const H=.019+rng()*.023,t=yaw+(rng()-.5)*.214
  const f=b.frame(a+(rng()-.5)*.035,-d+(rng()-.5)*.025,cos(t),-sin(t),y)
  const c=jackets[(k+j)%jackets.length]
  f.block(0,.001,0,w,H,u,c,M.leather)
  f.block(.004,.003,.0006,w-.004,H-.005,u,0xece1be,M.paper)
  if(j===n-1)paper.book(k).face([f.p(-w/2,H+.002,u/2),f.p(w/2,H+.002,u/2),f.p(w/2,H+.002,-u/2),f.p(-w/2,H+.002,-u/2)])
  y+=H+.001
 }
}
function light(f,x,y,z){
 f.lathe(x,z,[[.106,y],[.106,y+.031],[.047,y+.056],[.02,y+.08],[.014,y+.292],[.031,y+.316]],brass,14,M.brass)
 for(const side of [-1,1])f.beam([x,y+.294,z],[x+side*.161,y+.366,z],.011,brass,8)
 f.block(x,y+.342,z,.298,.021,.151,0xffe0a1,M.lit)
 f.block(x,y+.362,z,.341,.109,.18,0x254233,M.steel)
 f.block(x,y+.468,z,.298,.02,.166,0x426847,M.steel)
 f.beam([x+.12,y+.364,z+.046],[x+.12,y+.21,z+.046],.002,brass)
}

function sale(b,paper,rng,contact){
 const f=b.frame(0,0)
 const {a,d,w,b:depth}=displays[0][0]
 f.block(a,.743,-d,w,.089,depth,oak,M.desk)
 f.block(a,.688,-d,w-.094,.061,depth-.111,mahogany,M.oak)
 for(const s of [-1,1])for(const t of [-1,1]){
  f.block(a+s*(w*.5-.126),0,-d+t*(depth*.5-.108),.083,.694,.081,mahogany,M.oak)
 }
 for(let r=0;r<5;r++)for(let j=0;j<7;j++){
  if(r>=1&&r<=3&&j===3)continue
  const x=a+(j-3)*.307,z=d+(r-2)*.27
  const n=1+Math.round(rng()*6)+(j%3===1&&r===4?4:0)
  pile(b,paper,rng,n,x,.833,z,7*j+r,j<4?-PI/2:PI/2,.199)
  contact(x,z+.009,.281,.204,.691,.055+n*.01)
 }
 const show=b.frame(a,-d,0,1)
 show.block(0,.835,0,.627,.044,.315,mahogany,M.oak)
 contact(a,d,.315,.627,.633,.089)
 show.block(0,.875,0,.054,.467,.071,brass,M.brass)
 for(const s of [-1,1]){
  const side=b.frame(a,-d,0,s)
  side.block(0,1.25,.064,.635,.223,.046,mahogany,M.oak)
  paper.sign('JUST IN',true)(side,0,1.265,.091,.615,.19)
  for(let j=0;j<2;j++)feature(side,paper,'browse',j,(j-.5)*.281,.88,.145,.34)
 }
 for(let j=0;j<3;j++){
  const x=a+(j-1)*.72
  f.block(x,.01,-d,.581,.51,.691,0x997454,M.paper)
  f.block(x,.416,-d,.585,.029,.699,0x735334)
 }
 // Cash wrap and wall of small parcels just inside the door.
 const desk=b.frame(3.26,-3.3,0,1)
 desk.block(0,0,0,3.12,1.01,.769,mahogany,M.oak)
 desk.block(0,1.01,0,3.19,.078,.892,oak,M.oak)
 for(let j=0;j<6;j++){
  const u=(j-2.5)*.49
  desk.block(u,.127,.402,.422,.714,.046,oak,M.oak)
  for(const s of [-1,1])desk.block(u,.507+s*.31,.429,.39,.022,.015,mahogany,M.oak)
 }
 desk.block(.03,1.087,.042,.455,.101,.41,0x211d19)
 desk.block(.03,1.15,-.06,.103,.267,.115,0x352e28)
 desk.block(.03,1.293,-.06,.5,.36,.063,0x262323)
 desk.block(.03,1.401,-.024,.031,.031,.009,0x99bfc7,M.screen)
 light(desk,-1.213,1.088,.11)
 paper.sign('PLEASE PAY HERE',true)(desk,.346,.645,.438,1.03,.251)
 for(let j=0;j<3;j++)pile(b,paper,rng,j+3,3.29,1.088,2.63-j*.29,3+j,-PI/2)
 const wall=b.frame(5.197,-3.45,0,1)
 wall.block(0,2.102,0,3.171,.562,.08,mahogany,M.oak)
 paper.sign('BRATTLE BOOK SHOP',true)(wall,0,2.128,.042,3.103,.512)
 for(const [j,u] of [-1.773,-.914,0,.914,1.773].entries()){
  wall.block(u,1.123,.013,.649,.871,.075,mahogany,M.oak)
  paper.print(j+5)(wall,u,1.154,.053,.605,.806)
  wall.block(u,.068,.133,.844,.908,.334,oak,M.oak)
  wall.block(u,.26,.301,.765,.634,.044,mahogany,M.oak)
  wall.block(u,.691,.329,.196,.032,.044,brass,M.brass)
 }
 wall.block(0,.976,.129,4.42,.04,.404,mahogany,M.oak)
 for(let j=0;j<3;j++)pile(b,paper,rng,5+j,4.985,1.019,j*.393+1.652,16+j,.03,.256)
}

function flatFile(b,paper,rng,contact){
 const f=b.frame(0,0,-1,0,pitch)
 const {a,d,w,b:depth}=displays[1][0],x=-a
 f.block(x,.01,d,w,.968,depth,mahogany,M.oak)
 f.block(x,.96,d,w+.04,.065,depth+.065,oak,M.desk)
 for(let k=0;k<2;++k){
  const m=x+(k-.5)*1.81
  for(let j=0;j<7;++j){
   const y=.113+j*.118
   f.block(m,y,d+.72,1.69,.099,.041,oak,M.oak)
   f.block(m,y+.026,d+.749,.147,.044,.021,brass,M.brass)
   for(const s of [-1,1])f.block(m+s*.59,y+.036,d+.754,.18,.028,.042,brass,M.brass)
  }
 }
 const u=x+.255
 f.block(u,1.025,d-.17,1.45,1.043,.051,mahogany,M.oak)
 f.block(u,1.077,d-.12,1.361,.938,.051,0xeae4cb,M.paper)
 paper.map(f,u,1.12,d-.092,1.297,.848)
 f.block(u,2.039,d-.173,1.36,.32,.041,mahogany,M.oak)
 paper.sign('MAPS & PRINTS',true)(f,u,2.064,d-.146,1.307,.272)
 contact(-u,d-.149,1.44,.093,.624,.215)
 const low=d+.675,far=d+.016,h=1.035
 f.block(x,h-.011,(low+far)/2,1.036,.01,low-far,0xd8c8ab)
 contact(a,(low+far)/2,1.036,low-far,.51,.047)
 paper.map.face([f.p(x-.51,h,low),f.p(x+.51,h,low),f.p(x+.51,h,far),f.p(x-.51,h,far)])
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=a-side*1.51,z=d+(j-.82)*.379
   pile(b,paper,rng,2+j,x,pitch+1.025,z,j+7*side+12,PI,.235)
   contact(x,z,.238,.332,.692,.115)
  }
  const center=x+side*.772
  feature(f,paper,'maps',side<0?0:1,center,1.026,d+.244,.397)
  contact(-center,d+.215,.278,.053,.73,.098)
 }
 light(f,x-1.176,1.025,d-.083)
 contact(a+1.176,d-.083,.189,.19,.78,.058)
}
function spread(b,f,paper,x,z){
 const w=.176,r=.131
 f.block(x,1.079,z,w*2+.024,.01,r*2+.018,0x4d2518,M.leather)
 // A shallow crown on both leaves, a darker gutter and individual gilt page
 // edges. Patch the two printed sheets across the curve without stretching.
 for(const dir of [-1,1]){
  const h=t=>1.113+.014*sin(t*PI)-.01*(1-t)**4
  const X=t=>x+dir*(w*t+.0015)
  const page=paper.page(dir>0)
  for(let j=0;j<12;j++){
   const l=(dir===1?j:11-j)/12,L=dir===1?l:l+1/12,R=dir===1?l+1/12:l
   const u=X(L),v=X(R),a=h(L),e=h(R)
   page.strip([f.p(u,a,z+r),f.p(v,e,z+r),f.p(v,e,z-r),f.p(u,a,z-r)],j/12,(j+1)/12)
   for(const edge of [z-r,z+r]){
    b.poly([f.p(u,1.089,edge),f.p(v,1.089,edge),f.p(v,e,edge),f.p(u,a,edge)],0xc4a778,M.paper)
   }
  }
  f.block(X(1),1.089,z,.004,.024,2*r,0xdfbd8e,M.paper)
 }
}
function rare(b,paper,glass,rng,contact){
 const {a,d,w,b:depth}=displays[2][0]
 const h=pitch*2,f=b.frame(0,0,-1,0,h)
 f.block(-a,.022,d,w-.085,.55,depth-.058,mahogany,M.oak)
 f.block(-a,.553,d,w,.042,depth,oak,M.oak)
 f.block(-a,.59,d,w-.09,.012,depth-.076,0x13403b)
 f.block(-a,1.035,d,w,.032,depth,oak,M.oak)
 f.block(-a,1.063,d,w-.08,.016,depth-.061,0x17443c,M.desk)
 const pane=glass.frame(0,0,-1,0,h)
 for(const s of [-1,1]){
  for(const k of [-1,0,1])f.block(-a+k*(w/2-.028),.59,d+s*(depth/2-.018),.043,.454,.05,brass,M.brass)
  pane.panel(-a,.59,d+s*depth*.5,w-.036,.45,0xaac1ae)
  const end=glass.frame(a+s*w/2,-d,0,s,h)
  end.panel(0,.59,0,depth,.45,0x96ada1)
 }
 for(let j=0;j<11;j++){
  const x=-a+(j-5)*.275
  card(f,paper,j+1,x,.603,d+.269,j%3?.332:.293,true)
  f.block(x,.604,d+.422,.173,.032,.076,0xe4d2ab)
  f.block(x,.609,d+.461,.121,.012,.003,mahogany)
 }
 for(let j=0;j<5;j++){
  const z=d+(j-2)*.207
  pile(b,paper,rng,j+1,a-.65,h+1.08,z,5+j,-PI/2,.173)
  contact(a-.65,z,.245,.175,.716,.093)
 }
 for(let j=0;j<3;j++){
  f.block(-a-1.162,1.079,d+(j-1)*.376,.48,.132,.321,0xb39268,M.paper)
  contact(a+1.162,d+(j-1)*.376,.48,.321,.73,.111)
  for(let k=0;k<13;++k)f.block(-a-1.153,1.161+rng()*.02,d+(j-1)*.376+k*.017-.106,.402,.169,.011,[0xe9d5b1,0xd0be9c,0xb3a987][k%3],M.paper)
 }
 f.block(-a,1.077,d-.18,.744,.077,.262,mahogany,M.oak)
 contact(a,d-.18,.744,.262,.678,.115)
 for(let j=0;j<2;j++)feature(f,paper,'rare',j,-a+(j-.5)*.335,1.155,d-.077,.43)
 spread(b,f,paper,-a,d+.295)
 contact(a,d+.295,.375,.278,.771,.075)
 f.block(-a,1.645,d-.232,1.37,.313,.038,mahogany,M.oak)
 f.block(-a,1.108,d-.274,.046,.553,.037,brass,M.brass)
 paper.sign('RARE BOOKS',true)(f,-a,1.661,d-.21,1.338,.28)
 light(f,-a+1.261,1.078,d-.274)
 contact(a-1.261,d-.274,.188,.188,.756,.097)
}

export function display(b,paper,glass,i,contact){
 const r=dice(31+i)
 if(i===0)sale(b,paper,r,contact)
 if(i===1)flatFile(b,paper,r,contact)
 if(i===2)rare(b,paper,glass,r,contact)
}
