import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink as text,rect} from '../../panels.js'
import {H,sides,red,steel,cream,brass,graphite,ink} from './room.js'
const {sin,cos,PI,max,abs}=Math
const yellow='#e3bd68',paper='#f6ebca',navy='#133d4a',slate='#305461'

export function localSigns(sign,id){
 sign.lift=sign.plate('lift',217,48,(c,w,h)=>{
  rect(c,0,0,w,h,'#162328')
  text(c,'ELEVATOR',108,26,35,201,paper,'900')
 })
 sign.local=sign.plate('town',296,90,(c,w,h)=>{
  rect(c,0,0,w,h,paper)
  const local={alfcl:'ALEWIFE BROOK',davis:'SOMERVILLE',portr:'PORTER SQUARE',
   harsq:'CAMBRIDGE',knncl:'KENDALL SQUARE',brdwy:'SOUTH BOSTON'}[id]
  rect(c,4,4,w-8,h-8,navy)
  if(id==='alfcl'){
   // School of river herring, after the brook that gave the stop its name.
   for(let i=0;i<5;i++){
    const x=40+54*i,y=26+9*sin(i*1.7)
    c.beginPath();c.ellipse(x,y,16,6,-.14,0,2*PI);c.fillStyle=i%2?yellow:paper;c.fill()
    c.beginPath();c.moveTo(x-11,y);c.lineTo(x-25,y-5);c.lineTo(x-23,y+9)
    c.closePath();c.fill();rect(c,x+8,y-3,3,3,navy)
   }
  }else{
   for(let i=0;i<35;i++)rect(c,8+8*i,44,7,-8-23*abs(sin(i*.933))*abs(cos(i*.38)),i%2?yellow:paper)
   rect(c,8,46,w-16,2,yellow)
  }
  text(c,local||'BOSTON',148,67,21,w-30,paper,'bold 21px Georgia, serif')
 })
 if(id==='davis'){
  sign.history=sign.plate('davis',236,118,(c,w,h)=>{
   rect(c,0,0,w,h,navy)
   text(c,'DAVIS SQUARE',118,22,22,214,paper,'bold 22px Georgia, serif')
   for(let j=0;j<20;j++)rect(c,6+11*j,68,10,-5-22*abs(cos(j*1.59)),j%2?paper:yellow)
   rect(c,6,71,w-12,2,paper)
   text(c,'THE RED LINE ARRIVES',118,84,13,215,paper)
   text(c,'1984',118,105,21,196,yellow)
  })
  sign.poem=sign.plate('verse',402,39,(c,w,h)=>{
   rect(c,0,0,w,h,'#915d45')
   text(c,'Under the square, the rails remember rain.',201,21,18,383,paper,'italic 18px Georgia, serif')
  })
 }
 if(id==='brdwy')sign.tool=i=>sign.plate('tool'+(i%3),68,68,(c,w,h)=>{
  rect(c,0,0,w,h,'#a87f5a');rect(c,3,3,w-6,h-6,paper)
  c.translate(w/2,h/2);c.rotate(-.341)
  if(i%3===0){
   rect(c,-4,-15,8,39,slate);rect(c,-18,-21,36,12,navy)
  }else if(i%3===1){
   rect(c,-4,-25,8,32,navy);rect(c,-13,2,26,19,slate)
   for(let j=0;j<5;j++)rect(c,-12+j*5,18,4,8,navy)
  }else{
   rect(c,-21,-17,9,39,navy);rect(c,-13,13,34,9,navy)
   for(let j=0;j<6;j++)rect(c,-19,-15+5*j,7-j%2*3,2,paper)
  }
 })
}

function davis(k,sign){
 const {face,to,from,B}=k
 const g=face(0,from+.223,1)
 g.block(0,1.134,0,10.839,2.021,.079,0x693b31,2)
 // Folded planes in relief across a brick field. Distinct pattern and
 // palette from the actual Arts on the Line work.
 const tones=[0x2a8394,0xf6cb4b,0xc84234,0x8bc1b3,0xf6e7ad]
 for(let j=0;j<16;j++){
  const x=-5.227+j*.657,y=2.08+.351*sin(.829*j)
  const r=j%3===1?.362:.286
  const p=(a,h,d)=>g.p(x+a,y+h,d)
  const a=p(-r,0,.104),b=p(0,.515,.209),c=p(r,0,.104),d=p(0,-.505,.18)
  B.poly([a,b,c],tones[j%5],0,null,1.424)
  B.poly([a,c,d],tones[(j+2)%5])
 }
 const f=face(17.34,to-1.366),p=f.p
 sign.poem.face([p(-2.323,H+.007,.23),p(2.323,H+.007,.23),p(2.323,H+.007,-.23),p(-2.323,H+.007,-.23)])
 if(k.dir<0)return
 const deck=face(0,to)
 deck.block(0,5.512,0,21.24,.626,4.136,0x82604c,2)
 for(const s of sides){
  const f=face(0,to+s*2.021,s)
  f.block(0,5.448,0,21.214,.092,.119,steel,6)
  f.block(0,6.354,0,21.211,.061,.128,steel,6)
  for(let i=-10;i<=10;i++)f.block(i,6.071,0,.062,.328,.071,graphite)
  for(let i=-3;i<=3;i++)sign.glass(f,i*2.924,5.585,.081,2.766,.451)
 }
}
function capsule(k){
 const g=k.face(16.875,k.to-.195)
 g.block(0,1.589,0,4.771,1.366,.178,graphite,6)
 for(let j=0;j<7;j++)for(let m=0;m<2;m++){
  const x=(j-3)*.659,y=1.649+m*.628
  g.block(x,y,.111,.594,.564,.104,m?0xa2a7a9:0x747c7f,6)
  g.panel(x,y+.256,.175,.283,.104,brass,6)
  for(const a of sides)g.panel(x+a*.241,y+.052,.176,.026,.032,ink)
 }
}
function chimes(k,group){
 // Suspended over the centre strip, outside both dynamic train envelopes.
 // Use separate local geometry for strikers. Unlike the static alignment,
 // a pendulum needs a model matrix and a real pivot at the top.
 const {B,face,from}=k,n=18
 const parts=batch(T,new T.MeshPhongMaterial({vertexColors:true,shininess:35,side:T.DoubleSide}))
 const rod=parts.frame(0,0)
 rod.lathe(0,0,[[.019,0],[.019,-1.137],[.087,-1.19],[.084,-1.363],
  [.044,-1.409],[0,-1.411]],0xc49650,8)
 const template=parts.mesh('Chime striker')
 const strikers=new T.InstancedMesh(template.geometry,template.material,n)
 strikers.name='Kendall · swinging hammers'
 const axes=[],axis=new T.Vector3(),turn=new T.Quaternion(),size=new T.Vector3(1,1,1)
 const model=new T.Matrix4()
 for(let i=0;i<=n;i++){
  const d=(i-n*.5)*1.102,f=face(d,from)
  const y=1.384+.503*cos(i*.573),neck=4.275+.077*sin(i*1.282)
  f.block(0,neck,0,.046,5.657-neck,.051,steel,6)
  f.lathe(0,0,[[.103,y],[.13,y+.037],[.124,y+.117],[.124,neck-.151],
   [.142,neck-.137,brass],[.136,neck-.072,brass],[.108,neck],[.013,neck]],
   i%4===0?0xdab974:0xc5cbc6,9,7)
  if(i===n)break
  f.block(.551,4.679,0,1.136,.137,.146,graphite)
  f.block(.551,4.512,0,.126,.221,.104,brass)
  const p=face(d+.551,from)
  const start=new T.Vector3(...p.p(0,4.546,0))
  const end=new T.Vector3(...p.p(0,4.546,1))
  axes.push([start,end.sub(start)])
 }
 let phase=0
 function swing(south,north,dt){
  phase+=dt
  const hit=a=>a.eta===0?max(0,1-a.t/9):max(0,1-a.eta/11)
  const energy=.076+.264*max(hit(south),hit(north))
  for(let i=0;i<n;i++){
   const [p,normal]=axes[i]
   turn.setFromAxisAngle(axis.copy(normal),energy*sin(phase*3.489-i*.739))
   strikers.setMatrixAt(i,model.compose(p,turn,size))
  }
  strikers.instanceMatrix.needsUpdate=true
 }
 swing({eta:60},{eta:60},0)
 strikers.computeBoundingSphere()
 strikers.boundingSphere.radius+=.496
 group.add(strikers)
 return swing
}
function canopy(k,boards){
 // Paired ripples of hanging light, with a daylight-blue skylight above.
 for(const s of sides){
  const f=k.face(s*18,k.to)
  f.block(0,5.918,0,13.2,.104,3.2,0x659aa4,32)
  for(let j=-5;j<=5;j++)f.block(j*1.216,5.817,0,.09,.147,3.453,graphite,6)
  for(const side of sides){
   const g=k.face(s*18,k.to+side*1.153,side)
   g.block(0,5.268,0,12.916,.143,.153,graphite,6)
   for(let j=-2;j<=2;j++)g.block(j*3.053,5.398,0,.052,.557,.047,steel)
   for(let i=0;i<32;i++){
    const x=(i-15.5)*.396,drop=.636+.288*cos(.415*i)+.21*sin(.703*i)
    g.block(x,5.302-drop,0,.199,drop,.094,0x914842,6)
    boards.fin(g,x,5.321-drop,.055,.174,drop-.057,i)
   }
  }
 }
}
export function special(k,sign,group,boards){
 if(k.id==='alfcl'&&k.dir===1)canopy(k,boards)
 if(k.id==='davis')davis(k,sign)
 if(k.id==='andrw')capsule(k)
 if(k.id==='knncl'&&k.dir===1)return chimes(k,group)
}
