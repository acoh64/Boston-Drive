// Sign faces are painted once into small station atlases. The timetable
// readout changes only its draw range, using the trains' simulation clock.
import * as T from 'three'
import {ink,rect} from '../../panels.js'
import {batch} from '../../architectural.js'
import {staticTexture} from '../../staticBuffers.js'
import {tDisc} from '../../parks.js'

const red='#cf1d30',white='#fffdf1',black='#11191b',amber='#ffd568'
const frame=0x232b2d,steel=0xa7b0b3
const {cos,sin,PI}=Math
const routes={
 pktrm:['Green Line','#027047'],dwnxg:['Orange Line','#e9711e'],
 sstat:['Silver Line','#818991'],portr:['Commuter Rail','#812663']
}
function dot(c,x,y,r,tone){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=tone;c.fill()
}
export function word(K,f,x,y,z,w,h,txt,bg=black,fg=white){
 const face=K.art.plate([txt,bg,fg].join('|'),Math.min(487,Math.max(86,txt.length*17)),43,(c,W,H)=>{
  if(bg)rect(c,0,0,W,H,bg)
  ink(c,txt,W/2,H/2+1,31,W-11,fg)
 })
 face(f,x,y,z,w,h)
}
export function fascia(K,f,x,y,z,w,h,dir=0,sub){
 const {stop,art}=K
 const transfer=routes[stop.id]
 const train=sub||(dir>0?'Ashmont / Braintree':dir<0?'Alewife':'All trains')
 const label=art.plate('main '+train,468,80,(c,W,H)=>{
  rect(c,0,0,W,H,white)
  ink(c,stop.name.toUpperCase(),W/2,26,42,W-19,black,'900')
  const other=transfer&&!sub&&!dir
  const b=other?W*(stop.id==='portr'?.432:.46):W
  rect(c,0,49,b,H-49,red)
  ink(c,other?'RED LINE':sub||('RED LINE   •   '+train.toUpperCase()),b/2,66,23,b-12,white)
  if(other){
   rect(c,b,49,W-b,H-49,transfer[1])
   ink(c,transfer[0].toUpperCase(),(W+b)*.5,66,23,W-b-12,white)
  }
 })
 f.block(x,y-.032,z-.091,w+.066,h+.072,.166,frame)
 f.block(x,y+h+.026,z-.087,w+.102,.024,.211,steel)
 label(f,x,y,z,w,h)
}
function strip(K){
 const {path,stop,art}=K
 return art.plate('diagram',203,304,(c,w,h)=>{
  rect(c,0,0,w,h,white)
  rect(c,0,0,w,30,red)
  ink(c,'Red Line',9,16,23,114,white,'900','left')
  ink(c,'SUBWAY',w-8,16,12,76,white,'bold','right')
  rect(c,0,30,w,23,black)
  ink(c,'You are here',9,42,13,127,white,'bold','left')
  dot(c,w-16,41,6,amber)
  const x=54,top=66,step=15.97,end=top+(path.stops.length-1)*step
  c.lineCap='round';c.lineJoin='round'
  for(const [i,t] of ['Ashmont','Braintree'].entries()){
   const a=i?139:35
   c.beginPath();c.moveTo(x,top);c.lineTo(x,end);c.lineTo(x,end+9);c.lineTo(a,end+23)
   c.lineWidth=4.5;c.strokeStyle=red;c.stroke()
   dot(c,a,end+23,5,black);dot(c,a,end+23,3,white)
   ink(c,t,a,end+36,12,78,black)
  }
  for(const s of path.stops){
   const y=top+s.index*step,here=s.id===stop.id,transfer=routes[s.id]
   if(transfer){
    rect(c,6,y-1.5,x-6,3,transfer[1])
    ink(c,transfer[0]==='Commuter Rail'?'Rail':transfer[0].split(' ')[0],24,y-6,9,35,transfer[1])
   }
   if(here)rect(c,x+9,y-7,w-x-14,14,amber,3)
   dot(c,x,y,here?6.95:4.15,black);dot(c,x,y,here?4.92:2.43,here?amber:white)
   ink(c,s.name,x+12,y+.62,here?13:12,w-x-21,black,here?'900':'bold','left')
  }
 })
}
export function diagram(K,f,x,y,z,w=.99){
 const h=w*304/203
 f.block(x,y-.039,z-.083,w+.085,h+.089,.148,frame)
 f.block(x,y+h+.035,z-.081,w+.104,.032,.211,steel)
 strip(K)(f,x,y,z,w,h)
 f.panel(x,y+h+.013,z+.024,w-.027,.019,0xffedc8,16)
}
// A globe has a black metal return and two opaque faces. A bright
// edge still locates the entrance when approaching it almost side-on.
export function roundel(K,p,x,y,z,d=1.124,angle=0,pole=true){
 const r=d/2,h=K.level(p,x,z)
 const f=K.plane(p,x,z,angle,h),face=tDisc(K.art)
 if(pole){
  f.lathe(0,0,[[.137,-.134],[.137,.193],[.101,.243],[.085,.403],[.065,.411],[.061,y-r+.085]],frame,10)
  K.post(p,x,z,.118)
 }
 const pt=(i,a,k)=>[a*cos(i*PI/16),y+a*sin(i*PI/16),k]
 for(let i=0;i<32;i++)for(const [l,u,col,t] of [[-.068,-.038,frame,0],[-.038,.038,0xf9f5de,32],[.038,.068,frame,0]]){
  K.T.poly([pt(i,r,l),pt(i+1,r,l),pt(i+1,r,u),pt(i,r,u)].map(v=>f.p(...v)),col,t)
 }
 for(const s of [0,PI])face(K.plane(p,x,z,angle+s,h),0,y-r,.069,d,d)
}
function etaSheet(){
 const paper=document.createElement('canvas')
 paper.width=144;paper.height=216
 const c=paper.getContext('2d')
 rect(c,0,0,144,216,'#14191a')
 for(const [i,name] of ['Boarding','Arriving','1 min','2 min','3 min','4 min'].entries()){
  ink(c,name,136,i*36+19,27,128,amber,'bold','right')
 }
 const map=staticTexture(new T.CanvasTexture(paper))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function clockRows(g,stop,rows){
 return ()=>{
  for(const {dir,size,geo} of rows){
   const t=g.rapid.arrival(stop,dir)
   const i=!t.eta?0:t.eta<20?1:1+Math.min(4,Math.ceil(t.eta/60))
   geo.setDrawRange(size*i,size)
  }
 }
}
export function arrivals(){
 let mat
 return K=>{
  const sides=new Map()
  function add(f,x,y,z,w,h,dir){
   if(!sides.has(dir))sides.set(dir,[])
   sides.get(dir).push([f.p(x,y,z),f.p(x+w,y,z),f.p(x+w,y+h,z),f.p(x,y+h,z)])
  }
  function finish(){
   const rows=[]
   for(const [dir,panels] of sides){
    mat??=etaSheet()
    const board=batch(T,mat),size=panels.length*6
    for(let i=0;i<6;i++){
     const hi=1-(i+.028)/6,lo=hi-.944/6
     for(const q of panels)board.poly(q,0xffffff,0,[0,lo,1,lo,1,hi,0,hi])
    }
    const mesh=board.mesh(K.stop.name+' · '+K.path.destination(dir)+' countdown')
    mesh.castShadow=mesh.receiveShadow=false
    K.detail.add(mesh)
    rows.push({dir,size,geo:mesh.geometry})
   }
   return clockRows(K.g,K.stop,rows)
  }
  return {add,finish}
 }
}
export function countdown(K,f,x,y,z,w=2.01,dir=0){
 const list=dir?[dir]:[1,-1]
 const h=.258,H=h*list.length+.065
 f.block(x,y,z-.092,w+.096,H,.167,frame)
 f.block(x,y+H-.018,z-.053,w+.11,.039,.246,steel)
 f.panel(x,y+.012,z,w,H-.026,0x14191a)
 for(let j=0;j<list.length;j++){
  const d=list[j],v=y+H-.034-(j+1)*h
  const name=K.path.destination(d)
  word(K,f,x-w*.19,v+.02,z+.011,w*.563,h-.027,name,'#14191a',amber)
  K.time.add(f,x+w*.112,v+.023,z+.012,w*.379,h-.039,d)
 }
}
export function totem(K,p,x,z,angle=0,dir=0,disc=false){
 const y=K.level(p,x,z)
 const f=K.plane(p,x,z,angle,y)
 f.block(0,-.125,0,1.256,.253,.43,0x857b73,4)
 f.block(0,.119,0,1.176,2.509,.261,frame)
 f.block(0,2.62,0,1.223,.081,.292,steel)
 f.block(0,.16,0,1.191,.082,.278,steel)
 for(const a of [angle,angle+PI]){
  const side=K.plane(p,x,z,a,y)
  diagram(K,side,0,.469,.156,.981)
  countdown(K,side,0,dir?2.237:2.022,.21,1.032,dir)
 }
 if(disc){
  f.block(0,2.631,0,.105,.444,.105,frame)
  roundel(K,p,x,3.49,z,1.217,angle,false)
 }
 for(const l of [-.428,0,.428])K.post(p,x+l*cos(angle),z+l*sin(angle),.229)
}
