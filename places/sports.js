import * as T from 'three'
import {batch} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {lens} from './space.js'

const {PI,sin,cos,abs,floor,round,max}=Math
const teams=[['BOS','PHI','#0a684c','#bc2337'],['BUF','BOS','#0061af','#d48b15'],
 ['BOS','BAL','#bd1f25','#c0531c'],['NE','NY','#a42942','#3574aa']]
const sports=['Hoops','Hockey','Baseball','Soccer']
function stripe(c,col,w,...points){
 c.beginPath()
 for(const p of points)c.lineTo(...p)
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function arc(c,x,y,r,col,w=0,a=0,b=2*PI){
 c.beginPath();c.arc(x,y,r,a,b)
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
const white='#fffaf0'
function player(c,x,y,kit,i,t,s=1,skating=false){
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle='#1013234f';c.beginPath();c.ellipse(-1,1,9,3,0,0,PI*2);c.fill()
 const skin=['#91502b','#d98e5e','#663c27','#cd8758','#eab58d'][i%5]
 const step=sin(t*10+i*7),a=step*6
 for(const f of [-1,1]){
  stripe(c,skating?'#18182a':skin,3,[f*1.6,-12],[f*1.7+4,-6.6],[f*a-.6,0])
  stripe(c,skating?'#30303a':'#e8e3df',2.7,[f*a-1,0],[f*a+2,.1])
  stripe(c,kit,4,[0,-14],[f*2.34+1.4,-9.5])
  stripe(c,skating?kit:skin,3,[f*3,-21],[f*a*.47,-15],[f*3-f*a,-16.5])
 }
 if(skating)stripe(c,'#312821',1.7,[-1,-16],[13,.5],[20,1])
 rect(c,-4.66,-23,9.32,10.13,kit)
 rect(c,-4.66,-16.62,9.32,1.01,white)
 arc(c,0,-26.17,3.5,skin)
 arc(c,.19,-27.18,skating?4.17:3.34,skating?kit:'#211512',0,PI,PI*2)
 c.restore()
}
function crowd(c,t){
 rect(c,0,0,512,288,'#1e242f')
 for(let i=0;i<348;i++){
  const x=(i*53+sin(.352*i)*4+80*sin(t*.38)+540)%518,y=(i%7)*7+1
  rect(c,x,y,5,6,['#57434d','#7a5960','#808391','#7f9eb3','#433952','#42526d','#aa3441','#bb835d'][i%8])
 }
}
function field(c,i,t){
 const a=teams[i],k=i===1
 crowd(c,t)
 if(i===2){
  rect(c,0,46,512,221,'#579554')
  for(let j=0;j<9;j++)rect(c,60*j,46,30,221,'#518b4a')
  c.save();c.translate(247,71)
  stripe(c,'#c39c67',37,[-265,201],[-183,112],[0,0],[183,112],[265,201])
  stripe(c,'#fffaf1',2,[-265,201],[-183,112],[0,0],[183,112],[265,201])
  arc(c,0,128,29,'#c39c67')
  rect(c,-9,129,18,3,white)
  player(c,-16*sin(t*2),133,white,1,t,1.354)
  player(c,-166+19*sin(t*2),118,a[2],5,t,.892)
  player(c,45*cos(t*2.4),50,a[3],2,t,.799)
  player(c,159+9*cos(t),109,white,4,t,.912)
  player(c,-73,204,a[2],5,t,1.654)
  stripe(c,'#563922',5,[-77,179],[-74+38*cos(t*5),164+17*sin(t*5)])
  const phase=t%2*.5
  arc(c,-60*phase,95+99*phase-30*sin(PI*phase),3+phase*2,'#fffffe')
  c.restore()
  return
 }
 rect(c,0,41,512,233,[ '#cc9b6d','#e1eff6','','#4c9e4f'][i])
 rect(c,0,37,512,19,k?'#fafafc':i===0?'#025b45':'#365da6')
 for(let j=-1;j<=4;j++)ink(c,'BOSTON  ★  SPORTS',75+142*j,46,14,124,k?'#214c97':'#eeeeee')
 if(k){
  for(let j of [-1,1])for(let f of [-1,1])arc(c,256+j*114,148+f*54,31,'#c55d50',1.5)
  for(let j=0;j<3;j++)rect(c,168+j*88,55,3,213,j===1?'#d44243':'#3768ab')
 }else if(i===0){
  for(const s of [-1,1]){
   c.save()
   if(s===1){c.translate(512,0);c.scale(-1,1)}
   rect(c,0,122,96,62,'#22624d');arc(c,96,153,31,white,1.6)
   arc(c,19,151,123,white,2,-1.48,1.48)
   c.strokeStyle=white;c.strokeRect(0,123,96,61)
   c.restore()
  }
 }else{
  for(let j=0;j<7;j++)rect(c,84*j,56,42,211,'#14673248')
  for(const x of [-71,423]){c.strokeStyle=white;c.strokeRect(x,88,158,130)}
 }
 stripe(c,k?'#c64645':white,2,[256,55],[256,270])
 arc(c,256,152,36,k?'#296cb8':white,2)
 const n=k||!i?5:8
 let target
 for(let j=0;j<n;j++)for(let u of [0,1]){
  const x=256+sin(t*.63+i+.09*j)*141+(k?35:28)*(j%3-1)+sin(j*14.46+t*1.74+u)*35+(u-.5)*49
  const y=76+(152/(n-1))*j+11*sin(j+t*1.92+u*.5)
  if(j===2&&u===0)target=[x,y]
  player(c,x,y,a[2+u],j+3*u,t,.598+y*.0028,k)
 }
 if(k)arc(c,target[0]+14,target[1],3.2,'#0d1316')
 else if(i===0)arc(c,target[0]+9,target[1]-5-17*abs(sin(t*5.18)),4.6,'#b0471b')
 else arc(c,target[0]+8,target[1]-3,3.83,'#fff')
}
export function feed(c,i,t){
 const [a,b,A,B]=teams[i],v=i===0?round(t/13)%11:floor(t/42)%3
 const scores=[[71+2*v,70+2*v+(v%5)],[1+v,2+v],[3+v,1+v],[1+v,1+v]][i]
 field(c,i,t)
 rect(c,0,251,512,37,'#101c2c')
 rect(c,0,251,512,2,'#ffcc5b')
 for(let k=0;k<2;k++){
  rect(c,14+149*k,257,92,26,k?B:A)
  ink(c,k?b:a,60+k*149,270,21,81,white)
  ink(c,String(scores[k]),133+k*149,270,24,41,white)
 }
 const seconds=659-floor(t)%591
 ink(c,['3RD','2ND','TOP 6','2ND'][i],343,270,17,68,'#a4c9f2')
 ink(c,i===2?'2 OUT':floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'),419,270,21,85,white)
 rect(c,415,9,85,27,'#13233aeb',5);ink(c,'BD • '+(i+1),458,23,19,67,'#ffdf81','bold italic')
}
// A single changing texture feeds four original miniature sports broadcasts.
export function screens(v,frames){
 const page=document.createElement('canvas')
 page.width=1024;page.height=576
 const c=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace
 const B=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}))
 for(let i=0;i<frames.length;i++){
  const points=frames[i],u=i%2/2,y=i%4<2?.5:0
  B.poly(points,0xffffff,0,[u,y,u+.5,y,u+.5,y+.5,u,y+.5])
 }
 const wall=B.mesh('Four live plays · Boston Drive Sports')
 wall.castShadow=wall.receiveShadow=false;v.group.add(wall)
 let last=-10,zoom=-1
 function step(dt,t,d){
  if(!v.current&&d>23||t-last<(v.current?.08:.38))return
  last=t
  for(let i=0;i<Math.min(4,frames.length);i++){
   c.save();c.translate(i%2*512,i<2?0:288)
   c.beginPath();c.rect(0,0,512,288);c.clip()
   feed(c,i,t+i*89.43);c.restore()
  }
  map.needsUpdate=true
 }
 function watch(){
  zoom=0
  const root=v.ui.layer
  root.className='watch'
  const controls=document.createElement('div')
  root.replaceChildren(controls)
  const buttons=sports.slice(0,frames.length).map((name,i)=>{
   const b=document.createElement('button')
   b.textContent=(i+1)+'   '+name
   b.onclick=()=>set(i)
   controls.append(b)
   return b
  })
  function set(i){
   zoom=(i+buttons.length)%buttons.length
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===zoom)))
  }
  set(Math.min(2,buttons.length-1))
  return {
   key(code,repeat){
    if(repeat)return
    if(/^Digit[1-4]$/.test(code))set(+code.slice(-1)-1)
    else if(code==='ArrowRight'||code==='KeyD')set(zoom+1)
    else if(code==='ArrowLeft'||code==='KeyA')set(zoom-1)
    else if(code==='KeyE')v.done()
   },
   pose(cam){
    const [a,left,b]=frames[zoom]
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,d=-(a[2]+b[2])/2
    lens(cam,v.plan,[x-1.024*(left[2]-a[2]),y-.514,d-1.024*(left[0]-a[0])],[x,y,d],max(40.5,68/cam.aspect))
   },close(){zoom=-1}
  }
 }
 return {watch,step}
}
