import * as T from 'three'
import {speedAngle,tachAngle} from './state.js'

const rad=Math.PI/180
export function board(width,height,scale=1){
 const a=document.createElement('canvas')
 a.width=width*scale;a.height=height*scale
 const c=a.getContext('2d')
 const map=new T.CanvasTexture(a)
 map.anisotropy=6;map.colorSpace=T.SRGBColorSpace
 c.scale(scale,scale)
 return {map,c}
}

// All lettering, ticks and symbols are in the actual dial planes, in mm.
// The side wells are 13 mm farther behind the reveal than the speedometer.
export function printedDials(){
 const {map,c}=board(400,180,6)
 map.flipY=false
 c.translate(200,90);c.scale(1,-1)
 const ivory='#f6f8f5',gray='#d1d7d7',gold='#e5af70',red='#ff4b36',black='#090b0d'
 function box(x,y,w,h,color,r=.2){
  c.fillStyle=color;c.beginPath()
  c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()
 }
 function print(x,y,s,h,color,width,italic=false){
  c.save();c.translate(x,y-.1);c.scale(.93,-1)
  c.textBaseline='middle';c.textAlign='center'
  c.font=(italic?'italic ':'')+'bold '+h+'px "Arial Narrow",Arial,sans-serif'
  c.fillStyle=color;c.fillText(s,0,0,width);c.restore()
 }
 function stroke(width,color,...path){
  c.beginPath()
  for(const [x,y]of path)c.lineTo(x,y)
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function arc(x,y,r,a,b,t,color){
  c.beginPath();c.arc(x,y,r,a*rad,b*rad)
  c.lineWidth=t;c.strokeStyle=color;c.stroke()
 }
 const at=(x,y,r,a)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)]
 function tick(x,y,r,R,deg,w,col){stroke(w,col,at(x,y,r,deg),at(x,y,R,deg))}
 box(0,0,400,180,black)
 for(const [x,y,r]of [[0,0,58],[-103,-18,55],[116,-23,56]]){
  const f=c.createRadialGradient(x,y,r*.23,x,y,r)
  f.addColorStop(0,'#101217');f.addColorStop(.78,'#17191e');f.addColorStop(1,'#101115')
  c.beginPath();c.arc(x,y,r,0,rad*360);c.fillStyle=f;c.fill()
 }
 for(let mph=0;mph<=140;mph+=2){
  const a=speedAngle(mph),m=mph%10===0
  tick(0,0,m?49.3:52.1,55.15,a,m?1.32:.54,m?ivory:gray)
  if(mph%20===0)print(...at(0,0,42.4,a),mph,8.84,ivory,16.2,true)
 }
 for(let km=0;km<=220;km+=10){
  const a=speedAngle(km/1.609344),m=km%20===0
  tick(0,0,m?29.87:31.13,32.83,a,m?.69:.37,gold)
  if(m)print(...at(0,0,26.42,a),km,4.38,gold,9)
 }
 print(0,36.5,'MPH',3.57,gray,11)
 print(0,16,'km/h',3.17,gold,11)
 box(0,-31,47.14,12.7,'#000304',1.6)
 box(0,-31.25,46.34,11.5,'#363836',1.1)
 box(0,-31,45.55,11.44,'#151918',1.02)
 print(0,-45,'CRUISE',3.36,'#273632',21)
 print(39,-21,'TRAC',3.12,'#272b29',11)
 print(39,-24,'OFF',3.12,'#272b29',10)
 // The red sector starts at the end of the V6's working range.
 c.save();c.translate(0,-7.6)
 arc(-103,-18,51.2,tachAngle(8000)-1.86,tachAngle(6300),4.42,'#cb281d')
 for(let rpm=0;rpm<=8000;rpm+=200){
  const m=rpm%1000===0,a=tachAngle(rpm),color=rpm>6300?red:ivory
  tick(-103,-18,m?47.4:50,53.21,a,m?1.22:.63,rpm>6300?'#ff9c77':m?color:gray)
  if(m)print(...at(-103,-18,41.42,a),rpm/1000,8.24,color,8.4)
 }
 print(-101,8,'x1000 r/min',4.44,gray,24)
 c.restore()
 print(-123,-47,'BRAKE',4.66,red,18.3)
 for(const [x,y,color,s,h]of [[-92,-36,gold,'ABS',2.94],[-106,-46,red,'!',5.8]]){
  arc(x,y,4,0,360,.57,color)
  for(const a of [0,180])arc(x,y,5.41,-39+a,39+a,.65,color)
  print(x,y,s,h,color,6.7)
 }
 box(-119,-34,9,5.7,red,.42);box(-119,-34,7.65,4.3,black,.14)
 for(const u of [-2.46,2.46]){
  box(-119+u,-30.8,1.8,1.5,red)
  box(-119+u,-33.8,1.8,.52,red)
 }
 box(-116.54,-33.8,.53,1.93,red)
 for(let i=0;i<7;i++){
  const x=i===6?89:79,y=-11-8*Math.min(i,5)
  box(x,y,7.02,7.19,'#373b3c',.79)
  print(x,y,'PRND32L'[i],6.36,ivory,5.5)
 }
 // Fuel above coolant. Their own short pointers and caps move with
 // respect to the centers of these sectors, independently of RPM.
 for(const [x,y,deg,s]of [[96,-.7,44,'FE'],[129,-32,47,'HC']]){
  const fuel=s==='FE'
  for(let i=0;i<=8;i++){
   const a=deg*(1-i*.25),m=i%4===0
   tick(x,y,m?24.1:27,29.83,a,m?1.3:.71,(fuel?i===8:!i)?red:ivory)
   if(!i||i===8)print(...at(x,y,34.32,a),s[i?1:0],7.17,ivory,7.4)
  }
 }
 function pump(x,y,col){
  box(x,y,5.1,7.5,col,.75)
  box(x,y+1.68,3.54,2.65,black,.21)
  box(x,y-3.8,7.22,.84,col)
  stroke(.8,col,[x+2,y-.5],[x+3.62,y-.5],[x+3.62,y-2.12],[x+5.03,y-2.12],
   [x+5.03,y+1.96],[x+3.5,y+3.38])
 }
 pump(95,13,ivory)
 print(99,-13,'FUEL DOOR',3.56,gray,19.9)
 c.beginPath();c.moveTo(86,-13);c.lineTo(88.7,-11.6);c.lineTo(88.7,-14.4)
 c.fillStyle=gray;c.fill()
 pump(105,-26,'#ffae37')
 for(const h of [-47,-50])stroke(.74,ivory,...Array.from({length:7},(_,i)=>[122+2*i,h+(i%2)*1.18]))
 box(128,-41.5,1.65,8.78,ivory)
 arc(128,-44,1.27,0,360,2.6,ivory)
 for(let i=0;i<3;i++)box(129.17,-38-1.79*i,3.28,.76,ivory)
 return map
}

// Tiny separately backlit apertures keep their color even at night.
// The opaque warning layer is lit for the bulb check and the parking
// brake. In normal driving it should be almost invisible behind the lens.
export function dialMaterial(uniforms){
 const material=new T.MeshBasicMaterial({map:printedDials(),side:T.DoubleSide,toneMapped:false})
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform vec4 bdDash,bdWarn;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 mm=(vMapUv-.5)*vec2(400.,-180.);
   float lum=bdDash.a;
   vec3 tone=mix(vec3(.966),vec3(.809,.954,.788),lum);
   vec3 c=diffuseColor.rgb;
   if(mm.x>74.9 && mm.x<83.1 && mm.y<-7.1 && mm.y>-55.){
    float pos=round((-mm.y-11.)*.125);
    vec3 green=vec3(.092,1.,.289);
    vec3 glow=pos==1.?vec3(1.,.38,.041):green;
    if(abs(pos-bdWarn.x)<.2)c=c*glow*2.13+glow*.139;
    else c*=.25;
   }else if(mm.x>84.9 && mm.x<93. && abs(mm.y+51.)<4.)c*=.24;
   else if(mm.x<-83. && mm.x>-134. && mm.y<-28. && mm.y>-54.){
    float power=mm.y<-41. && mm.x<-100.?max(bdWarn.y,bdWarn.z):bdWarn.z;
    if(c.r>.04)c=mix(vec3(.012,.013,.012),c*1.86,power);
   }else if(mm.x>100. && mm.x<111. && mm.y<-20. && mm.y>-32.){
    if(c.r>.04)c=mix(vec3(.019,.016,.011),c*1.69,max(bdWarn.w,bdWarn.z));
   }else c*=tone;
   diffuseColor.rgb=c;
  `)
 }
 material.customProgramCacheKey=()=>'backlit-instruments'
 return material
}
