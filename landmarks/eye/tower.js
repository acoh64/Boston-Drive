import {fenestration} from '../curtain.js'
import {insignia} from './signs.js'

const concrete=0xded5c1,head=0xbfbba7,reveal=0xb7b4a7,lead=0x4e4e4e
const ground=.18,cap=79.14,pitch=3.792,row=4.398
const grid=x=>-35.281+x*pitch

// Bands of drawn curtains, an occasional privacy screen and the
// steep return of the walls behind the three-part, dark metal windows.
export const wards=`
  vec2 strips=abs(fract(vec2(wall.x*.476,depth*.342))-.5);
  float lit=step(.368,dice(seed+35.6));
  float lamp=step(strips.x,.237)*step(strips.y,.072)*lampY;
  vec3 inside=mix(vec3(.257,.298,.326),vec3(.776,.731,.621),step(1.7,wall.y));
  if(wall.y<.218)inside=vec3(.085,.109,.112);
  if(depth>6.35&&wall.y<2.12&&wall.x<1.146)inside=vec3(.082,.105,.104);
  vec2 pt=local+dir*vec2(.51,.462);
  float curtain=step(fract(pt.x/extent.x),dice(12.1+seed)*.91);
  float folds=.78+.14*cos(44.73*pt.x)+.12*sin(19.62*pt.x+seed);
  vec3 privacy=mix(vec3(.41,.496,.493),vec3(.67,.662,.529),dice(seed+7.1));
  inside=mix(inside,privacy*folds,curtain*.882);
  float shade=1.-smoothstep(.02,.191,min(local.y,height-local.y));
  vec3 glow=mix(vec3(1.,.74,.477),vec3(.699,.851,1.),dice(15.2+seed));
  inside+=vec3(1.,.961,.872)*lamp*lit*(1.-curtain)*3.63;
  vec3 inner=mix(inside,vec3(.037,.046,.058),shade)*mix(vec3(.45,.559,.79),glow,uNight);
  float ev=mix(.095,.014+.717*lit,uNight);
`
function screen(V,q,lo=ground,hi=cap){
 const {f,w}=q
 const e=fenestration(q,lo,hi,{tint:concrete,scale:1.116})
 function window(x,y,tall=false,wide=2.984){
  const h=tall?8.38:2.941
  e.aperture(x,y,wide,h,.509,{splay:.143,edge:.126,stone:0xe2ddcd})
  V.windows.open(f,x,y,-.506,wide,h,tall?3:1,tall?2:1)
  for(const t of [-1,1]){
   f.block(x+wide/6*t,y,-.471,.081,h,.109,lead)
   f.block(x+wide*.494*t,y,-.482,.056,h,.096,lead)
  }
  f.panel(x,y+.017,-.445,wide,.06,0x9c9b8d)
  if(tall){
   for(const a of [2.773,5.626])f.block(x,y+a,-.487,wide,.067,.088,lead)
   f.panel(x,y+2.91,-.437,wide,.982,0x5a6068,0,.74)
  }
 }
 function finish(start=0){
  for(let x=start;x<w-.15;x+=pitch/2)if(x>.15)e.seam(false,x,0x9a958b,.014)
  for(let i=-10;i<=7;i++){
   const y=45.14+i*row
   if(y>lo+.105&&y<hi-.04)e.seam(true,y,0x8b887e,.017)
  }
  e.finish()
  f.block(w/2,hi-.116,-.049,w,.116,.158,head)
 }
 return {e,finish,window}
}

function stack(x,o,low=true){
 for(let i=0;i<5;i++)o.window(x,45.976+i*row)
 o.window(x,36.078,true)
 if(low)for(let i=0;i<3;i++)o.window(x,10.79+i*row)
}
export const charlesCuts=[[-33.851,5.744],[-26.153,5.882],[-20.919,2.203]]
function riverside(V){
 const {f}=V
 // Draw this face from the common parcel origin. Shift its coordinate
 // frame, keeping all horizontal positions tied to the surveyed corner.
 const q=V.along(-38.5,0,0,0),o=screen(V,q)
 for(let i=0;i<7;i++)stack(grid(i)+38.5,o,i>=5)
 // Framed openings onto the brick wing instead of dark recess textures.
 for(const [x,w]of charlesCuts){
  const tall=w<3
  if(!tall){
   o.e.aperture(x+38.5,1.104,w,7.876,2.133,{splay:0,base:true})
   o.e.aperture(x+38.5,10.696,w,12.491,2.133,{splay:0})
   f.block(x,8.92,-1.014,w,.05,.48,reveal)
   f.block(x,8.829,-1.049,.84,.134,.324,0xffeacc,16)
  }else o.e.aperture(x+38.5,1.104,w,22.083,2.132,{splay:0,base:true})
 }
 o.finish(38.5+grid(0)-pitch*.5)
 // Flat letters held off the concrete. A small, offset silhouette sits
 // on the actual face so the depth remains clear from the parkway.
 insignia(V,f,-29.83,30.735,15.183)
 for(const i of [1,4])f.block(grid(i)+1.8,69.16,.014,.293,.245,.128,0x4a4541)
}
export const frontBays=[[12.162,22.576],[23.738,28.301],[29.42,35.657]]
function fruit(V){
 const q=V.along(0,0,0,-39.35),o=screen(V,q)
 const start=12.066
 for(let j=0;j<7;j++)stack(start+(j+.5)*pitch,o)
 for(const [l,r]of frontBays){
  o.e.aperture((l+r)/2,1.843,r-l,8.295,3.164,{splay:0,base:true})
  for(let j=l+1.006;j<r-.48;j+=2.371){
   q.f.lathe(j,-1.628,[[.15,10.152],[.123,10.092],[0,10.077]],0xfff9de,11,16)
  }
 }
 o.finish(start-3*pitch)
 return q
}
function returns(V){
 const rear=V.along(-5.88,-45.68,-56.37,-45.68)
 const o=screen(V,rear,30.5)
 for(let i=0;i<8;i++)stack(1.925+i*pitch,o,false)
 o.finish()
 for(const [a,b,c,d,h,t]of [
  [0,-39.35,-5.88,-39.35,30.5],[-5.88,-39.35,-5.88,-45.68,30.5],
  [-56.37,-45.68,-56.37,-17.59,33.96],
  [-56.37,-45.68,-56.37,-27.19,ground,33.96],
  [-56.37,-17.59,-38.5,-17.59,24.88],
  [-56.37,-17.59,-51.206,-17.59,ground,24.88],
  [-38.5,-17.59,-38.5,0,24.88],
  [-38.5,-2.142,-38.5,0,ground,24.88]
 ]){
  const q=V.along(a,b,c,d),s=screen(V,q,h,t)
  if(a===-56.37&&b===-45.68&&!t){
   for(let i=0;i<6;i++)stack(2.283+pitch*i,s,false)
  }
  s.finish(.94)
 }
}
export function tower(V){
 riverside(V);returns(V)
 return fruit(V)
}
