// Wayfinding, precast sections and ventilated ceilings in the Central Artery.
import * as T from 'three'
import {batch} from './architectural.js'
import {ink,rect,panelAtlas} from './panels.js'
import {staticGeometry} from './staticBuffers.js'
import {halfRoad,forkCenter} from './artery.js'

const {min,max,abs}=Math
export const directions={
 n17:['17','Gov’t Center','North End'],
 n18:['18','Storrow Dr','N Station'],
 s17:['17','Gov’t Center','Haymarket'],
 s16B:['16B','Purchase St','South Station'],
 s16A:['16A','Mass Pike','Worcester']
}
const paint=0xd8d4c3,black=0x1c2225

function panel(c,w,h){
 rect(c,0,0,w,h,'#12211e')
 rect(c,3,4,w-6,h-8,'#f6faff',12)
 rect(c,9,10,w-18,h-20,'#05614c',6)
}
function interstate(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 c.beginPath();c.moveTo(-58,-43);c.quadraticCurveTo(-24,-32,0,-44)
 c.quadraticCurveTo(29,-32,58,-43);c.bezierCurveTo(74,28,25,58,0,59)
 c.bezierCurveTo(-25,58,-74,28,-58,-43)
 c.fillStyle='#1c428e';c.fill();c.strokeStyle='white';c.lineWidth=5;c.stroke();c.clip()
 rect(c,-66,-51,132,38,'#c13130');ink(c,'INTERSTATE',0,-25,15,109)
 ink(c,'93',0,20,61,93);c.restore()
}
function guides(art,id,surface){
 const north=id==='north'
 const cover=(id==='north'||id==='south')&&surface.plate('TH'+id,800,208,(c,w,h)=>{
  panel(c,w,h)
  interstate(c,104,91,.97)
  ink(c,north?'NORTH':'SOUTH',100,173,33,151)
  ink(c,'O’Neill Tunnel',457,64,81,w-256)
  ink(c,north?'Charlestown    •    Storrow Dr':'Downtown    •    South Station',453,144,51,w-256)
  ink(c,'↓',738,113,91,74)
 })
 const main=art.plate('M'+id,564,152,(c,w,h)=>{
  panel(c,w,h)
  interstate(c,82,78,.793)
  ink(c,north?'NORTH':'SOUTH',221,54,44,158)
  ink(c,north?'Concord NH':'Quincy',305,110,50,322)
  ink(c,'↓',493,85,70,65)
 })
 const ramp=(r,distance)=>art.plate('R'+r.id+distance,576,187,(c,w,h)=>{
  const [n,a,b]=directions[r.id]
  panel(c,w,h)
  ink(c,a,213,58,68,382)
  ink(c,b,213,131,47,371)
  rect(c,419,9,149,166,'#014534')
  ink(c,'EXIT '+n,491,39,40,129)
  if(!distance){
   rect(c,419,70,149,106,'#ffbf20')
   ink(c,'↗',496,119,90,97,'#1b1e23')
  }else ink(c,distance,488,121,47,121)
 })
 return {cover,main,ramp}
}

function portal(g,f,gate,art,sign){
 const w=gate.w,{side}=gate
 f.block(0,5.69,-6.93,w*2+1.92,1.25,14.33,0x97928b,5)
 f.block(0,6.84,-6.99,w*2+2.11,.35,14.43,0xc3c1bb,4)
 f.block(0,6.81,.281,w*2+2,.093,.185,0x575755)
 for(const a of [-1,1]){
  f.block(a*(w+.721),-.61,-6.91,.618,6.485,14.383,0x8d8784,5)
  f.block(a*(w+.702),.793,.32,.5,2.531,.11,0xf6bc26)
  for(let i=0;i<6;i++)f.block(a*(w+.702),.93+.4*i,.388,.5,.161,.03,black)
  f.block(a*(w+.699),3.689,.29,.404,1.5,.139,0x4e5050)
  for(let j=0;j<5;j++)f.block(a*(w+.699),3.75+.299*j,.364,.362,.076,.043,0x99948e)
  if(!gate.tube.main)for(let i=0;i<5;i++){
   const x=a*(w-.56-i*.477)
   f.block(x,5.84,.248,.282,.818,.083,0x6c6a65)
  }
 }
 f.block(0,-.414,-13.866,w*2+1.19,6.77,.18,0x121314)
 if(side===1){
  f.block(0,5.419,.543,8.95,2.268,.22,black)
  sign.cover(f,0,5.437,.67,8.88,2.219)
  for(const a of [-1,1]){
   f.beam([a*3.06,5.61,.897],[a*3.06,5.61,1.827],.068,0x737572)
   f.block(a*3.06,5.452,1.764,1.14,.145,.371,0x353739)
  }
 }else{
  const wrong=art.plate('wrong',256,84,(c,w,h)=>{
   rect(c,0,0,w,h,'#eeeeea',8);rect(c,4,4,w-8,h-8,'#b9221b',5)
   ink(c,'WRONG WAY',128,46,40,w-24)
  })
  for(const s of gate.tube.main?[0]:[-1,1])wrong(f,w*.583*s,5.947,.37,2.83,.88)
 }
}

function bore(t,g,art,material,scene,surface){
 const {length:L,track,exits,main,w}=t
 const shade=0x555458
 const guide=guides(art,t.id,surface)
 const signs=[]
 for(const r of exits){
  signs.push([r.fork-254,guide.ramp(r,'AHEAD'),4.03,5.33])
  signs.push([r.fork-84,guide.ramp(r,'ONLY'),8.29,5.116])
  signs.push([r.fork-9,guide.ramp(r,''),forkCenter,4.87])
  signs.push([r.fork-84,guide.main,-2.88,6.51])
 }
 if(!main)signs.push([104,guide.main,-2.8,6.51],[L-121,guide.main,0,6.51])
 if(main)signs.push([max(34,L-111),guide.ramp(t,''),0,4.51])
 const fire=art.plate('fire',136,194,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff');rect(c,6,7,w-12,h-14,'#bb2b21')
  for(const [str,y,h] of [['FIRE',40,36],['☎',97,75],['CALL BOX',160,24]])ink(c,str,68,y,h,113)
 })
 const sp=art.plate('mph'+!!main,136,170,(c,w,h)=>{
  rect(c,0,0,w,h,'#fafaf8',9);rect(c,5,5,w-10,h-10,'#171922',5);rect(c,11,11,w-22,h-22,'#fafaf7',4)
  ink(c,main?'RAMP':'SPEED',68,33,27,99,'#171922')
  ink(c,main?'MPH':'LIMIT',68,63,27,99,'#171922')
  ink(c,main?'30':'45',68,119,72,95,'#151622')
 })
 const fork=art.plate('nose',106,168,(c,W,H)=>{
  rect(c,0,0,W,H,'#f8b30d')
  for(let j=-1;j<=4;j++){
   c.beginPath()
   for(const [x,y] of [[0,0],[53,26],[106,0],[106,20],[53,46],[0,20]])c.lineTo(x,y+j*42)
   c.fillStyle='#201d1b';c.fill()
  }
 })
 function build(start,end,up=false){
  const B=batch(T,material)
  function frame(d){
   let {x,z,dx,dz}=track.sample(d,0,9)
   if(main&&d===0)({dx,dz}=t.nose)
   return B.frame(x,z,-dz,dx,up?g.height(x,z):t.level(d))
  }
  const cuts=[start,end,...exits.map(r=>r.fork).filter(d=>d>start&&d<end)].sort((a,b)=>a-b)
  const sample=[start]
  for(let i=1;i<cuts.length;i++){
   const d=cuts[i-1],count=Math.ceil((cuts[i]-d)/(up?2.6:4.67))
   for(let n=1;n<=count;n++)sample.push(n===count?cuts[i]:d+(cuts[i]-d)*n/count)
  }
  for(let i=0;i<sample.length-1;i++){
   const d=sample[i],D=sample[i+1]
   const a=frame(d),b=frame(D),low=up?.104:0
   const right=t.edge(d+.003),R=t.edge(D-.003)
   const face=(x,y,X,Y,color,k=0,u=x,U=X,v=y,V=Y)=>{
    B.poly([a.p(x,y,0),b.p(u,y,0),b.p(U,Y,0),a.p(X,Y,0)],color,k,[d,v,D,v,D,V,d,V])
   }
   // Keep lane UVs in the through lanes independent of the exit flare.
   face(-w-.13,low,w+.13,low,shade,main?7:6,-w-.13,w+.13,-w-.13,w+.13)
   if(right>w||R>w)face(w+.128,low,right+.17,low,shade,7,w+.128,R+.17,w+.128,w+.128)
   face(-w-.5,5.69,right+.5,5.69,0x767674,3,-w-.5,R+.5,-w,right)
   const j=Math.floor(d/4.64)
   for(const s of [-1,1]){
    const x=s===-1?-w:right,u=s===-1?-w:R
    const part=(l,y,r,Y,color,k=0)=>face(x+s*l,y,x+s*r,Y,color,k,u+s*l,u+s*r)
    part(-.554,low+.015,-.412,low+.015,s===-1?0xf3be2b:paint)
    part(0,low,.217,.57,0x84827b,3)
    part(.217,.57,.51,.57,0xbab5a6,3)
    part(.5,.57,.5,5.7,0xd1d1c9,2)
    part(.481,.684,.481,.739,0x443f36)
    part(.315,1.055,.315,1.138,0x807d77)
    part(.315,1.138,.495,1.138,0xaaa69a)
    part(.177,4.946,.495,4.946,0x353737)
    part(.177,4.946,.177,5.231,0x57524c)
    if(j%2===0)a.block(x+s*.336,.572,0,.067,.512,.063,0x7a7870)
    if(up||j%5===1)a.block(x-s*.017,.338,0,.055,.089,.218,s===-1?0xffbc19:0xfff7cd,5)
    const rail=(x,y,X,Y,col,k)=>face(x*s,y,X*s,Y,col,k)
    for(const q of main?[1.631]:[1.847,5.408]){
     rail(q-.225,5.374,q+.225,5.374,black,3)
     rail(q-.215,5.365,q-.215,5.679,0x595c5a,3)
     rail(q-.163,5.364,q+.163,5.364,0xabaeab,4)
    }
   }
   face(-.533,5.286,.533,5.286,0x383937,3)
   for(const s of [-1,1])face(s*.533,5.286,s*.533,5.687,0x595a58)
   if(right>w+1.16&&R>w+1.16&&j%2===1)face(7.225,low+.021,7.35,low+.021,paint)
   if(up)continue
   if(j%5===1)a.block(0,5.588,0,2*w+.14,.117,.204,0x595954)
   if(j%29===7&&d>12&&d<L-19&&right<w+.1){
    a.block(w+.392,1.242,0,.192,2.318,1.51,0x2c3032)
    a.block(w+.275,1.255,0,.091,2.241,1.292,0x19504b)
    a.block(w+.221,2.194,.31,.062,.049,.297,0xcccbc3)
    a.block(w+.073,3.753,0,.317,.163,.891,0x64fdb9,5)
    fire(a,w-.208,1.521,.93,.604,.864)
   }
   if(j%56===11&&d<L-12)sp(a,-w+.021,2.418,0,.82,1.063)
   if(!main&&j%34===10&&d<L-27&&!signs.some(v=>abs(v[0]-d)<13)){
    for(const lane of [-1.5,-.5,.5,1.5]){
     const x=lane*3.61
     a.block(x,4.622,0,1.119,.797,.163,0x171d1d)
     a.block(x,4.78,.093,.093,.531,.024,0x42fa96,5)
     for(const s of [-1,1])a.beam([x,4.782,.115],[x+s*.277,5.045,.115],.057,0x42f894,5)
    }
   }
  }
  if(!up){
   for(const [d,draw,x,width] of signs){
    if(d<start||d>=end)continue
    const f=frame(d)
    f.block(x,4.051,0,width+.078,1.244,.186,black)
    draw(f,x,4.073,.105,width,1.2)
   }
   for(const r of exits)if(r.fork>=start&&r.fork<end){
    const a=frame(r.fork)
    a.block(halfRoad,0,-.381,.587,5.688,.596,0x888479)
    fork(a,halfRoad,.08,.066,.588,1.205)
    for(let n=0;n<8;n++){
     const f=frame(r.fork-6.8+n*.84)
     f.block(halfRoad,.012,0,.412,.715,.727,0xd6a01d)
     f.block(halfRoad,.364,0,.426,.13,.739,0x282520)
    }
   }
   for(const d of main?[L+6]:[-6,L+6])if(d>=start&&d<end)frame(d).panel(0,-.1,0,2*w+1.1,6,0xffefdc,5)
  }
  const o=B.mesh(t.name+(up?' · entrance':' · road deck'))
  o.castShadow=o.receiveShadow=false
  staticGeometry(o.geometry);scene.add(o)
  if(!up)t.meshes.push(o)
 }
 for(let i=main?0:-9;i<L+9;i+=258)build(i,min(L+9,i+258))
 if(!main)build(0,14.1,true)
 build(L-14.1,L,true)
 return guide
}

export function buildArtery(scene,g,levels,mat,material){
 if(!g.artery?.north)return
 const B=batch(T,mat),surface=panelAtlas(1024)
 for(const m of [g.artery.north,g.artery.south]){
  const art=panelAtlas(2048,{brightness:1.09})
  for(const t of [m,...m.exits]){
   t.meshes=[]
   const guides=bore(t,g,art,material,scene,surface)
   for(const gate of levels.doors)if(gate.tube===t){
    const {x,z,dx,dz}=gate
    portal(g,B.frame(x,z,-dz,dx,g.height(x,z)),gate,surface,guides)
   }
  }
  // Both mouths and both sides of a fork can be seen at once.
  for(const o of art.finish(scene,m.name+' · lane arrows')){
   staticGeometry(o.geometry)
   m.meshes.push(o)
  }
 }
 const o=B.mesh('O’Neill · portal headwalls')
 staticGeometry(o.geometry);scene.add(o)
 for(const q of surface.finish(scene,'Central Artery · surface signs'))staticGeometry(q.geometry)
}
