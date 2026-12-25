import * as T from 'three'
import {PI,TAU,sin,cos,hypot,random} from './roads.js'
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function batch(){
 const a=[],col=[],c=new T.Color()
 function point(q,r,s){a.push(...q,...r,...s);for(let i=0;i<3;i++)col.push(c.r,c.g,c.b)}
 function face(q,r,s,t,color){c.set(color);point(q,r,s);point(s,t,q)}
 function triangle(q,r,s,color){c.set(color);point(q,r,s)}
 function box(x,y,z,w,h,d,color,angle=0){
  const co=cos(angle),si=sin(angle)
  const corners=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(w*u*co-d*v*si)/2,t,z+(w*u*si+d*v*co)/2])
  const low=corners(y-h/2),up=corners(y+h/2)
  for(let i=0;i<4;i++){let j=(i+1)%4;face(low[i],up[i],up[j],low[j],color)}
  face(up[0],up[3],up[2],up[1],color)
  face(low[0],low[1],low[2],low[3],color)
 }
 function taper(x,z,y,r,Y,R,color){
  for(let i=0;i<8;i++){
   const p=(j,h,d)=>[x+d*cos((j+.5)*TAU/8),h,z+d*sin((j+.5)*TAU/8)]
   face(p(i,y,r),p(i,Y,R),p(i+1,Y,R),p(i+1,y,r),color)
  }
 }
 function build(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
  const o=new T.Mesh(g,material);o.receiveShadow=o.castShadow=true
  return o
 }
 return {box,taper,face,triangle,build}
}
// Separate local batches allow the harbor and the upper river to cull
// independently. Positions are illustrative and stay clear of mapped land.
function boats(scene,g){
 const rand=random(7819)
 for(const [x0,z0,w,d,count] of [
  [2660,80,1900,865,32],[4410,820,1390,470,13],
  [2680,2420,1600,800,30],[4420,2650,1390,640,13],
  [-4740,-1540,2080,1720,45],[-1550,-5810,2330,1670,45]
 ]){
  const {box,face,triangle,build}=batch(),used=[]
  function hull(x,z,a,L,ferry){
   const point=(u,y,v)=>[x+L*(u*cos(a)-v*sin(a)),y*L,z+L*(u*sin(a)+v*cos(a))]
   const part=(u,y,v,w,h,d,c)=>{
    const [X,Y,Z]=point(u,y,v)
    box(X,Y,Z,w*L,h*L,d*L,c,a)
   }
   const outline=[[-.48,-.11],[-.04,-.137],[.28,-.11],[.52,0],[.28,.11],[-.04,.137],[-.48,.11]]
   for(let i=0;i<outline.length;i++){
    const [u,v]=outline[i],[s,t]=outline[(i+1)%outline.length]
    const A=point(u,.09,v),B=point(s,.09,t)
    face(point(u*.87,-.03,v*.71),A,B,point(s*.87,-.03,t*.71),ferry?0x214665:white)
    triangle(A,point(0,.09,0),B,0xc2bfac)
   }
   if(ferry){
    part(-.03,.13,0,.69,.09,.208,white)
    part(-.03,.15,0,.7,.038,.212,0x304659)
    part(-.045,.188,0,.75,.022,.24,white)
    part(.105,.218,0,.26,.058,.164,0x243f58)
    part(.105,.248,0,.29,.018,.18,white)
    part(-.19,.245,0,.1,.10,.07,0xcb5537)
    part(-.19,.303,0,.102,.018,.072,0x233440)
    for(let i=-4;i<=3;i++)part(.088*i,.148,0,.012,.044,.215,white)
    return
   }
   part(-.016,.13,0,.355,.084,.195,0x34516a)
   part(-.016,.18,0,.37,.021,.211,white)
   part(.038,.73,0,.011,1.42,.011,0x8e877b)
   if(rand()>.38){
    face(point(.048,.22,0),point(.052,1.37,0),point(.061,1.34,0),point(.47,.22,.03),white)
    face(point(.026,.23,0),point(.024,1.07,0),point(.01,1.04,0),point(-.437,.28,-.045),rand()<.23?0xbc4d36:0xe5d3b5)
   }
  }
  for(let i=0;i<count;i++){
   const x=x0+rand()*w,z=z0+rand()*d
   if(!g.water.contains(x,z)||g.nearest(x,z)?.d<35||used.some(p=>hypot(p.x-x,p.z-z)<47))continue
   if(![[-32,0],[32,0],[0,-32],[0,32]].every(([dx,dz])=>g.water.contains(x+dx,z+dz)))continue
   const ferry=x0>0&&z0<1000&&!used.length
   hull(x,z,rand()*.78-.44,ferry?29:7+rand()*5,ferry)
   used.push({x,z})
  }
  if(used.length)scene.add(build())
 }
}
export function river(scene,g){
 boats(scene,g)
}
const white=0xf3f3ef
