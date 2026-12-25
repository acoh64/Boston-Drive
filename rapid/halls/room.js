import {tunnelHalf,platformHeight} from '../red.js'

export const sides=[-1,1], H=platformHeight, end=tunnelHalf, edge=1.615
export const balcony=4.967
export const overlooks=t=>abs(t)>end/4&&abs(t)<end/2
export const steel=0xaab0ae, graphite=0x353c3d, ink=0x181e21, red=0xce262b
export const cream=0xf3f1e6, lamp=0xeaffff, brass=0xc69954, hazard=0xffc938
const {abs,cos,PI,sqrt}=Math

// Platform depth (islands end at the axis), shoulder and crown height,
// wall tile, lower course, paving, ceiling, steelwork, lamp colour.
const finishes={
 alfcl:[0,6.06,6.06,0xb55d40,0x844734,0xc6815e,0xb2ada1,0xda3930,0xffeacf],
 davis:[0,6.64,6.64,0x9c938a,0x764736,0xb3694f,0x88817c,0x686f71,0xffe6bb],
 portr:[8.68,4.18,8.42,0xbcb3a4,0x928778,0xb58a69,0xbdb8ad,0x70584a,0xffefce],
 harsq:[6.57,5.12,5.8,0xeee3ce,0xb2967b,0xb5a799,0x9e9c92,0xd93729,lamp],
 cntsq:[5.79,5.24,5.24,0xf2efde,0xd3d1ba,0xaa9384,0x928d82,0xe7e3d8,0xf5ffed],
 knncl:[6.12,5.76,5.76,0xe1dfd4,0x959ca1,0xaca69d,0x929597,0x993832,lamp],
 pktrm:[5.28,4.92,7.13,0xeee9d9,0xbab3a5,0xa69684,0xa9998f,0xe43535,0xf8fff4],
 dwnxg:[6.23,5.41,5.41,0xe9dec8,0xa88870,0xb5997a,0x8d8680,0xbe3834,0xfff3d6],
 sstat:[6.65,5.6,5.6,0xe8e7dc,0xac9b87,0xac7557,0x363739,0x696b66,lamp],
 brdwy:[0,5.09,5.9,0xf0e4ca,0xceb79a,0xcba885,0x8c8885,0xbd2929,0xfff6dd],
 andrw:[5.9,5.39,5.39,0xd8d8cd,0xa5a6a1,0xb37658,0x737574,0xa0a4a3,0xeaffff]
}

// t runs south in metres from the platform midpoint. x runs from the
// track towards the doors on this face. Y is relative to the railhead.
// Inside these 142 m the horizontal offsets and rail levels are constant.
// Use the same path tangent as a door, including on the Harvard curve.
export function room(B,path,stop,dir,center=false){
 const {id,d,kind}=stop
 const island=kind==='island'||center,split=kind==='harvard'||kind==='porter'
 const [width,spring,crown,tile,base,floor,roof,post,light]=finishes[id]
 const lower=split&&path.level(d,dir)<path.level(d,-dir)
 const axis=path.offset(d,dir),hand=dir*(island?-1:stop.side(dir)||1)
 const from=split||island?-3.04:-abs(axis),to=island?abs(axis):edge+width
 const otherWall=split||kind==='island',height=lower&&kind==='porter'?6.08:crown
 const line=x=>axis+x*hand
 const point=(t,x,h)=>{
  const p=path.sample(d+t,line(x))
  return [p.x,path.level(d+t,dir)+h,p.z]
 }
 function face(t,x=0,facing=-1){
  const p=path.sample(d+t,line(x)),a=hand*facing
  return B.frame(p.x,p.z,p.dx*a,p.dz*a,path.level(d+t,dir))
 }
 function cross(t,x,normal){
  const p=path.sample(d+t,line(x))
  return B.frame(p.x,p.z,p.dz*normal,-p.dx*normal,path.level(d+t,dir))
 }
 // Extrude a section along the alignment. Unit UVs are 2.4 metres in
 // the common lining shader. Keep the grid continuous at segment joins.
 function strip(t,T,x,y,X,Y,c,tag=0,power=1,u=x,U=X,scale=1){
  const a=(t+end)*scale/2.4,b=(T+end)*scale/2.4
  const v=u/2.4,V=U/2.4
  B.poly([point(t,x,y),point(T,x,y),point(T,X,Y),point(t,X,Y)],c,tag,[a,v,b,v,b,V,a,V],power)
 }
 function wall(t,T,x,y,Y,c,tag,power,scale=1){
  strip(t,T,x,y,x,Y,c,tag,power,y*scale,Y*scale,scale)
 }
 function slab(t,T,x,X,h,c,tag,power,scale=1){
  strip(t,T,x,h,X,h,c,tag,power,x*scale,X*scale,scale)
 }
 function vault(x){
  if(height===spring)return height
  const q=center?(abs(axis)-x)/(abs(axis)+edge+width):(x-from)/(to-from)
  if(kind==='porter')return spring+(height-spring)*sqrt(Math.max(0,4*q*(1-q)))
  if(kind==='harvard'||kind==='both')return spring+(height-spring)*Math.sin(PI*q)
  return spring+(height-spring)*cos(PI*.5*(1-q))
 }
 function suspension(t,x){
  if(lower&&overlooks(t))return 5.658
  if(kind==='both'&&(t< -7*end/12||t>5*end/12))return Math.min(vault(x),5.337)
  return vault(x)
 }
 const section=[]
 const n=height===spring?1:kind==='porter'?16:8
 for(let i=0;i<=n;i++){
  const f=kind==='porter'?.5-.5*cos(PI*i/n):i/n
  const x=from+(to-from)*f
  section.push([x,vault(x)])
 }
 const count=id==='dwnxg'||id==='sstat'||id==='harsq'?72:id==='knncl'||id==='pktrm'||id==='andrw'?48:24
 const segments=fn=>{for(let i=0;i<count;i++)fn(end*(2*i/count-1),end*(2*(i+1)/count-1),i)}
 return {B,stop,id,dir,kind,hand,from,to,spring,height,tile,base,floor,roof,post,light,
  split,island,center,otherWall,lower,line,point,face,cross,slab,wall,strip,vault,suspension,section,segments}
}
