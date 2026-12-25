import * as T from 'three'

import {areaDetail} from '../publicWorks.js'
import {air} from '../atmosphere.js'

// Shared by the park and trailer. The surveyed masonry remains behind
// the portico, as a solid interior and a shell for the distant skyline.
// The State House, Boston, Massachusetts (1921), p. 22 gives
// the dome, cupola, gallery and central front dimensions. Visual references
// include the Secretary of the Commonwealth’s welcome brochure (p. 1)
// and the cupola photo at mass.gov/info-details/firsts-in-the-massachusetts-state-legislature.
// Local +Z points out over Beacon Street. Coordinates come from the
// municipal survey mesh in the game. All heights are in world metres.
const x0=931.02,z0=-463.18,angle=Math.atan2(5.66,27.36)
const {sin,cos,PI}=Math
const tau=2*PI
export function point(x,y,z){
 return [x0+cos(angle)*x+sin(angle)*z,y,z0-sin(angle)*x+cos(angle)*z]
}

const cream=0xf7f0d8,stone=0xc7b99d,cove=0xa79d84,white=0xfffbef
const glass=0x243440,brass=0xe5ae3e,lead=0x3c494b,brick=0x9e503b

function trim(root){
 const geo=new Map(),paint=new T.MeshStandardMaterial({roughness:.73})
 paint.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 course; varying float depthFromFront;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 a=(instanceMatrix*vec4(transformed,1.)).xyz;
   course=vec2(a.x+a.z,a.y);
   depthFromFront=a.z;
   #include <project_vertex>
  `)
  shader.uniforms.houseNight=air.bdDark
  shader.fragmentShader='varying vec2 course; varying float depthFromFront; uniform float houseNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Deep returns under the portico see less of the sky, especially
   // close to the ceiling. Limit the ambient falloff to the recessed bay.
   if(abs(course.x-depthFromFront)<13.91&&course.y>36.&&course.y<48.4){
    float recess=1.-smoothstep(13.7,16.4,depthFromFront);
    diffuseColor.rgb*=1.-recess*(.21+.26*smoothstep(42.,48.4,course.y));
   }
   if(diffuseColor.r>2.41*diffuseColor.g&&diffuseColor.b<.115){
    vec2 t=course*vec2(3.68,9.6);
    t.x+=.5*mod(floor(t.y),2.);
    float noise=fract(sin(dot(floor(t),vec2(12.47,57.29)))*2350.);
    diffuseColor.rgb*=.86+.22*noise;
    float line=abs(fract(t.y)-.5);
    float joint=(1.-smoothstep(.032,.054+fwidth(t.y)*.3,line))*(1.-smoothstep(.62,1.6,fwidth(t.y)));
    diffuseColor.rgb+=vec3(.052,.04,.033)*joint;
   }
  `).replace('#include <opaque_fragment>',`
   // Warm floodlight on the columns and cupola, with a lower level on brick.
   float h=course.y;
   float along=abs(course.x-depthFromFront);
   float portico=smoothstep(14.7,16.2,depthFromFront)*(1.-smoothstep(13.95,14.5,along));
   float flood=(.065+.134*portico)*smoothstep(27.,32.,h);
   flood+=.32*step(64.,h)+.16*smoothstep(52.,55.,h);
   vec3 light=diffuseColor.rgb*flood;
   if(diffuseColor.b>.033&&diffuseColor.b<.059&&diffuseColor.r<.027&&h>30.){
    float bay=floor((course.x-depthFromFront)/3.937+.5)+37.*step(44.,h);
    light+=vec3(.42,.239,.096)*smoothstep(.15,.61,cos(bay*2.67));
   }
   outgoingLight+=light*houseNight*vec3(1.,.815,.534);
   #include <opaque_fragment>
  `)
 }
 const temp=new T.Object3D()
 function part(key,shape,x,y,z,w,h,d,color,yaw=0,tilt=0){
  if(!geo.has(key))geo.set(key,{geometry:shape(),rows:[]})
  temp.position.set(x,y,z)
  temp.scale.set(w,h,d)
  temp.rotation.set(0,yaw,tilt,'YXZ')
  temp.updateMatrix()
  geo.get(key).rows.push([temp.matrix.clone(),new T.Color(color)])
 }
 const block=(...args)=>part('box',()=>new T.BoxGeometry(),...args)
 function post(x,z,from,to,r,color,n=18,top=r){
  const ratio=top/r
  part('post'+n+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n),x,(from+to)*.5,z,r,to-from,r,color)
 }
 function finish(){
  for(const {rows,geometry} of geo.values()){
   const m=new T.InstancedMesh(geometry,paint,rows.length)
   rows.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   m.castShadow=m.receiveShadow=true;m.userData.sunCaster=3
   root.add(m)
  }
 }
 return {block,post,finish}
}

function leaf(root){
 // A vertical joint in the gilded copper sheeting catches a different
 // part of the sky as the camera travels around the curved surface.
 // One controlled highlight. A Phong hotspot over the reflected sun
 // burned a white hole through the seams on the curved gold leaf.
 const metal=new T.MeshPhongMaterial({color:0xcd9330,specular:0x090600,shininess:36})
 metal.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 lining;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nlining=uv;')
  s.fragmentShader='varying vec2 lining;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
   vec3 R=reflect(-V,N);
   float sky=smoothstep(-.17,.42,R.y);
   float sun=max(0.,dot(R,normalize(inverseTransformDirection(directionalLights[0].direction,viewMatrix))));
   vec2 t=lining*vec2(64.,12.);
   vec2 seam=smoothstep(vec2(0),fwidth(t)+vec2(.022,.016),abs(fract(t+.5)-.5));
   float tiles=.929+.081*fract(sin(dot(floor(t),vec2(73.171,84.145)))*253.39);
   float horizon=exp(-13.*abs(R.y-.062));
   float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
   vec3 ground=vec3(.12,.047,.012);
   vec3 air=vec3(.52,.313,.076)+vec3(.07,.094,.047)*N.y;
   vec3 leaf=mix(ground,air,sky)+vec3(.13,.06,.018)*horizon;
   vec3 glint=vec3(1.,.74,.276)*(.25*pow(sun,7.)+.51*pow(sun,91.));
   vec3 grain=leaf*(.87+.22*edge)+glint+.49*outgoingLight;
   outgoingLight=grain*(.9+.1*seam.x*seam.y)*tiles;
   #include <opaque_fragment>
  `)
 }
 const profile=[[8.095,57.75],[8.095,58.9],[8.025,59.89],[7.91,60.69],[7.62,61.58],
  [7.19,62.54],[6.55,63.48],[5.72,64.32],[4.83,65.05],[3.83,65.66],[2.66,66.13],[1.28,66.46],[.01,66.58]]
 const m=new T.Mesh(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),128),metal)
 m.castShadow=true;m.userData.sunCaster=3
 root.add(m)
}

function crown(root,{post,block}){
 // 53-foot dome with a 24-foot cupola and an 18 ft 6 in gallery.
 leaf(root)
 const ring=(a,b,r,c,n=96,R=r)=>post(0,0,a,b,r,c,n,R)
 ring(53,57.63,8.01,cream)
 ring(56.91,57.11,8.32,cove)
 ring(57.11,57.33,8.53,white,96,8.66)
 ring(57.33,57.65,8.69,cream)
 ring(57.65,57.84,8.77,white)
 ring(57.84,58.01,8.21,brass)
 for(let j=0;j<24;j++){
  const a=tau*j/24,X=sin(a),Z=cos(a)
  block(8.01*X,55.1,8.01*Z,1.14,3.35,.1,glass,a)
  block(8.08*X,55.1,8.08*Z,.06,3.35,.092,stone,a)
 }
 ring(65.96,66.23,2.9,cove)
 ring(66.23,66.48,3.09,white)
 ring(66.48,70.11,2.68,cream,32)
 for(let j=0;j<12;j++){
  const a=tau*j/12,X=sin(a),Z=cos(a),b=a+PI/12
  block(2.68*X,68.35,2.68*Z,.83,2.68,.08,glass,a)
  block(2.74*X,68.35,2.74*Z,.065,2.68,.09,stone,a)
  block(2.755*X,68.78,2.755*Z,.83,.062,.086,stone,a)
  const x=2.76*sin(b),z=2.76*cos(b)
  post(x,z,66.48,69.965,.126,white)
  post(x,z,69.78,69.99,.189,cream)
  for(let k=0;k<5;k++){
   const t=a+k*tau/60
   post(2.96*sin(t),2.96*cos(t),66.42,67.12,.053,white,8)
  }
 }
 ring(67.04,67.145,3.067,white)
 ring(69.96,70.18,2.89,stone)
 ring(70.18,70.32,3.02,white)
 ring(70.32,70.75,2.84,cream,48,1.95)
 ring(70.75,72.82,1.85,cream,24)
 for(let j=0;j<8;j++){
  const a=tau*j/8
  block(1.845*sin(a),71.8,1.845*cos(a),.72,1.81,.095,glass,a)
  post(1.95*sin(a+PI/8),1.95*cos(a+PI/8),70.75,72.95,.109,white,12)
 }
 ring(72.8,73.03,2.15,white)
 ring(73.03,73.72,2.15,lead,48,1.77)
 ring(73.72,74.36,1.77,lead,48,.46)
 ring(74.36,74.56,.34,brass)
 ring(74.54,74.98,.3,brass,16,.43)
 ring(74.98,75.82,.43,brass,16,.01)
}

function facade(root,{post,block}){
 function band(x,d,w,y,h,depth,paint){
  block(x,y,d,w,h,depth,paint)
 }
 function coping(x,d,w,h){
  band(x,d,w+.38,h-.73,.2,.61,cove)
  band(x,d,w+.37,h-.59,.13,.73,cream)
  band(x,d,w+.24,h-.35,.36,.56,stone)
  band(x,d,w+.78,h-.13,.19,.96,white)
  band(x,d,w+.79,h,.07,1.03,lead)
 }
 function rail(x,d,y,w,n){
  band(x,d,w,y+.08,.16,.31,stone)
  band(x,d,w,y+.98,.12,.33,cream)
  band(x,d,w+.07,y+1.09,.12,.41,white)
  for(let i=0;i<=n;i++){
   const a=x+w*(i/n-.5)
   if(i%10===0){
    block(a,y+.54,d,.34,1.08,.43,cream)
    block(a,y+1.18,d,.46,.14,.51,white)
   }else{
    post(a,d,y+.154,y+.92,.074,cream,8)
    post(a,d,y+.26,y+.53,.104,white,8,.079)
   }
  }
 }
 function pediment(x,d,y,w,h,depth,roof=false){
  const triangle=new T.Shape()
  triangle.moveTo(-w/2,0)
  triangle.lineTo(w/2,0);triangle.lineTo(0,h);triangle.closePath()
  const mesh=new T.Mesh(new T.ExtrudeGeometry(triangle,{depth,bevelEnabled:false}),new T.MeshStandardMaterial({color:roof?lead:brick}))
  mesh.position.set(x,y,d-depth)
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.sunCaster=2;root.add(mesh)
  if(roof){coping(x,d,w,y);return}
  const a=Math.atan2(h,w*.5),length=Math.hypot(h,w*.5)+.29
  for(const sign of [-1,1]){
   for(const [dy,p,t,c] of [[-.21,.05,.18,cove],[0,.12,.29,cream],[.23,.17,.21,white],[.39,.18,.077,lead]]){
    block(x+sign*w*.25,y+h*.5+dy,d+p,length,t,.38,c,0,-sign*a)
   }
  }
  coping(x,d,w,y)
 }
 function arch(x,d,y,w,h,gate=false){
  const r=w*.5,H=y+h-r,base=gate?0x201f20:glass
  const u=gate?0x783f2f:cream
  block(x,H-h/2+r/2,d,w,h-r,.128,base)
  for(const s of [-1,1]){
   const X=x+s*(r+.093)
   block(X,H-h/2+r/2,d+.02,.19,h-r,.22,u)
   block(X,H,d+.06,.37,.19,.39,stone)
  }
  for(let j=0;j<26;j++){
   const da=PI/26,a=da*(j+.5)
   const X=cos(a),Y=sin(a)
   block(x+X*r*.5,H+Y*r*.5,d-.033,r+.053,r*.124,.087,base,0,a)
   block(x+X*(r+.09),H+Y*(r+.09),d+.049,.18,(r+.104)*da,.235,j%2?u:gate?0x8c4934:white,0,a)
   if(j%4===0)block(x+X*r*.5,H+Y*r*.5,d+.079,r,.043,.075,stone,0,a)
  }
  for(const s of [-1,1])block(x+s*w*.208,H-h/2+r/2,d+.085,.056,h-r,.07,gate?lead:stone)
  if(!gate){
   for(let j=1;j<=4;j++)block(x,y+(h-r)*j/5,d+.083,w,.049,.068,stone)
  }else{
   block(x,H-h/2+r/2,d+.084,.13,h-r,.081,lead)
  }
  block(x,H,d+.103,w,.14,.09,stone)
  block(x,y,d+.039,w+.53,.19,.39,cream)
  block(x,y+h+.12,d+.18,.32,.48,.29,white)
 }
 function sash(x,d,y,w,h){
  block(x,y,d,w,h,.17,stone)
  block(x,y,d+.066,w-.17,h-.2,.11,glass)
  block(x,y,d+.133,.059,h-.2,.08,cream)
  for(let j=-1;j<=1;j++)block(x,y+j*h*.222,d+.145,w-.16,j?.04:.079,.086,stone)
  block(x,y+h/2,d+.13,w+.26,.21,.27,cream)
  block(x,y-h/2,d+.13,w+.27,.165,.26,cream)
 }
 // The municipal model has a solid wall in place of the colonnade. A
 // second, recessed row of arched windows sits behind the eight columns.
 block(0,39,13.31,28.08,22.81,.55,0x884132)
 block(0,29.47,15.12,28.14,12.24,3.39,brick)
 band(0,16.88,28.32,29.58,.37,.36,stone)
 for(let j=-3;j<=3;j++){
  const x=j*3.937
  arch(x,16.942,29.69,2.84,4.72,Math.abs(j)<=1)
  arch(x,13.742,36.7,2.14,6.24)
  sash(x,13.744,45.81,1.87,2.74)
 }
 for(const side of [-1,1])block(14.01*side,41.8,14.62,.34,13.04,2.67,0x944836)
 coping(0,16.881,28.22,35.89)
 band(0,15.061,28.76,35.779,.31,4.42,stone)
 rail(0,16.942,35.916,27.56,70)
 for(let j=0;j<8;j++){
  const a=(j-3.5)*3.937,z=16.283
  block(a,36.213,z,1.514,.658,1.52,cream)
  for(const [y,Y,r,R,c]of [[36.49,36.74,.768,.733,white],[36.74,36.93,.638,.607,stone],
   [36.93,37.07,.646,.648,cream],[37.07,47.31,.612,.5,white],
   [47.31,47.42,.59,.59,stone],[47.42,48.05,.568,.73,cream]]){
   post(a,z,y,Y,r,c,24,R)
  }
  for(let k=0;k<16;k++){
   const alpha=tau*k/16
   block(a+.61*sin(alpha),47.77,z+.61*cos(alpha),.127,.578,.134,white,alpha)
  }
  block(a,48.18,z,1.55,.31,1.55,white)
 }
 for(const [y,h,w,p,c] of [[48.413,.22,28.22,4.62,cream],[48.603,.14,28.49,4.73,white],
  [49.046,.76,28.17,4.42,stone],[49.59,.33,28.54,4.79,cream],[49.85,.18,28.83,5.03,white]]){
  band(0,14.98,w,y,h,p,c)
 }
 for(let j=-30;j<=30;j++)block(.459*j,49.37,17.352,.223,.29,.351,white)
 pediment(0,17.24,50.43,28.6,4.239,4.43)
 // A second, lower-contrast gable forms the base of the roof drum.
 block(0,53.37,9.981,19.73,5.68,.63,0x904330)
 for(let j=-3;j<=3;j++)sash(j*2.78,10.445,53.75,1.43,2.52)
 pediment(0,10.323,56.17,20.15,2.069,1.11,true)
 for(const side of [-1,1]){
  const a=20.18*side
  block(a,38.8,9.24,12.49,24.64,.46,brick)
  band(a,9.524,12.48,29.5,.37,.296,stone)
  band(a,9.52,12.44,35.52,.369,.39,cream)
  band(a,9.46,12.61,49.61,.71,.42,cream)
  coping(a,9.51,12.41,51.1)
  rail(a,9.51,51.14,12.47,30)
  for(let j=-1;j<=1;j++){
   const x=a+j*3.69
   sash(x,9.564,32.482,1.73,3.18)
   arch(x,9.583,36.76,2.386,6.67)
   sash(x,9.564,46.44,1.878,2.69)
  }
 }
 // Granite stair from the Beacon Street walk.
 for(let j=0;j<15;j++){
  const d=17.28+j*.432,y=29.688-j*.191
  block(0,y-1.51,d,14.14,3,.446,0xad9f8a)
  block(0,y,d,14.16,.077,.469,0xe0d3bd)
 }
}


// Both flags are drawn on small, deforming fabric meshes. Their poles
// stand on the State House lawn between the portico and the iron fence.
function fabric(root,x,y,d,us){
 const canvas=document.createElement('canvas')
 canvas.width=us?494:440;canvas.height=260
 const p=canvas.getContext('2d')
 p.fillStyle='#fff9e8';p.fillRect(0,0,canvas.width,260)
 if(us){
  p.fillStyle='#b91e31'
  for(let j=0;j<13;j+=2)p.fillRect(0,j*20,494,20)
  p.fillStyle='#162e5f';p.fillRect(0,0,199,140)
  p.fillStyle='#ffffff'
  for(let j=0;j<9;j++)for(let k=0;k<6-j%2;k++){
   p.beginPath()
   for(let m=0;m<10;m++){
    const r=m%2?2.84:6.81,t=m*PI*.2
    p.lineTo((k+.5+j%2*.5)*33.16+sin(t)*r,(j+1)*14-cos(t)*r)
   }
   p.fill()
  }
 }else{
  p.lineWidth=5;p.strokeStyle='#c69221';p.fillStyle='#18396b'
  p.beginPath();p.moveTo(173,66);p.lineTo(220,55);p.lineTo(267,66)
  p.bezierCurveTo(268,149,264,157,220,188)
  p.bezierCurveTo(176,157,172,149,173,66)
  p.fill();p.stroke()
  p.fillStyle='#d3a035';p.beginPath();p.arc(220,82,8,0,tau);p.fill()
  p.fillRect(209,92,22,39);p.fillRect(212,125,6,37);p.fillRect(222,125,6,37)
  p.fillRect(198,96,4,57);p.fillRect(237,89,4,63)
  p.beginPath();p.arc(220,139,72,.3,PI-.3);p.lineWidth=14;p.strokeStyle='#1d4272';p.stroke()
  p.fillRect(195,32,50,9);p.fillRect(167,26,59,4)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(1,1,36,10)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.83}))
 mesh.position.set(x,y,d);mesh.frustumCulled=false;mesh.userData.animated=true
 root.add(mesh)
 const {position,uv}=geo.attributes
 return t=>{
  for(let j=0;j<position.count;j++){
   const u=uv.getX(j),v=uv.getY(j),a=9*u-3.92*t+.65*v
   const w=u*(us?4.68:4.18)
   position.setXYZ(j,w*.87+.082*u*sin(a),2.47*(v-1)-.56*u+.173*u*cos(a),
    .23*w+(.21+.316*u)*sin(a)*Math.min(1,u*6)+.093*u*sin(2.42*a))
  }
  position.needsUpdate=true
  geo.computeVertexNormals()
 }
}

function grounds(root,{post,block},g){
 const cloth=[],iron=0x212524
 const height=(a,d)=>{
  const [x,,z]=point(a,0,d)
  return g.height(x,z)
 }
 for(const sign of [-1,1]){
  const x=sign*21.4,d=27.65,h=height(x,d),top=h+20.8
  post(x,d,h-.15,h+.452,.71,cove)
  post(x,d,h+.43,h+1.17,.38,stone)
  post(x,d,h+1.14,top,.126,cream,12,.071)
  post(x,d,top,top+.24,.136,brass)
  cloth.push(fabric(root,x,top-.33,d,sign===-1))
  const z=45
  for(let j=0;j<8;j++){
   const a=sign*(5.2+j*4.84),y=height(a,z)
   const w=j===0?.95:.43
   block(a,y+.98,z,w,2.58,w,stone)
   block(a,y+2.27,z,w+.15,.18,w+.15,cream)
   post(a,z,y+2.36,y+2.57,w*.51,cove,8,w*.23)
   if(!j)continue
   const b=a-sign*2.42
   block(b,y+.12,z,4.87,.72,.53,stone)
   for(const v of [.63,1.85,2.04])block(b,y+v,z,4.84,.073,.12,iron)
   for(let k=1;k<21;k++)post(a-sign*k*.23,z,y+.44,y+2.18,.033,iron,6)
  }
 }
 return time=>cloth.forEach(wave=>wave(time))
}

// Keep the gilded dome visible across the river without submitting
// the columns, railing, sashes and animated flags on every distant shot.
export function bulfinch(scene,g){
 function section(name,radius,build){
  const root=new T.Group()
  root.name=name
  root.rotation.y=angle
  root.position.set(x0,0,z0)
  const parts=trim(root)
  const result=build(root,parts)
  parts.finish()
  areaDetail(scene,name,x0,z0,radius,root)
  root.updateMatrixWorld(true)
  return result
 }
 section('Massachusetts State House · dome',1511,crown)
 const wave=section('Massachusetts State House · Bulfinch front',611,(root,parts)=>{
  facade(root,parts)
  return grounds(root,parts,g)
 })
 wave(0)
 return wave
}
