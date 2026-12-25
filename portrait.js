import {fabric,curve,gradient} from './tailor.js'
import {dice} from './architectural.js'

const {PI,sin,cos,abs,min,max,exp,sqrt}=Math
const tau=2*PI
function weight(x,y,a,b,w,h){
 return exp(-(((abs(x)-a)/w)**2+((y-b)/h)**2))
}
const profile=[[64,1,-69,2],[66,17,-61,25],[74,32,-48,42],[81,42,-26,60],
 [89,52,-16,73],[98,60,-8,83],[108,63,-4,86],[121,65,0,89],[133,68,3,91],
 [145,71,4,91],[154,72,5,90],[166,73,7,92],[181,74,8,96],[195,73,9,97],[206,74,10,96],
 [230,72,11,95],[244,66,11,89],[260,53,11,70],[274,31,11,39],[279,2,11,4]]

// Parametric cheek planes, jaw, sockets, brow ridge and bridge. Face and
// accessories all share the same sampled depth at a particular x/y.
export function portrait(seed,{skin=0xbc7655,hair=0x281d18,long=false,beard=0,cap=0,eyes=0x503723,lip=0,bun=false,fringe=false}={}){
 const r=dice(217+4156*seed),F=fabric(),{oval,patch,strand}=F
 const w=.976+r()*.065,wide=long?-.062:.041
 const rings=curve(profile,75)
 function depth(x,y){
  const nose=(4.3*weight(x,y,0,167,12,35)+12.1*weight(x,y,0,144,9.25,24)+13*weight(x,y,0,130,10,8)+7.3*weight(x,y,10,128,6,6))
  return nose+5.09*weight(x,y,34,181,28,10)-5.43*weight(x,y,33,161,21,10)+
   5.7*weight(x,y,40,143,23,16)+4.04*weight(x,y,8,103,21,12)+1.49*weight(x,y,4,115,2.6,9)
 }
 function jaw(y){return w*(1+wide*weight(0,y,0,92,1,34))}
 function at(x,y){
  let i=1
  while(i<rings.length-1&&rings[i][0]<y)i++
  const a=rings[i-1],b=rings[i],t=(y-a[0])/(b[0]-a[0]),v=j=>a[j]+(b[j]-a[j])*t
  return v(2)-v(3)*sqrt(max(0,1-(x/(v(1)*jaw(y)))**2))-depth(x,y)
 }
 const shadow=gradient(skin,0x431d17,.443),lipColor=lip||gradient(skin,0x8d3134,.67)
 const warm=gradient(skin,0xc24e41,.185)
 patch(96,rings.length-1,skin,(u,v,i,j)=>{
  const a=u*tau,c=cos(a),[y,b,z,d]=rings[j],x=b*sin(a)*jaw(y)
  let k=skin
  const cheek=weight(x,y,43,139,23,14)
  if(c>.4&&(cheek>.47||weight(x,y,0,129,13,10)>.39))k=warm
  const dark=.38*weight(x,y,32,165,24,13)+.31*weight(x,y,0,121,16,5)+.23*weight(x,y,0,92,18,4)
  const tone=.96-.12*(1-c)-max(0,c)*dark
  const motion=min(1,max(0,(104-y)/14))*max(0,c)
  return [x,y,z-d*c-(c>0?depth(x,y):0),tone,k,[motion]]
 },true)
 for(const s of [-1,1]){
  // Concha, lobe, helix and inner cartilage.
  oval(71*s,146,9,9.7,30,16,skin,18,12,-s*.16)
  oval(79*s,148,9,3.3,20,10,shadow,14,9)
  strand(curve([[76*s,126,14,2.5],[82*s,142,23,4],[82*s,169,17,4.55],[80*s,172,2,4.2],[77*s,160,-3,1]],15),skin,8)
  strand(curve([[80*s,143,-2,2],[83*s,148,6,2.5],[82*s,161,6,1.1]],8),skin,6)
  if(long||bun){
   oval(s*80,124,7,3.81,4,4,0xe7bd79)
   oval(s*83,125,7,2,2,2,0xf9f6ef)
  }
  oval(s*8,125,at(8,125)-.6,4.5,2.45,2.4,shadow,14,8,s*.14)
  // Eyes and lids follow the cheek curvature. Eye whites taper at the
  // corners. The two small highlights remain visible in ambient shadow.
  const X=s*32,Y=161,Z=at(32,Y)-3.65,iris=eyes
  const line=(u,v)=>[X+s*16.6*u,Y+v*(1-u*u)+1.34*u,
    Z+u*7.5+u*u*6+.64*abs(v)*(1-u*u)]
  patch(22,10,0xffeee3,(u,v)=>{
   const x=u*2-1,l=v*10.4-4.42,[a,b,d]=line(x,l)
   return [a,b,d,.89-.37*v*v,0xffeee3,[0,l*(1-x*x)/6]]
  },false,s<0)
  oval(X-s,161,Z-.05,5.7,5.7,1.41,0x241e19,20,12)
  oval(X-s,161,Z-1.12,5.01,5.01,1.16,iris,18,12)
  oval(X-s,161,Z-2.24,2.72,2.72,.77,0x0c1118,16,10)
  oval(X-s-1.74,162.85,Z-3.023,1.34,1.13,.51,0xeaf5fa,9,6)
  const run=(a,b,end=24)=>Array.from({length:end+1},(_,i)=>a+(b-a)*i/end)
  for(const sign of [-1,1]){
   const lid=run(-1,1).map(t=>{
    const y=sign*.82+sign*4.55+(sign===1?.6:0),[x,h,z]=line(t,y)
    return [x,h,z-.46,1.63-t*t,.97,1,[0,sign*(1-t*t)]]
   })
   strand(lid,sign===1?0x462d24:gradient(skin,0x651d17,.339),7)
   patch(24,8,skin,(u,v,i)=>{
    const [x,y,z]=lid[i],h=y+9*sign*v
    return [x,h,z+(at(x,h)-1.08-z)*v-1.1*sin(v*PI),.68+.27*v,skin,[0,sign*(1-v)*(1-(u*2-1)**2)]]
   },false,sign*s<0)
  }
  const brow=run(-1,1).map(t=>{
   const x=(33+20*t)*s,y=179+5.4*(1-t*t)+2*t
   return [x,y,at(x,y)-1.1,(long?3.15:4.1)*(1-t*t*.63-.23*t),1.4]
  })
  strand(brow,gradient(hair,shadow,.19),8)
 }
 // Smile corners and lip contours. Isolate the moving lower edge from
 // the teeth so the mouth can open continuously as each person talks.
 const width=23.15+r()*2.12
 patch(28,4,0x481e1e,(u,v)=>{
  const a=u*2-1,x=a*width,m=1-a*a,y=101.9+2.61*a*a
  return [x,y+(v-.5)*m*1.69,at(x,y)-3.5,1,v>.78?0xf0ded4:0x3c1819,[(1-v)*m]]
 })
 for(const sign of [-1,1]){
  patch(32,8,lipColor,(u,v)=>{
   const a=u*2-1,x=a*width,m=1-a*a
   const ht=sign===1?4.6+1.81*sin(abs(a)*7):6.49
   const y=101.9+a*a*2.61+sign*m*(.69+ht*v)
   return [x,y,at(x,y)-m*(4.39+2.21*sin(v*PI)-4.22*v)-.42,
    sign===1?.59+.31*v:1.13-.33*v,lipColor,[sign===1?0:m]]
  },false,sign===-1)
 }
 if(beard)whiskers(F,hair,at,r,beard)
 hairStyle(F,hair,r,{long,bun,cap,fringe})
 return F.mesh('Portrait',true)
}

function whiskers(F,hair,at,r,length){
 // A continuous undercoat that follows the jaw line even when seen
 // in profile. Taper individual strands across the cheeks and neck.
 const L=length,short=gradient(hair,0x60341e,.287)
 const root=(u,v)=>{
  const a=2*u-1,x=61*a,k=Math.abs(a)
  const lo=68+30*k**2.08
  const hi=91+34*k*k+19*k**11-6*Math.exp(-(((k-.32)/.15)**2))
  const y=lo+v*(hi-lo)
  const lean=1-v
  return [x*(1+.039*lean),y-L*.6*lean,at(x,y)-(1.31+lean*(3.72+L*.26)),.68+.299*v]
 }
 F.patch(57,16,short,root)
 for(let i=0;i<339;i++){
  const u=r(),v=r(),[x,y,z]=root(u,v),h=L*(.3+.35*r())+1.23
  const high=v>.76&&i%3===0
  F.strand([[x,y,z+.736,2.124],[x*.994,y-h*.43,z-1.051,2.016],[x*.956,y-h,z-2.046,.553]],high?short:hair,4)
 }
 for(const s of [-1,1]){
  F.strand(curve([[s*1,115,-95,1],[s*10,114,at(10,114)-1.8,4.08],
   [s*19,111,at(19,111)-1,4.97],[s*26,102,at(26,103),3.7],[s*32,93,at(32,94),1.8]]),hair)
 }
}
function hairStyle(F,hair,r,{long,bun,cap,fringe}){
 const dark=gradient(hair,0x161420,.245),gloss=gradient(hair,0xb58a56,.139)
 const p=(a,t,offset=0)=>{
  const c=cos(a),s=sin(a)
  const edge=(c>0?180+39*c-17*exp(-(((c-.226)/.185)**2)):177+c*67)+5*sin(3*a)
  const start=Math.asin(max(-1,min(.95,(edge-190)/101)))
  if(cap)offset=offset*.087-6
  const q=start+(PI/2-start)*t,l=cos(q)
  const trim=cap?.906:1
  return [s*l*(83+offset)*trim,190+(105+offset)*sin(q),7-c*l*(115+offset)*trim]
 }
 F.patch(80,30,dark,(u,v)=>[...p(tau*u,v,2.6),.85+.23*v],true)
 if(long){
  F.patch(56,14,dark,(u,v)=>{
   const a=1.368+u*(tau-2.736),l=sin(a)
   return [l*(97+31*(1-v)),v*191-45,14-121*cos(a)+14*(1-v),.78+.19*sin(a*53+v)]
  },false,true)
 }
 for(let i=0;i<84;i++){
  const a=tau*(i+.38*r())/84,d=.08+r()*.178
  const rows=[]
  for(let j=0;j<=13;j++){
   const u=j/13,t=1-u,b=a+d*(1-u*u)
   const x=p(b,t,3.74+sin(t*PI)*6.58+1.7*sin(a*4))
   rows.push([...x,1.3+5.24*sin(PI*(u*.776)),1.6+1.65*u,.79+r()*.23])
  }
  if(long&&cos(a)<.32){
   const [x,y,z]=rows.at(-1)
   const k=cos(a)<0?.85:1.16
   const L=142+(cos(a)+1)*26+24*r()
   for(let j=1;j<=10;j++){
    const t=j/10
    rows.push([x*(1+.36*t)+sin(t*6+a*7)*5.7,y-L*t,z+k*t*12+7*cos(5*t+a*7),8+3*sin(t*PI)-7*t**6,6-5*t**5,.86])
   }
  }
  F.strand(rows,i%9===0?gloss:i%3===0?dark:hair,7)
 }
 if(long){
  for(const s of [-1,1]){
   for(let i=0;i<8;i++){
    const v=i*1.42
    F.strand(curve([[s*38,273,36,4],[s*(73+v),216,41,13],[s*(77+v),151,43+v*1.8,21],
     [s*(66+v*2),63,51+v*2,24],[s*(94+v*2),-19,72+v,16],[s*(101+v*3),-52,65+v,1]]),i%3?hair:dark,8)
   }
  }
 }
 if(bun){
  F.oval(0,230,109,58,56,53,hair,22,18)
  F.oval(-15,231,121,54,53,54,dark,18,11)
 }
 if(fringe&&!cap)for(let i=0;i<12;i++){
  F.strand(curve([[-61,230,5,6],[-32+i*2,258,-67,12],[32+i*2,236+i,-72,11],
    [68+i,179+i*1.8,-45+i*.8,5.4],[76+i*.7,94+i*4,-23,1]]),i%2?hair:dark,8)
 }
 if(cap){
  F.section([[0,194,12,72,98,.71],[0,202,12,91,121,.74],[0,211,12,92,122],[0,256,16,88,115],
   [0,284,13,71,91],[0,302,11,38,67],[0,310,11,1,2]],cap,32)
  F.oval(0,310,13,8,6,8,cap)
  const stitch=gradient(cap,0x28190a,.23)
  for(let i=0;i<6;i++){
   const a=tau*(i+.5)/6,s=sin(a),c=cos(a)
   F.strand(curve([[s*92,212,12-c*123,1.8],[s*89,256,16-c*116,1.52],
    [s*72,284,13-c*92,1.52],[s*39,302,11-c*68,1.53],[0,311,11,1.322]]),stitch,6)
  }
  F.strand(curve([[14,228,-109,4],[4,224,-111,4],[-11,228,-109,4],[-11,238,-109,4],
   [12,246,-107,4],[11,253,-104,4],[0,258,-104,4],[-13,255,-102,4]]),cap===0x121316?0xffb432:0x20503b,7)
  F.patch(28,7,cap,(u,v)=>{
   const a=u*2-1
   return [a*91,215-a*a*22-11*v,16-118*sqrt(1-a*a*.924)-81*v*sqrt(1-a*a),.9+.13*v]
  })
 }
}
export function facePose(mesh,age,time,speaking,intensity=0){
 const seed=age*1.721
 const blink=time+seed
 const close=min(1,max(0,1-abs((blink%3.949)-2.48)*11.6))
 const u=sin(time*32+seed)*.36+sin(time*17.81)*.23+cos(time*8.97)*.37+.357
 mesh.morphTargetInfluences[0]=speaking?min(1,max(.04,u)):intensity*.22
 mesh.morphTargetInfluences[1]=max(close,intensity*(.311+.17*cos(time*1.7+seed)))
}
