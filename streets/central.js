// Hardware and masonry at Central, running SE along Massachusetts Avenue.
// Stairs use real below-grade treads. The city pavement and grass under
// the street are both cut from the same rectangular well in headhouses.
import * as T from 'three'
import {batch,nightGlass} from '../architectural.js'
import {site,bench,areaDetail} from '../publicWorks.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {tDisc} from '../parks.js'
import {pavers} from '../pavers.js'
import {passenger} from '../passengers.js'
import {mass,stairs,lifts,shelters,escalators} from './headhouses.js'
import {upEscalator,commuters} from './escalator.js'

const {PI,sin,cos,ceil,hypot}=Math
const iron=0xc6cabe,pewter=0x657676,patina=0x537c75,copper=0x3f5c53,glass=0x7fadb4
const pink=0xba9480,rim=0xccaa96,steel=0x394144,black=0x1a2025,sides=[-1,1]
const red='#c62435',white='#f7f5eb',dark='#191d1d'
function board({S,B,art},x,z,sign,w,modern){
 const [u,v]=modern?[0,-sign]:[-Math.sign(z),0]
 const f=S.ground(x,z,u,v),south=z>0
 const W=modern?2*w-.073:1.339,base=modern?2.11:1.515
 const name=art.plate('Central '+south,496,126,c=>{
  rect(c,0,0,496,61,red)
  ink(c,'CENTRAL',248,33,53,367)
  rect(c,0,61,496,65,white)
  ink(c,south?'INBOUND':'OUTBOUND',107,95,37,191,dark)
  ink(c,south?'TO ASHMONT & BRAINTREE':'TO ALEWIFE',351,82,24,274,dark)
  ink(c,south?'VIA PARK & DOWNTOWN CROSSING':'VIA HARVARD & PORTER',351,108,17,277,dark)
 })
 for(const s of sides){
  const a=s*W*.51
  f.block(a,.316,0,.068,base+.134,.099,iron)
  f.block(a,base-.079,0,.077,.115,.127,pewter)
  if(modern)f.beam([a,base+.44,0],[s*.234,base+.638,0],.015,iron)
  name(S.ground(x,z,u*s,v*s),0,base,.085,W,.438)
 }
 f.block(0,base-.027,0,W+.153,.491,.161,steel)
 f.block(0,base-.042,0,W+.174,.03,.188,iron)
 f.block(0,base+.456,0,W+.174,.03,.188,iron)
 for(const [a,r] of [[0,.217],[-.307,.096],[.307,.096]]){
  const q=(k,R)=>f.p(a+R*cos(k*PI/10),base+.478+r+R*sin(k*PI/10),.013)
  for(let j=0;j<20;j++)B.poly([q(j,r),q(j+1,r),q(j+1,r-.019),q(j,r-.019)],pewter)
 }
 f.lathe(0,0,[[.031,base+.486],[.028,base+.607],[.05,base+.615],[.037,base+.686,0xbd2624,16],[.002,base+.698]],steel,8)
}
function railings(B,f,d,w,open){
 // Wrought loops under the top rail and a curved return on the closed end.
 const {beam,block,p}=f,n=ceil(2*d/.158),l=-d+(open===1?.33:.173),r=d-(open===-1?.33:.173)
 for(const s of sides){
  const a=w*s
  block(0,-.097,a,d*2,.391,.248,pink,4)
  const count=ceil(d*2/1.354)
  for(let j=0;j<count;j++)block(-d+(j+.5)*2*d/count,.298,a,2*d/count-.009,.066,.277,j%2?rim:0xbfa190,4)
  for(let j=0;j<=n;j++){
   const x=l+(r-l)*j/n
   block(x,.359,a,.018,.824,.039,iron)
   if(j%4===0)block(x,.318,a,.041,.841,.072,iron)
   if(j%3===1){
    for(let k=0;k<10;k++){
     const q=(i,h)=>p(x+h*cos(i*PI/5),.927+h*sin(i*PI/5),a)
     B.poly([q(k,.077),q(k+1,.077),q(k+1,.062),q(k,.062)],iron)
    }
   }
  }
  for(const y of [.418,.837,1.012,1.138])block((l+r)*.5,y,a,r-l,.022,.058,iron)
  beam([l,1.198,a],[r,1.198,a],.054,copper,9)
  for(const e of sides){
   if(!open||e===open){
    const q=t=>[e*(d-.173+.158*sin(t)),1.04+.158*cos(t),a]
    for(let i=0;i<5;i++)beam(q(i*PI/10),q((i+1)*PI/10),.053,copper,7)
    beam(q(PI/2),[e*(d-.015),.327,a],.053,copper,8)
   }else{
    const q=(t,y)=>[e*(d-.33+.33*sin(t)),y,s*(w-.33+.33*cos(t))]
    for(let i=0;i<6;i++){
     const t=PI*i/12
     for(const y of [1.198,.418,1.012])beam(q(t,y),q(t+PI/12,y),y===1.198?.054:.016,y===1.198?copper:iron,6)
     if(i%2===1)beam(q(t,.339),q(t,1.186),.017,iron,5)
    }
   }
  }
 }
 if(open){
  const x=-open*d
  block(x,-.075,0,.242,.382,w*2,pink,4);block(x,.298,0,.272,.066,w*2,rim,4)
  for(const y of [1.198,.418,1.012])beam([x,y,-w+.334],[x,y,w-.334],y===1.198?.054:.018,y===1.198?copper:iron,8)
  for(let i=-4;i<=4;i++)block(x,.35,(w-.326)*i*.25,.046,.832,.026,iron)
 }
}
function subway(K,x,z,d,w,open,west){
 const {S,B,scene}=K,f=S.ground(x,z)
 const steps=open?(west?19:11):17,h=steps*.167
 const stone=0xa99e8d
 f.block(0,-h-.143,0,d*2,.194,w*2,0x776d65,4,.716)
 for(const s of sides){
  f.block(0,-h,s*w,d*2,h+.012,.237,stone,5,.66)
  if(!open){
   f.block(0,-h+.281,s*(w-.12),2.51,1.791,.035,0xdfd6bb,5,.568)
   f.block(0,-h+1.737,s*(w-.129),2.67,.169,.049,0xa72f2c)
   f.block(0,-h+2.119,s*(w-.149),2.27,.058,.09,0xffeabd,16)
  }
  f.block(d*s,-h,0,.228,h+.021,2*w,stone,4)
  if(open&&open!==s)continue
  const a=d-.251
  // Truncated domes and contrasting nosing mark the landing.
  f.block(a*s,-.124,0,.455,.192,2*w,stone,4)
  f.block((a-.198)*s,.065,0,.043,.008,2*w-.192,0xe8b041)
  for(let j=1;j<=steps;j++){
   const t=a-.214-.305*(j-.5),y=.065-j*.167
   f.block(t*s,y-.204,0,.311,.204,2*w-.183,0xa68c7c,4,1-j*.683/steps)
   f.block((t-.111)*s,y,0,.058,.009,2*w-.194,0xead9bf,0,1-j*.758/steps)
  }
  for(const e of sides){
   const v=(w-.174)*e
   const at=t=>[s*(a-.135-t),1.004-t*.548,v]
   f.beam([s*(a+.087),1.004,v],at(0),.033,pewter,9)
   f.beam(at(0),at(.305*steps),.034,pewter,9)
   for(let j=0;j<steps;j+=4){
    const q=at(j*.305)
    f.beam(q,[q[0],q[1]-.061,v+e*.151],.018,pewter,5)
   }
   f.beam(at(.305*steps),[s*(a-.379-.305*steps),1.004-.167*steps,v],.033,pewter,7)
  }
  if(!open||!west&&x<40){
   board(K,x+s*(d-(open?1.75:1.557)),z,s,w,true)
   S.light(scene,x+s*(d-1.653),z,2.251,0xffebcb,.56)
  }
 }
 if(west)board(K,x,z+Math.sign(z)*w,open,w,false)
 railings(B,f,d,w,open)
}


// The inbound elevator was replaced, while the outbound elevator retains
// the old vented, hipped roof. Keep the two silhouettes different.
function elevator(K,x,z,modern){
 const {S,art,B,G,scene}=K,f=S.ground(x,z)
 const {block,beam,p}=f,frame=modern?black:pewter
 const lift=art.plate('T elevator '+modern,296,59,c=>{
  rect(c,0,0,296,59,white)
  rect(c,0,0,296,14,red)
  ink(c,'ELEVATOR',148,38,36,251,dark)
 })
 const arrow=art.plate('access',107,119,c=>{
  rect(c,0,0,107,119,'#104c88')
  ink(c,'↑ ↓',53,26,39,82)
  c.lineWidth=7;c.strokeStyle=white;c.beginPath();c.arc(44,86,21,.26,PI*1.38);c.stroke()
  c.beginPath();c.arc(46,53,6,0,2*PI);c.fillStyle=white;c.fill()
  c.beginPath();c.moveTo(46,63);c.lineTo(50,84);c.lineTo(71,84);c.lineTo(81,102);c.stroke()
 })
 block(0,-.118,0,3.36,.219,2.621,rim,4)
 block(0,3.077,0,3.303,.202,2.647,frame)
 block(0,2.985,0,2.879,.094,2.339,0xffeed7,16)
 for(const s of sides){
  const end=S.ground(x,z,0,-s)
  block(0,.073,1.243*s,3.384,modern?.194:.548,.198,modern?black:pink,4)
  block(0,.099,.907*s,.126,2.917,.092,steel)
  for(const a of [-.538,-.453,-.393,.107])block(a,.099,.926*s,.037,2.917,.038,steel)
  block(.863,.091,.941*s,.518,1.709,.183,pewter)
  // Shaft rails, silver jambs, dark reveals, translucent doors.
  for(let j=-1;j<=1;j++){
   block(j*1.58,.084,1.225*s,.102,3.084,.136,frame)
   beam([1.58*j,.253,1.298*s],[1.58*j,3.151,1.298*s],.018,pewter,7)
  }
  for(const y of [modern?.243:.632,2.428,2.988])block(0,y,1.267*s,3.291,.058,.084,frame)
  const face=y=>[p(-1.557,y,1.253*s),p(1.557,y,1.253*s)]
  G.poly([...face(modern?.225:.613),...face(3.114).reverse()],glass)
  for(const a of sides){
   end.block(a*.882,.075,1.492,.329,2.945,.159,steel)
   end.block(a*.33,.11,1.485,.633,2.179,.084,0x395053)
   end.block(a*.33,.116,1.551,.644,.227,.058,pewter)
   for(const y of [.346,2.161])end.block(a*.331,y,1.553,.67,.107,.052,pewter)
   for(const b of [.048,.633,.743])end.block(a*b,.108,1.564,.086,2.158,.046,pewter)
   end.block(a*1.14,.093,1.574,.187,2.929,.141,frame)
  }
  end.block(0,2.295,1.558,2.343,.728,.142,frame)
  lift(end,0,2.409,1.639,1.477,.303)
  arrow(end,.916,1.507,1.584,.219,.244)
  end.block(.906,.954,1.598,.124,.391,.078,0x878889)
  end.panel(.906,1.114,1.641,.052,.05,0xffd065,16)
  end.block(0,.083,1.627,1.855,.036,.266,pewter)
  if(modern){
   const side=S.ground(x,z,s)
   side.block(-.736,.264,1.302,1.294,2.729,.061,0x151b1e)
   tDisc(art)(side,-.736,1.515,1.344,1.081)
   side.block(-.736,1.332,1.342,1.292,.109,.023,0xb2232c)
   lift(side,-.736,.783,1.346,1.178,.248)
  }else{
   tDisc(art)(S.ground(x,z,s),0,1.245,1.345,.857)
  }
 }
 if(modern){
  block(0,3.224,0,3.616,.163,2.904,black)
  block(0,3.378,0,3.74,.059,2.989,0x313a3b)
  for(const [a,b] of [[-2,1.574],[-.9,1.581],[.28,1.572],[1.438,1.579],[1.919,-1.529]]){
   const post=S.ground(a+x,b+z)
   post.lathe(0,0,[[.172,-.069],[.166,.801],[.145,.871],[.098,.911],[0,.923]],0xc9afa0,12,4)
   S.post(a+x,b+z,.167)
  }
 }else{
  block(0,3.121,0,3.774,.195,3.129,0x354a45)
  block(0,3.296,0,3.858,.101,3.216,copper)
  for(const s of sides){
   for(const end of [false,true]){
    function at(a,v){
     const b=s*(end?1.907:1.59)*(1-v),l=a*(end?1.59*(1-v):1.907-1.59*v)
     return end?[b,3.396+.653*v,l]:[l,3.396+.653*v,b]
    }
    const q=(a,v)=>p(...at(a,v))
    B.poly(end?[q(-1,0),q(1,0),q(0,1)]:[q(-1,0),q(1,0),q(1,1),q(-1,1)],patina)
    for(let i=-4;i<=4;i++){
     const k=i/4
     const top=end?1-Math.abs(k):Math.min(1,(1-Math.abs(k))*1.199)
     if(top>.03)beam(at(k,0),at(k===0?0:k/(1-top*(end?1:.834)),top),.018,copper)
    }
    beam(at(-1,0),at(-1,1),.031,copper)
    beam(at(1,0),at(1,1),.031,copper)
   }
  }
  block(0,3.991,0,.973,.284,.713,steel)
  for(let j=0;j<4;j++)block(0,4.028+j*.059,0,1.024,.023,.755,patina)
  f.lathe(0,0,[[.649,4.227],[.638,4.309],[.128,4.496],[0,4.496]],copper,12)
 }
 S.light(scene,x,z,3.165,0xfff3d7,.738)
}


function shelter(K,id,x,z,u,length){
 const {S,B,G,scene}=K,f=S.ground(x,z,u),{block,beam,p}=f
 const d=length/2,w=1.508,n=id===86073?2:3
 const postColor=0x7eaaa3,end=0xa74431,molding=0xb2b5a9
 // Glass panes, including two different warm tints, and a silver
 // glazing bar on each joint. Separate panes take the tinted reflection.
 const pieces=n*8
 for(const s of sides){
  for(let i=0;i<=pieces;i++){
   const a=-d+i*length/pieces,b=a+length/pieces
   const glassColor=[0xffc550,0xda8071,0xa9ae9a,0x809bc8,0x5597c1,0x83b698,0xe5c259,0xe3c574][i%8]
   beam([a,3.143,0],[a,2.465,s*w],.031,molding,6)
   if(i<pieces)G.poly([p(a,2.471,s*w),p(b,2.471,s*w),p(b,3.143,0),p(a,3.143,0)],glassColor)
  }
  block(0,2.37,w*s,length+.041,.108,.109,0x9e998d)
  block(0,2.352,w*s,length,.022,.129,pewter)
  B.poly([p(d*s,2.511,-w+.163),p(d*s,2.511,w-.163),p(d*s,3.09,0)],end)
  for(let i=0;i<n;i++){
   const a=-d+i*length/n
   block(a+length/(2*n),2.305,.776*s,length/n-.827,.063,.066,0xf8edce,16)
  }
 }
 block(0,3.122,0,length+.094,.091,.117,iron)
 for(let i=0;i<=n;i++){
  const a=(d-.338)*(2*i/n-1)
  block(a,-.069,0,.548,.432,1.759,0xa09889,4)
  block(a,.352,0,.526,.057,1.703,0xb9afa2,4)
  block(a,.375,0,.147,2.681,.192,postColor)
  block(a,.391,0,.211,.071,.241,pewter)
  block(a,2.384,0,.119,.089,w*2,molding)
  for(const s of sides){
   beam([a,2.415,w*s],[a,3.142,0],.061,molding)
   beam([a,2.443,w*s*.66],[a,2.836,0],.026,pewter)
   beam([a,2.381,0],[a+s*.516,3.102,0],.029,pewter)
  }
  S.post(x+u*a,z,.416)
  if(i===n)continue
  const X=x+u*(-d+length/n*(i+.5))
  const seat=S.ground(X,z,u)
  bench(seat,0,0,2.497,0x985735,black)
  if(i%2===0)passenger(B,seat,i?.298:-.569,.542,.092,id+i,{turn:PI+.13,gaze:.242,pose:i?'cup':'phone',lean:.12,shorts:false})
  for(const shift of [-.842,0,.842])S.post(X+shift,z,.392)
  S.light(scene,X,z,2.313,0xffead3,.417)
 }
}
function markers(K){
 const {S,art}=K
 // Central's large two-faced disks are slightly angled into traffic.
 for(const [x,z,t] of [[56.471,9.995,-1.092],[75.711,9.542,-1.086],[16.055,-8.298,1.078]]){
  const f=S.ground(x,z),h=3.594
  f.lathe(0,0,[[.123,-.085],[.124,.238],[.083,.352],[.064,h]],black,10)
  for(const s of sides)tDisc(art)(S.ground(x,z,s*cos(t),s*sin(t)),0,h-.604,.051,1.208)
  S.post(x,z,.115)
 }
 // Bicycle hoops on the building side of the double entry.
 for(const [i,a] of [-5.96,-4.98,-3.9,-2.92,-2.08,-.6,.25,1.17,2.01,2.93,3.67,4.43,5.21,6.01].entries()){
  const X=56.16+a,Z=13.317+.032*a
  if(i===4)continue
  const f=S.ground(X,Z)
  for(const s of sides){
   f.block(0,.026,s*.317,.135,.042,.135,pewter)
   f.beam([0,.039,s*.317],[0,.609,s*.317],.024,0xa02c2e)
  }
  const q=k=>[0,.604+.317*sin(k*PI/10),.317*cos(k*PI/10)]
  for(let i=0;i<10;i++)f.beam(q(i),q(i+1),.024,0xa02c2e)
 }
}
// A GIS sidewalk is cut around even an open shelter. Bridge those
// unmapped gaps with brick paving, keeping the stair wells open.
function aprons(K,g){
 const p=pavers(K.group,g,{x:mass[0],z:mass[1],yaw:-mass[2]},'Central · sidewalk aprons')
 const pad=(a,b,l,r)=>p.rectangle(a,b,-r,-l,0xb06d57,2,.053)
 for(const [,x,z,,length] of shelters)pad(x-length*.5-.42,x+length*.5+.412,z-1.87,z+1.91)
 for(const [x,z] of lifts)pad(x-2.201,x+2.201,z-1.797,z+1.984)
 function well(x,z,d,w,X,Z){
  pad(x-d,x-X,z-w,z+w);pad(x+X,x+d,z-w,z+w)
  pad(x-X,x+X,z+Z,z+w);pad(x-X,x+X,z-w,z-Z)
 }
 for(const [,x,z,,d]of escalators)well(x,z,d+1.674,2.185,d-1.209,.982)
 for(const [x,z,d,w]of stairs)well(x,z,d+.43,w+.362,d-.09,w-.016)
 p.finish()
}
export function centralSquare(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,...mass),art=panelAtlas()
 const panes=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.48,depthWrite:false,forceSinglePass:true})
 nightGlass(panes)
 const G=batch(T,panes),group=new T.Group(),K={B,S,art,G,group,scene}
 aprons(K,g)
 for(const q of stairs)subway(K,...q)
 for(const q of lifts)elevator(K,...q)
 for(const q of shelters)shelter(K,...q)
 const belts=escalators.map(q=>upEscalator(K,...q))
 markers(K)
 group.add(B.mesh('Central · granite, iron, copper and steel'))
 const film=G.mesh('Central · glazing')
 film.castShadow=film.receiveShadow=false;group.add(film)
 art.finish(group,'Central · wayfinding')
 const [x,z]=S.world(55,0)
 areaDetail(scene,'Central Square station',x,z,292,group)
 let tick,time=0
 return (dt,a,b)=>{
  if(hypot(a-x,b-z)>172)return
  time+=dt
  for(const belt of belts)belt.move(time)
  tick??=commuters(K,g,belts)
  tick(dt,time,a,b)
 }
}
