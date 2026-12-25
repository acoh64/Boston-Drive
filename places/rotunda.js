import {passenger} from '../passengers.js'

import {ink,rect} from '../panels.js'
import {center as C,balconyX as rx,balconyD as rd,climb,top as H} from './marketPlan.js'
import {finish as M} from './fitout.js'
import {redExit} from './diner.js'
import {type} from './redSign.js'
import {woodChair} from './saloon.js'

const {abs,cos,sin,min,max,PI,hypot,ceil}=Math
const snow=0xfffcf1,ivory=0xfff4d7,tan=0xcab58f,dark=0x251b18,honey=0xce8645,cherry=0x844025
const brick=0x733c2b,grey=0x726b68,slate=0x494947,iron=0x565a5a,steel=0xc9cbcc,green=0x264743
const tau=2*PI

function history(K){
 const {art}=K
 // The old stall signs on the brick walls are separate from the modern counters.
 function shift(f,x,z){
  const [a,,d]=f.p(x,0,z),[b,,D]=f.p(x+1,0,z)
  return [a,d,b-a,D-d]
 }
 function board(f,x,y,w,h,name,title,index=0,gold=false){
  const text=gold?'#3f281e':'#e1c185',paper=gold?'#d4a65a':'#27201d'
  if(y>4)f=K.B.frame(...shift(f,0,.24))
  f.block(x,y,-.026,w+.071,h+.086,.095,dark,M.oak)
  f.block(x,y+.015,.015,w+.028,h+.025,.053,gold?cherry:0x85532b,M.bead)
  art.plate('Old market '+name,451,77,(c,W,h)=>{
   rect(c,0,0,W,h,paper)
   for(let j=0;j<65;j++)rect(c,0,j*j%77,W,1,j%5?'#4d321617':'#ffecc61d')
   ink(c,name,W/2,28,41,index?343:437,text,'bold 40px Georgia')
   ink(c,title,W/2,60,18,index?345:411,text,'bold 16px Georgia')
   for(let i=0;i<2;i++){
    if(index)ink(c,String(index+2*i),26+399*i,35,23,37,text,'bold 29px Georgia')
    c.strokeStyle=text;c.lineWidth=1
    c.strokeRect(4+i*3,4+i*3,W-8-i*6,h-8-i*6)
   }
  })(f,x,y,.045,w,h)
 }
 for(const s of [1,-1]){
  // At the east end, south is to the right.
  const f=K.B.frame(0,-C-10.918*s,s,0)
  if(s>0){
   board(f,4.921,2.413,4.789,.799,'CARROLL & LILEY','BEEF     POULTRY     LAMB',26,true)
   board(f,-4.24,9.89,5.635,.89,'BARTLETT VARNEY & CO.','FRUITS AND PRODUCE',0)
   board(f,4.159,9.053,3.956,.921,'E. N. WEST CO.','WHOLESALE',0,true)
   board(f,3.948,7.672,5.471,1.121,'P. TAVILLA CO.','FRESH  •  FRUITS  •  VEGETABLES',0)
   board(f,-.191,6.535,5.457,.856,'LEVY POULTRY CO.','BOSTON, MASS.',0)
   board(f,-5.408,7.804,3.683,.673,'CURLEY BROS.','QUINCY MARKET',0,true)
  }else{
   board(f,-4.65,2.33,4.693,.852,'KANSKY & SON','PRIME    •    WESTERN BEEF',21)
   board(f,4.187,9.94,5.276,1.015,'BIGELOW & CO.','FRESH FISH',7,true)
   board(f,-2.866,8.71,6.909,.983,'HORTON CO.','WHOLESALE   FRESH   MEATS')
   board(f,.044,6.746,5.882,.948,'QUINCY MARKET','ESTABLISHED   1 8 2 6',0,true)
  }
  for(const x of [-5.081,5.081]){
   f.block(x,0,-.202,6.184,4.434,.318,brick,M.brick)
   f.block(x,0,.041,6.132,.129,.092,cherry,M.oak)
  }
  f.block(0,3.732,0,4.082,.658,.162,ivory)
  f.block(0,H,-.125,16.02,9.912,.245,brick,M.brick)
  for(const x of [-2.113,2.113]){
   f.block(x,4.61,.073,.145,6.869,.224,0x6b4432,M.oak)
   f.block(x,10.551,.177,.261,.465,.317,tan)
   f.beam([x,10.787,.117],[x,12.425,1.962],.138,cherry,4)
  }
  f.block(0,11.501,.053,16.273,.178,.227,0x4e3027,M.oak)
  // Upper relief arch with timber grille, brick band and granite imposts.
  for(let j=0;j<21;j++){
   const a=j*PI/21,b=(j+1)*PI/21
   const p=(t,r)=>f.p(2.14*r*cos(t),7.091+1.631*r*sin(t),.061)
   K.B.poly([p(a,1),p(a,1.114),p(b,1.114),p(b,1)],j%2?0x84482e:0x65341e)
  }
  for(const u of [-1,1]){
   for(let j=0;j<12;j++)f.block(3.685*u,11.753+j*.154,.095,1.324,.083,.101,slate)
  }
 }
}

function walls(K){
 const {B,f,art}=K
 for(const s of [-1,1]){
  const W=B.frame(s*7.892,-C,0,s)
  for(const [h,b]of [[0,.09],[3.035,3.347],[11.811,2.789]])
   W.block(0,h,-.044,22.263,b,.213,brick,M.brick)
  W.block(0,11.985,.088,21.976,.151,.283,cherry,M.oak)
  let old=-11.131
  for(const x of [-8.402,-4.313,0,4.313,8.402]){
   const r=x===0?1.492:1.094,y=x===0?10.243:10.129
   W.block((x-r+old)/2,.071,-.062,x-r-old,12.016,.225,brick,M.brick)
   W.block(x,2.984,.11,2*r+.351,.301,.421,0xbaa791,M.granite)
   W.block(x,3.281,.141,2*r+.313,.065,.453,0x887d72)
   W.block(x,6.276,.016,2*r+.493,.115,.956,0xc3b293,M.granite)
   W.block(x,6.398,-.142,2*r+.146,.084,.585,0x743e1e,M.oak)
   if(!x){
    W.block(x,2.649,.015,1.55,.302,.063,green)
    type(art,s>0?'SOUTH MARKET':'NORTH MARKET','#f7dcaa','bold 31px Georgia')(W,x,2.68,.052,1.361,.228)
    redExit(W,art,0,3.313,.216)
   }
   for(const j of [-1,1]){
    W.block(x+j*(r+.079),.013,-.107,.193,3.024,.652,tan,M.granite)
    W.block(x+j*(r+.028),6.411,-.186,.142,y-6.413,.626,brick,M.brick)
   }
   for(let i=0;i<16;i++){
    const a=i*PI/16,b=a+PI/16
    const P=(t,R,u)=>W.p(x+R*cos(t),y+R*sin(t),u)
    B.poly([P(a,r-.034,.014),P(b,r-.034,.014),P(b,r-.034,-.6),P(a,r-.034,-.6)],0x87583b)
    B.poly([P(a,r-.042,.065),P(b,r-.042,.065),P(b,r+.247,.065),P(a,r+.247,.065)],i%2?0x843821:brick)
    B.poly([P(a,r,.048),P(b,r,.048),W.p(x+r*cos(b),11.877,.048),W.p(x+r*cos(a),11.877,.048)],brick,M.brick)
   }
   old=x+r
  }
  W.block((11.131+old)/2,.121,-.061,11.131-old,11.883,.228,brick,M.brick)
  for(let i=-1;i<=1;i++)K.lamp(s*7.418,8.452,C+i*7.837,3.367)
 }
 for(let i=0;i<24;i++){
  const a=i*PI/12,b=a+PI/12-.002
  function p(t,r){return f.p(sin(t)*r,.014,-C-r*cos(t))}
  for(let j=0;j<4;j++){
   const r=[.092,.536,1.767,1.887,2.057]
   B.poly([p(a,r[j]),p(b,r[j]),p(b,r[j+1]-.008),p(a,r[j+1]-.008)],
    j===2?0x4c4342:j===3?0xcac1b3:i%2?0x8f8780:0x918e89,M.granite)
  }
  if(i%2===1){
   const r=(a+b)*.5
   B.frame(sin(r)*1.496,-C-cos(r)*1.496,cos(r),sin(r)).block(0,.012,0,.179,.006,.191,0x554d49,M.granite)
  }
 }
 f.lathe(0,-C,[[.097,.013],[0,.013]],grey,12)
 f.lathe(0,-C,[[2.077,.008],[0,.008]],slate,52)
}


function balcony(K){
 const {B,f,art}=K
 const ring=(a,y,r=0)=>f.p((rx+r)*sin(a),y,-C-(rd+r)*cos(a))
 const outside=(a,y)=>{
  const x=sin(a),d=cos(a),k=min(7.934/abs(x),7.331/abs(d))
  return f.p(x*k,y,-C-d*k)
 }
 const dedications=['THIS BUILDING HAS SERVED THE PEOPLE OF BOSTON','AS THE CENTRAL MARKET OF THE CITY SINCE ITS DEDICATION IN AUGUST, 1826   ✦']
 const lettering=dedications.map(line=>art.plate(line,1937,69,(c,w,h)=>{
  const gold=c.createLinearGradient(0,0,0,h)
  gold.addColorStop(0,'#bf8d3c');gold.addColorStop(.48,'#fff0a8');gold.addColorStop(1,'#b79043')
  ink(c,line,w/2+2,39,64,w-49,'#9e825c','bold 63px Georgia')
  ink(c,line,w/2,36,64,w-49,gold,'bold 63px Georgia')
 }))
 for(let j=0;j<80;j++){
  const a=-PI*.4+tau*j/80,b=a+tau/80
  const band=(h,Y,r=0,R=r)=>[ring(a,h,r),ring(b,h,r),ring(b,Y,R),ring(a,Y,R)]
  const span=(y,h)=>[ring(a,y),ring(b,y),outside(b,h),outside(a,h)]
  B.poly(span(H,H),0xb09776,M.oakZ)
  B.poly(span(3.589,3.776),0xf4ede1)
  // Paint the projecting moldings separately so each return casts a band.
  const belt=[
   [3.579,.017,ivory],[3.607,-.087,snow],[3.631,-.114,ivory],[3.665,-.114,snow],
   [3.679,-.046,tan],[3.709,-.012,snow],[3.967,-.012,0xe8dfca],[4.004,-.033,snow],
   [4.019,-.077,ivory],[4.042,-.072,tan],[4.071,-.015,ivory],[4.097,-.068,snow],
   [4.164,-.068,0xeae3d4],[4.339,-.034,ivory],[4.407,-.101,snow],[4.449,-.106,snow],
   [4.457,.03,cherry],[4.641,.043,steel],[4.677,.047,grey],[4.68,.129,iron],[H,.128,steel]
  ]
  for(let i=1;i<belt.length;i++){
   const [y,r]=belt[i-1],[Y,R,c]=belt[i]
   B.poly(band(y,Y,r,R),c)
  }
  const u=j%40,k=u>=16?1:0,l=k?u-16:u,w=k?24:16
  lettering[k].strip(band(3.701,3.971,-.023),(l-.001)/w,(l+1.001)/w)
  for(let k=0;k<3;k++){
   const t=a+tau*k/240
   const heavy=k===0&&j%4===0
   const p=ring(t,heavy?H-.146:4.637,.078)
   f.beam(p,ring(t,5.511,.078),heavy?.036:.012,heavy?grey:steel,5)
  }
  if(j%4===0){
   const [x,,z]=ring(a,0,-.025)
   f.block(x,4.181,z,.085,.384,.081,iron,M.steel)
   const [l,,m]=ring(a,0,.615)
   f.lathe(l,m,[[.108,3.641],[.096,3.601],[.069,3.596],[0,3.592,0xffcc79,M.bulb]],0xa47138,9)
  }
  for(const [h,r,c]of [[5.493,.017,steel],[5.552,.041,cherry],[4.726,.018,grey]])
   f.beam(ring(a,h,.078),ring(b,h,.078),r,c,7)
 }
 const deck=(x,X,d,D)=>{
  const w=X-x,z=-(D+d)*.5
  f.block((x+X)*.5,3.776,z,w,.634,D-d,0xe8dfcc)
  f.block((x+X)*.5,H-.05,z,w,.05,D-d,0xb09776,M.oakZ)
 }
 const rail=(x,d,X,D)=>{
  const n=ceil(hypot(X-x,D-d)/.146)
  for(let i=0;i<=n;i++)
   f.block(x+(X-x)*i/n,H-.018,-d-(D-d)*i/n,.023,1.046,.024,steel,M.steel)
  for(const [off,r,c]of [[1.056,.037,cherry],[.999,.021,steel],[.092,.022,iron]])
   f.beam([x,H+off,-d],[X,H+off,-D],r,c,7)
 }
 for(let s of [1,-1]){
  const d=C+9.349*s,mid=C+s*7.331,end=C+s*11.042
  const piece=(l,r,a,b)=>deck(l,r,min(a,b),max(a,b))
  piece(-7.932,7.936,mid,d-.865*s)
  piece(-7.928,7.938,d+.865*s,end)
  piece(-7.929,-6.921,d-.865,d+.865)
  piece(-1.631,7.935,d-.865,d+.865)
  rail(-1.596,d-.859,-1.596,d+.859)
  for(const k of [-1,1])rail(-6.974,d+k*.879,-1.604,d+k*.879)
  flight(B.frame(0,-d,0,-1))
  for(const x of [-2.044,2.044]){
   const d=C+10.576*s
   f.block(x,.003,-d,.534,.105,.518,grey,M.granite)
   f.lathe(x,-d,[[.236,.078],[.227,.314],[.207,3.237],[.283,3.472],[.31,3.62]],ivory,16)
   f.block(x,3.618,-d,.673,.179,.656,snow)
  }
 }
}
function flight(f){
 // The two flights have open backs, steel stringers and an oak cap.
 const {d,run,rise}=climb,t=run/25,h=rise/25
 for(let i=0;i<25;i++){
  const a=-d-i*t,y=i*h
  f.block(0,y,a-.03,1.547,h,.061,slate)
  f.block(0,y+h-.043,a-t/2,1.548,.043,t+.024,grey,M.granite)
  f.block(0,y+h-.025,a+.006,1.552,.028,.026,0xd9c4ac,M.steel)
  for(const k of [-1,1]){
   f.block(k*.762,y+h-.138,a-t/2,.028,1.064,.028,steel)
  }
 }
 for(const s of [-1,1]){
  const x=s*.764
  for(const [y,r,c]of [[1.02,.041,cherry],[.96,.019,iron],[.166,.021,iron],[-.057,.127,iron]])
   f.beam([x,y+h,-d],[x,rise+y,-d-run],r,c,y>0?9:4)
  for(let i of [0,1]){
   const a=-d-i*run,p=i?rise:0
   f.block(x,p,a,.068,1.141,.072,iron,M.steel)
   f.beam([x,p+1.02+h*(1-i),a],[x,p+1.02+h*(1-i),a+(1-2*i)*.191],.043,cherry)
  }
 }
}


function ceiling(K){
 const {f,B}=K
 // The suspended inner dome is shallower than the copper roof above it.
 const L=32,az=tau/L
 const p=(a,t,h=0)=>f.p(7.672*sin(a)*cos(t),14.276+5.467*sin(t)+h,-C-10.552*cos(a)*cos(t))
 const profiles=[[0,.012],[.072,.019],[.107,.075],[.117,-.052],[.139,-.048],[.181,.033],[.207,0],
  [.492,0],[.713,0],[.929,0],[1.187,0],[1.213,-.081],[1.257,-.062],[1.266,.069],[1.281,.085]]
 const petal=K.art.plate('Medallion · market',104,104,(c,w,h)=>{
  rect(c,0,0,w,h,'#8d9287')
  const disc=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
  c.translate(52,52)
  disc(48,'#ada996');disc(40,'#776449')
  for(let i=0;i<8;i++){
   c.fillStyle=i%2?'#d8cba7':'#ece5cc'
   c.beginPath();c.ellipse(0,-23,8,14,0,0,tau);c.fill()
   c.rotate(PI*.25)
  }
  disc(12,'#dfc693')
 })
 const coffer=(a,l,h,square,idx)=>{
  const start=a+.073*az,end=a+.927*az
  const ring=(x,h0)=>{
   const H=h0-(l<.3?.234:0)
   return [p(start+az*x,l+x*(h-l),H),p(end-az*x,l+x*(h-l),H),
   p(end-az*x,h-x*(h-l),H),p(start+az*x,h-x*(h-l),H)]}
  let e=ring(0,-.081)
  for(const [x,H,c] of [[.023,-.143,0xddcba4],[.047,-.191,snow],[.081,-.123,0xbdaf8d],[.103,-.128,ivory],[.132,-.083,0xb7ab9b]]){
   const z=ring(x,H)
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    B.poly([e[j],e[k],z[k],z[j]],c)
   }
   e=z
  }
  if(square&&idx%4===0&&l<.3){
   B.poly(e,0x4e4a3d)
   const [x,y,z]=p(a+.5*az,l+.5*(h-l),-.409)
   f.lathe(x,z,[[.167,y],[.136,y-.303],[0,y-.315,0xcebb98]],dark,9)
  }else if(square)petal.face(e,0xeee7d8)
  else B.poly(e,0x92beda)
 }
 for(let i=0;i<L;i++){
  const a=i*az,b=a+az
  for(let j=1;j<profiles.length;j++){
   const [l,u]=profiles[j-1],[t,v]=profiles[j]
   B.poly([p(a,l,u),p(b,l,u),p(b,t,v),p(a,t,v)],j%4===2?0xf0ddb5:ivory)
  }
  const edge=t=>f.p(2.25*sin(t),19.46,-C-2.25*cos(t))
  B.poly([p(a,1.281,.085),p(b,1.281,.085),edge(b),edge(a)],tan)
  const outside=t=>{
   const k=min(7.996/abs(sin(t)),11.216/abs(cos(t)))
   return f.p(sin(t)*k,14.287,-C-cos(t)*k)
  }
  B.poly([p(a,0,.012),p(b,0,.012),outside(b),outside(a)],0x31241c,M.oakZ)
  for(const t of [.211,.495,.928,1.194])B.poly([p(a,t,-.117),p(b,t,-.117),p(b,t+.016,-.117),p(a,t+.016,-.117)],tan)
  coffer(a,.235,.489,true,i);coffer(a,.523,.914,false,i);coffer(a,.948,1.188,true,i)
 }
 // Lantern is high enough for the clerestory to be visible through the oculus.
 f.lathe(0,-C,[[2.251,19.471],[2.244,19.646],[2.137,19.71],[2.038,19.785],[1.797,19.815],
  [1.72,19.834,tan],[1.645,19.891],[1.604,23.744],[2.371,23.843]],snow,36)
 f.lathe(0,-C,[[2.494,24.853],[.942,24.627],[.782,24.193,tan],[.497,24.171],[.317,23.998],[0,23.95]],ivory,20)
 for(const u of [-1,1]){
  f.block(u*7.818,14.249,-C,.654,.17,22.165,0x4e3024)
  f.block(0,14.264,-C+u*10.969,16.222,.169,1.574,0x563727)
 }
 // Sixteen festoon runs across the opening, with a small sag and bright tips.
 for(let k=0;k<2;k++){
  for(let i=-4;i<=4;i++){
   for(const s of [-1,1]){
    const w=i*.459
    const cord=t=>{
     const x=s*(k?5.066:3.537)*t,y=18.648-10.36*t-3.381*t*(1-t),z=w*(.69+t*.45)
     return k?[z,y,x-C]:[x,y,z-C]
    }
    for(let j=0;j<12;j++)f.beam(cord(j/12),cord((j+1)/12),.009,tan,3)
    for(let j=0;j<25;j++){
     const [x,y,z]=cord(.03+.97*j/24)
     const r=j===24?.051:.027
     const bulb=j%2===0?0xfff5d5:0xffd685
     B.poly([[x-r,y,z],[x,y+r*1.6,z],[x+r,y,z],[x,y-r*1.6,z]],bulb,M.bulb)
     B.poly([[x,y-r,z],[x,y,z-r],[x,y+r,z],[x,y,z+r]],bulb,M.bulb)
    }
   }
  }
 }
 K.lamp(0,18.087,C,2.391)
}


function table(f,x,z,w,bench=false){
 const h=bench?.453:.771,d=bench?.371:.786
 f.block(x,h-.133,z,w,.101,d-.045,0xb47b40,M.oak)
 f.block(x,h-.044,z,w+.016,.044,d,honey,M.oak)
 for(const s of [-1,1])f.block(x+s*(w/2-.168),.004,z,.093,h-.092,d*.802,0xc38848,M.bead)
}
function picnic(K,x,d,w,turn,up=false,n=0){
 const {B}=K
 const frame=(u=0,v=0,orient=0)=>{
  const [X,Y,Z]=f.p(u,0,v)
  return B.frame(X,Z,cos(turn+orient),sin(turn+orient),Y)
 }
 const f=B.frame(x,-d,cos(turn),sin(turn),up?H:.009)
 table(f,0,0,w)
 if(!up)K.shadow(x,d,turn?1.816:w,turn?w:1.875,.499,.282)
 for(const s of [-1,1]){
  const j=up?max(1,Math.floor(w/.896)):max(1,Math.floor(w/.755))
  if(!up)table(f,0,s*.694,w-.043,true)
  for(let i=0;i<j;i++){
   const u=(i-(j-1)*.5)*w/j,seed=i+13*s+n*87
   if(up)woodChair(frame(u,s*.637,s>0?0:PI),0,0,false,0xcd9a54)
   const freeSeat=n===9&&i===1
   if(!freeSeat&&(seed+72)%4===1){
    const b=frame(u,s*.642)
    passenger(B,b,0,.478,0,seed+872,{turn:s>0?.057:PI-.191,gaze:sin(seed)*.424,lean:.036,pose:seed%5?'cup':'phone',size:.959,indoor:true})
   }
   if(!freeSeat&&seed%3===1){
    const z=.196*s
    f.block(u,.773,z,.316,.012,.226,0x792120,M.enamel)
    f.block(u,.787,z,.271,.008,.163,0xfaf3df)
    f.lathe(u,z,[[.055,.793],[.079,.869],[.069,.874],[0,.875,seed%5?0xcc763b:0xd4bb9c]],0xf6f1e6,10)
    f.lathe(u+.211,z,[[.038,.773],[.051,.908],[.055,.913,ivory],[0,.927,ivory]],seed%2?0xad2726:0xf1eee6,9)
   }
  }
 }
}
function seating(K){
 let n=0
 for(const x of [-3.952,4.331]){
  for(const d of [76.487,78.893,85.203,87.677]){
   if(d<77&&x<0)continue
   picnic(K,x,d,x<0?4.179:4.323,0,false,++n)
  }
 }
 picnic(K,4.612,72.721,4.658,0,false,++n)
 picnic(K,4.602,91.289,4.503,0,false,++n)
 for(const s of [-1,1]){
  for(const x of [-6.866,6.749])picnic(K,x,C+5.039*s,x<0?2.764:3.213,PI/2,true,x>0&&s<0?9:++n)
  picnic(K,3.983,C+s*9.289,2.119,0,true,++n)
  picnic(K,-4.052,C+s*6.315,1.961,0,true,++n)
 }
 const booth=K.B.frame(-4.616,-75.846,-1,0)
 booth.block(0,0,0,3.7,1.017,.814,0xfbede5,M.tile)
 booth.block(0,1.01,0,3.788,.043,.858,0x92352b)
 booth.block(0,1.038,-.211,3.656,.212,.355,snow)
 for(let j=0;j<12;j++){
  const c=[0xc21c23,0xff9f4b,0x864067,0x416c6b][j%4]
  const u=(j-5.5)*.281
  booth.block(u,1.216,-.229,.216,.319,.039,c)
  booth.block(u,1.28,-.205,.138,.178,.023,ivory)
  booth.block(u,1.051,.156,.204,.103,.294,c)
  booth.block(u,1.144,.165,.184,.015,.264,snow)
 }
 const f=K.B.frame(-7.712,-75.836,0,-1)
 f.block(0,.569,-.014,1.611,1.961,.161,0xba1731)
 type(K.art,'lovepop','#ffffff','bold 42px Georgia')(f,0,1.34,.072,1.322,.373)
 type(K.art,'♥','#ffeded','bold',173,132)(f,0,1.73,.072,.742,.556)
}
function lights(K){
 for(const x of [-4.317,4.317]){
  for(let i=-3;i<=3;i++){
   const d=C+i*2.414,y=2.577
   K.f.lathe(x,-d,[[.02,3.841],[.025,y+.351],[.067,y+.318],[.092,y+.243],
    [.114,y+.22],[.198,y+.116],[.246,y+.019],[.245,y],[.211,y],[0,y-.005,0xffedc4,M.bulb]],snow,12)
   K.lamp(x,y-.101,d,.97)
  }
 }
 K.lamp(0,3.64,C-3.881,2.112)
 K.lamp(0,3.64,C+3.881,2.112)
}
export function rotunda(K){
 walls(K)
 balcony(K)
 ceiling(K)
 lights(K)
 history(K)
 seating(K)
}
