import * as T from 'three'
import {nearby} from './nearby.js'

// A small, world-aligned irradiance map follows the observer. Each lamp
// contributes once when entering a block rather than once per draw call.
// RGB is incident light and A is the nearby pavement elevation.
const side=320, half=side/2, stride=24
export function streetField(lamps,shops,height){
 const pixels=new Uint8Array(side*side*4)
 const texture=new T.DataTexture(pixels,side,side)
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 // The sharper layer preserves highlights from individual bulbs on glossy
 // surfaces even in a dense intersection with several overlapping pools.
 const sources=new Uint8Array(side*side*4)
 const shine=new T.DataTexture(sources,side,side)
 shine.minFilter=shine.magFilter=T.LinearFilter
 shine.needsUpdate=true
 const origin=new T.Vector2(Infinity,Infinity)
 const poles=nearby(lamps,64),fronts=nearby(shops,64)
 const tint=new T.Color()
 function stamp(light,store){
  const cx=light.x-origin.x-.5,cz=light.z-origin.y-.5
  const ground=light.ground??height(light.x,light.z)
  const h=store?2.7:Math.max(2.6,light.y-ground)
  const r=store?8:Math.min(26,3.85*h),invR=1/(r*r)
  const gain=(store?.40:.68)*(light.power??1)*128
  const fall=1/(h*h*(store?.8:.72))
  tint.setHex(light.color??0xffcb80)
  const red=gain*tint.r,green=gain*tint.g,blue=gain*tint.b
  const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(side-1,Math.floor(cx+r))
  const z0=Math.max(0,Math.ceil(cz-r)),z1=Math.min(side-1,Math.floor(cz+r))
  for(let j=z0;j<=z1;j++){
   const dz=(j-cz)**2
   for(let i=x0,k=4*(side*j+x0);i<=x1;i++,k+=4){
    const d2=dz+(i-cx)**2
    if(d2>=r*r)continue
    if(light.ground!==undefined&&d2<184)pixels[k+3]=Math.max(pixels[k+3],Math.min(255,Math.round(ground*2)))
    const f=(1-d2*invR)/(1+d2*fall)
    if(d2<12){
     const hot=(store?2.3:3.65)*Math.max(0,1-d2/12)/(1+d2*1.32)
     sources[k]=Math.min(255,sources[k]+red*hot)
     sources[k+1]=Math.min(255,sources[k+1]+green*hot)
     sources[k+2]=Math.min(255,sources[k+2]+blue*hot)
    }
    pixels[k]=Math.min(255,pixels[k]+red*f+.5)
    pixels[k+1]=Math.min(255,pixels[k+1]+green*f+.5)
    pixels[k+2]=Math.min(255,pixels[k+2]+blue*f+.5)
   }
  }
 }
 let lastDisplay=null
 function update(x,z,holiday=null){
  const u=stride*Math.round(x/stride)-half,v=stride*Math.round(z/stride)-half
  if(u===origin.x&&v===origin.y&&lastDisplay===holiday)return false
  lastDisplay=holiday
  origin.set(u,v)
  pixels.fill(0);sources.fill(0)
  // Sampling at texel centres means the map remains fixed on a slope even
  // across recentering. 0.5 m encoding covers the entire city height range.
  for(let j=0,k=3;j<side;j++)for(let i=0;i<side;i++,k+=4){
   pixels[k]=Math.min(255,Math.round(2*height(i+u+.5,j+v+.5)))
  }
  const cx=u+half,cz=v+half
  for(const p of poles.within(cx,cz,222))stamp(p,false)
  for(const p of fronts.within(cx,cz,213))stamp(p,true)
  if(holiday)for(const p of holiday.within(cx,cz,226))stamp(p,false)
  texture.needsUpdate=shine.needsUpdate=true
  return true
 }
 return {origin,texture,shine,update,span:side}
}

// Cars and city footprints cast horizontal shadows into the low beams.
// Rasterize segment depth in inverse perspective across the two lamps'
// shared field. This avoids re-rendering the whole city for a pair of
// moving shadow maps and also works with geometry released after upload.
const width=320,limit=1.24,cutoff=64
export function lightDepth(solids,traffic){
 const depths=new Float32Array(width),bytes=new Uint8Array(width)
 const texture=new T.DataTexture(bytes,width,1,T.RedFormat)
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 const walls=new Set()
 let sx=Infinity,sz=Infinity,ox=0,oz=0,s=0,c=1
 function edge(x,z,X,Z){
  let a=c*x-s*z,b=-s*x-c*z,A=c*X-s*Z,B=-s*X-c*Z
  if(b<=.1&&B<=.1)return
  if(b<.1){a+=(A-a)*(.1-b)/(B-b);b=.1}
  if(B<.1){A+=(a-A)*(.1-B)/(b-B);B=.1}
  const u=(a/b/limit+1)*width*.5-.5,v=(A/B/limit+1)*width*.5-.5
  const lo=Math.max(0,Math.ceil(Math.min(u,v)))
  const hi=Math.min(width-1,Math.floor(Math.max(u,v)))
  if(lo>hi||u===v)return
  const t=(1/B-1/b)/(v-u)
  for(let i=lo;i<=hi;i++){
   const d=1/(1/b+(i-u)*t)
   if(d<depths[i])depths[i]=d
  }
 }
 function carShadow(car){
  const x=car.x-ox,z=car.z-oz
  if(car.alpha<.46||x*x+z*z>4900||-s*x-c*z< -car.halfLength)return
  const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw)
  const r=cos*car.halfWidth*.97,t=-sin*car.halfWidth*.97
  const u=sin*car.halfLength*.96,v=cos*car.halfLength*.96
  edge(x+r+u,z+t+v,x-r+u,z-t+v)
  edge(x-r+u,z-t+v,x-r-u,z-t-v)
  edge(x-r-u,z-t-v,x+r-u,z+t-v)
  edge(x+r-u,z+t-v,x+r+u,z+t+v)
 }
 function update(x,z,yaw){
  c=Math.cos(yaw);s=Math.sin(yaw)
  ox=x-s*.7;oz=z-c*.7
  if(Math.abs(x-sx)>12||Math.abs(z-sz)>12){
   sx=x;sz=z
   walls.clear()
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
    for(const wall of solids.at(x+32*i,z+32*j))walls.add(wall)
  }
  depths.fill(cutoff)
  for(const {l,r,t,b,p} of walls){
   if(l>ox+cutoff||r<ox-cutoff||t>oz+cutoff||b<oz-cutoff)continue
   let last=p[p.length-1]
   for(const point of p){
    edge(last[0]-ox,last[1]-oz,point[0]-ox,point[1]-oz)
    last=point
   }
  }
  traffic.forEachVisible(carShadow)
  for(let i=0;i<width;i++)bytes[i]=Math.round(depths[i]*(255/cutoff))
  texture.needsUpdate=true
 }
 return {texture,update,limit,cutoff}
}
