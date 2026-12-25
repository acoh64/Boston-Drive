import * as T from 'three'
import {random} from './roads.js'
import {drape} from './relief.js'

// Low frequency repairs sit above the fine grain of both street maps.
// One repeating neutral map in world space keeps seams out of tile boundaries.
let wearMap
function pavingWear(){
 if(wearMap)return wearMap
 const page=document.createElement('canvas'),r=random(1037),size=1024
 page.width=page.height=size
 const c=page.getContext('2d')
 c.fillStyle='#808080';c.fillRect(0,0,size,size)
 for(let i=0;i<720;i++){
  const x=size*r(),y=size*r(),a=6+r()**3*103
  const ink=r()>.48?'152,139,126':'38,42,51'
  for(const u of [x,x>size/2?x-size:x+size])for(const v of [y,y>size/2?y-size:y+size]){
   if(u< -a||v< -a||u>size+a||v>size+a)continue
   const grad=c.createRadialGradient(u,v,0,u,v,a)
   grad.addColorStop(0,'rgba('+ink+',.16)');grad.addColorStop(1,'rgba('+ink+',0)')
   c.fillStyle=grad;c.fillRect(u-a,v-a,a*2,a*2)
  }
 }
 const line=(x,y,X,Y,jitter=3)=>{
  const k=Math.ceil(Math.hypot(X-x,Y-y)/6)
  for(let i=1;i<k;i++)c.lineTo(x+(X-x)*i/k+(r()-.5)*jitter,y+(Y-y)*i/k+(r()-.5)*jitter)
  c.lineTo(X,Y)
 }
 for(let i=0;i<12;i++){
  const w=23+r()*64,h=43+r()*175
  c.save();c.translate(139+r()*734,145+r()*724);c.rotate((i%3)*1.057)
  c.beginPath();c.moveTo(0,-h/2)
  line(0,-h/2,w,-h/2);line(w,-h/2,w,h/2);line(w,h/2,0,h/2);line(0,h/2,0,-h/2)
  c.closePath();c.fillStyle=i%4?'#25232834':'#c9c6bc22';c.fill()
  c.lineWidth=1.62;c.strokeStyle='#1b222944';c.stroke();c.restore()
 }
 for(let i=0;i<25;i++){
  let x=135+r()*754,y=135+r()*754,a=r()*6.28
  c.beginPath();c.moveTo(x,y)
  for(let j=0;j<10;j++){
   const X=x+Math.sin(a)*13,Y=y+Math.cos(a)*13
   if(j===4||j===7){line(x,y,x+r()*42-21,y+r()*42-21,5);c.moveTo(x,y)}
   line(x,y,X,Y,5);x=X;y=Y;a+=r()-.5
  }
  c.lineWidth=.78+r();c.strokeStyle='#19232a6e';c.stroke()
 }
 for(let i=0;i<16000;i++){
  c.fillStyle=i%2?'#e2dedb4a':'#241e1999'
  c.fillRect(r()*size,r()*size,1.9*r(),1.9*r())
 }
 wearMap=new T.CanvasTexture(page)
 wearMap.wrapS=wearMap.wrapT=T.RepeatWrapping
 wearMap.anisotropy=4
 return wearMap
}
export function weather(shader,strength){
 shader.uniforms.streetGrain={value:pavingWear()}
 shader.vertexShader='varying vec2 roadPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPos=(modelMatrix*vec4(position,1.)).xz;')
 shader.fragmentShader='varying vec2 roadPos;uniform sampler2D streetGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 wear=texture2D(streetGrain,roadPos/23.0).rgb;
  float local=1.-smoothstep(30.,125.,length(roadPos-cameraPosition.xz));
  diffuseColor.rgb*=max(vec3(.39),1.+(wear-.485)*local*(${strength}));
 `)
}
export function weatherPaving(material){
 material.userData.pavement=true
 material.onBeforeCompile=s=>weather(s,'1.4')
}

// Soft contact along the plinth. Split at the very same DEM triangle edges as
// the pavement. Only known commercial frontages receive this layer.
export function footings(scene,buildings,catalog){
 const pos=[],colors=[],index=[],drawn=new Set(),ids=new Set([1262,17797,2710,5356,5369,5362,16316,5152,3077,13072,4889])
 function edge([x,z],[X,Z],height){
  const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len
  const face=drape((p,n)=>{
   const start=pos.length/3
   for(let i=0;i<n;i+=2){
    const a=p[i]-x,b=p[i+1]-z,d=b*u-a*v,f=a*u+b*v
    const falloff=.52*Math.exp(-Math.max(0,d-.18)*2.2)*Math.min(1,Math.max(0,Math.min(f,len-f)*2.2))
    colors.push(.016,.009,.005,falloff)
    pos.push(p[i],height,p[i+1])
    if(i>=4)index.push(start,start+i/2-1,start+i/2)
   }
  })
  const depths=[.003,.19,.39,.82,1.89]
  for(let j=1;j<depths.length;j++){
   const l=depths[j-1],r=depths[j]
   for(let a=0;a<len;a+=.45){
    const b=Math.min(len,a+.45)
    const pt=(t,d)=>[x+t*u-d*v,z+t*v+d*u]
    const A=pt(a,l),B=pt(b,l),C=pt(b,r),D=pt(a,r)
    face(...A,...B,...C);face(...C,...D,...A)
   }
  }
 }
 for(const [,,,id,x,z,X,Z,,,type] of catalog.rows){
  if(!ids.has(id)||type!=='custom')continue
  if(id===3077||id===5152){
   if(drawn.has(id))continue
   drawn.add(id)
   const p=buildings[id].p,i=id===3077?6:0
   edge(p[i],p[i+1],id===3077?.055:.011)
  }else edge([x,z],[X,Z],id===1262?.054:id===13072?.026:id===5362||id===16316?.029:.004)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 geo.setIndex(index)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
 m.material.forceSinglePass=true
 m.name='Shopfront contact shadows'
 scene.add(m)
}

// Small cast-iron details. Offset them from the lane markings and keep them
// away from crosswalks. Positions are decorative, independent of collisions.
export function utilities(scene,g){
 const sheet=document.createElement('canvas'),r=random(8842)
 sheet.width=1024;sheet.height=256
 const c=sheet.getContext('2d')
 for(const [i,text] of ['BOSTON','CAMBRIDGE','SOMERVILLE','WATER'].entries()){
  c.save();c.translate(128+i*256,128)
  for(const [size,col] of [[125,'#393636'],[119,'#715c4d'],[108,'#242421'],[103,'#756962'],[99,'#36363a'],[88,'#464244']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,size,0,6.284);c.fill()
  }
  for(let n=0;n<5;n++){
   const radius=94-15*n,count=32-4*n
   for(let j=0;j<count;j++){
    c.rotate(2*Math.PI/count)
    c.fillStyle='#222225';c.fillRect(-5,radius-4,12,12)
    c.fillStyle='#82776a';c.fillRect(-6,radius-6,12,9)
    c.fillStyle='#605b56';c.fillRect(-6,radius-6,12,7)
   }
  }
  for(const sign of [-1,1]){
   c.fillStyle='#1c1c1e';c.fillRect(sign*80-9,-5,18,10)
  }
  c.fillStyle='#2e2b2d';c.fillRect(-76,-21,152,42)
  c.font='bold 23px Georgia';c.textAlign='center';c.fillStyle='#ae9e8e';c.fillText(text,0,8,145)
  for(let k=0;k<2300;k++){
   const x=240*r()-120,y=240*r()-120
   if(x*x+y*y>13700)continue
   c.fillStyle=r()>.5?'#30232266':'#f5c8a521';c.fillRect(x,y,r()*4,r()*3)
  }
  c.restore()
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-5,polygonOffsetFactor:-.08})
 const pos=[],uv=[],index=[]
 let x,z,i,scale,dx,dz
 const split=drape((p,n)=>{
  const base=pos.length/3
  for(let j=0;j<n;j+=2){
   const a=p[j]-x,b=p[j+1]-z
   pos.push(p[j],.004,p[j+1])
   uv.push((i+.5+(a*dx+b*dz)/scale*.99)*.25,.5+(b*dx-a*dz)/scale*.99)
   if(j>=4)index.push(base,base+j/2-1,base+j/2)
  }
 })
 for(const s of g.segments){
  const {a,b,road,w,len}=s
  if(!road.n||road.b||road.u||w<2.2||/motorway|trunk|service/.test(road.t))continue
  const end=len-b.cut-5
  for(let t=a.cut+6+r()*33;t<end;t+=35+r()*38){
   const y=(r()<.5?-1:1)*w*.34
   dx=s.dx;dz=s.dz;x=a.x+dx*t-dz*y;z=a.z+dz*t+dx*y
   const city=g.city(x,z)
   i=r()<.28?3:city==='Cambridge'?1:city==='Somerville'?2:0;scale=i===3?.384:.799
   const point=(u,v)=>[x+(dx*u-dz*v)*scale/2,z+(dz*u+dx*v)*scale/2]
   const A=point(-1,-1),B=point(1,-1),C=point(1,1),D=point(-1,1)
   split(...A,...B,...C);split(...C,...D,...A)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,mat);mesh.name='Street ironwork';mesh.receiveShadow=true
 scene.add(mesh)
}
