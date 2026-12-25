// Cache original shop graphics, street signs and printed details together.
// The face is a real quad in world coordinates, with no always-on labels.
import * as T from 'three'
import {batch} from './architectural.js'
import {staticTexture} from './staticBuffers.js'

export function ink(c,s,x,y,size,w,color='#fff',font='bold',align='center'){
 c.font=font.includes('px')?font:font+' '+size+'px Arial, sans-serif'
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
 c.fillText(s,x,y,w)
}
export function rect(c,x,y,w,h,color,r=0){
 c.beginPath();c.fillStyle=color
 if(r&&c.roundRect)c.roundRect(x,y,w,h,r)
 else c.rect(x,y,w,h)
 c.fill()
}
export function panelAtlas(size=1024,{brightness=1,lit=false,pack=false}={}){
 const shelf=new Map(),sheets=[]
 let img
 function next(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
  const opt={map,side:T.DoubleSide,alphaTest:.4,color:new T.Color().setScalar(brightness),vertexColors:true}
  const mat=lit?new T.MeshLambertMaterial(opt):new T.MeshBasicMaterial(opt)
  img={canvas,c:canvas.getContext('2d'),art:batch(T,mat),x:4,y:4,h:0,map};sheets.push(img)
 }
 function plate(name,w,h,paint){
  if(shelf.has(name))return shelf.get(name)
  if(w>size-8||h>size-8)throw Error('Sign exceeds the sheet')
  if(!img)next()
  // A long food hall mixes tall blades and narrow strips. Reuse the
  // closest-height free row across sheets before allocating another texture.
  let rack
  if(pack){
   let gap=Infinity
   for(const sheet of sheets){
    for(const row of sheet.rows||[]){
     if(row.x+w>size-4||row.h<h||row.h-h>=gap)continue
     rack=row;gap=row.h-h
    }
   }
   if(!rack){
    if(img.y+h>size-4)next()
    rack={c:img.c,art:img.art,x:4,y:img.y,h}
    img.y+=h+8
    const rows=img.rows??=[]
    rows.push(rack)
   }
  }else{
   if(img.x+w>size-4){img.y+=img.h+8;img.x=4;img.h=0}
   if(img.y+h>size-4)next()
   rack=img
  }
  const {x,y,art,c}=rack
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  paint(c,w,h);c.restore()
  rack.x+=w+8;rack.h=Math.max(rack.h,h)
  const u=(x+.6)/size,v=1-(y+h-.6)/size,U=(x+w-.6)/size,V=1-(y+.6)/size
  const uv=[u,v,U,v,U,V,u,V]
  const face=(points,tint=0xffffff,power=1)=>art.poly(points,tint,0,uv,power)
  function place(f,a,y,d,width,height=width*h/w,tint=0xffffff,power=1){
   const l=a-width/2,r=a+width/2
   face([f.p(l,y,d),f.p(r,y,d),f.p(r,y+height,d),f.p(l,y+height,d)],tint,power)
  }
  place.patch=(f,a,y,d,width,height,l,b,r,t,tint=0xffffff,power=1)=>{
   const pt=(i,j)=>f.p(a+width*i,y+height*j,d)
   const x=u+l*(U-u),X=u+r*(U-u),z=v+b*(V-v),Z=v+t*(V-v)
   art.poly([pt(l,b),pt(r,b),pt(r,t),pt(l,t)],tint,0,[x,z,X,z,X,Z,x,Z],power)
  }
  place.strip=(points,l,r,tint=0xffffff,power=1)=>{
   const x=u+l*(U-u),X=u+r*(U-u)
   art.poly(points,tint,0,[x,v,X,v,X,V,x,V],power)
  }
  place.face=face;shelf.set(name,place)
  return place
 }
 function finish(scene,name){
  const meshes=[]
  for(const s of sheets){
   staticTexture(s.map)
   const mesh=s.art.mesh(name)
   mesh.castShadow=false;mesh.receiveShadow=lit
   scene.add(mesh);meshes.push(mesh)
  }
  return meshes
 }
 return {plate,finish}
}
