import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {tDisc} from '../../parks.js'
import {redPath} from '../red.js'

const {PI,ceil,max}=Math
const red='#bc2430',black='#171f21',white='#faf8ee',yellow='#ffca42',plum='#832861'
function disc(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function arrow(c,x,y,r,side,col=white){
 c.save();c.translate(x,y);c.scale(r/16*side,r/16)
 c.beginPath();c.moveTo(-17,0);c.lineTo(14,0);c.moveTo(1,-13);c.lineTo(14,0);c.lineTo(1,13)
 c.lineWidth=5.5;c.strokeStyle=col;c.stroke();c.restore()
}
function route(c,w,h){
 rect(c,0,0,w,h,white)
 rect(c,0,0,w,34,red)
 ink(c,'Red Line',10,19,22,170,white,'900','left')
 c.strokeStyle=red;c.lineWidth=4
 c.beginPath();c.moveTo(23,49);c.lineTo(23,276);c.lineTo(130,276);c.lineTo(130,305);c.stroke()
 redPath.stops.forEach(({name,id},i)=>{
  const y=49+17.2*i
  disc(c,23,y,id==='jfk'?6:4.8,black);disc(c,23,y,id==='jfk'?3.1:2.4,id==='jfk'?yellow:white)
  ink(c,name,36,y+1,id==='jfk'?16:12,120,black,id==='jfk'?'900':'600','left')
  const dot=(x,color,k)=>{disc(c,x,y,6.1,color);ink(c,k,x,y+.4,8,11,white)}
  if(id==='pktrm')dot(134,'#158354','G')
  if(id==='dwnxg')dot(165,'#ed762b','O')
  if(['sstat','portr','jfk'].includes(id))dot(180,plum,'CR')
 })
 c.fillStyle=red;rect(c,21,276,4,32,red)
 for(const [x,label] of [[23,'Ashmont'],[130,'Braintree']]){
  disc(c,x,304,6,black)
  ink(c,label,x+9,304,12,62,black,'bold','left')
 }
}
// Original line drawing for the history panel at the busway. No remote
// photograph or artwork is needed when the game runs offline.
function history(c,w,h){
 rect(c,0,0,w,h,'#d7cdaf')
 for(let i=0;i<14;i++)rect(c,0,h-95+i*7,w,7,'rgb('+(169-i*6)+','+(167-i*6)+','+(151-i*6)+')')
 for(let j=0;j<8;j++){
  const x=4+j*28
  rect(c,x,87-j*2,23,41+j*2,'#857d6a')
  for(let i=0;i<5;i++)rect(c,x+3,90-j*2+8*i,17,4,'#514f46')
 }
 rect(c,21,92,174,53,'#514c40')
 rect(c,16,87,184,9,'#938568')
 rect(c,21,82,174,6,'#332f27')
 for(let i=0;i<5;i++){
  const x=33+i*32
  rect(c,x,102,23,45,'#282924')
  rect(c,x+3,105,17,22,'#beb496')
  rect(c,x+9,105,3,22,'#38372f')
  rect(c,x+3,113,17,2,'#38372f')
 }
 rect(c,0,0,w,53,'#303a37')
 ink(c,'COLUMBIA',w*.5,20,31,w-24,white,'bold 31px Georgia, serif')
 ink(c,'NOVEMBER 5, 1927',w*.5,42,12,w-35,'#dfc693','700')
 rect(c,0,h-31,w,31,'#272e2a')
 ink(c,'DORCHESTER EXTENSION',w*.5,h-15,14,w-17,white,'bold')
}
export function signs(){
 const art=panelAtlas(1024,{pack:true,brightness:.936}),{plate}=art
 const t=tDisc(art)
 const danger=plate('danger',177,76,(c,w,h)=>{
  rect(c,0,0,w,h,white);rect(c,3,3,w-6,32,'#ca1c26')
  ink(c,'DANGER',w/2,20,29,157,white,'900')
  ink(c,'THIRD RAIL',w/2,46,17,w-6,black,'900')
  ink(c,'NO TRESPASSING',w/2,65,16,w-8,black,'900')
 })
 const grip=plate('tactile',256,88,(c,w,h)=>{
  rect(c,0,0,w,h,'#ebad23')
  for(let i=0;i<24;i++)for(let j=0;j<8;j++){
   const x=(i+.5)*w/24,y=(j+.5)*11
   disc(c,x,y+1,2.67,'#ae7014')
   disc(c,x,y-.6,2.42,'#ffdc53')
   disc(c,x,y,.92,'#e5a826')
  }
  rect(c,0,0,2,h,'#c3871a')
 })
 const gap=plate('gap',213,26,(c,w,h)=>{
  rect(c,0,0,w,h,'#2f2c25')
  ink(c,'WATCH THE GAP',w/2,14,21,200,'#ffeab2','900')
 })
 const name=plate('station',546,94,(c,w,h)=>{
  rect(c,0,0,w,h,red);rect(c,0,68,w,26,white)
  ink(c,'JFK / UMASS',w*.5,37,60,w-39,white,'900')
  ink(c,'C O L U M B I A',w*.5,82,18,208,black,'800')
 })
 const commuter=plate('commuter',402,82,(c,w,h)=>{
  rect(c,0,0,w,h,plum);rect(c,0,53,w,29,white)
  ink(c,'JFK / UMASS',w*.5,29,44,w-39,white,'900')
  ink(c,'COMMUTER RAIL',w*.5,69,21,288,black,'800')
 })
 const door=plate('door',564,95,(c,w,h)=>{
  rect(c,0,0,w,h,black)
  rect(c,0,0,w*.62,15,red);rect(c,w*.62,0,w*.38,15,plum)
  ink(c,'JFK / U MASS',18,51,57,342,white,'900','left')
  ink(c,'COLUMBIA',372,49,32,171,white,'900','left')
  ink(c,'Red Line   •   Commuter Rail',372,75,15,175,white,'600','left')
 })
 const exit=plate('exit',384,64,(c,w,h)=>{
  rect(c,0,0,w,h,black);rect(c,0,0,98,h,red)
  ink(c,'EXIT',49,35,36,81,white,'900')
  ink(c,'Buses    Columbia Rd',116,19,22,251,white,'bold','left')
  ink(c,'Sydney St    Commuter Rail',116,45,18,249,white,'bold','left')
 })
 const destination=(label,side)=>plate(label+side,341,89,(c,w,h)=>{
  const inbound=label==='ALEWIFE',x=w*.5-19*side
  rect(c,0,0,w,h,red);rect(c,0,42,w,h-42,white)
  ink(c,'JFK / UMASS',x,23,32,w-87,white,'900')
  arrow(c,side>0?w-25:25,21,14,side)
  ink(c,(inbound?'INBOUND':'OUTBOUND')+'  '+label,w*.5,68,26,w-18,black,'900')
 })
 const map=plate('route',211,325,route),past=plate('history',216,206,history)
 const lift=plate('lift',154,58,(c,w,h)=>{
  rect(c,0,0,w,h,'#214b6d')
  ink(c,'ELEVATOR',w/2,19,22,136,white,'900')
  ink(c,'↑   LOBBY',w/2,43,21,126,white,'700')
 })
 const bus=plate('bus',224,117,(c,w,h)=>{
  rect(c,0,0,w,h,black);rect(c,0,0,w,33,yellow)
  ink(c,'BUS STOP',w/2,18,25,w-18,black,'900')
  for(const [i,n] of [8,16,41].entries()){
   const x=38+74*i
   rect(c,x-32,42,64,36,yellow,12);ink(c,n,x,62,31,56,black,'900')
  }
  ink(c,'JFK / UMASS',w/2,98,22,w-18,white,'bold')
 })
 const display=plate('bus-sign',302,43,(c,w,h)=>{
  rect(c,0,0,w,h,'#141916')
  ink(c,'8   KENMORE',w*.5,23,36,w-15,'#ffb14b','bold 36px monospace')
  for(let y=1;y<h;y+=3)rect(c,0,y,w,.86,'#18171572')
 })
 const shuttle=plate('shuttle',281,69,(c,w,h)=>{
  rect(c,0,0,w,h,'#004b88')
  ink(c,'UMass Boston',w/2,23,31,w-20,white,'900')
  ink(c,'CAMPUS SHUTTLE',w/2,52,19,233,white,'bold')
 })
 const bars=plate('guard',198,77,(c,w,h)=>{
  for(let i=0;i<16;i++)rect(c,i*w/16,0,2.6,h,'#4d6160')
  for(const j of [0,12,72])rect(c,0,j,w,4,'#566b65')
 })
 return {grip,gap,name,commuter,door,exit,destination,map,past,lift,t,danger,bus,shuttle,bars,display,
  finish:group=>art.finish(group,'JFK/UMass · station furniture and signs')}
}

// All four clocks read two regions of the same small texture. Keep its
// canvas while the LOD is culled so the first frame back has current ETAs.
export function clocks(g){
 const canvas=document.createElement('canvas')
 canvas.width=426;canvas.height=152
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const B=batch(T,new T.MeshBasicMaterial({map})),cache=[]
 const stop=redPath.lookup.get('jfk')
 function add(f,side){
  const v=side>0?.506:.006
  B.poly([f.p(-1.23,0,.099),f.p(1.23,0,.099),f.p(1.23,.441,.099),f.p(-1.23,.441,.099)],0xffffff,
   0,[.003,v,.997,v,.997,v+.488,.003,v+.488])
 }
 function update(){
  for(const side of [-1,1]){
   const {eta,t,dwell}=g.rapid?.arrival?.(stop,side)||{eta:90}
   const i=side>0?0:1,y=i*76
   const title=side>0?'LAST STOP':'ALEWIFE'
   const msg=eta===0?side>0?'EXIT TRAIN':t>dwell-2?'DEPARTING':'BOARDING':
    eta<12?'ARRIVING':eta<30?'APPROACHING':max(1,ceil(eta/60))+' MIN'
   if(cache[i]===msg)continue
   cache[i]=msg
   rect(c,0,y,426,76,'#100f0c')
   ink(c,title,12,y+25,34,191,'#ffbe4b','bold 34px monospace','left')
   ink(c,msg,414,y+25,32,206,'#ffbe4b','bold 32px monospace','right')
   ink(c,side>0?'JFK / UMASS':'NEXT STOP   ANDREW',14,y+56,21,392,'#ec9d3d','bold 21px monospace','left')
   for(let j=2;j<76;j+=3.5)rect(c,0,y+j,426,.98,'#170d056b')
   map.needsUpdate=true
  }
 }
 function finish(group){
  const m=B.mesh('JFK/UMass · next train')
  m.castShadow=m.receiveShadow=false
  group.add(m);update()
 }
 return {add,finish,update}
}
