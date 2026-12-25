import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink,rect} from '../../panels.js'
import {disc,line,roundel,dotMatrix} from '../cars/decals.js'
import {seal,steel,tin,chrome,dark,glow,black,coach,rod,signs} from '../cars/layout.js'

const {PI,round,min,max,sin,cos}=Math
const mph=2.236936
const amber='#ffc445',green='#99e3b4',paper='#f6f6e6',red='#ff603c',blackInk='#081017'
const graphite=0x323b42

function screen(width,height){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 return {map,c:canvas.getContext('2d'),B:batch(T,mat)}
}
function legend(c,msg,x,y,size,w,color=paper){
 ink(c,msg,x,y,size,w,color,'bold '+size+'px monospace')
}
function casing(c,x,w){
 rect(c,x,1,w,254,'#111514',8)
 rect(c,x+3,3,w-7,247,'#616862',8)
 rect(c,x+5,8,w-11,241,'#313938',6)
 for(const a of [x+14,x+w-14])for(const y of [18,237]){
  disc(c,a,y,5,'#151a1c');disc(c,a,y,4,'#999c97')
  line(c,[[a-2,y-2],[a+2,y+2]],1.4,'#30322f')
 }
}
function destination(L,t){
 return (t.destination||L.destinations[t.dir===-1?1:0]).toUpperCase()
}
function stop(L,t){
 const at=t.at||t.opening>.01
 const text=t.stop||t.at?.name||t.next?.name
 return {at:!!at,station:text?String(text).toUpperCase():destination(L,t)}
}
function doors(t){
 return t.opening>.01?t.side<0?'LEFT OPEN':t.side===0?'BOTH OPEN':'RIGHT OPEN':'CLOSED'
}
function traction(t){
 return max(-1.42,min(1,t.power||0))
}

// A compact moving instrument panel. LCDs, status lamps and the lever
// are driven by service state in both automatic and player operation.
function monitor(c,L,t,id,lift){
 const {at,station}=stop(L,t)
 const power=traction(t)
 const speed=max(0,(t.speed||0)*mph),limit=round((t.limit||0)*mph)
 const fast=speed>limit+.8
 const color=L.blue?amber:green
 casing(c,0,357)
 roundel(c,43,23,13)
 legend(c,L.blue?'0700':'1400',94,24,20,85)
 legend(c,id,282,24,22,83)
 rect(c,22,40,312,191,blackInk,7)
 rect(c,27,46,302,178,L.blue?'#261d12':'#112936',5)
 legend(c,destination(L,t),178,73,32,281,spaceColor(L))
 rect(c,40,98,277,2,'#596165')
 legend(c,at?'AT':'NEXT',79,119,21,69,color)
 legend(c,station,179,154,30,269)
 for(let i=0;i<6;i++){
  const a=40+i*47,locked=t.doorMask?.[i]===false
  rect(c,a,184,40,27,locked?'#666458':green,3)
  rect(c,a+2,186,36,23,'#1b2528',2)
  for(let j=0;j<L.doors;j++)rect(c,a+6+j*(29/L.doors),191,25/L.doors,13,locked?'#54574f':t.opening>.01?amber:'#448260')
 }

 casing(c,359,388)
 rect(c,383,18,339,183,blackInk,11)
 const x=491,y=129
 const tick=(v,r)=>[x+cos(PI*(.87+1.26*v/60))*r,y+sin(PI*(.87+1.26*v/60))*r]
 if(L.blue){
  disc(c,x,y,98,'#848d82');disc(c,x,y,95,'#232c2b');disc(c,x,y,91,'#101817')
  for(let j=0;j<=30;j++){
   line(c,[tick(j*2,j%5?80:73),tick(j*2,88)],j%5?1.5:3,paper)
   if(j%5===0)legend(c,String(j*2),...tick(j*2,57),17,33)
  }
  line(c,[tick(speed,-9),tick(speed,77)],5,red)
  disc(c,x,y,9,'#9e9f92');disc(c,x,y,5,'#404841')
  legend(c,String(round(speed)),x,y+30,39,85,fast?red:paper)
  legend(c,'MPH',x,y+59,17,64)
 }else{
  for(let j=0;j<=30;j++){
   line(c,[tick(j*2,j%5?84:78),tick(j*2,93)],7,j*2>speed?'#31423d':j*2>limit?red:green)
  }
  line(c,[tick(limit,74),tick(limit,99)],4,paper)
  legend(c,String(round(speed)),x,y-7,94,161,fast?red:paper)
  legend(c,'MPH',x,y+46,23,72,color)
 }
 rect(c,602,38,102,132,'#262e2e',8)
 legend(c,'LIMIT',653,65,23,94)
 legend(c,String(limit),653,120,68,92,fast?red:color)
 if(!L.blue){
  for(let j=-13;j<=13;j++){
   const lit=j===0||(j<0?power<j/14:power>j/14)
   rect(c,551+j*11,217,8,15,!lit?'#222929':j===0?paper:j<0?amber:green)
  }
 }else legend(c,'ATC',652,217,20,73,color)

 casing(c,749,275)
 rect(c,771,37,231,178,blackInk,8)
 const status=L.blue?lift>.996?'PANTO':lift>.002?'CHANGE':'3RD RAIL':'3RD RAIL'
 for(const [i,[label,value,hue]] of [['DOOR',doors(t),t.opening>.01?amber:green],['SUPPLY',status,color],
  ['ATC',fast?'OVER':'CLEAR',fast?red:green],['CMD',power<-.02?'BRAKE':power>.02?'POWER':'COAST',power<0?amber:green]].entries()){
  const v=61+43*i
  disc(c,788,v,6,hue)
  legend(c,label,834,v,17,62)
  legend(c,value,927,v,22,117,hue)
 }
}
function spaceColor(L){return L.blue?'#ffb347':'#ffac66'}

function lever(root,B,f,L,material){
 const x=L.half-.499,z=1.245
 f.block(x,2.048,z,.263,.064,.127,0x566064,coach)
 f.block(x,2.111,z,.241,.007,.051,black)
 for(let j=-4;j<=4;j++)f.block(x+j*.024,2.112,z-.047,.004,.006,j?.016:.032,steel,chrome)
 const K=batch(T,material,true),g=K.frame(0,0)
 g.lathe(0,0,[[.021,-.023],[.018,.061],[.012,.074],[.012,.143]],steel,13,chrome)
 rod(K,[[0,.141,.016],[0,.141,-.082]],.026,black,coach,12)
 for(let i=0;i<5;i++)rod(K,[[0,.141,-.062+i*.015],[0,.141,-.053+i*.015]],.0268,0x333638,coach,11)
 for(const a of [-.084,.012])rod(K,[[0,.141,a],[0,.141,a+.006]],.028,tin,chrome,11)
 g.block(0,.138,-.087,.032,.012,.007,0xc44529,coach)
 g.block(0,.166,-.032,.02,.009,.082,0x515657,chrome)
 const handle=K.mesh(L.name+' · master controller')
 handle.position.set(x,2.117,z);root.add(handle)
 return handle
}
export function desk(root,B,L,material){
 const f=B.frame(0,0),h=L.half
 f.block(h-.29,1.14,.832,.336,.841,.964,graphite,coach)
 f.block(h-.385,1.962,.834,.545,.105,.953,dark,coach)
 f.block(h-.391,2.063,.841,.531,.03,.951,0x626d70,coach)
 f.block(h-.439,1.37,.781,.094,.4,.564,black)
 for(let j=0;j<7;j++)f.block(h-.489,1.398+j*.049,.781,.03,.014,.453,0x535d61)
 f.block(h-.674,1.227,.866,.304,.068,.567,graphite)
 for(let j=0;j<8;j++)f.block(h-.806+j*.037,1.295,.855,.018,.009,.433,steel,chrome)
 // Recess the three display bays into the sloping console. +u is right.
 const p=(u,v,d=0)=>[h-.338+.105*v-.893*d,2.121+.2*v+.447*d,.411+.864*u]
 const q=(a,b,c,d,z=0)=>[p(a,b,z),p(c,b,z),p(c,d,z),p(a,d,z)]
 B.poly(q(-.034,-.16,1.013,1.05),graphite,coach)
 for(const a of [-.034,1.013])B.poly([p(a,-.16),p(a,1.05),[h-.124,2.318,.411+a*.864],[h-.124,2.075,.411+a*.864]],dark)
 f.block(h-.187,2.315,.835,.118,.019,.924,seal,coach)
 f.block(h-.242,2.328,.835,.015,.012,.926,tin,chrome)
 for(const j of [0,1,2,3,4,5]){
  const z=.469+j*.093
  f.lathe(h-.484,z,[[.032,2.086],[.032,2.102],[.025,2.105],[.022,2.12],[.004,2.12]],
   j===0?0xe24729:j===4?0x66ba87:0x2b3031,10,j===4?glow:coach)
 }
 // Driver's seat, headrest, left-hand fuse locker and corner light.
 f.lathe(h-1.014,.841,[[.202,1.136],[.201,1.172],[.076,1.224],[.078,1.603]],steel,11,chrome)
 f.block(h-.991,1.59,.846,.457,.109,.475,black,coach)
 f.block(h-1.244,1.618,.846,.103,.534,.467,graphite,coach)
 f.block(h-1.244,2.154,.846,.099,.167,.324,black,coach)
 f.block(h-.345,1.143,-.871,.476,.866,.764,0x4c5558,coach)
 f.block(h-.583,1.221,-.873,.013,.696,.711,graphite,coach)
 for(const z of [-.631,-1.084])f.block(h-.599,1.681,z,.023,.087,.019,steel,chrome)
 f.block(h-.819,3.286,.712,.689,.044,.157,0xffedcd,glow)
 const handle=lever(root,B,f,L,material)
 const {map,c,B:board}=screen(1024,256)
 board.poly(q(0,0,1,1,.006),0xffffff)
 root.add(board.mesh(L.name+' · cab signals'))
 let prev
 return (t,watch,id,lift)=>{
 const power=traction(t)
  handle.rotation.z=-power*.447
  if(prev!==undefined&&watch.cam!=='cab')return
  const {station,at}=stop(L,t)
  const speed=(t.speed||0)*mph,limit=round((t.limit||0)*mph)
  const status=[id,station,at,t.dir,round(speed),limit,speed>limit+.8,doors(t),t.doorMask?.join(''),
   round(power*14),power<-.02,power>.02,lift>.996,lift>.002].join('|')
  if(status===prev)return
  prev=status
  monitor(c,L,t,id,lift)
  map.needsUpdate=true
 }
}

// A suspended two-sided electronic panel at each end of the saloon.
// The Orange displays also show transfers. Blue uses amber dot matrices.
const transfers={state:'State',dwnxg:'Red Line',north:'Green Line',haecl:'Green Line',gover:'Green Line',aport:'Logan shuttle'}
export function annunciators(root,B,L){
 const {map,c,B:board}=screen(768,128)
 const f=B.frame(0,0)
 for(const x of L.blue?[-2.15,2.15]:[-3.38,3.38]){
  f.block(x,2.968,0,.111,.223,1.058,seal,coach)
  f.block(x,2.981,0,.126,.194,1.031,black,coach)
  for(const s of signs){
   f.block(x,3.188,.371*s,.054,.153,.037,tin,chrome)
   const face=B.frame(x,0,0,s)
   board.poly([face.p(-.493,2.996,.065),face.p(.493,2.996,.065),face.p(.493,3.165,.065),face.p(-.493,3.165,.065)],0xffffff)
  }
 }
 root.add(board.mesh(L.name+' · next stop'))
 let last
 return (t,j,time)=>{
  const {at,station}=stop(L,t)
  const label=at?'NOW AT':'NEXT'
  const dest=destination(L,t),switchTo=(at?t.at:t.next)?.id
  const transfer=switchTo==='state'?(L.blue?'Orange Line':'Blue Line'):transfers[switchTo]
  const closed=t.doorMask?.[j]===false
  const cycle=(t.time??time)%9
  const next=closed?'USE FRONT 4 CARS':cycle<6?station:transfer?'Change for '+transfer:dest
  const heading=closed?'SHORT PLATFORM':cycle<6?label:transfer?'TRANSFER':'TO'
  const status=next+heading+dest
  if(last===status)return
  last=status
  if(L.blue)dotMatrix(c,closed?next:cycle<6?(at?'':'NEXT ')+station:next.toUpperCase(),0,0,768,128,'#ffbd36','#130f08',5)
  else{
   rect(c,0,0,768,128,'#0d1217')
   rect(c,0,0,14,128,L.color)
   ink(c,heading,44,31,36,393,'#ffad66','900','left')
   ink(c,dest,741,31,30,309,paper,'bold','right')
   ink(c,next,44,92,65,698,paper,'bold','left')
  }
  map.needsUpdate=true
 }
}
