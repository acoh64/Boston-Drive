import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink} from '../../panels.js'
import {finish as M} from '../fitout.js'

const {PI,sin,cos,floor}=Math
// Thirteen screens across the suspended ribbon share one animated
// texture and one draw call, even when viewed through the windows.
function ground(c,top,bottom){
 const g=c.createLinearGradient(0,0,0,342)
 g.addColorStop(0,top);g.addColorStop(1,bottom)
 c.fillStyle=g;c.fillRect(0,0,608,342)
}
function line(c,x,y,X,Y,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function dancer(c,x,y,t,size,accent){
 c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round'
 const hips=9*sin(t*.5),beat=cos(2*t),chest=hips+6.5*cos(t),shift=14*sin(t)
 const dark='#170f28'
 const stroke=(a,b,h=11,k=dark)=>line(c,...a,...b,h,k)
 c.fillStyle=dark
 // Centre of gravity follows the planted foot. A shallow lunge resolves
 // into a heel lift on the return beat.
 const head=[chest+2,-149+6*beat],high=[chest,-122+6*beat],low=[hips,-78+6*beat]
 c.beginPath();c.arc(head[0],head[1],15,0,PI*2);c.fill()
 stroke(high,head,11);stroke(high,low,32)
 stroke([hips-13,low[1]+1],[hips+12,low[1]+1],7,accent)
 for(const s of [-1,1]){
  const f=[s*(26+shift*.37),-4-13*Math.max(0,s*cos(t))],k=[hips+s*23+shift,-45+beat*3]
  const arm=[chest+s*13,high[1]+1],a=t*.5+PI*(s>0?1:0)
  const u=[arm[0]+s*(28+5*cos(a)),arm[1]+18*cos(a)]
  const wrist=[u[0]-s*21*sin(a),u[1]-28+13*sin(a)]
  stroke(low,k,19);stroke(k,f,13);stroke([f[0]+s*9,f[1]],f,10)
  stroke(arm,u,12);stroke(u,wrist,9);stroke(wrist,[wrist[0]+s*2,wrist[1]-5],7,accent)
 }
 c.restore()
}
function show(c,t){
 const u=t*PI*1.877,side=(floor(t/12)%2)===1
 const top=side?'#1f0d58':'#320c3f',lit=side?'#65c6ff':'#ff4175'
 const light=side?'#f49af1':'#ffc277'
 ground(c,top,lit)
 for(let j=0;j<9;j++){
  const w=40+((j*58+22*t)%522)
  c.strokeStyle=j%2?light+'8c':'#ffffff6a'
  c.lineWidth=3;c.strokeRect(304-w,175-w*.483,w*2,w*.966)
 }
 c.fillStyle=top+'99';c.fillRect(0,274,608,68)
 for(let i=-14;i<=14;i++)line(c,304+i*20,274,304+i*87,342,1.3,lit)
 for(let i=-2;i<=2;i++){
  const k=i===0?.965:.807
  const a=304+i*94+22*sin(u*.5),y=289+12*(i===0?1:0)
  c.save();c.globalAlpha=.3;dancer(c,a,y,u+i*.51,k,light);c.restore()
  dancer(c,a-4,y-6,u+i*.51,k,light)
 }
 ink(c,'B   ·   S   I   D   E',79,23,14,126)
 ink(c,'오늘 밤',304,47,44,333,light,'900 45px Arial')
 ink(c,side?'02  /  FIRST LIGHT':'01  /  NEON RAIN',506,316,17,180,'#fff')
}
function field(c,t){
 ground(c,'#213355','#0a172b')
 for(let i=0;i<186;i++){
  const x=(i*29)%608,y=(i*i*17)%103+31
  c.fillStyle=['#f16847','#fffbe3','#2b739e','#b42a29'][i%4];c.fillRect(x,y,5,7)
 }
 c.fillStyle='#388268';c.fillRect(0,121,608,221)
 const x=304+120*sin(t*.45)
 c.save();c.translate(x,229);c.scale(1,.53);c.rotate(.79)
 c.fillStyle='#c19464';c.fillRect(-107,-107,214,214)
 c.fillStyle='#4d9979';c.fillRect(-82,-82,164,164)
 for(const i of [-1,1])for(const j of [-1,1]){c.fillStyle='#eee';c.fillRect(i*97-5,j*97-5,10,10)}
 c.restore()
 for(let i=0;i<6;i++){
  const a=x-137+55*i+18*cos(t*2.16+i),y=163+i%3*36
  line(c,a-5,y,a+3,y-16,7,i%2?'#fff':'#d32837')
  line(c,a+5,y,a+1,y-13,5,'#1b2542')
 }
 c.fillStyle='#132b48';c.fillRect(10,11,213,51)
 ink(c,'BOS    3      NY    2',109,36,21,180)
 c.fillStyle='#a8222b';c.fillRect(483,16,115,35)
 ink(c,'FENWAY',539,33,18,99)
}
export function media(v,K){
 const canvas=document.createElement('canvas')
 canvas.width=608;canvas.height=684
 const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;texture.colorSpace=T.SRGBColorSpace
 const board=batch(T,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false}))
 const f=K.B.frame(-6.557,-9.88,0,-1)
 f.block(0,2.248,.05,13.841,2.482,.754,0x17151a)
 f.block(0,2.21,.041,13.914,.106,.854,0x413031,M.steel)
 f.block(0,4.716,.041,13.893,.067,.811,0x413031,M.steel)
 // Local Y stays vertical while the lower bezel leans toward the bar.
 let slots=0
 function screen(x,y,w,h,match){
  const face=(a,b)=>f.p(x+(a-.5)*w,y+h*b,.555+.049*b)
  f.block(x,y-.028,.39,w+.051,h+.056,.313,0x0c1114,M.enamel)
  const lo=(match?0:.5)+.003
  board.poly([face(0,0),face(1,0),face(1,1),face(0,1)],0xffffff,0,[.002,lo,.998,lo,.998,lo+.494,.002,lo+.494])
  f.block(x+w*.406,y-.017,.55,.014,.006,.006,0x9fefff,M.bulb)
  slots++
 }
 // A central wide panel, flanked by six smaller screens at either end.
 screen(.042,2.372,3.901,2.195,false)
 for(const sign of [-1,1]){
  for(let j=0;j<7;j++)f.block(sign*(2.074+.043*j),2.329,.497,.024,2.308,.109,0xa26740,M.oak)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)screen(sign*(3.125+1.481*i),2.522+j*1.014,1.407,.868,j===0)
 }
 const live=board.mesh('Boylston · thirteen synchronized screens')
 live.receiveShadow=live.castShadow=false
 v.group.add(live)
 let last=-1,previous
 function tick(t,near=true){
  const frame=floor(t*(near?15:3))
  if(last===frame&&near===previous)return
  last=frame;previous=near
  c.save();show(c,t);c.translate(0,342);field(c,t);c.restore()
  texture.needsUpdate=true
 }
 tick(0)
 return {tick,slots}
}
