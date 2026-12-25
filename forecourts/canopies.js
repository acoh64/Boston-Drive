import {palette} from './art.js'
import {island} from './pumps.js'
import {site as ground} from '../publicWorks.js'

const {abs,min,max,ceil,round}=Math
const white=0xf2f1eb,smoke=0x505557,iron=0x383c42,aluminum=0xc4c7c7

export function pylon(ctx){
 const {site,art,g,B,S,detail}=ctx
 const {pole,lot,price}=site
 if(!pole)return
 const {brand}=lot,[fill,trim,stripe,base,aspect]=palette[brand]
 const {x,z,u,v}=pole,datum=g.height(x,z)
 const f=B.frame(x,z,u,v,datum)
 const circular=brand==='Gulf',badge=aspect<1.4
 const twin=brand==='Mobil'||brand==='Speedway'||brand==='Nouria'
 const tall=site.pads[0].w>20
 const w=twin?3.04:2.658
 const top=tall?5.08:twin?4.63:4.12
 const h=badge?2.134:1.56
 const low=top-2.507
 if(detail){
  f.lathe(0,0,[[.392,-.07],[.384,.139],[.307,.197],[.203,.197]],0x999b98,10)
  for(const side of [-1,1]){
   const q=B.frame(x,z,u*side,v*side,datum)
   q.block(0,low+.681,.232,w-.08,.045,.066,smoke)
   q.block(0,low+1.39,.232,w-.08,.045,.066,smoke)
   if(!circular)q.block(0,top+h+.023,.032,w+.113,.084,.465,aluminum)
   q.block(0,low-.118,.184,w+.047,.095,.106,trim)
  }
  return
 }
 f.block(0,-.237,0,.5,top+.19,.467,smoke)
 f.block(0,.196,0,.617,.773,.514,trim)
 f.block(0,low-.193,0,w+.12,2.688,.357,trim)
 f.block(0,low-.091,0,w,2.48,.409,iron)
 if(twin){
  for(const side of [-1,1]){
   f.block(side*w*.467,low-.284,0,.128,2.86,.447,white)
   f.block(side*w*.467,low-.341,0,.159,.105,.469,trim)
  }
 }
 if(circular){
  f.block(0,top-.26,0,.48,.49,.32,iron)
  f.beam([0,top+h*.5,-.162],[0,top+h*.5,.162],1.047,trim,24)
 }else{
  f.block(0,top-.036,0,w+.112,h+.114,.422,trim)
  f.block(0,top,0,w,h,.474,brand==='Shell'?white:fill)
 }
 for(const side of [-1,1]){
  const q=B.frame(x,z,u*side,v*side,datum)
  art.put(S,round(price*100),q,0,low+.032,.216,w-.253,2.046)
  q.panel(0,top-.423,.228,w-.221,.351,base,32)
  art.put(S,'title'+site.service,q,0,top-.386,.233,1.92,.267)
  const W=badge?h*aspect:min(w-.117,(h-.054)*aspect),H=W/aspect
  art.put(S,brand,q,0,top+(h-H)*.5,.248,W,H)
  if(!circular)q.panel(0,low-.132,.215,w,.073,stripe,32)
 }
}

function fascia(ctx,p,f,w,d,k){
 const {B,S,site,art,detail}=ctx
 const {brand,id}=site.lot,[face,trim,stripe,,aspect]=palette[brand]
 const logan=id==='r13500843'
 const corner=w*.5
 const l=logan?.943:.849
 const top=logan?1.207:1.054
 if(detail){
  const n=ceil(w/(logan?1.44:4.023))
  for(let j=1;j<n;j++){
   const x=w*(j/n-.5)
   f.block(x,.264,d+.021,.015,l-.101,.013,logan?0x352f2e:0x888983)
   if(logan)f.block(x+.047,.362,d+.045,.037,.716,.074,0xb39b79)
  }
  f.block(0,top-.032,d+.051,w+.079,.047,.073,aluminum)
  f.block(0,.054,d+.041,w+.037,.033,.036,aluminum)
  if((brand==='Sunoco'||brand==='CITGO')&&w>9){
   const start=corner-5.321
   for(let i=0;i<3;i++){
    const a=start+i*.449
    B.poly([f.p(a,.269,d+.04),f.p(a+.19,.269,d+.04),f.p(a+.616,.942,d+.04),f.p(a+.421,.942,d+.04)],i%2?white:stripe)
   }
  }
  return
 }
 if(logan){
  f.panel(0,.18,d+.022,w,1.004,0x69524a,5)
  f.panel(0,.164,d+.031,w,.091,0xf6c46d,16)
 }else{
  f.panel(0,.095,d+.019,w,.148,trim,32)
  f.panel(0,.242,d+.02,w,.052,stripe,32)
  if(brand==='Shell'){
   f.panel(0,.441,d+.02,w,.142,trim,32)
   f.panel(0,.879,d+.019,w,.121,0xffda1a,32)
  }else if(brand==='Mobil'){
   f.panel(0,.363,d+.021,w,.091,stripe)
   f.panel(0,.884,d+.022,w,.129,trim,32)
  }else if(brand==='Speedway'||brand==='Cumberland Farms'){
   f.panel(0,.816,d+.019,w,.153,trim)
   f.panel(0,.975,d+.021,w,.052,stripe,32)
  }else if(brand==='Irving'||brand==='Nouria'){
   f.panel(0,.477,d+.021,w,.122,stripe,32)
   f.panel(0,.625,d+.022,w,.082,trim)
  }
 }
 // Give the two long sides a raised brand plate. Small independent
 // service bays use one centred sign. Logan has an extra bronze reveal.
 const roundel=aspect<1.4
 const h=roundel?1.277:brand==='Speedway'?1.123:.917
 const W=min(w-.53,h*aspect)
 const offset=w>10.7?(corner-W*.5-1.016)*(k%2?-1:1):0
 const y=.574-h/2
 if(brand!=='Gulf'&&brand!=='Sunoco'&&brand!=='Shell'&&brand!=='CITGO'){
  f.block(offset,y-.014,d+.062,W+.16,h+.041,.118,face)
  f.panel(offset,y,d+.127,W+.123,h,face,32)
 }else if(brand==='Gulf')f.beam([offset,.574,d+.026],[offset,.574,d+.135],h*.481,trim,18)
 else if(brand==='Shell'){
  f.block(offset,.196,d+.061,1.413,.915,.141,logan?0x52433b:face)
 }else if(brand==='CITGO')f.block(offset,.012,d+.08,W,.989,.118,white)
 art.put(S,brand,f,offset,y,d+.159,W,h)
 if(w>18.2){
  const other=-(corner-.892-1.16)*(k%2?-1:1)
  f.panel(other,.374,d+.083,2.671,.396,site.shop?.service?trim:0x344258)
  art.put(S,'title'+site.service,f,other,.424,d+.09,2.384,.296)
 }
}

function canopy(ctx,p){
 const {site,B,detail,padHeight}=ctx
 const {x,z,u,v,w,d,islands}=p
 const {brand,id}=site.lot,logan=id==='r13500843'
 const [face,trim,stripe]=palette[brand]
 const f=B.frame(x,z,u,v,padHeight)
 if(!detail){
  // Cassette roof stays level over sloping terrain. Give every column
  // a separate length to meet the same soffit datum.
  f.block(0,-.029,0,w-.199,.162,d-.207,0xebebe4)
  f.block(0,.073,0,w,.929,d,logan?0x70564b:face)
  f.block(0,.024,0,w+.058,.087,d+.062,logan?0x393330:trim)
  f.block(0,1.003,0,w+.083,.075,d+.08,logan?0x4c413e:aluminum)
  f.block(0,1.071,0,w-.28,.019,d-.28,0x898988)
  if(logan)f.block(0,1.076,0,w+.027,.142,d+.036,0x8b715d)
  const cols=max(2,round(w/4.1)),rows=max(2,round(d/4.04))
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const a=w*((i+.5)/cols-.5),b=d*((j+.5)/rows-.5)
   f.block(a,-.101,b,.693,.076,.631,0x797b75)
   // Emit the luminous *bottom*, the face seen from the driving seat.
   B.poly([f.p(a-.273,-.112,b-.241),f.p(a+.273,-.112,b-.241),f.p(a+.273,-.112,b+.241),f.p(a-.273,-.112,b+.241)],0xf0faff,16)
  }
 }else{
  for(let i=-d*.5+.533;i<d*.5;i+=.781)f.block(0,-.05,i,w-.242,.03,.028,0x999d9c)
  for(const i of islands)f.block(i,-.135,0,.225,.119,d-.217,white)
  for(let j=0;j<2;j++){
   const a=(w*.5-1)*(j?1:-1),b=(d*.5-.72)*(j?1:-1)
   f.block(a,-.219,b,.18,.217,.196,smoke)
   f.lathe(a,b,[[.127,-.198],[.11,-.333],[.04,-.386]],iron,7)
  }
  for(const s of [-1,1]){
   f.block(0,1.093,s*(d*.5-.091),w+.062,.077,.165,aluminum)
   f.block(s*(w*.5-.092),1.093,0,.16,.077,d+.06,aluminum)
   if(brand==='Shell'||brand==='Mobil'){
    const pos=s*(w*.5-.147)
    f.block(pos,.226,0,.27,.076,d+.097,stripe)
   }
  }
 }
 for(const s of [-1,1]){
  fascia(ctx,p,B.frame(x,z,s*u,s*v,padHeight),w,d*.5,0)
  fascia(ctx,p,B.frame(x,z,v*s,-u*s,padHeight),d,w*.5,1)
 }
}

export function pads(ctx){
 const {site,g}=ctx
 let n=1
 for(const p of site.pads){
  if(!p.existing){
   ctx.padHeight=Math.max(...p.islands.map(i=>g.height(...p.at(i,0))))+(p.w>26?4.81:p.w<10?4.144:4.514)
   if(p.roof)canopy(ctx,p)
   for(const i of p.islands){
    island(ctx,p,i,n)
    n+=2
   }
  }
 }
}

// Work in each apron’s surveyed axes. Every marking is clipped to the
// elevation triangles by publicWorks.site, including crossfall on hills.
export function pave(B,g,site,detail){
 if(!detail){
  const G=ground(B,g,site.x,site.z)
  G.surface(site.apron.map(([x,z])=>G.local(x,z)),0x787a79,4,.007,4.37)
 }
 for(const p of site.pads){
  const {x,z,a,w,d,islands}=p
  const G=ground(B,g,x,z,a)
  const r=w*.5,h=d*.5
  if(!detail){
   G.surface([[-r,-h],[r,-h],[r,h],[-r,h]],0xb3b1a9,4,.018,3.69)
   continue
  }
  const nx=ceil(w/4.2),nz=ceil(d/4.2)
  for(let i=1;i<nx;i++){
   const t=w*i/nx-r
   G.path(t,-h,t,h,.031,0x6d6d68,0,.025)
  }
  for(let j=1;j<nz;j++){
   const t=d*j/nz-h
   G.path(-r,t,r,t,.036,0x797571,0,.025)
  }
  for(const i of islands){
   const run=p.length/2+.418
   for(const side of [-1,1]){
    const t=i+side*1.014
    if(abs(t)<r-.051){
     G.path(t,-run,t,run,.088,0xe6d184,0,.029)
     for(const s of [-1,1])G.path(t,run*s,t-side*.47,(run+.31)*s,.082,0xe8cc76,0,.029)
    }
   }
  }
  // Centre a worn chevron in each through aisle. Direct the flow both ways
  // at a single-bank service station.
  for(let i=1;i<islands.length;i++){
   const t=(islands[i-1]+islands[i])*.5,s=i%2?1:-1,v=s*(h-1.345)
   for(const k of [-1,1])G.path(t+.56*k,v+.079*s,t,v-.571*s,.167,0xeae4ce,0,.033)
   G.path(t,v+.721*s,t,v-.429*s,.175,0xece6d7,0,.035)
  }
  if(w>11&&d>7.7){
   for(let j=0;j<3;j++){
    const a=-r+.72+.513*j,b=-h+.737
    const F=G.ground(a,b)
    F.lathe(0,0,[[.202,-.019],[.202,.027],[.163,.053],[.004,.054,[0xaf4135,0xe5b33b,0x4d8058][j]]],iron,9)
   }
  }
 }
}
